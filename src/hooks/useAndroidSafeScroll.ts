import { useCallback, useEffect, useRef, useState } from 'react';

export interface SafeScrollState {
  canScrollUp: boolean;
  canScrollDown: boolean;
  isOverflowing: boolean;
  pageDown: () => void;
  pageUp: () => void;
  scrollToBottom: () => void;
}

const INTERACTIVE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'OPTION']);

/**
 * 面向 OriginOS / ColorOS / HyperOS 等国产安卓 WebView 的非侵入式纵向滚动兼容 Hook：
 * 1. 不拦截全局触摸事件，仅监听绑定容器自身；
 * 2. 横向滑动手势（|dx| > |dy|）完全放行，不干扰正常纵向滚动；
 * 3. 输入控件与长按文本选区期间完全放手；
 * 4. 仅在探测到原生滚动失效（纵向拖动明显但 scrollTop 纹丝不动）时启用手势补偿，避免双重滚动；
 * 5. 提供备用翻页/直达底部能力，确保小屏或系统字体放大场景下始终可访问底部内容。
 */
export function useAndroidSafeScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  deps: readonly unknown[] = []
): SafeScrollState {
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const touchStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastY: 0,
    startScrollTop: 0,
    lockedAxis: null as 'x' | 'y' | null,
    nativeWorked: false,
    compensating: false,
  });

  const measure = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    setIsOverflowing(maxScroll > 12);
    setCanScrollUp(el.scrollTop > 12);
    setCanScrollDown(maxScroll - el.scrollTop > 12);
  }, [containerRef]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    measure();

    const onScroll = () => {
      if (touchStateRef.current.active && !touchStateRef.current.compensating) {
        if (Math.abs(el.scrollTop - touchStateRef.current.startScrollTop) >= 2) {
          touchStateRef.current.nativeWorked = true;
        }
      }
      measure();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target && (INTERACTIVE_TAGS.has(target.tagName) || target.isContentEditable)) {
        return;
      }
      // 忽略内部独立横向滚动条上的起点触摸
      if (target?.closest('[data-horizontal-scroll="true"]')) {
        return;
      }

      const touch = e.touches[0];
      touchStateRef.current = {
        active: true,
        startX: touch.clientX,
        startY: touch.clientY,
        lastY: touch.clientY,
        startScrollTop: el.scrollTop,
        lockedAxis: null,
        nativeWorked: false,
        compensating: false,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const st = touchStateRef.current;
      if (!st.active || e.touches.length !== 1) return;

      // 正在划选文本时绝不介入
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
        st.active = false;
        return;
      }

      const touch = e.touches[0];
      const totalDx = touch.clientX - st.startX;
      const totalDy = touch.clientY - st.startY;
      const deltaY = touch.clientY - st.lastY;
      st.lastY = touch.clientY;

      if (!st.lockedAxis) {
        if (Math.abs(totalDx) < 6 && Math.abs(totalDy) < 6) return;
        st.lockedAxis = Math.abs(totalDx) > Math.abs(totalDy) ? 'x' : 'y';
      }

      // 横向滑动绝不干预纵向滚动
      if (st.lockedAxis === 'x') return;

      // 原生滚动已经正常生效时立刻彻底放手，防止重复滚动
      if (st.nativeWorked) return;
      if (Math.abs(el.scrollTop - st.startScrollTop) >= 2 && !st.compensating) {
        st.nativeWorked = true;
        return;
      }

      // 仅当纵向拖动已超过 14px、目标方向仍有可滚空间、但原生 scrollTop 完全卡住时才补偿
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 2) return;

      const wantsDown = totalDy < -14 && el.scrollTop < maxScroll - 1;
      const wantsUp = totalDy > 14 && el.scrollTop > 1;

      if (st.compensating || wantsDown || wantsUp) {
        st.compensating = true;
        const nextTop = Math.max(0, Math.min(maxScroll, el.scrollTop - deltaY));
        el.scrollTop = nextTop;
        measure();
      }
    };

    const onTouchEnd = () => {
      touchStateRef.current.active = false;
      touchStateRef.current.compensating = false;
      measure();
    };

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);

    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [containerRef, measure, ...deps]);

  const pageDown = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientHeight * 0.72));
    el.scrollBy({ top: step, behavior: 'smooth' });
  }, [containerRef]);

  const pageUp = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientHeight * 0.72));
    el.scrollBy({ top: -step, behavior: 'smooth' });
  }, [containerRef]);

  const scrollToBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [containerRef]);

  return {
    canScrollUp,
    canScrollDown,
    isOverflowing,
    pageDown,
    pageUp,
    scrollToBottom,
  };
}
