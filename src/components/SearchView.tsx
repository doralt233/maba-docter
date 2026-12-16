import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import type { Article, ScriptMode } from '../types/article';
import type { SubjectMode } from '../types/zhongji';
import { searchArticles, type SearchHit } from '../utils/searchEngine';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';
import { SubjectSwitcher } from './SubjectSwitcher';

interface SearchViewProps {
  articles: Article[];
  scriptMode: ScriptMode;
  onJumpToHit: (hit: SearchHit, query: string) => void;
  onSwitchSubject: (next: SubjectMode) => void;
  onOpenSettings: () => void;
}

const HOT_QUERIES = ['膏肓', '六氣', '麻沸散', '傷寒', '形恃神', '大慈', '五禽', '腠理'];

export function SearchView({
  articles,
  scriptMode,
  onJumpToHit,
  onSwitchSubject,
  onOpenSettings,
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const displayScript = scriptMode === 'tc' ? 'tc' : 'sc';

  const groups = useMemo(
    () => searchArticles(articles, query, displayScript),
    [articles, query, displayScript]
  );

  useAndroidSafeScroll(scrollRef, [groups.length, query], false);

  const totalHits = useMemo(
    () => groups.reduce((acc, g) => acc + g.hits.length, 0),
    [groups]
  );

  const toggleGroup = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="h-full min-h-0 flex flex-col pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+4rem)] font-sans">
      {/* 顶部学科切换与搜索框 */}
      <div className="px-4 pb-3 max-w-2xl w-full mx-auto">
        <SubjectSwitcher
          subject="yiguwen"
          onChange={onSwitchSubject}
          onOpenSettings={onOpenSettings}
        />
        <div
          className="flex items-center gap-2 h-11 px-3.5 rounded-xl"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1.5px solid var(--border-subtle)',
          }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜原文、繁体、注释或拼音（简繁互通）"
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-full"
              style={{ color: 'var(--text-muted)' }}
              aria-label="清空搜索"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 结果列表 / 热词推荐（单一主纵向滚动区） */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-2xl mx-auto pb-6">
          {!query.trim() ? (
            <div className="mt-4">
              <div className="text-xs font-medium mb-2.5" style={{ color: 'var(--text-secondary)' }}>
                常见医古文高频检索词（支持简繁互通）
              </div>
              <div className="flex flex-wrap gap-2">
                {HOT_QUERIES.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => setQuery(word)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>
          ) : groups.length === 0 ? (
            <div className="text-center py-16 text-sm" style={{ color: 'var(--text-muted)' }}>
              未找到与“{query}”匹配的正文或注释
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                共在 {groups.length} 篇文章中找到 {totalHits} 处匹配
              </div>

              {groups.map(({ article, hits }) => {
                const isCollapsed = collapsedIds.has(article.id);
                const title = displayScript === 'tc' ? article.titleTc : article.titleSc;

                return (
                  <section
                    key={article.id}
                    className="rounded-2xl overflow-hidden"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroup(article.id)}
                      className="w-full flex items-center justify-between px-4 py-3 text-left"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderBottom: isCollapsed ? 'none' : '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center gap-2 font-serif font-bold text-sm">
                        {isCollapsed ? (
                          <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                        ) : (
                          <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                        )}
                        <span>《{title}》</span>
                      </div>
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--accent-cinnabar-soft)',
                          color: 'var(--accent-cinnabar)',
                        }}
                      >
                        {hits.length} 处
                      </span>
                    </button>

                    {!isCollapsed && (
                      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                        {hits.map((hit) => (
                          <button
                            key={hit.id}
                            type="button"
                            onClick={() => onJumpToHit(hit, query)}
                            className="w-full text-left px-4 py-3 active:opacity-75 transition-opacity"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                                style={{
                                  backgroundColor:
                                    hit.matchSource === 'annotation'
                                      ? 'var(--accent-celadon-soft)'
                                      : 'var(--bg-surface)',
                                  color:
                                    hit.matchSource === 'annotation'
                                      ? 'var(--accent-celadon)'
                                      : 'var(--text-muted)',
                                }}
                              >
                                {hit.matchSource === 'annotation'
                                  ? `词注 · ${hit.annotationTerm}`
                                  : `第 ${hit.paragraphIndex + 1} 段`}
                              </span>
                            </div>
                            <p className="text-sm font-serif leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                              {hit.snippetBefore}
                              <mark
                                className="px-0.5 rounded font-semibold"
                                style={{
                                  backgroundColor: 'var(--highlight-bg)',
                                  color: 'var(--accent-cinnabar)',
                                }}
                              >
                                {hit.snippetMatch}
                              </mark>
                              {hit.snippetAfter}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
