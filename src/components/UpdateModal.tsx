import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  APP_VERSION,
  addApkDownloadProgressListener,
  buildApkCandidateUrls,
  cancelApkDownload,
  downloadAndInstallApk,
  getDownloadSourceLabel,
  installDownloadedApk,
  isNativeAndroidUpdaterAvailable,
  type ApkDownloadProgress,
  type ReleaseInfo,
} from '../utils/updateChecker';

interface UpdateModalProps {
  release: ReleaseInfo | null;
  wasPreviouslySkipped?: boolean;
  onSkipVersion: (version: string) => void;
  onDismiss: () => void;
}

type DownloadPhase = 'idle' | 'downloading' | 'permission_required' | 'ready' | 'error';

function formatDate(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatSize(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function cleanMarkdownLines(body: string): string[] {
  return body
    .split(/\r?\n/)
    .map((line) => line.replace(/^#{1,4}\s*/, '').replace(/\*\*(.*?)\*\*/g, '$1').trim())
    .filter(Boolean);
}

export function UpdateModal({
  release,
  wasPreviouslySkipped = false,
  onSkipVersion,
  onDismiss,
}: UpdateModalProps) {
  const [phase, setPhase] = useState<DownloadPhase>('idle');
  const [progress, setProgress] = useState<ApkDownloadProgress>({
    progress: 0,
    downloadedBytes: 0,
    totalBytes: 0,
  });
  const [downloadedFileName, setDownloadedFileName] = useState<string | null>(null);
  const [verifiedSha256, setVerifiedSha256] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAndroidNative = isNativeAndroidUpdaterAvailable();

  // 每次打开新版本弹窗时重置下载状态
  useEffect(() => {
    setPhase('idle');
    setProgress({ progress: 0, downloadedBytes: 0, totalBytes: 0 });
    setDownloadedFileName(null);
    setVerifiedSha256(false);
    setErrorMsg(null);
  }, [release?.version]);

  // 监听 Android 原生下载进度事件
  useEffect(() => {
    if (!release || !isAndroidNative) return;
    let active = true;
    let removeHandle: (() => Promise<void>) | null = null;
    void addApkDownloadProgressListener((evt) => {
      if (!active) return;
      setProgress(evt);
    }).then((handle) => {
      if (!active) {
        void handle.remove();
      } else {
        removeHandle = () => handle.remove();
      }
    });
    return () => {
      active = false;
      if (removeHandle) void removeHandle();
    };
  }, [release, isAndroidNative]);

  if (!release) return null;

  const dateText = formatDate(release.publishedAt);
  const sizeText = formatSize(release.apkSizeBytes);
  const lines = cleanMarkdownLines(release.body);
  const targetFileName = release.apkName || `manba-doctor-${release.version}.apk`;
  const candidateUrls = buildApkCandidateUrls(release.apkUrl, release.apkMirrors);
  const primaryDownloadUrl = candidateUrls[0] || release.apkUrl;

  const handleClose = () => {
    if (phase === 'downloading') {
      void cancelApkDownload();
    }
    onDismiss();
  };

  const handleDirectDownload = async () => {
    if (!primaryDownloadUrl || candidateUrls.length === 0) return;
    if (!isAndroidNative) {
      // Web 浏览器环境：优先通过加速镜像直接触发文件下载
      const a = document.createElement('a');
      a.href = primaryDownloadUrl;
      a.download = targetFileName;
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }

    setPhase('downloading');
    setErrorMsg(null);
    setVerifiedSha256(false);
    setProgress({
      progress: 0,
      downloadedBytes: 0,
      totalBytes: release.apkSizeBytes ?? 0,
      sourceUrl: candidateUrls[0],
      attempt: 1,
      totalAttempts: candidateUrls.length,
      stage: 'connecting',
    });

    try {
      const res = await downloadAndInstallApk(primaryDownloadUrl, targetFileName, {
        urls: candidateUrls,
        sha256: release.apkSha256,
      });
      setDownloadedFileName(res.fileName || targetFileName);
      setVerifiedSha256(Boolean(res.verifiedSha256));
      if (res.status === 'permission_required') {
        setPhase('permission_required');
      } else {
        setPhase('ready');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || '');
      if (msg.toLowerCase().includes('cancel')) {
        setPhase('idle');
        return;
      }
      setPhase('error');
      setErrorMsg(msg || '应用内下载失败，请检查网络后重试或改用浏览器下载');
    }
  };

  const handleInstallAgain = async () => {
    setErrorMsg(null);
    try {
      const res = await installDownloadedApk(downloadedFileName || targetFileName);
      if (res.status === 'permission_required') {
        setPhase('permission_required');
      } else {
        setPhase('ready');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || '');
      setPhase('error');
      setErrorMsg(msg || '无法拉起系统安装界面，请重试下载');
    }
  };

  const handleCancelDownload = () => {
    void cancelApkDownload();
    setPhase('idle');
  };

  const downloadedMb = formatSize(progress.downloadedBytes);
  const totalMb = formatSize(progress.totalBytes || release.apkSizeBytes);
  const pctNum = progress.progress >= 0 ? Math.min(100, progress.progress) : null;
  const sourceLabel = getDownloadSourceLabel(progress.sourceUrl);
  const stageText =
    progress.stage === 'verifying'
      ? '正在校验安装包完整性 (SHA-256)…'
      : progress.stage === 'connecting'
        ? '正在连接下载线路…'
        : '正在应用内下载新版 APK…';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="发现新版本"
    >
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />

      <div
        className="relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        {/* 顶部标题 */}
        <div
          className="px-5 pt-4 pb-3.5 shrink-0 flex items-start justify-between gap-3"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--accent-cinnabar-soft)',
                  color: 'var(--accent-cinnabar)',
                }}
              >
                <Sparkles className="w-4 h-4" />
              </span>
              <h2 className="font-serif font-bold text-base tracking-wide">发现新版本</h2>
              {wasPreviouslySkipped && (
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-muted)',
                  }}
                >
                  此前已跳过
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span
                className="px-2 py-0.5 rounded-full font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                {APP_VERSION}
              </span>
              <ArrowRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              <span
                className="px-2 py-0.5 rounded-full font-semibold"
                style={{
                  backgroundColor: 'var(--accent-cinnabar-soft)',
                  color: 'var(--accent-cinnabar)',
                }}
              >
                {release.version}
              </span>
              {dateText && (
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  · {dateText}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 -mr-1 rounded-full shrink-0"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="关闭更新提示"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 中部更新说明（独立可滚动区） */}
        <div
          className="flex-1 min-h-0 overflow-y-auto px-5 py-3.5 space-y-2 text-xs leading-relaxed"
          style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
        >
          <div className="font-semibold text-[13px]" style={{ color: 'var(--text-primary)' }}>
            {release.name}
          </div>
          <div className="space-y-1.5" style={{ color: 'var(--text-secondary)' }}>
            {lines.map((line, i) => (
              <p key={i} className="whitespace-pre-line">
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* 底部操作按钮 */}
        <div
          className="px-5 py-3.5 shrink-0 space-y-2"
          style={{
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          {phase === 'downloading' ? (
            <div className="space-y-2">
              <div
                className="rounded-xl p-3 space-y-2"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--accent-celadon)',
                }}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5 min-w-0" style={{ color: 'var(--accent-celadon)' }}>
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span className="truncate">{stageText}</span>
                  </span>
                  <span className="font-semibold shrink-0 ml-2" style={{ color: 'var(--text-primary)' }}>
                    {pctNum !== null ? `${pctNum}%` : downloadedMb || '连接中'}
                  </span>
                </div>

                {progress.sourceUrl && (
                  <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    <span className="truncate">{sourceLabel}</span>
                    {progress.attempt && progress.totalAttempts && progress.totalAttempts > 1 && (
                      <span className="shrink-0 ml-2">
                        线路 {progress.attempt}/{progress.totalAttempts}
                      </span>
                    )}
                  </div>
                )}

                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${pctNum !== null ? pctNum : 25}%`,
                      backgroundColor: 'var(--accent-celadon)',
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <span>
                    {downloadedMb ? `已下载 ${downloadedMb}` : '正在建立连接'}
                    {totalMb ? ` / ${totalMb}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={handleCancelDownload}
                    className="font-medium"
                    style={{ color: 'var(--accent-cinnabar)' }}
                  >
                    取消下载
                  </button>
                </div>
              </div>
            </div>
          ) : phase === 'permission_required' ? (
            <div className="space-y-2">
              <div
                className="rounded-xl p-3 text-xs space-y-1"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  border: '1px solid var(--accent-celadon)',
                  color: 'var(--text-primary)',
                }}
              >
                <div className="font-semibold flex items-center gap-1.5" style={{ color: 'var(--accent-celadon)' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    安装包已下载完成{verifiedSha256 ? '（已通过 SHA-256 校验）' : ''}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)' }}>
                  请在刚刚打开的系统设置中开启「允许安装未知应用」，返回后点击下方按钮即可直接安装。
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleInstallAgain()}
                className="w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--accent-celadon)',
                  color: '#FAF7F0',
                }}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>已开启权限，立即安装</span>
              </button>
            </div>
          ) : phase === 'ready' ? (
            <div className="space-y-2">
              <div
                className="rounded-xl p-3 text-xs flex items-center gap-2"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  安装包已下载完成{verifiedSha256 ? '（SHA-256 校验通过）' : ''}并调起系统安装界面。
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleInstallAgain()}
                className="w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--accent-celadon)',
                  color: '#FAF7F0',
                }}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>重新调起安装</span>
              </button>
            </div>
          ) : (
            <>
              {phase === 'error' && errorMsg && (
                <div
                  className="rounded-xl p-2.5 text-xs flex items-start gap-2"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar-soft)',
                    color: 'var(--accent-cinnabar)',
                  }}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {release.apkUrl ? (
                <button
                  type="button"
                  onClick={() => void handleDirectDownload()}
                  className="w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar)',
                    color: '#FAF7F0',
                  }}
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>
                    {phase === 'error'
                      ? '重试应用内下载'
                      : `下载新版 APK${sizeText ? ` (${sizeText})` : ''}`}
                  </span>
                </button>
              ) : (
                <a
                  href={release.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClose}
                  className="w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar)',
                    color: '#FAF7F0',
                  }}
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>前往 GitHub 发布页更新</span>
                </a>
              )}

              {primaryDownloadUrl && phase === 'error' && (
                <a
                  href={primaryDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClose}
                  className="w-full h-9 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--accent-celadon)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>改用系统浏览器下载</span>
                </a>
              )}
            </>
          )}

          {phase !== 'downloading' && (
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onSkipVersion(release.version)}
                className="h-9 rounded-xl text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                跳过此版本
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="h-9 rounded-xl text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                稍后再说
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
