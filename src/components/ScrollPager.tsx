import { ChevronDown, ChevronUp } from 'lucide-react';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface ScrollPagerProps {
  containerRef: React.RefObject<HTMLElement | null>;
  deps?: readonly unknown[];
  hidden?: boolean;
  bottomClassName?: string;
}

/**
 * 独立悬浮备用翻页按钮组件：
 * 将滚动边界状态完全隔离在本组件内部，滚动跨过顶部/底部阈值时绝不触发父级长列表或正文的 React 重渲染，
 * 并且采用 opacity / pointer-events 切换显隐，避免滚动过程中 DOM 挂载/卸载引起的掉帧卡顿。
 */
export function ScrollPager({
  containerRef,
  deps = [],
  hidden = false,
  bottomClassName = 'bottom-[calc(env(safe-area-inset-bottom,0px)+4.4rem)]',
}: ScrollPagerProps) {
  const scrollCtl = useAndroidSafeScroll(containerRef, deps);

  if (hidden || !scrollCtl.isOverflowing) return null;

  return (
    <div
      className={`fixed right-3 ${bottomClassName} z-20 flex flex-col gap-1.5 pointer-events-none`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={scrollCtl.pageUp}
        disabled={!scrollCtl.canScrollUp}
        tabIndex={scrollCtl.canScrollUp ? 0 : -1}
        aria-hidden={!scrollCtl.canScrollUp}
        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-opacity duration-150 ${
          scrollCtl.canScrollUp ? 'opacity-75 active:opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
        aria-label="向上翻页"
      >
        <ChevronUp className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={scrollCtl.pageDown}
        disabled={!scrollCtl.canScrollDown}
        tabIndex={scrollCtl.canScrollDown ? 0 : -1}
        aria-hidden={!scrollCtl.canScrollDown}
        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-opacity duration-150 ${
          scrollCtl.canScrollDown ? 'opacity-75 active:opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--accent-celadon)',
          border: '1px solid var(--border-subtle)',
        }}
        aria-label="向下翻页"
      >
        <ChevronDown className="w-4 h-4" />
      </button>
    </div>
  );
}
