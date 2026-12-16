import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export const APP_VERSION = 'v1.1.2';
export const GITHUB_REPO = 'doralt233/maba-docter';
export const GITHUB_RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases`;
export const GITHUB_RAW_VERSION_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/main/version.json`;
export const GITHUB_CDN_VERSION_URL = `https://cdn.jsdelivr.net/gh/${GITHUB_REPO}@main/version.json`;
export const GITHUB_LATEST_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

const SKIPPED_VERSION_KEY = 'yiguwen_skipped_update_version_v1';
const LAST_AUTO_CHECK_KEY = 'yiguwen_last_auto_update_check_v1';
const AUTO_CHECK_COOLDOWN_MS = 6 * 60 * 60 * 1000; // 自动检测 6 小时冷却

export interface ReleaseInfo {
  version: string;
  name: string;
  body: string;
  htmlUrl: string;
  apkUrl?: string;
  apkName?: string;
  apkSizeBytes?: number;
  publishedAt?: string;
}

export type UpdateCheckResult =
  | { status: 'update_available'; release: ReleaseInfo; source?: 'raw' | 'cdn' | 'api' }
  | { status: 'up_to_date'; currentVersion: string; latestVersion: string; source?: 'raw' | 'cdn' | 'api' }
  | { status: 'error'; message: string };

export function normalizeVersion(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^v/i.test(trimmed) ? `v${trimmed.slice(1)}` : `v${trimmed}`;
}

function parseVersionParts(raw: string): number[] {
  const cleaned = raw.trim().replace(/^v/i, '').split(/[-+]/)[0] ?? '';
  return cleaned.split('.').map((part) => {
    const n = Number.parseInt(part, 10);
    return Number.isFinite(n) ? n : 0;
  });
}

/**
 * 语义化版本号比较：
 * 返回 1 表示 a > b，-1 表示 a < b，0 表示相等
 */
export function compareVersions(a: string, b: string): number {
  const pa = parseVersionParts(a);
  const pb = parseVersionParts(b);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const na = pa[i] ?? 0;
    const nb = pb[i] ?? 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

export function getSkippedVersion(): string | null {
  try {
    const val = localStorage.getItem(SKIPPED_VERSION_KEY);
    return val ? normalizeVersion(val) : null;
  } catch {
    return null;
  }
}

export function setSkippedVersion(version: string): void {
  try {
    localStorage.setItem(SKIPPED_VERSION_KEY, normalizeVersion(version));
  } catch {
    // ignore
  }
}

export function clearSkippedVersion(): void {
  try {
    localStorage.removeItem(SKIPPED_VERSION_KEY);
  } catch {
    // ignore
  }
}

export function isAutoCheckDue(now = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(LAST_AUTO_CHECK_KEY);
    const last = raw ? Number(raw) : 0;
    if (!Number.isFinite(last) || last <= 0) return true;
    return now - last >= AUTO_CHECK_COOLDOWN_MS;
  } catch {
    return true;
  }
}

export function markAutoCheckDone(now = Date.now()): void {
  try {
    localStorage.setItem(LAST_AUTO_CHECK_KEY, String(now));
  } catch {
    // ignore
  }
}

export function shouldPromptUpdate(
  latestVersion: string,
  currentVersion: string,
  skippedVersion: string | null,
  mode: 'auto' | 'manual'
): boolean {
  if (compareVersions(latestVersion, currentVersion) <= 0) {
    return false;
  }
  if (mode === 'auto' && skippedVersion && compareVersions(latestVersion, skippedVersion) <= 0) {
    return false;
  }
  return true;
}

interface StaticManifestPayload {
  version?: string;
  name?: string;
  body?: string;
  htmlUrl?: string;
  apkUrl?: string;
  apkName?: string;
  apkSizeBytes?: number;
  publishedAt?: string;
}

export function parseStaticManifest(data: unknown): ReleaseInfo | null {
  if (!data || typeof data !== 'object') return null;
  const payload = data as StaticManifestPayload;
  const rawVer = payload.version?.trim();
  if (!rawVer) return null;
  const version = normalizeVersion(rawVer);
  return {
    version,
    name: payload.name?.trim() || `中医大学习 ${version}`,
    body: payload.body?.trim() || '本次更新包含体验优化与问题修复，请前往发布页查看详情。',
    htmlUrl: payload.htmlUrl?.trim() || `${GITHUB_RELEASES_URL}/tag/${version}`,
    apkUrl: payload.apkUrl?.trim() || undefined,
    apkName: payload.apkName?.trim() || undefined,
    apkSizeBytes:
      typeof payload.apkSizeBytes === 'number' && payload.apkSizeBytes > 0
        ? payload.apkSizeBytes
        : undefined,
    publishedAt: payload.publishedAt?.trim() || undefined,
  };
}

interface GithubAssetResponse {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface GithubReleaseResponse {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  published_at?: string;
  assets?: GithubAssetResponse[];
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs: number,
  headers?: Record<string, string>
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; aborted: boolean }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) {
      return { ok: false, status: res.status, aborted: false };
    }
    const data = await res.json();
    return { ok: true, data };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === 'AbortError';
    return { ok: false, status: 0, aborted };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * 检查最新版本：
 * 优先走无匿名 API 限流的静态 version.json（raw.githubusercontent.com -> jsDelivr CDN），
 * 全部不可用时再降级到 GitHub Releases API 兜底，彻底避开共享代理 IP 60次/小时 403 限流。
 */
export async function checkGithubUpdate(options?: {
  timeoutMs?: number;
  currentVersion?: string;
}): Promise<UpdateCheckResult> {
  const timeoutMs = options?.timeoutMs ?? 6500;
  const currentVersion = normalizeVersion(options?.currentVersion ?? APP_VERSION);

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { status: 'error', message: '当前处于离线状态，无法连接更新服务' };
  }

  // 1. 优先尝试静态 version.json 通道（不消耗 api.github.com 限额，附加时间戳防边缘缓存）
  const cacheBust = `?t=${Date.now()}`;
  const staticSources: Array<{ url: string; source: 'raw' | 'cdn' }> = [
    { url: `${GITHUB_RAW_VERSION_URL}${cacheBust}`, source: 'raw' },
    { url: `${GITHUB_CDN_VERSION_URL}${cacheBust}`, source: 'cdn' },
  ];

  for (const item of staticSources) {
    const res = await fetchJsonWithTimeout(item.url, timeoutMs);
    if (!res.ok) continue;
    const release = parseStaticManifest(res.data);
    if (!release) continue;
    if (compareVersions(release.version, currentVersion) <= 0) {
      return {
        status: 'up_to_date',
        currentVersion,
        latestVersion: release.version,
        source: item.source,
      };
    }
    return { status: 'update_available', release, source: item.source };
  }

  // 2. 静态通道均失败时，降级到 GitHub Releases REST API 兜底
  const apiRes = await fetchJsonWithTimeout(GITHUB_LATEST_API_URL, timeoutMs, {
    Accept: 'application/vnd.github+json',
  });
  if (!apiRes.ok) {
    if (apiRes.status === 403 || apiRes.status === 429) {
      return {
        status: 'error',
        message: '当前出口网络访问 GitHub 受限，请稍后再试或直接打开发布页',
      };
    }
    if (apiRes.aborted) {
      return { status: 'error', message: '连接 GitHub 超时，请稍后再试或直接打开发布页' };
    }
    return { status: 'error', message: '无法连接更新源，请检查网络或直接打开 GitHub 发布页' };
  }

  const data = apiRes.data as GithubReleaseResponse;
  const rawTag = data.tag_name?.trim();
  if (!rawTag) {
    return { status: 'error', message: '未读取到有效的版本信息' };
  }

  const latestVersion = normalizeVersion(rawTag);
  if (compareVersions(latestVersion, currentVersion) <= 0) {
    return {
      status: 'up_to_date',
      currentVersion,
      latestVersion,
      source: 'api',
    };
  }

  const apkAsset = Array.isArray(data.assets)
    ? data.assets.find(
        (a) =>
          typeof a.name === 'string' &&
          a.name.toLowerCase().endsWith('.apk') &&
          a.browser_download_url
      )
    : undefined;

  const release: ReleaseInfo = {
    version: latestVersion,
    name: data.name?.trim() || `中医大学习 ${latestVersion}`,
    body: data.body?.trim() || '本次更新包含体验优化与问题修复，请前往发布页查看详情。',
    htmlUrl: data.html_url?.trim() || GITHUB_RELEASES_URL,
    apkUrl: apkAsset?.browser_download_url,
    apkName: apkAsset?.name,
    apkSizeBytes: apkAsset?.size,
    publishedAt: data.published_at,
  };

  return { status: 'update_available', release, source: 'api' };
}

export interface ApkDownloadProgress {
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
}

interface AppUpdaterPlugin {
  downloadAndInstall(options: {
    url: string;
    fileName?: string;
  }): Promise<{ status: 'installing' | 'permission_required'; fileName: string }>;
  installDownloaded(options: {
    fileName?: string;
  }): Promise<{ status: 'installing' | 'permission_required' }>;
  cancelDownload(): Promise<void>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (event: ApkDownloadProgress) => void
  ): Promise<PluginListenerHandle>;
}

const nativeAppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

export function isNativeAndroidUpdaterAvailable(): boolean {
  try {
    return Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export function downloadAndInstallApk(url: string, fileName?: string) {
  return nativeAppUpdater.downloadAndInstall({ url, fileName });
}

export function installDownloadedApk(fileName?: string) {
  return nativeAppUpdater.installDownloaded({ fileName });
}

export function cancelApkDownload() {
  return nativeAppUpdater.cancelDownload();
}

export function addApkDownloadProgressListener(
  listener: (event: ApkDownloadProgress) => void
): Promise<PluginListenerHandle> {
  return nativeAppUpdater.addListener('downloadProgress', listener);
}
