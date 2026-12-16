import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { searchZhongjiAll, type ZhongjiSearchHit } from '../utils/zhongjiSearch';

interface ZhongjiSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectHit: (hit: ZhongjiSearchHit) => void;
}

const HOT_TAGS = ['相乘', '壮水之主', '奇恒之腑', '湿邪', '阴阳格拒', '通因通用', '奇经八脉', '从化'];

export function ZhongjiSearchModal({ open, onClose, onSelectHit }: ZhongjiSearchModalProps) {
  const [history, record] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('yiguwen_zj_search_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hits = useMemo(() => searchZhongjiAll(query, 300), [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col font-sans"
      style={{ backgroundColor: 'var(--bg-page)' }}
      role="dialog"
      aria-modal="true"
      aria-label="中基全库离线搜索"
    >
      {/* 顶部搜索栏 */}
      <div
        className="safe-top shrink-0 px-4 pb-3 pt-3"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <div
            className="flex-1 flex items-center gap-2 h-11 px-3 rounded-xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
            <input
              ref={inputRef}
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜考点、闪卡、速查表、填空或真题…"
              className="flex-1 min-w-0 bg-transparent outline-none text-sm"
              style={{ color: 'var(--text-primary)' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="p-1"
                style={{ color: 'var(--text-muted)' }}
                aria-label="清空搜索词"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            data-zback
            onClick={onClose}
            className="px-3 h-11 rounded-xl text-sm font-medium shrink-0"
            style={{ color: 'var(--accent-celadon)' }}
          >
            关闭
          </button>
        </div>
      </div>

      {/* 单一主纵向滚动区 */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)]">
        <div className="max-w-2xl mx-auto space-y-3">
          {!query.trim() ? (
            <div className="space-y-3">
              <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                最近与常用搜索　
                {history.length > 0 && (
                  <button
                    onClick={() => {
                      record([]);
                      localStorage.removeItem('yiguwen_zj_search_v1');
                    }}
                  >
                    清除历史
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {[...new Set([...history, ...HOT_TAGS])].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <p className="text-xs pt-2" style={{ color: 'var(--text-muted)' }}>
                支持 100% 离线检索：10 章考点精讲、50 张大题闪卡、6 张速查总表、40 道填空原题与 120
                道客观真题。
              </p>
            </div>
          ) : hits.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center text-sm"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px dashed var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              未找到包含「{query}」的中基知识点，换个关键词试试看～
            </div>
          ) : (
            <>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                找到 <strong>{hits.length}</strong> 条相关内容，点击直达对应模块：
              </div>
              {hits.map((hit) => (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => {
                    const list = [query.trim(), ...history.filter((x) => x !== query.trim())].slice(0, 6);
                    record(list);
                    try {
                      localStorage.setItem('yiguwen_zj_search_v1', JSON.stringify(list));
                    } catch {}
                    onSelectHit(hit);
                  }}
                  className="w-full text-left rounded-2xl p-3.5 flex items-start justify-between gap-3 transition-opacity active:opacity-85"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0"
                        style={{
                          backgroundColor:
                            hit.kind === 'chapter' || hit.kind === 'table'
                              ? 'var(--accent-celadon-soft)'
                              : 'var(--accent-cinnabar-soft)',
                          color:
                            hit.kind === 'chapter' || hit.kind === 'table'
                              ? 'var(--accent-celadon)'
                              : 'var(--accent-cinnabar)',
                        }}
                      >
                        {hit.kindLabel}
                      </span>
                      <span className="font-serif font-bold text-sm truncate">{hit.title}</span>
                    </div>
                    <p
                      className="text-xs leading-relaxed line-clamp-2"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {hit.snippet.split(query.trim()).map((s, i) => (
                        <span key={i}>
                          {i > 0 && <mark>{query.trim()}</mark>}
                          {s}
                        </span>
                      ))}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--text-muted)' }} />
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
