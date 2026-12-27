import { useMemo, useRef, useState } from 'react';
import { BookMarked, Eye, EyeOff, Search, X } from 'lucide-react';
import {
  YIGUWEN_KNOWLEDGE_CATEGORIES,
  YIGUWEN_KNOWLEDGE_ITEMS,
  type YiguwenKnowledgeCategoryId,
} from '../data/yiguwenKnowledge';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface YiguwenKnowledgeModalProps {
  open: boolean;
  onClose: () => void;
}

export function YiguwenKnowledgeModal({ open, onClose }: YiguwenKnowledgeModalProps) {
  const [activeCat, setActiveCat] = useState<'all' | YiguwenKnowledgeCategoryId>('all');
  const [query, setQuery] = useState('');
  const [hideAnswer, setHideAnswer] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useAndroidSafeScroll(scrollRef, [open, activeCat, query], false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return YIGUWEN_KNOWLEDGE_ITEMS.filter((item) => {
      if (activeCat !== 'all' && item.category !== activeCat) return false;
      if (!q) return true;
      const hay = [
        item.term,
        item.pinyin ?? '',
        item.article ?? '',
        item.keyPoint,
        item.example ?? '',
        item.translation ?? '',
        item.examTip ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [activeCat, query]);

  const activeCategoryMeta = useMemo(
    () => YIGUWEN_KNOWLEDGE_CATEGORIES.find((c) => c.id === activeCat),
    [activeCat]
  );

  if (!open) return null;

  const toggleReveal = (id: string) => {
    if (!hideAnswer) return;
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="医古文期末知识点总表"
      style={{
        backgroundColor: 'var(--bg-paper)',
        color: 'var(--text-primary)',
      }}
    >
      {/* 顶部固定栏 */}
      <header
        className="shrink-0 px-4 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-3 space-y-2.5"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--accent-cinnabar-soft)',
                color: 'var(--accent-cinnabar)',
              }}
            >
              <BookMarked className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif font-bold text-base tracking-wide truncate">
                医古文期末知识点总表
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                九大专题 · 共 {YIGUWEN_KNOWLEDGE_ITEMS.length} 条高频考点 · 含六书部首与默写用字规范
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setHideAnswer((v) => !v);
                setRevealedIds({});
              }}
              className="h-8 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1"
              style={{
                backgroundColor: hideAnswer
                  ? 'var(--accent-cinnabar)'
                  : 'var(--bg-surface)',
                color: hideAnswer ? '#FAF7F0' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {hideAnswer ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{hideAnswer ? '显示全部' : '遮挡背诵'}</span>
            </button>
            <button
              type="button"
              data-zback
              onClick={onClose}
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
              aria-label="关闭知识点总表"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 搜索框 */}
        <div className="max-w-2xl mx-auto relative">
          <Search
            className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索通假字、古今异义、虚词、难读字、篇名…"
            className="w-full h-9 pl-8 pr-8 rounded-xl text-xs outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded"
              style={{ color: 'var(--text-muted)' }}
              aria-label="清空搜索"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 专题筛选标签 */}
        <div className="max-w-2xl mx-auto flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCat('all')}
            className="shrink-0 px-2.5 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor:
                activeCat === 'all' ? 'var(--accent-cinnabar)' : 'var(--bg-surface)',
              color: activeCat === 'all' ? '#FAF7F0' : 'var(--text-secondary)',
            }}
          >
            全部 ({YIGUWEN_KNOWLEDGE_ITEMS.length})
          </button>
          {YIGUWEN_KNOWLEDGE_CATEGORIES.map((cat) => {
            const count = YIGUWEN_KNOWLEDGE_ITEMS.filter((i) => i.category === cat.id).length;
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className="shrink-0 px-2.5 py-1 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: active ? 'var(--accent-cinnabar)' : 'var(--bg-surface)',
                  color: active ? '#FAF7F0' : 'var(--text-secondary)',
                }}
              >
                {cat.shortTitle} ({count})
              </button>
            );
          })}
        </div>
      </header>

      {/* 单一纵向主滚动区 */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)]"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-2xl mx-auto space-y-3">
          {activeCategoryMeta && (
            <div
              className="rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--accent-celadon-soft)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span className="font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                {activeCategoryMeta.title}：
              </span>
              {activeCategoryMeta.summary}
            </div>
          )}

          {hideAnswer && (
            <div
              className="rounded-xl px-3 py-2 text-[11px]"
              style={{
                backgroundColor: 'var(--accent-cinnabar-soft)',
                color: 'var(--accent-cinnabar)',
              }}
            >
              背诵遮挡模式已开启：核心考点与译文已隐藏，点击任意卡片即可翻看核对。
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div
              className="rounded-2xl p-8 text-center text-xs"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              没有找到匹配的知识点，换个关键词试试看吧。
            </div>
          ) : (
            filteredItems.map((item) => {
              const catMeta = YIGUWEN_KNOWLEDGE_CATEGORIES.find((c) => c.id === item.category);
              const masked = hideAnswer && !revealedIds[item.id];

              return (
                <article
                  key={item.id}
                  onClick={() => toggleReveal(item.id)}
                  className={`rounded-2xl p-3.5 space-y-2 ${hideAnswer ? 'cursor-pointer active:opacity-90' : ''}`}
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                      <h3 className="font-serif font-bold text-[15px] tracking-wide">
                        {item.term}
                      </h3>
                      {item.pinyin && (
                        <span
                          className="text-xs font-medium px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: 'var(--accent-cinnabar-soft)',
                            color: 'var(--accent-cinnabar)',
                          }}
                        >
                          {masked ? '点击显示读音' : item.pinyin}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.article && (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {item.article}
                        </span>
                      )}
                      {activeCat === 'all' && catMeta && (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                          style={{
                            backgroundColor: 'var(--accent-celadon-soft)',
                            color: 'var(--accent-celadon)',
                          }}
                        >
                          {catMeta.shortTitle}
                        </span>
                      )}
                    </div>
                  </div>

                  {masked ? (
                    <div
                      className="rounded-xl px-3 py-2.5 text-xs text-center"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-muted)',
                        border: '1px dashed var(--border-subtle)',
                      }}
                    >
                      已遮挡考点解析与例句译文，点击卡片核对答案
                    </div>
                  ) : (
                    <>
                      <p
                        className="text-xs leading-relaxed whitespace-pre-line"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.keyPoint}
                      </p>

                      {item.example && (
                        <div
                          className="rounded-xl px-3 py-2 space-y-1 text-xs"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          <div className="font-serif leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                            <span
                              className="font-sans text-[10px] font-semibold mr-1.5 px-1 py-0.5 rounded"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                color: 'var(--accent-celadon)',
                              }}
                            >
                              例句
                            </span>
                            {item.example}
                          </div>
                          {item.translation && (
                            <div className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                              <span
                                className="text-[10px] font-semibold mr-1.5 px-1 py-0.5 rounded"
                                style={{
                                  backgroundColor: 'var(--bg-elevated)',
                                  color: 'var(--text-muted)',
                                }}
                              >
                                译文
                              </span>
                              {item.translation}
                            </div>
                          )}
                        </div>
                      )}

                      {item.examTip && (
                        <p className="text-[11px]" style={{ color: 'var(--accent-cinnabar)' }}>
                          考前提示：{item.examTip}
                        </p>
                      )}
                    </>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
