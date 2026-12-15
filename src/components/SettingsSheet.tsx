import { useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronUp, Copy, ExternalLink, RefreshCw, X } from 'lucide-react';
import type {
  FontSizeLevel,
  LineHeightLevel,
  ReaderSettings,
  ScriptMode,
  ThemeMode,
} from '../types/article';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';
import { APP_VERSION, GITHUB_RELEASES_URL } from '../utils/updateChecker';

interface SettingsSheetProps {
  open: boolean;
  settings: ReaderSettings;
  checkingUpdate: boolean;
  updateStatusText: string | null;
  skippedVersion: string | null;
  onCheckUpdate: () => void;
  onClearSkippedVersion: () => void;
  onUpdate: (patch: Partial<ReaderSettings>) => void;
  onReplayOnboarding: () => void;
  onClose: () => void;
}

const FONT_OPTIONS: Array<{ value: FontSizeLevel; label: string }> = [
  { value: 1, label: '小' },
  { value: 2, label: '适中' },
  { value: 3, label: '大' },
  { value: 4, label: '特大' },
];

const LINE_HEIGHT_OPTIONS: Array<{ value: LineHeightLevel; label: string }> = [
  { value: 'compact', label: '紧凑' },
  { value: 'normal', label: '标准' },
  { value: 'relaxed', label: '舒展' },
];

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string; swatch: string; text: string }> = [
  { value: 'xuan', label: '宣纸护眼', swatch: '#FAF7F0', text: '#2C2A29' },
  { value: 'white', label: '素白简约', swatch: '#FFFFFF', text: '#1F1F1F' },
  { value: 'dark', label: '暗夜墨色', swatch: '#1A1A1A', text: '#E4DED2' },
];

const SCRIPT_OPTIONS: Array<{ value: ScriptMode; label: string }> = [
  { value: 'sc', label: '简体' },
  { value: 'tc', label: '繁体' },
];

/**
 * 全屏阅读设置表单页：
 * 严格遵循安卓端滚动兼容性规范——全屏弹窗、单一主纵向滚动区（min-h-0 + overflow-y-auto）、
 * 手势失效补偿、备用翻页操作及固定底部保存按钮，保证小屏与系统大字号下均可无阻访问底部。
 */
export function SettingsSheet({
  open,
  settings,
  checkingUpdate,
  updateStatusText,
  skippedVersion,
  onCheckUpdate,
  onClearSkippedVersion,
  onUpdate,
  onReplayOnboarding,
  onClose,
}: SettingsSheetProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollCtl = useAndroidSafeScroll(scrollRef, [open, settings.scriptMode]);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyReleasesUrl = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(GITHUB_RELEASES_URL);
      } else {
        const input = document.createElement('textarea');
        input.value = GITHUB_RELEASES_URL;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col font-sans"
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
      role="dialog"
      aria-modal="true"
      aria-label="阅读排版设置"
    >
      {/* 固定顶栏 */}
      <header
        className="safe-top shrink-0 px-4"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="h-12 max-w-2xl mx-auto flex items-center justify-between">
          <span className="font-serif font-bold text-base tracking-wide">阅读排版设置</span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-1 rounded-full"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="关闭设置"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* 唯一主纵向滚动区域 */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-5 py-5"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-2xl mx-auto space-y-5 pb-4">
          {/* 实时排版预览卡片 */}
          <div
            className="rounded-2xl p-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="text-[11px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
              实时排版预览
            </div>
            <p
              className="font-serif"
              style={{
                fontSize: ({ 1: '16px', 2: '18.5px', 3: '21px', 4: '24px' } as const)[
                  settings.fontSize
                ],
                lineHeight: ({ compact: 1.75, normal: 2.05, relaxed: 2.35 } as const)[
                  settings.lineHeight
                ],
              }}
            >
              {settings.scriptMode === 'tc'
                ? '故學者必須博極醫源，精勤不倦。'
                : '故学者必须博极医源，精勤不倦。'}
            </p>
          </div>

          {/* 主题 */}
          <section
            className="rounded-2xl p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              纸色主题
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {THEME_OPTIONS.map((t) => {
                const active = settings.theme === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => onUpdate({ theme: t.value })}
                    className="h-11 rounded-xl text-xs font-medium flex items-center justify-center transition-all"
                    style={{
                      backgroundColor: t.swatch,
                      color: t.text,
                      border: active
                        ? '2px solid var(--accent-cinnabar)'
                        : '1px solid var(--border-subtle)',
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 简繁模式 */}
          <section
            className="rounded-2xl p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              字形显示
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SCRIPT_OPTIONS.map((opt) => {
                const active = settings.scriptMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdate({ scriptMode: opt.value })}
                    className="h-10 rounded-xl text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-cinnabar-soft)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-cinnabar)' : 'var(--text-primary)',
                      border: `1px solid ${active ? 'var(--accent-cinnabar)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 字号与行距 */}
          <section
            className="rounded-2xl p-4 space-y-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                正文字号（4 档）
              </div>
              <div className="grid grid-cols-4 gap-2">
                {FONT_OPTIONS.map((f) => {
                  const active = settings.fontSize === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => onUpdate({ fontSize: f.value })}
                      className="h-10 rounded-xl text-xs font-medium"
                      style={{
                        backgroundColor: active ? 'var(--accent-cinnabar-soft)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-cinnabar)' : 'var(--text-primary)',
                        border: `1px solid ${active ? 'var(--accent-cinnabar)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                行距疏密
              </div>
              <div className="grid grid-cols-3 gap-2">
                {LINE_HEIGHT_OPTIONS.map((lh) => {
                  const active = settings.lineHeight === lh.value;
                  return (
                    <button
                      key={lh.value}
                      type="button"
                      onClick={() => onUpdate({ lineHeight: lh.value })}
                      className="h-10 rounded-xl text-xs font-medium"
                      style={{
                        backgroundColor: active ? 'var(--accent-cinnabar-soft)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-cinnabar)' : 'var(--text-primary)',
                        border: `1px solid ${active ? 'var(--accent-cinnabar)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {lh.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 辅助开关 */}
          <section
            className="rounded-2xl p-4 space-y-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium">全文行间注音</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  开启后在正文所有汉字上方标注带声调拼音
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showPinyin}
                onClick={() => onUpdate({ showPinyin: !settings.showPinyin })}
                className="w-12 h-7 rounded-full transition-colors relative shrink-0"
                style={{
                  backgroundColor: settings.showPinyin ? 'var(--accent-celadon)' : 'var(--border-subtle)',
                }}
              >
                <span
                  className="block w-5 h-5 rounded-full bg-white shadow transition-transform"
                  style={{
                    transform: settings.showPinyin ? 'translateX(24px)' : 'translateX(4px)',
                  }}
                />
              </button>
            </div>

            <div
              className="pt-3 flex items-center justify-between gap-4"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              <div>
                <div className="text-sm font-medium">重点词下划线标记</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  关闭后仍可轻点重点词查注，或划选任意字句查译
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showHighlights}
                onClick={() => onUpdate({ showHighlights: !settings.showHighlights })}
                className="w-12 h-7 rounded-full transition-colors relative shrink-0"
                style={{
                  backgroundColor: settings.showHighlights ? 'var(--accent-cinnabar)' : 'var(--border-subtle)',
                }}
              >
                <span
                  className="block w-5 h-5 rounded-full bg-white shadow transition-transform"
                  style={{
                    transform: settings.showHighlights ? 'translateX(24px)' : 'translateX(4px)',
                  }}
                />
              </button>
            </div>
          </section>

          {/* 重新查看引导教程入口 */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayOnboarding();
            }}
            className="w-full flex items-center justify-center gap-2 h-11 rounded-2xl text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--accent-celadon)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <BookOpen className="w-4 h-4" />
            <span>重新查看使用引导教程</span>
          </button>

          {/* 关于应用与 GitHub 发布页跳转 */}
          <section
            className="rounded-2xl p-4 space-y-3"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                关于与版本更新
              </div>
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                医古文精读 {APP_VERSION}
              </span>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              所有课文、译注、搜索、试卷与错题本均 100% 本地离线可用；联网权限仅用于按需检查 GitHub Releases 最新版本。
            </p>

            {/* 手动检查更新 */}
            <button
              type="button"
              onClick={onCheckUpdate}
              disabled={checkingUpdate}
              className="w-full h-10 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent-cinnabar-soft)',
                color: 'var(--accent-cinnabar)',
                border: '1px solid var(--accent-cinnabar)',
              }}
            >
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${checkingUpdate ? 'animate-spin' : ''}`} />
              <span>{checkingUpdate ? '正在检查 GitHub 最新版本…' : '手动检查更新'}</span>
            </button>

            {updateStatusText && (
              <div
                className="rounded-xl px-3 py-2 text-[11px] leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {updateStatusText}
              </div>
            )}

            {skippedVersion && (
              <div
                className="rounded-xl px-3 py-2 text-[11px] flex items-center justify-between gap-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-muted)',
                  border: '1px dashed var(--border-subtle)',
                }}
              >
                <span>已跳过 {skippedVersion} 的自动更新提醒</span>
                <button
                  type="button"
                  onClick={onClearSkippedVersion}
                  className="shrink-0 font-medium underline"
                  style={{ color: 'var(--accent-celadon)' }}
                >
                  恢复提醒
                </button>
              </div>
            )}

            <div
              className="rounded-xl px-3 py-2 text-[11px] break-all select-text"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
                border: '1px dashed var(--border-subtle)',
              }}
            >
              {GITHUB_RELEASES_URL}
            </div>

            <div className="flex items-center gap-2">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-10 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                  border: '1px solid var(--accent-celadon)',
                }}
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>前往 GitHub 发布页</span>
              </a>

              <button
                type="button"
                onClick={() => void handleCopyReleasesUrl()}
                className="h-10 px-3.5 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: copiedLink ? 'var(--accent-cinnabar)' : 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? '已复制' : '复制链接'}</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* 固定底栏：备用翻页 + 保存应用主按钮（确保始终可点击） */}
      <footer
        className="safe-bottom shrink-0 px-4 py-3"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          {scrollCtl.isOverflowing && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={scrollCtl.pageUp}
                disabled={!scrollCtl.canScrollUp}
                className="h-11 px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1 disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
                aria-label="向上翻页"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={scrollCtl.pageDown}
                disabled={!scrollCtl.canScrollDown}
                className="h-11 px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1 disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--accent-celadon)',
                  border: '1px solid var(--border-subtle)',
                }}
                aria-label="向下翻页"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: 'var(--accent-cinnabar)',
              color: '#FAF7F0',
            }}
          >
            <Check className="w-4 h-4" />
            <span>保存并应用设置</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
