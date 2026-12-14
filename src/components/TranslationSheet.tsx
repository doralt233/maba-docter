import { useEffect, useRef, useState } from 'react';
import { BookOpenText, ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react';
import type { SelectionTranslationResult } from '../types/translation';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface TranslationSheetProps {
  result: SelectionTranslationResult | null;
  articleTitle: string;
  onClose: () => void;
}

const MODE_TITLE: Record<SelectionTranslationResult['mode'], string> = {
  char: '单字释义',
  phrase: '词组释义',
  clause: '句读对照',
  multi: '逐句白话译文',
};

export function TranslationSheet({
  result,
  articleTitle,
  onClose,
}: TranslationSheetProps) {
  const [showOptionalContext, setShowOptionalContext] = useState(false);
  const [showFullParagraph, setShowFullParagraph] = useState(false);
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scrollCtl = useAndroidSafeScroll(scrollRef, [
    result,
    showOptionalContext,
    showFullParagraph,
  ]);

  useEffect(() => {
    setShowOptionalContext(false);
    setShowFullParagraph(false);
    setDragY(0);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [result]);

  if (!result) return null;

  const matchedKeySet = new Set(
    result.contextSentences
      .filter((m) => m.isMatched)
      .map((m) => `${m.paragraphId}:${m.sentenceIndex}`)
  );

  // 仅在顶部拖动手柄区监听下拉关闭，绝不在正文滚动区拦截触摸
  const handleHeaderTouchStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY;
  };

  const handleHeaderTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0) setDragY(delta);
  };

  const handleHeaderTouchEnd = () => {
    if (dragY > 80) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
    startYRef.current = null;
  };

  const shouldRenderContextSection =
    result.mode !== 'multi' && (result.needsContext || showOptionalContext);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="选中内容译注"
    >
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />

      <div
        className="relative w-full max-w-2xl rounded-t-2xl pt-3 shadow-2xl flex flex-col max-h-[85vh] transition-transform duration-150"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-subtle)',
          transform: `translateY(${dragY}px)`,
        }}
      >
        {/* 顶部固定手柄与标题栏（下拉关闭仅限此区域） */}
        <div
          className="px-5 pb-3 shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)', touchAction: 'none' }}
          onTouchStart={handleHeaderTouchStart}
          onTouchMove={handleHeaderTouchMove}
          onTouchEnd={handleHeaderTouchEnd}
        >
          <div className="flex justify-center pb-2.5">
            <div
              className="w-10 h-1 rounded-full"
              style={{ backgroundColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-flex items-center justify-center w-6 h-6 rounded-md shrink-0"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                }}
              >
                <BookOpenText className="w-3.5 h-3.5" />
              </span>
              <span className="font-semibold text-[15px] truncate" style={{ color: 'var(--text-primary)' }}>
                {MODE_TITLE[result.mode]}
              </span>
              <span className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                《{articleTitle}》
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full shrink-0"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="关闭译文"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 唯一主纵向滚动区（min-h-0 + overflow-y-auto + 兼容补偿） */}
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4"
          style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
        >
          {/* 模式 1 / 2：单字或词组直出释义卡片 */}
          {(result.mode === 'char' || result.mode === 'phrase') && result.direct && (
            <div
              className="rounded-xl p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-serif font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
                  {result.direct.termSc}
                </span>
                {result.direct.termTc && (
                  <span
                    className="text-sm px-2 py-0.5 rounded font-serif"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    繁：{result.direct.termTc}
                  </span>
                )}
                {result.direct.pinyin && (
                  <span className="text-sm font-medium" style={{ color: 'var(--accent-celadon)' }}>
                    {result.direct.pinyin}
                  </span>
                )}
                <span
                  className="px-2 py-0.5 rounded text-[11px] font-medium"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar-soft)',
                    color: 'var(--accent-cinnabar)',
                  }}
                >
                  {result.direct.badge}
                </span>
              </div>

              {/* 主释义（文中义）与其他释义严格分离，左右/双区清晰陈列，绝不混写 */}
              <div
                className={
                  result.direct.otherMeanings && result.direct.otherMeanings.length > 0
                    ? 'grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch'
                    : ''
                }
              >
                <div
                  className={
                    result.direct.otherMeanings && result.direct.otherMeanings.length > 0
                      ? 'sm:col-span-7 rounded-lg p-3 space-y-1'
                      : 'space-y-1'
                  }
                  style={
                    result.direct.otherMeanings && result.direct.otherMeanings.length > 0
                      ? {
                          backgroundColor: 'var(--bg-elevated)',
                          borderLeft: '3px solid var(--accent-cinnabar)',
                        }
                      : undefined
                  }
                >
                  <div
                    className="text-[11px] font-semibold tracking-wide"
                    style={{ color: 'var(--accent-cinnabar)' }}
                  >
                    {result.direct.badge.startsWith('常见义') ? '字典参考，须结合原句' : '释义'}
                  </div>
                  <p
                    className="text-[16px] leading-relaxed font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {result.direct.meaning}
                  </p>
                </div>

                {result.direct.otherMeanings && result.direct.otherMeanings.length > 0 && (
                  <aside
                    className="sm:col-span-5 rounded-lg p-3 space-y-1.5"
                    style={{
                      backgroundColor: 'var(--bg-parallel-sub)',
                      border: '1px dashed var(--border-subtle)',
                    }}
                  >
                    <div
                      className="text-[11px] font-medium"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      其他义项参考
                    </div>
                    <ul className="space-y-1">
                      {result.direct.otherMeanings.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-xs leading-relaxed flex items-start gap-1.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span
                            className="shrink-0 text-[10px] mt-0.5"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {idx + 1}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>
                )}
              </div>

              {result.direct.detail && (
                <p
                  className="text-xs leading-relaxed pt-2"
                  style={{
                    color: 'var(--text-secondary)',
                    borderTop: '1px dashed var(--border-subtle)',
                  }}
                >
                  {result.direct.detail}
                </p>
              )}

              {/* 若该字属于某个复合词内部，展示所属整词注解 */}
              {result.direct.parentTerm && (
                <div
                  className="rounded-lg p-3 space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderLeft: '3px solid var(--accent-cinnabar)',
                  }}
                >
                  <div className="text-[11px] font-medium" style={{ color: 'var(--accent-cinnabar)' }}>
                    所属重点词：{result.direct.parentTerm.sc}
                    {result.direct.parentTerm.tc !== result.direct.parentTerm.sc
                      ? `（${result.direct.parentTerm.tc}）`
                      : ''}{' '}
                    · {result.direct.parentTerm.annotation.pinyin}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {result.direct.parentTerm.annotation.meaning}
                  </p>
                </div>
              )}

              {/* 语境短语逐字拆解 */}
              {result.direct.charBreakdown && result.direct.charBreakdown.length > 0 && (
                <div
                  className="pt-2.5 space-y-1.5"
                  style={{ borderTop: '1px dashed var(--border-subtle)' }}
                >
                  <div className="text-[11px] font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                    逐字义项拆解
                  </div>
                  <div className="space-y-1">
                    {result.direct.charBreakdown.map((item, idx) => (
                      <div key={`${item.char}-${idx}`} className="text-xs leading-relaxed">
                        <span className="font-serif font-bold mr-1" style={{ color: 'var(--text-primary)' }}>
                          {item.char}
                        </span>
                        <span className="mr-1.5" style={{ color: 'var(--accent-celadon)' }}>
                          {item.pinyin ? '[' + item.pinyin + ']' : ''}
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>{item.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 模式 3：单句/分句精准直译卡片 */}
          {result.mode === 'clause' && result.clausePair && (
            <div
              className="rounded-xl p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold" style={{ color: 'var(--accent-cinnabar)' }}>
                  {result.clausePair.exact ? '选中内容译文' : '所在整句译文'}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>
                  第 {result.clausePair.paragraphIndex + 1} 段
                </span>
              </div>
              <p
                className="text-[14.5px] font-serif leading-relaxed pb-2.5"
                style={{
                  color: 'var(--text-secondary)',
                  borderBottom: '1px dashed var(--border-subtle)',
                }}
              >
                {result.clausePair.srcSc}
              </p>
              <p
                className="text-[16px] leading-[1.8] font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                {result.clausePair.zh}
              </p>
            </div>
          )}

          {/* 模式 4：跨多句/跨段逐句对照 */}
          {result.mode === 'multi' && (
            <div className="space-y-3">
              {result.contextSentences.map((item) => (
                <div
                  key={`${item.paragraphId}-${item.sentenceIndex}`}
                  className="rounded-xl p-3.5 space-y-2"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    第 {item.paragraphIndex + 1} 段 · 第 {item.sentenceIndex + 1} 句
                  </div>
                  <p
                    className="text-[14px] font-serif leading-relaxed pb-2"
                    style={{
                      color: 'var(--text-secondary)',
                      borderBottom: '1px dashed var(--border-subtle)',
                    }}
                  >
                    {item.srcSc}
                  </p>
                  <p className="text-[15.5px] leading-[1.8]" style={{ color: 'var(--text-primary)' }}>
                    {item.zh}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* 上下文理解翻译区：仅当该字/句无法脱离语境单独解释时自动呈现；否则保持精简可按需点开 */}
          {shouldRenderContextSection && result.contextSentences.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>上下文理解翻译</span>
              </div>
              {result.contextReason && (
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {result.contextReason}
                </p>
              )}

              {result.contextSentences.map((item) => (
                <div
                  key={`ctx-${item.paragraphId}-${item.sentenceIndex}`}
                  className="rounded-xl p-3.5 space-y-1.5"
                  style={{
                    backgroundColor: item.isMatched
                      ? 'var(--accent-celadon-soft)'
                      : 'var(--bg-surface)',
                    border: item.isMatched
                      ? '1px solid var(--accent-celadon)'
                      : '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {item.isMatched ? '所在原句' : '上文衔接'} · 第 {item.paragraphIndex + 1} 段
                  </div>
                  <p className="text-[13.5px] font-serif leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.srcSc}
                  </p>
                  <p className="text-[15px] leading-[1.75]" style={{ color: 'var(--text-primary)' }}>
                    {item.zh}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* 对于已独立释义清晰的字/句，提供安静的按需展开入口 */}
          {result.mode !== 'multi' && !result.needsContext && !showOptionalContext && (
            <button
              type="button"
              onClick={() => setShowOptionalContext(true)}
              className="w-full flex items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <ChevronDown className="w-3.5 h-3.5" />
              <span>查看所在句上下文译文</span>
            </button>
          )}

          {/* 展开整段完整对照 */}
          {showFullParagraph && (
            <div className="space-y-3 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              {result.involvedParagraphs.map((para) => (
                <div key={para.paragraphId} className="space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                    第 {para.paragraphIndex + 1} 段 · 整段逐句对照
                  </div>
                  {para.sentences.map((sent, sIdx) => {
                    const isHit = matchedKeySet.has(`${para.paragraphId}:${sIdx}`);
                    return (
                      <div
                        key={sIdx}
                        className="rounded-xl p-3 space-y-1.5"
                        style={{
                          backgroundColor: isHit ? 'var(--accent-cinnabar-soft)' : 'var(--bg-surface)',
                          border: isHit
                            ? '1px solid var(--accent-cinnabar)'
                            : '1px solid var(--border-subtle)',
                        }}
                      >
                        <p className="text-[13.5px] font-serif leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {sent.src}
                        </p>
                        <p className="text-[15px] leading-[1.75]" style={{ color: 'var(--text-primary)' }}>
                          {sent.zh}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowFullParagraph((v) => !v)}
            className="w-full flex items-center justify-center gap-1.5 h-10 rounded-xl text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--accent-celadon)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {showFullParagraph ? (
              <>
                <ChevronUp className="w-4 h-4" />
                <span>收起整段完整译文</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>展开所在整段完整译文</span>
              </>
            )}
          </button>
        </div>

        {/* 底部固定操作栏：溢出时提供备用翻页按钮，确保任何安卓机都能滑到底 */}
        <div
          className="safe-bottom shrink-0 px-5 py-2.5 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-1.5">
            {scrollCtl.isOverflowing && (
              <>
                <button
                  type="button"
                  onClick={scrollCtl.pageUp}
                  disabled={!scrollCtl.canScrollUp}
                  className="px-2.5 h-9 rounded-lg text-xs font-medium inline-flex items-center gap-1 disabled:opacity-35"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>上翻</span>
                </button>
                <button
                  type="button"
                  onClick={scrollCtl.pageDown}
                  disabled={!scrollCtl.canScrollDown}
                  className="px-2.5 h-9 rounded-lg text-xs font-medium inline-flex items-center gap-1 disabled:opacity-35"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-celadon)' }}
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>下翻</span>
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 h-9 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-cinnabar)', color: '#FAF7F0' }}
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
}
