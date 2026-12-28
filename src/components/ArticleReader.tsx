import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpenText, ChevronLeft, ChevronRight, Info, X } from 'lucide-react';
import type {
  Article,
  JumpTarget,
  Paragraph,
  ReaderSettings,
  TextSegment,
} from '../types/article';
import { countArticleAnnotations, countArticleChars } from '../utils/segmentBuilder';
import { buildParagraphPinyinMap } from '../utils/pinyinAnnotator';
import { readReaderSelection, type RawSelectionContext } from '../utils/translationMatcher';
import { ScrollPager } from './ScrollPager';

interface ArticleReaderProps {
  tapSelect: boolean;
  onExitSelect: () => void;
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
  tapSelect, onExitSelect,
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
  onJumpConsumed,
}: ArticleReaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const articleBodyRef = useRef<HTMLDivElement | null>(null);
  const [pulseParaId, setPulseParaId] = useState<string | null>(null);
  const [pulseSegId, setPulseSegId] = useState<string | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [nativeSelection, setNativeSelection] = useState<RawSelectionContext | null>(null);

  const activeScript = settings.scriptMode === 'tc' ? 'tc' : 'sc';

  // 开启注音时，预计算整篇文章每段每字的带声调拼音
  const articlePinyinMap = useMemo(() => {
    if (!settings.showPinyin) return null;
    const map = new Map<string, Map<string, ReturnType<typeof buildParagraphPinyinMap> extends Map<string, infer V> ? V : never>>();
    for (const para of article.paragraphs) {
      map.set(para.id, buildParagraphPinyinMap(para, activeScript));
    }
    return map;
  }, [article, activeScript, settings.showPinyin]);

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
    setNativeSelection(null);
  }, [article.id]);

  // 点选使用独立的正文坐标，系统撤销选区、滚动或打开菜单都不会丢失起点。
  const touchedLetter = useRef<string | undefined>(undefined);
  const [points, setPoints] = useState<number[]>([]);
  const letters = useMemo(() => tapSelect ? article.paragraphs.flatMap(p =>
    Array.from(p.segments.map(seg => seg[activeScript]).join('')).filter(ch => /\p{Script=Han}/u.test(ch))
      .map((ch, offset) => ({ch, offset, id: p.id}))) : [], [tapSelect, article, activeScript]);
  const first = Math.min(...points);
  const last = Math.max(...points);
  const start = letters[first];
  const end = letters[last];
  const pendingSelection: RawSelectionContext | null = !tapSelect ? nativeSelection : start && end ? {
    startParaId: start.id, endParaId: end.id,
    startCleanOffset: start.offset, endCleanOffset: end.offset + 1,
    selectedText: letters.slice(first, last + 1).map(item => item.ch).join(''),
  } : null;

  // 拖动选区时每帧只读一次，切换文章或排版后丢弃旧选区。
  useEffect(() => {
    let frame = 0;
    let clearTimer = 0;
    setNativeSelection(null);
    setPoints([]);
    const sel = window.getSelection();
    if (articleBodyRef.current?.contains(sel?.anchorNode ?? null)) sel?.removeAllRanges();
    if (tapSelect) return;
    const syncSelection = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const next = readReaderSelection(articleBodyRef.current);
        window.clearTimeout(clearTimer);
        // WebView 移动手柄时可能先报告空选区，稍等后再撤下译注按钮。
        if (!next) {
          clearTimer = window.setTimeout(() => setNativeSelection(null), 300);
          return;
        }
        setNativeSelection(prev =>
          prev?.startParaId === next?.startParaId && prev?.endParaId === next?.endParaId &&
          prev?.startCleanOffset === next?.startCleanOffset && prev?.endCleanOffset === next?.endCleanOffset &&
          prev?.selectedText === next?.selectedText ? prev : next);
      });
    };
    document.addEventListener('selectionchange', syncSelection);
    return () => {
      window.clearTimeout(clearTimer);
      cancelAnimationFrame(frame);
      document.removeEventListener('selectionchange', syncSelection);
    };
  }, [article.id, settings.scriptMode, settings.showPinyin, tapSelect]);

  const clearBrowserSelection = () => {
    setPoints([]);
    window.getSelection()?.removeAllRanges();
    setNativeSelection(null);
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
    onScrollSave(article.id, el.scrollTop);
  };

  // 选词浮条变化时复用正文，避免反复生成几千个注音节点。
  const paragraphs = useMemo(() => {
    let cursor = 0;
    const renderAnnotatedText = (paragraphId: string, seg: TextSegment, text: string) => {
      const chars = articlePinyinMap?.get(paragraphId)?.get(seg.id);
      if (!tapSelect && !chars) return text;
      return Array.from(text).map((ch, idx) => {
        const py = chars?.[idx]?.pinyin;
        const index = tapSelect && /\p{Script=Han}/u.test(ch) ? cursor++ : undefined;
        const marked = index !== undefined && index >= first && index <= last;
        const cls = marked ? 'tap-selected' : '';
        return py ? (
          <ruby key={idx} data-letter={index} className={'ygw-ruby ' + cls}>
            {ch}<rt data-pinyin={py} aria-label={py} />
          </ruby>
        ) : <span key={idx} data-letter={index} className={cls}>{ch}</span>;
      });
    };

    const renderSegments = (paragraph: Paragraph, script: 'sc' | 'tc') => {
      return paragraph.segments.map((seg) => {
        const text = script === 'tc' ? seg.tc : seg.sc;
        const isTerm = Boolean(seg.annotation);
        const isPulsedSeg = pulseParaId === paragraph.id && pulseSegId === seg.id;
        const key = `${article.id}:${paragraph.id}:${seg.id}`;
        const isSaved = savedKeys.has(key);
        const content = renderAnnotatedText(paragraph.id, seg, text);

        if (!isTerm) {
          return (
            <span key={`${seg.id}-${script}`} className={isPulsedSeg ? 'jump-highlight-pulse px-0.5' : undefined}>
              {content}
            </span>
          );
        }

        const tagClass =
          seg.annotation?.tag === '古今字'
            ? 'term-gujin'
            : seg.annotation?.tag === '通假字'
              ? 'term-tongjia'
              : seg.annotation?.tag === '异体字'
                ? 'term-yiti'
                : '';

        return (
          <span
            key={`${seg.id}-${script}`}
            onClick={tapSelect ? undefined : (e) => {
              const activeSel = window.getSelection();
              if (activeSel && !activeSel.isCollapsed && activeSel.toString().trim().length > 0) {
                return;
              }
              e.stopPropagation();
              onSelectSegment(paragraph, seg);
            }}
            className={[
              'term-btn',
              settings.showHighlights ? 'term-btn-marked' : '',
              settings.showHighlights ? tagClass : '',
              isPulsedSeg ? 'jump-highlight-pulse' : '',
            ].join(' ')}
            style={
              isSaved && settings.showHighlights && !tagClass
                ? { borderBottomColor: 'var(--accent-celadon)', borderBottomStyle: 'solid' }
                : undefined
            }
          >
            {/* 让文字本身可以作为拖选起点，键盘焦点交给无正文的查注按钮。 */}
            {!tapSelect && <button type="button" className="sr-only pointer-events-none" aria-label={`查注：${text}`} />}
            {content}
          </span>
        );
      });
    };

    return article.paragraphs.map(para => (
      <p key={para.id} id={`para-${para.id}`} data-para-block="true" data-para-id={para.id}
        className={`indent-[2em] px-1 py-0.5 transition-colors ${pulseParaId === para.id ? 'jump-highlight-pulse' : ''}`}>
        {renderSegments(para, activeScript)}
      </p>
    ));
  }, [article, activeScript, articlePinyinMap, settings.showHighlights, settings.showPinyin,
      pulseParaId, pulseSegId, savedKeys, onSelectSegment, tapSelect, first, last]);

  const fontSize = FONT_SIZE_MAP[settings.fontSize];
  const baseLineHeight = LINE_HEIGHT_MAP[settings.lineHeight];
  const lineHeight = settings.showPinyin ? Math.max(baseLineHeight + 0.35, 2.3) : baseLineHeight;
  const titleMain = settings.scriptMode === 'tc' ? article.titleTc : article.titleSc;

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
      className="flex-1 min-h-0 h-full overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top,0px)+3.5rem)] pb-[calc(env(safe-area-inset-bottom,0px)+6rem)]"
      style={{ paddingBottom: tapSelect ? '11rem' : undefined, WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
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
              卷{['一', '二', '三', '四', '五', '六', '七', '八', '九'][currentIdx] ?? currentIdx + 1}
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>{article.source}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-wider" style={{ color: 'var(--text-primary)' }}>
            {titleMain}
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
                  提示：轻点标注字词查考点详注 · 长按拖选查译，或点顶栏“选词”后依次点首尾两字
                </p>
              </>
            )}
          </div>

          {/* 特殊字异色高亮图例（简体保留原字规则） */}
          {settings.showHighlights && (
            <div
              className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl px-3 py-2 text-[11px] font-sans"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>特殊字色标：</span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--special-gujin)' }} />
                <span style={{ color: 'var(--special-gujin)' }}>古今字</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--special-tongjia)' }} />
                <span style={{ color: 'var(--special-tongjia)' }}>通假字</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--special-yiti)' }} />
                <span style={{ color: 'var(--special-yiti)' }}>异体字</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--accent-cinnabar)' }} />
                <span>其他重点词</span>
              </span>
              <span className="text-[10px] opacity-80">（简体正文已保留默写必留原字）</span>
            </div>
          )}
        </header>

        {/* 正文段落区 */}
        <div
          ref={articleBodyRef}
          className={tapSelect ? 'space-y-5 tap-select' : 'space-y-5'}
          onTouchStart={tapSelect ? e => {
            // Chromium 会把点击吸附到附近可交互的重点词。使用手指落点，但等 click 确认没有滚动。
            const touch = e.touches[0];
            const hit = document.elementFromPoint(touch.clientX, touch.clientY);
            touchedLetter.current = hit?.closest<HTMLElement>('[data-letter]')?.dataset.letter;
          } : undefined}
          onTouchCancel={() => { touchedLetter.current = undefined; }}
          onPointerDown={() => { touchedLetter.current = undefined; }}
          onClick={tapSelect ? e => {
            const index = touchedLetter.current ?? (e.target as Element).closest<HTMLElement>('[data-letter]')?.dataset.letter;
            touchedLetter.current = undefined;
            if (index !== undefined) setPoints(prev => prev.length === 1 ? [...prev, Number(index)] : [Number(index)]);
          } : undefined}
          style={{
            fontSize,
            lineHeight,
            letterSpacing: '0.03em',
          }}
        >
          {paragraphs}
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
      {tapSelect && (
        <div className="tap-guide" role="status">
          {points.length === 0 ? '点第一个字，可滑动翻页' : points.length === 1 ? '再点末字，或直接查单字' : '已选 ' + (last-first+1) + ' 字 · 点其他字重选'}
          <button onClick={onExitSelect}>退出</button>
        </div>
      )}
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
            onPointerDown={(e) => e.preventDefault()}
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
            onPointerDown={(e) => e.preventDefault()}
            onClick={clearBrowserSelection}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full opacity-75 hover:opacity-100"
            aria-label="取消选中"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 备用快速上下翻页微控钮（独立订阅滚动状态，避免触发正文重渲染） */}
      <ScrollPager
        containerRef={containerRef}
        deps={[
          article.id,
          settings.scriptMode,
          settings.showPinyin,
          settings.fontSize,
          settings.lineHeight,
          showIntro,
        ]}
        hidden={Boolean(pendingSelection) || tapSelect}
      />
    </div>
  );
}
