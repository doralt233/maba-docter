import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { ThemeMode } from '../types/article';

const THEME_BAR_CONFIG: Record<ThemeMode, { color: string; style: Style }> = {
  xuan: { color: '#FAF7F0', style: Style.Light },
  white: { color: '#FFFFFF', style: Style.Light },
  dark: { color: '#1A1A1A', style: Style.Dark },
};

/**
 * 动态同步安卓系统状态栏背景色与图标深浅，以及 HTML meta theme-color
 */
export async function syncStatusBarTheme(theme: ThemeMode): Promise<void> {
  const cfg = THEME_BAR_CONFIG[theme];

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', cfg.color);
  }

  if (!Capacitor.isNativePlatform()) return;

  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: cfg.color });
    await StatusBar.setStyle({ style: cfg.style });
  } catch {
    // 某些设备不支持全部 StatusBar API 时静默降级
  }
}

/**
 * 注册安卓物理/手势返回键监听器，返回清理函数
 */
export function registerAndroidBackHandler(onBack: () => void): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  const listenerPromise = App.addListener('backButton', () => {
    onBack();
  });

  return () => {
    listenerPromise.then((handle) => handle.remove()).catch(() => {});
  };
}

export async function exitNativeApp(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await App.exitApp();
  } catch {
    // ignore
  }
}
