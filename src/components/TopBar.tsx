import { SlidersHorizontal, Languages, Type } from 'lucide-react';
import type { Article, ReaderSettings, ScriptMode } from '../types/article';

interface TopBarProps {
  article: Article;
  settings: ReaderSettings;
  tapSelect: boolean;
  onToggleSelect: () => void;
  onToggleScript: () => void;
  onTogglePinyin: () => void;
  onOpenSettings: () => void;
  onOpenToc: () => void;
}

const SCRIPT_LABEL: Record<ScriptMode, string> = {
  sc: '简',
  tc: '繁',
};

export function TopBar({
  article,
  settings,
  tapSelect, onToggleSelect,
  onToggleScript,
  onTogglePinyin,
  onOpenSettings,
  onOpenToc,
}: TopBarProps) {
  const title = settings.scriptMode === 'tc' ? article.titleTc : article.titleSc;

  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 safe-top"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between h-12 px-3 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={onOpenToc}
          className="flex items-center gap-2 min-w-0 py-1.5 pr-2 text-left"
          aria-label="切换篇目"
        >
          <img
            src="./app-icon.png"
            alt="医古文精读"
            className="w-6 h-6 rounded shrink-0 object-cover"
            style={{ border: '1px solid var(--border-subtle)' }}
          />
          <span className="font-semibold text-[15px] truncate tracking-wide">
            {title}
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0 font-sans">
          <button
            type="button"
            onClick={onToggleScript}
            className="inline-flex items-center gap-1 px-2 h-8 rounded-full text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
            aria-label="一键切换简繁"
          >
            <Languages className="w-3.5 h-3.5" style={{ color: 'var(--accent-cinnabar)' }} />
            <span>{SCRIPT_LABEL[settings.scriptMode]}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePinyin}
            className="inline-flex items-center gap-1 px-2 h-8 rounded-full text-xs font-medium transition-colors"
            style={{
              backgroundColor: settings.showPinyin ? 'var(--accent-celadon-soft)' : 'var(--bg-surface)',
              color: settings.showPinyin ? 'var(--accent-celadon)' : 'var(--text-secondary)',
              border: `1px solid ${settings.showPinyin ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
            }}
            aria-label="开关行间注音"
          >
            <Type className="w-3.5 h-3.5" />
            <span>注音</span>
          </button>

          <button type="button" aria-pressed={tapSelect} onClick={onToggleSelect}
            className="rounded-full h-8 px-2 text-xs font-medium"
            style={{background: tapSelect ? 'var(--accent-cinnabar)' : 'var(--bg-surface)',
              color: tapSelect ? 'white' : 'var(--text-primary)', border: '1px solid var(--border-subtle)'}}>
            {tapSelect ? '退出选词' : '选词'}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
            aria-label="阅读设置"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
