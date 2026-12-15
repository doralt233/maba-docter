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
// 显著大于安卓系统原生 touch slop（8~24px），确保正常滑动绝不误触发 JS 介入打断原生惯性
const FALLBACK_MIN_DRAG_PX = 56;
const FALLBACK_MIN_WAIT_MS = 140;

/**
 * 面向 OriginOS / ColorOS / HyperOS 等国产安卓 WebView 的零干扰纵向滚动兼容 Hook：
 * 1. 正常情况下 100% 交由浏览器原生合成器线程滚动与惯性 Fling，绝不写入 scrollTop 打断手势；
 * 2. 缓存容器可滚高度，滚动期间采用 rAF 合批读取，仅在边界按钮显隐真正变化时更新 React 状态，避免每帧回流重渲染；
 * 3. 横向滑动手势、输入控件与长按划词期间完全放手；
 * 4. 仅在探测到原生滚动彻底失效（大幅纵向拖动 >= 56px 且 >= 140ms 后 scroll 事件零触发且 scrollTop 纹丝不动）时才启动带惯性减速的手势补偿；
 * 5. 提供备用翻页/直达底部能力，保障任何小屏或大字号均可稳定访问底部。
 */
export function useAndroidSafeScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  deps: readonly unknown[] = [],
  trackBounds = true
): SafeScrollState {
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const boundsRef = useRef({
    maxScroll: 0,
    isOverflowing: false,
    canScrollUp: false,
    canScrollDown: false,
  });

  const touchStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    startTime: 0,
    startScrollTop: 0,
    velocityY: 0,
    lockedAxis: null as 'x' | 'y' | null,
    nativeWorked: false,
    compensating: false,
  });

  const momentumRafRef = useRef<number>(0);

  const syncFlagsFromScrollTop = useCallback(
    (scrollTop: number, maxScroll: number) => {
      const cur = boundsRef.current;
      cur.maxScroll = maxScroll;
      if (!trackBounds) return;
      const nextOverflow = maxScroll > 16;
      const nextUp = scrollTop > 24;
      const nextDown = maxScroll - scrollTop > 24;

      if (cur.isOverflowing !== nextOverflow) {
        cur.isOverflowing = nextOverflow;
        setIsOverflowing(nextOverflow);
      }
      if (cur.canScrollUp !== nextUp) {
        cur.canScrollUp = nextUp;
        setCanScrollUp(nextUp);
      }
      if (cur.canScrollDown !== nextDown) {
        cur.canScrollDown = nextDown;
        setCanScrollDown(nextDown);
      }
    },
    [trackBounds]
  );

  const measureGeometry = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    syncFlagsFromScrollTop(el.scrollTop, maxScroll);
  }, [containerRef, syncFlagsFromScrollTop]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let scrollRaf = 0;
    let resizeRaf = 0;

    const cancelMomentum = () => {
      if (momentumRafRef.current) {
        cancelAnimationFrame(momentumRafRef.current);
        momentumRafRef.current = 0;
      }
    };

    const scheduleGeometryMeasure = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        measureGeometry();
      });
    };

    measureGeometry();

    // 滚动事件仅做轻量 rAF 边界检查，不读取 scrollHeight/clientHeight 避免强制同步回流
    const onScroll = () => {
      const st = touchStateRef.current;
      if (st.active && !st.compensating) {
        st.nativeWorked = true;
      }
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const maxScroll = boundsRef.current.maxScroll;
        syncFlagsFromScrollTop(el.scrollTop, maxScroll);
      });
    };

    const onTouchStart = (e: TouchEvent) => {
      cancelMomentum();
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target && (INTERACTIVE_TAGS.has(target.tagName) || target.isContentEditable)) {
        return;
      }
      if (target?.closest('[data-horizontal-scroll="true"]')) {
        return;
      }

      const touch = e.touches[0];
      const now = performance.now();
      touchStateRef.current = {
        active: true,
        startX: touch.clientX,
        startY: touch.clientY,
        lastY: touch.clientY,
        lastTime: now,
        startTime: now,
        startScrollTop: el.scrollTop,
        velocityY: 0,
        lockedAxis: null,
        nativeWorked: false,
        compensating: false,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const st = touchStateRef.current;
      if (!st.active || st.nativeWorked || e.touches.length !== 1) return;

      // 正在划选文本时绝不介入
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
        st.active = false;
        return;
      }

      const touch = e.touches[0];
      const now = performance.now();
      const totalDx = touch.clientX - st.startX;
      const totalDy = touch.clientY - st.startY;
      const deltaY = touch.clientY - st.lastY;
      const dt = Math.max(1, now - st.lastTime);
      st.lastY = touch.clientY;
      st.lastTime = now;

      if (!st.lockedAxis) {
        if (Math.abs(totalDx) < 10 && Math.abs(totalDy) < 10) return;
        st.lockedAxis = Math.abs(totalDx) > Math.abs(totalDy) ? 'x' : 'y';
      }

      if (st.lockedAxis === 'x') return;

      // 只要原生滚动有丝毫位移，立刻彻底放手给系统合成器
      if (!st.compensating && Math.abs(el.scrollTop - st.startScrollTop) >= 1) {
        st.nativeWorked = true;
        return;
      }

      // 仅当大幅拖动且耗时足够长，但原生滚动完全未响应时，才启用兜底手势补偿
      if (!st.compensating) {
        if (Math.abs(totalDy) < FALLBACK_MIN_DRAG_PX || now - st.startTime < FALLBACK_MIN_WAIT_MS) {
          return;
        }
        const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
        boundsRef.current.maxScroll = maxScroll;
        if (maxScroll <= 2) return;
        const wantsDown = totalDy < 0 && el.scrollTop < maxScroll - 1;
        const wantsUp = totalDy > 0 && el.scrollTop > 1;
        if (!wantsDown && !wantsUp) return;
        st.compensating = true;
      }

      // 兜底补偿模式：按实际拖动量平滑跟手，并记录瞬时速度用于松手惯性
      const maxScroll = boundsRef.current.maxScroll;
      st.velocityY = -deltaY / dt;
      const nextTop = Math.max(0, Math.min(maxScroll, el.scrollTop - deltaY));
      el.scrollTop = nextTop;
    };

    const onTouchEnd = () => {
      const st = touchStateRef.current;
      const wasCompensating = st.compensating;
      let v = st.velocityY;
      st.active = false;
      st.compensating = false;

      // 仅在兜底补偿生效时提供平滑惯性减速，避免一松手就戛然而止
      if (wasCompensating && Math.abs(v) > 0.15) {
        let prevTime = performance.now();
        const step = (now: number) => {
          const dt = Math.min(32, Math.max(1, now - prevTime));
          prevTime = now;
          const maxScroll = boundsRef.current.maxScroll;
          const nextTop = Math.max(0, Math.min(maxScroll, el.scrollTop + v * dt));
          el.scrollTop = nextTop;
          v *= Math.pow(0.95, dt / 16);
          if (Math.abs(v) > 0.05 && nextTop > 0 && nextTop < maxScroll) {
            momentumRafRef.current = requestAnimationFrame(step);
          } else {
            momentumRafRef.current = 0;
            syncFlagsFromScrollTop(el.scrollTop, maxScroll);
          }
        };
        momentumRafRef.current = requestAnimationFrame(step);
      } else {
        scheduleGeometryMeasure();
      }
    };

    const ro = new ResizeObserver(scheduleGeometryMeasure);
    ro.observe(el);

    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      cancelMomentum();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [containerRef, measureGeometry, syncFlagsFromScrollTop]);

  // 内容依赖变化时只刷新可滚高度测量，不反复拆装事件监听器与 ResizeObserver
  useEffect(() => {
    const raf = requestAnimationFrame(() => measureGeometry());
    return () => cancelAnimationFrame(raf);
  }, [measureGeometry, ...deps]);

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
