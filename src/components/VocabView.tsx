import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookmarkX } from 'lucide-react';
import type { Article, ScriptMode, VocabItem } from '../types/article';
import type { SubjectMode } from '../types/zhongji';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';
import { SubjectSwitcher } from './SubjectSwitcher';

interface VocabViewProps {
  items: VocabItem[];
  articles: Article[];
  scriptMode: ScriptMode;
  onJumpToVocab: (item: VocabItem) => void;
  onRemoveVocab: (key: string) => void;
  onSwitchSubject: (next: SubjectMode) => void;
  onOpenSettings: () => void;
}

export function VocabView({
  items,
  articles,
  scriptMode,
  onJumpToVocab,
  onRemoveVocab,
  onSwitchSubject,
  onOpenSettings,
}: VocabViewProps) {
  const [filterArticleId, setFilterArticleId] = useState<string>('all');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    if (filterArticleId === 'all') return items;
    return items.filter((it) => it.articleId === filterArticleId);
  }, [items, filterArticleId]);

  useAndroidSafeScroll(scrollRef, [filtered.length, filterArticleId], false);

  return (
    <div className="h-full min-h-0 flex flex-col pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+4.5rem)] font-sans">
      <div className="px-4 max-w-2xl w-full mx-auto shrink-0">
        <SubjectSwitcher
          subject="yiguwen"
          onChange={onSwitchSubject}
          onOpenSettings={onOpenSettings}
        />
        <div className="flex items-baseline justify-between mb-3">
          <h1 className="text-xl font-serif font-bold tracking-wider">生词本</h1>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            共收藏 {items.length} 条
          </span>
        </div>

        {/* 按篇目筛选（独立横向滚动，不干扰下方主纵向滚动） */}
        <div
          data-horizontal-scroll="true"
          className="flex gap-2 overflow-x-auto no-scrollbar pb-3"
          style={{ touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}
        >
          <button
            type="button"
            onClick={() => setFilterArticleId('all')}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor:
                filterArticleId === 'all' ? 'var(--accent-cinnabar)' : 'var(--bg-surface)',
              color: filterArticleId === 'all' ? '#FAF7F0' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            全部 ({items.length})
          </button>
          {articles.map((art) => {
            const cnt = items.filter((i) => i.articleId === art.id).length;
            const active = filterArticleId === art.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => setFilterArticleId(art.id)}
                className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: active ? 'var(--accent-cinnabar)' : 'var(--bg-surface)',
                  color: active ? '#FAF7F0' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {scriptMode === 'tc' ? art.titleTc : art.titleSc}
                {cnt > 0 ? ` (${cnt})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-2xl mx-auto space-y-3 pb-6">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-sm" style={{ color: 'var(--text-muted)' }}>
              {items.length === 0
                ? '暂无收藏生词。阅读正文时点击任意标注字词即可加入生词本。'
                : '该篇目下暂无收藏生词'}
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.key}
                className="rounded-2xl p-4"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-lg font-serif font-bold">
                      {scriptMode === 'tc' ? item.tc : item.sc}
                    </span>
                    {item.sc !== item.tc && (
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        ({scriptMode === 'tc' ? item.sc : item.tc})
                      </span>
                    )}
                    <span className="text-xs font-medium" style={{ color: 'var(--accent-celadon)' }}>
                      {item.annotation.pinyin}
                    </span>
                    {item.annotation.tag && (
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                        style={{
                          backgroundColor: 'var(--accent-cinnabar-soft)',
                          color: 'var(--accent-cinnabar)',
                        }}
                      >
                        {item.annotation.tag}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveVocab(item.key)}
                    className="p-1.5 rounded-lg shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label="移出生词本"
                  >
                    <BookmarkX className="w-4 h-4" />
                  </button>
                </div>

                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {item.annotation.meaning}
                </p>

                {item.annotation.detail && (
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.annotation.detail}
                  </p>
                )}

                <div
                  className="mt-3 pt-2.5 flex items-center justify-between gap-2"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    《{scriptMode === 'tc' ? item.articleTitleTc : item.articleTitleSc}》 · {item.contextSc}
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToVocab(item)}
                    className="shrink-0 inline-flex items-center gap-0.5 text-xs font-medium px-2.5 py-1 rounded-lg"
                    style={{
                      backgroundColor: 'var(--accent-celadon-soft)',
                      color: 'var(--accent-celadon)',
                    }}
                  >
                    <span>跳回原文</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
