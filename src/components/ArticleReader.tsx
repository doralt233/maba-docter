import { useEffect, useRef, useState } from 'react';
import { BookOpenText, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Info, X } from 'lucide-react';
import type {
  Article,
  JumpTarget,
  Paragraph,
  ReaderSettings,
  TextSegment,
} from '../types/article';
import { countArticleAnnotations, countArticleChars } from '../utils/segmentBuilder';
import { readReaderSelection, type RawSelectionContext } from '../utils/translationMatcher';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface ArticleReaderProps {
  article: Article;
  articles: Article[];
  settings: ReaderSettings;
  savedKeys: Set<string>;
  jumpTarget: JumpTarget | null;
  initialScrollTop: number;
  onSelectSegment: (paragraph: Paragraph, segment: TextSegment) => void;
  onRequestTranslate: (selection: RawSelectionContext) => void;
  onSelectArticle: (articleId: string) => void;
  onScrollSave: (articleId: string, scrollTop: number) => void;
  onChromeToggle: (collapsed: boolean) => void;
  onJumpConsumed: () => void;
}

const FONT_SIZE_MAP: Record<ReaderSettings['fontSize'], string> = {
  1: '16px',
  2: '18.5px',
  3: '21px',
  4: '24px',
};

const LINE_HEIGHT_MAP: Record<ReaderSettings['lineHeight'], number> = {
  compact: 1.75,
  normal: 2.05,
  relaxed: 2.35,
};

export function ArticleReader({
  article,
  articles,
  settings,
  savedKeys,
  jumpTarget,
  initialScrollTop,
  onSelectSegment,
  onRequestTranslate,
  onSelectArticle,
  onScrollSave,
  onChromeToggle,
  onJumpConsumed,
}: ArticleReaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const articleBodyRef = useRef<HTMLDivElement | null>(null);
  const lastScrollYRef = useRef(0);
  const [pulseParaId, setPulseParaId] = useState<string | null>(null);
  const [pulseSegId, setPulseSegId] = useState<string | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [pendingSelection, setPendingSelection] = useState<RawSelectionContext | null>(null);
  const scrollCtl = useAndroidSafeScroll(containerRef, [
    article.id,
    settings.scriptMode,
    settings.fontSize,
    settings.lineHeight,
    showIntro,
  ]);

  const currentIdx = articles.findIndex((a) => a.id === article.id);
  const prevArticle = currentIdx > 0 ? articles[currentIdx - 1] : null;
  const nextArticle = currentIdx < articles.length - 1 ? articles[currentIdx + 1] : null;

  const charCount = countArticleChars(article.paragraphs);
  const annoCount = countArticleAnnotations(article.paragraphs);

  // 切换文章后恢复上次阅读滚动位置（无跳转目标时）
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (jumpTarget && jumpTarget.articleId === article.id) return;
    el.scrollTop = initialScrollTop || 0;
    lastScrollYRef.current = el.scrollTop;
    setPendingSelection(null);
    onChromeToggle(false);
  }, [article.id]);

  // 监听用户在正文区的长按/划词选区变化（支持简体、繁体、对照与注音开启态）
  useEffect(() => {
    let timer: number | null = null;
    const syncSelection = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const ctx = readReaderSelection(articleBodyRef.current);
        setPendingSelection(ctx);
      }, 110);
    };

    document.addEventListener('selectionchange', syncSelection);
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('selectionchange', syncSelection);
    };
  }, [article.id, settings.scriptMode]);

  const clearBrowserSelection = () => {
    window.getSelection()?.removeAllRanges();
    setPendingSelection(null);
  };

  // 处理来自搜索或生词本的原句跳转与 2.5 秒脉冲高亮
  useEffect(() => {
    if (!jumpTarget || jumpTarget.articleId !== article.id) return;

    const timer = window.setTimeout(() => {
      const targetEl = document.getElementById(`para-${jumpTarget.paragraphId}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setPulseParaId(jumpTarget.paragraphId);
      setPulseSegId(jumpTarget.segmentId ?? null);
      onChromeToggle(false);
      onJumpConsumed();
    }, 80);

    const clearTimer = window.setTimeout(() => {
      setPulseParaId(null);
      setPulseSegId(null);
    }, 2650);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearTimer);
    };
  }, [jumpTarget, article.id]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const currentY = el.scrollTop;
    onScrollSave(article.id, currentY);

    const delta = currentY - lastScrollYRef.current;
    if (currentY < 48) {
      onChromeToggle(false);
    } else if (delta > 14) {
      onChromeToggle(true);
    } else if (delta < -14) {
      onChromeToggle(false);
    }
    lastScrollYRef.current = currentY;
  };

  const renderSegments = (paragraph: Paragraph, script: 'sc' | 'tc', isSubRow = false) => {
    return paragraph.segments.map((seg) => {
      const text = script === 'tc' ? seg.tc : seg.sc;
      const isTerm = Boolean(seg.annotation);
      const isPulsedSeg = pulseParaId === paragraph.id && pulseSegId === seg.id;
      const key = `${article.id}:${paragraph.id}:${seg.id}`;
      const isSaved = savedKeys.has(key);

      if (!isTerm) {
        return (
          <span key={`${seg.id}-${script}`} className={isPulsedSeg ? 'jump-highlight-pulse px-0.5' : undefined}>
            {text}
          </span>
        );
      }

      const content =
        settings.showPinyin && !isSubRow ? (
          <ruby className="ygw-ruby">
            {text}
            <rt>{seg.annotation!.pinyin}</rt>
          </ruby>
        ) : (
          text
        );

      return (
        <span
          key={`${seg.id}-${script}`}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            const activeSel = window.getSelection();
            if (activeSel && !activeSel.isCollapsed && activeSel.toString().trim().length > 0) {
              return;
            }
            e.stopPropagation();
            onSelectSegment(paragraph, seg);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectSegment(paragraph, seg);
            }
          }}
          className={[
            'term-btn',
            settings.showHighlights ? 'term-btn-marked' : '',
            isPulsedSeg ? 'jump-highlight-pulse' : '',
          ].join(' ')}
          style={
            isSaved && settings.showHighlights
              ? { borderBottomColor: 'var(--accent-celadon)', borderBottomStyle: 'solid' }
              : undefined
          }
        >
          {content}
        </span>
      );
    });
  };

  const fontSize = FONT_SIZE_MAP[settings.fontSize];
  const lineHeight = LINE_HEIGHT_MAP[settings.lineHeight];
  const titleMain = settings.scriptMode === 'tc' ? article.titleTc : article.titleSc;
  const titleSub = settings.scriptMode === 'parallel' && article.titleSc !== article.titleTc ? article.titleTc : null;

  const cleanPendingChars = pendingSelection
    ? Array.from(
        pendingSelection.selectedText.replace(/[\s，。、；：？！“”‘’「」『』（）《》〈〉—…·]/g, '')
      )
    : [];
  const selectionActionLabel =
    cleanPendingChars.length === 1
      ? `查「${cleanPendingChars[0]}」单字释义`
      : cleanPendingChars.length <= 5
        ? `查「${pendingSelection?.selectedText}」释义`
        : '查看选中句译文';

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      onClick={() => onChromeToggle(false)}
      className="flex-1 min-h-0 h-full overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top,0px)+3.5rem)] pb-[calc(env(safe-area-inset-bottom,0px)+6rem)]"
      style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
    >
      <article className="max-w-2xl mx-auto">
        {/* 卷首标题与题解 */}
        <header
          className="mt-3 mb-6 pb-5"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2 text-xs font-sans mb-2" style={{ color: 'var(--accent-cinnabar)' }}>
            <span
              className="px-2 py-0.5 rounded font-medium"
              style={{ backgroundColor: 'var(--accent-cinnabar-soft)' }}
            >
              卷{['一', '二', '三', '四', '五', '六'][currentIdx] ?? currentIdx + 1}
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>{article.source}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-wider" style={{ color: 'var(--text-primary)' }}>
            {titleMain}
            {titleSub && (
              <span className="ml-2 text-lg font-normal" style={{ color: 'var(--text-secondary)' }}>
                （{titleSub}）
              </span>
            )}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-sans" style={{ color: 'var(--text-secondary)' }}>
            <span>作者：{article.author}</span>
            <span>约 {charCount} 字</span>
            <span>重点词注 {annoCount} 处</span>
          </div>

          {/* 简介卡片 */}
          <div
            className="mt-3.5 rounded-xl px-3.5 py-2.5 text-xs font-sans leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowIntro((v) => !v);
              }}
              className="flex items-center justify-between w-full text-left font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" style={{ color: 'var(--accent-celadon)' }} />
                题解导读
              </span>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {showIntro ? '收起' : '展开'}
              </span>
            </button>
            {showIntro && (
              <>
                <p className="mt-1.5">{article.intro}</p>
                <p className="mt-2 pt-2 text-[11px]" style={{ borderTop: '1px dashed var(--border-subtle)', color: 'var(--text-muted)' }}>
                  提示：轻点虚线字词查考点详注 · 长按划选单个字查字义，划选任意句查白话译文
                </p>
              </>
            )}
          </div>
        </header>

        {/* 正文段落区 */}
        <div
          ref={articleBodyRef}
          className="space-y-5"
          style={{
            fontSize,
            lineHeight,
            letterSpacing: '0.03em',
          }}
        >
          {article.paragraphs.map((para) => {
            const isParaPulsed = pulseParaId === para.id;

            if (settings.scriptMode === 'parallel') {
              const topScript = settings.parallelOrder === 'tc-sc' ? 'tc' : 'sc';
              const bottomScript = settings.parallelOrder === 'tc-sc' ? 'sc' : 'tc';

              return (
                <section
                  key={para.id}
                  id={`para-${para.id}`}
                  className={`rounded-xl overflow-hidden transition-colors ${isParaPulsed ? 'jump-highlight-pulse' : ''}`}
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  <div
                    className="px-3.5 py-3"
                    data-para-block="true"
                    data-para-id={para.id}
                  >
                    <span
                      data-ignore-selection="true"
                      className="inline-block mr-2 px-1.5 py-0.5 rounded text-[11px] font-sans align-middle select-none"
                      style={{
                        backgroundColor: 'var(--accent-cinnabar-soft)',
                        color: 'var(--accent-cinnabar)',
                        lineHeight: 1.2,
                      }}
                    >
                      {topScript === 'tc' ? '繁' : '简'}
                    </span>
                    {renderSegments(para, topScript, false)}
                  </div>
                  <div
                    className="px-3.5 py-3"
                    data-para-block="true"
                    data-para-id={para.id}
                    style={{
                      backgroundColor: 'var(--bg-parallel-sub)',
                      borderTop: '1px dashed var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span
                      data-ignore-selection="true"
                      className="inline-block mr-2 px-1.5 py-0.5 rounded text-[11px] font-sans align-middle select-none"
                      style={{
                        backgroundColor: 'var(--accent-celadon-soft)',
                        color: 'var(--accent-celadon)',
                        lineHeight: 1.2,
                      }}
                    >
                      {bottomScript === 'tc' ? '繁' : '简'}
                    </span>
                    {renderSegments(para, bottomScript, true)}
                  </div>
                </section>
              );
            }

            const activeScript = settings.scriptMode === 'tc' ? 'tc' : 'sc';

            return (
              <p
                key={para.id}
                id={`para-${para.id}`}
                data-para-block="true"
                data-para-id={para.id}
                className={`indent-[2em] px-1 py-0.5 transition-colors ${isParaPulsed ? 'jump-highlight-pulse' : ''}`}
              >
                {renderSegments(para, activeScript, false)}
              </p>
            );
          })}
        </div>

        {/* 篇末翻篇导航 */}
        <footer
          className="mt-10 pt-5 grid grid-cols-2 gap-3 font-sans"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          {prevArticle ? (
            <button
              type="button"
              onClick={() => onSelectArticle(prevArticle.id)}
              className="flex items-center gap-2 p-3 rounded-xl text-left transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <ChevronLeft className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-cinnabar)' }} />
              <div className="min-w-0">
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>上一篇</div>
                <div className="text-sm font-medium truncate">
                  {settings.scriptMode === 'tc' ? prevArticle.titleTc : prevArticle.titleSc}
                </div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextArticle ? (
            <button
              type="button"
              onClick={() => onSelectArticle(nextArticle.id)}
              className="flex items-center justify-end gap-2 p-3 rounded-xl text-right transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="min-w-0">
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>下一篇</div>
                <div className="text-sm font-medium truncate">
                  {settings.scriptMode === 'tc' ? nextArticle.titleTc : nextArticle.titleSc}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-cinnabar)' }} />
            </button>
          ) : (
            <div />
          )}
        </footer>
      </article>

      {/* 划词选中后浮现的底部“查看译文”单手操作胶囊 */}
      {pendingSelection && (
        <div
          className="selection-float-bar fixed left-1/2 bottom-[calc(env(safe-area-inset-bottom,0px)+4.5rem)] z-40 flex items-center gap-1 rounded-full p-1 shadow-xl font-sans"
          style={{
            backgroundColor: '#2C2A29',
            color: '#FAF7F0',
            border: '1px solid rgba(250, 247, 240, 0.16)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const snapshot = pendingSelection;
              clearBrowserSelection();
              onRequestTranslate(snapshot);
            }}
            className="inline-flex items-center gap-1.5 pl-3.5 pr-3 h-9 rounded-full text-xs font-medium whitespace-nowrap active:scale-95 transition-transform"
            style={{
              backgroundColor: '#B83B2A',
              color: '#FAF7F0',
            }}
          >
            <BookOpenText className="w-3.5 h-3.5" />
            <span>{selectionActionLabel}</span>
            {cleanPendingChars.length > 5 && (
              <span className="opacity-80 text-[11px]">
                ({pendingSelection.selectedText.slice(0, 7)}…)
              </span>
            )}
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clearBrowserSelection}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full opacity-75 hover:opacity-100"
            aria-label="取消选中"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 备用快速上下翻页微控钮（保障任何国产定制 ROM 均可稳定访问底部） */}
      {scrollCtl.isOverflowing && !pendingSelection && (
        <div
          className="fixed right-3 bottom-[calc(env(safe-area-inset-bottom,0px)+4.4rem)] z-20 flex flex-col gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {scrollCtl.canScrollUp && (
            <button
              type="button"
              onClick={scrollCtl.pageUp}
              className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm opacity-75 active:opacity-100"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
              aria-label="向上翻页"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          )}
          {scrollCtl.canScrollDown && (
            <button
              type="button"
              onClick={scrollCtl.pageDown}
              className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm opacity-75 active:opacity-100"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--accent-celadon)',
                border: '1px solid var(--border-subtle)',
              }}
              aria-label="向下翻页"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
