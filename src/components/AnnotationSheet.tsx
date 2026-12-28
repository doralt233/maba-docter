import { useRef, useState } from 'react';
import { Bookmark, BookmarkCheck, ChevronDown, ChevronUp, X } from 'lucide-react';
import type { TextSegment } from '../types/article';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface AnnotationSheetProps {
  segment: TextSegment | null;
  articleTitle: string;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: () => void;
}

export function AnnotationSheet({
  segment,
  articleTitle,
  isSaved,
  onClose,
  onToggleSave,
}: AnnotationSheetProps) {
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollCtl = useAndroidSafeScroll(scrollRef, [segment]);

  if (!segment || !segment.annotation) return null;

  const { annotation } = segment;

  // 仅顶部拖动手柄区响应下拉手势，避免拦截正文滚动
  const handleTouchStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0) setDragY(delta);
  };

  const handleTouchEnd = () => {
    if (dragY > 80) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
    startYRef.current = null;
  };

  const showBothScripts = segment.sc !== segment.tc;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="字词注释"
    >
      <div className="absolute inset-0 bg-black/45 transition-opacity" onClick={onClose} />

      <div
        className="relative w-full max-w-2xl rounded-t-2xl pt-3 shadow-2xl flex flex-col max-h-[82vh] transition-transform duration-150"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-subtle)',
          transform: `translateY(${dragY}px)`,
        }}
      >
        {/* 顶部固定区（仅此处监听下拉关闭） */}
        <div
          className="px-5 pb-3 shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)', touchAction: 'none' }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex justify-center pb-2.5">
            <div
              className="w-10 h-1 rounded-full"
              style={{ backgroundColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
                  {segment.sc}
                </span>
                {showBothScripts && (
                  <span
                    className="text-lg font-medium px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    繁：{segment.tc}
                  </span>
                )}
                <span
                  className="text-sm font-sans font-medium"
                  style={{ color: 'var(--accent-celadon)' }}
                >
                  {annotation.pinyin}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-2 font-sans">
                {annotation.tag && (
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                    style={
                      annotation.tag === '古今字'
                        ? { backgroundColor: 'var(--special-gujin-soft)', color: 'var(--special-gujin)' }
                        : annotation.tag === '通假字'
                          ? { backgroundColor: 'var(--special-tongjia-soft)', color: 'var(--special-tongjia)' }
                          : annotation.tag === '异体字'
                            ? { backgroundColor: 'var(--special-yiti-soft)', color: 'var(--special-yiti)' }
                            : { backgroundColor: 'var(--accent-cinnabar-soft)', color: 'var(--accent-cinnabar)' }
                    }
                  >
                    {annotation.tag}
                  </span>
                )}
                {(annotation.tag === '古今字' || annotation.tag === '通假字' || annotation.tag === '异体字') && (
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                  >
                    默写保留原字
                  </span>
                )}
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  出自《{articleTitle}》
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 -mr-1 -mt-1 rounded-full shrink-0"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="关闭注释"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 唯一主纵向滚动区 */}
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto px-5 py-4"
          style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
        >
          <div
            className="p-3.5 rounded-xl space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div>
              <div className="text-xs font-sans font-semibold mb-1" style={{ color: 'var(--accent-cinnabar)' }}>
                精简释义
              </div>
              <p className="text-[16px] leading-relaxed font-medium" style={{ color: 'var(--text-primary)' }}>
                {annotation.meaning}
              </p>
            </div>

            {annotation.detail && (
              <div className="pt-2.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <div className="text-xs font-sans font-semibold mb-1" style={{ color: 'var(--accent-celadon)' }}>
                  语境详注
                </div>
                <p className="text-[14px] leading-relaxed font-sans" style={{ color: 'var(--text-secondary)' }}>
                  {annotation.detail}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 底部固定操作栏 */}
        <div
          className="safe-bottom shrink-0 px-5 py-3 flex items-center gap-2 font-sans"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {scrollCtl.isOverflowing && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={scrollCtl.pageUp}
                disabled={!scrollCtl.canScrollUp}
                className="w-9 h-11 rounded-xl flex items-center justify-center disabled:opacity-35"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                aria-label="向上滚动"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={scrollCtl.pageDown}
                disabled={!scrollCtl.canScrollDown}
                className="w-9 h-11 rounded-xl flex items-center justify-center disabled:opacity-35"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-celadon)' }}
                aria-label="向下滚动"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSave}
            className="flex-1 inline-flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-medium transition-colors"
            style={{
              backgroundColor: isSaved ? 'var(--accent-celadon-soft)' : 'var(--accent-cinnabar)',
              color: isSaved ? 'var(--accent-celadon)' : '#FAF7F0',
              border: isSaved ? '1px solid var(--accent-celadon)' : 'none',
            }}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>已收藏 · 移出生词本</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span>加入生词本</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
