import { BookOpen, GraduationCap, SlidersHorizontal } from 'lucide-react';
import { ZHONGJI_CHAPTERS, ZHONGJI_QUIZ_QUESTIONS } from '../data/zhongji';
import type { SubjectMode } from '../types/zhongji';

interface SubjectSwitcherProps {
  subject: SubjectMode;
  onChange: (next: SubjectMode) => void;
  onOpenSettings?: () => void;
}

/**
 * 统一的双学科切换板块（医古文端与中医基础理论端保持 100% 一致的视觉、尺寸与位置）
 */
export function SubjectSwitcher({
  subject,
  onChange,
  onOpenSettings,
}: SubjectSwitcherProps) {
  return (
    <section
      className="rounded-2xl p-2 mb-4 font-sans"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-subtle)',
      }}
      aria-label="学科切换板块"
    >
      <div className="flex items-stretch gap-2">
        <div className="flex-1 min-w-0 grid grid-cols-2 gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={subject === 'yiguwen'}
            onClick={() => onChange('yiguwen')}
            className="rounded-xl p-2.5 text-left transition-colors flex items-center gap-2 min-w-0"
            style={{
              backgroundColor:
                subject === 'yiguwen' ? 'var(--accent-cinnabar-soft)' : 'var(--bg-surface)',
              border: `1.5px solid ${
                subject === 'yiguwen' ? 'var(--accent-cinnabar)' : 'transparent'
              }`,
            }}
          >
            <span
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor:
                  subject === 'yiguwen' ? 'var(--accent-cinnabar)' : 'var(--bg-elevated)',
                color: subject === 'yiguwen' ? '#FAF7F0' : 'var(--text-secondary)',
              }}
            >
              <BookOpen className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div
                className="font-serif font-bold text-sm leading-tight truncate"
                style={{
                  color:
                    subject === 'yiguwen' ? 'var(--accent-cinnabar)' : 'var(--text-primary)',
                }}
              >
                医古文精读
              </div>
              <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                8 篇精读 · 305 题
              </div>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subject === 'zhongji'}
            onClick={() => onChange('zhongji')}
            className="rounded-xl p-2.5 text-left transition-colors flex items-center gap-2 min-w-0"
            style={{
              backgroundColor:
                subject === 'zhongji' ? 'var(--accent-celadon-soft)' : 'var(--bg-surface)',
              border: `1.5px solid ${
                subject === 'zhongji' ? 'var(--accent-celadon)' : 'transparent'
              }`,
            }}
          >
            <span
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor:
                  subject === 'zhongji' ? 'var(--accent-celadon)' : 'var(--bg-elevated)',
                color: subject === 'zhongji' ? '#FAF7F0' : 'var(--text-secondary)',
              }}
            >
              <GraduationCap className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div
                className="font-serif font-bold text-sm leading-tight truncate"
                style={{
                  color:
                    subject === 'zhongji' ? 'var(--accent-celadon)' : 'var(--text-primary)',
                }}
              >
                中医基础理论
              </div>
              <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                {ZHONGJI_CHAPTERS.length} 关带学 · {ZHONGJI_QUIZ_QUESTIONS.length} 题
              </div>
            </div>
          </button>
        </div>

        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-10 shrink-0 rounded-xl inline-flex items-center justify-center transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
            aria-label="应用与主题设置"
            title="主题与设置"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
}
