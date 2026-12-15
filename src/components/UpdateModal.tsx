import { ArrowRight, Download, ExternalLink, Sparkles, X } from 'lucide-react';
import { APP_VERSION, type ReleaseInfo } from '../utils/updateChecker';

interface UpdateModalProps {
  release: ReleaseInfo | null;
  wasPreviouslySkipped?: boolean;
  onSkipVersion: (version: string) => void;
  onDismiss: () => void;
}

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
  if (!release) return null;

  const dateText = formatDate(release.publishedAt);
  const sizeText = formatSize(release.apkSizeBytes);
  const lines = cleanMarkdownLines(release.body);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="发现新版本"
    >
      <div className="absolute inset-0 bg-black/50" onClick={onDismiss} />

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
            onClick={onDismiss}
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
          <a
            href={release.apkUrl || release.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onDismiss}
            className="w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: 'var(--accent-cinnabar)',
              color: '#FAF7F0',
            }}
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {release.apkUrl
                ? `下载新版 APK${sizeText ? ` (${sizeText})` : ''}`
                : '前往 GitHub 发布页更新'}
            </span>
          </a>

          {release.apkUrl && (
            <a
              href={release.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onDismiss}
              className="w-full h-9 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--accent-celadon)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>打开 GitHub 发布页查看完整说明</span>
            </a>
          )}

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
              onClick={onDismiss}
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
        </div>
      </div>
    </div>
  );
}
