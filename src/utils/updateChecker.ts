import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export const APP_VERSION = 'v1.1.7';
export const GITHUB_REPO = 'doralt233/manba-doctor';
export const GITHUB_RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases`;
export const GITHUB_RAW_VERSION_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/main/version.json`;
export const GITHUB_FASTLY_CDN_VERSION_URL = `https://fastly.jsdelivr.net/gh/${GITHUB_REPO}@main/version.json`;
export const GITHUB_CDN_VERSION_URL = `https://cdn.jsdelivr.net/gh/${GITHUB_REPO}@main/version.json`;
export const GITHUB_LATEST_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

/**
 * 默认内置的 GitHub Release 加速镜像前缀（按实测可用性与国内友好度排序）。
 * 远程 version.json 中的 apkMirrors 字段可随时热更新覆盖，无需重新发版。
 */
export const DEFAULT_APK_MIRROR_PREFIXES = [
  'https://edgeone.gh-proxy.org/',
  'https://gh-proxy.org/',
  'https://ghproxy.vip/',
  'https://wget.la/',
] as const;

const SKIPPED_VERSION_KEY = 'yiguwen_skipped_update_version_v1';
const LAST_AUTO_CHECK_KEY = 'yiguwen_last_auto_update_check_v1';
const AUTO_CHECK_COOLDOWN_MS = 6 * 60 * 60 * 1000; // 保留兼容：自动检测 6 小时冷却

export interface ReleaseInfo {
  version: string;
  name: string;
  body: string;
  htmlUrl: string;
  apkUrl?: string;
  apkMirrors?: string[];
  apkSha256?: string;
  apkName?: string;
  apkSizeBytes?: number;
  publishedAt?: string;
}

export type UpdateSource = 'fastly' | 'mirror' | 'cdn' | 'raw' | 'api';

export type UpdateCheckResult =
  | { status: 'update_available'; release: ReleaseInfo; source?: UpdateSource }
  | { status: 'up_to_date'; currentVersion: string; latestVersion: string; source?: UpdateSource }
  | { status: 'error'; message: string };

export function normalizeVersion(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^v/i.test(trimmed) ? `v${trimmed.slice(1)}` : `v${trimmed}`;
}

export function normalizeSha256(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().toLowerCase();
  return /^[0-9a-f]{64}$/.test(cleaned) ? cleaned : undefined;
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
  apkMirrors?: unknown;
  apkSha256?: string;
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
  const apkMirrors = Array.isArray(payload.apkMirrors)
    ? payload.apkMirrors
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => /^https?:\/\//i.test(item))
    : undefined;

  return {
    version,
    name: payload.name?.trim() || `中医大学习 ${version}`,
    body: payload.body?.trim() || '本次更新包含体验优化与问题修复，请前往发布页查看详情。',
    htmlUrl: payload.htmlUrl?.trim() || `${GITHUB_RELEASES_URL}/tag/${version}`,
    apkUrl: payload.apkUrl?.trim() || undefined,
    apkMirrors: apkMirrors && apkMirrors.length > 0 ? Array.from(new Set(apkMirrors)) : undefined,
    apkSha256: normalizeSha256(payload.apkSha256),
    apkName: payload.apkName?.trim() || undefined,
    apkSizeBytes:
      typeof payload.apkSizeBytes === 'number' && payload.apkSizeBytes > 0
        ? payload.apkSizeBytes
        : undefined,
    publishedAt: payload.publishedAt?.trim() || undefined,
  };
}

function isGithubDownloadUrl(url: string): boolean {
  return /^https:\/\/(github\.com|objects\.githubusercontent\.com|raw\.githubusercontent\.com)\//i.test(
    url
  );
}

/**
 * 构建 APK 多线路候选地址列表：
 * - 优先使用远程 version.json 下发的 apkMirrors（支持镜像前缀或完整 APK URL）；
 * - 若未提供且为 GitHub 地址，则自动拼接内置多镜像前缀；
 * - 末尾始终保留原始 apkUrl（GitHub 官方直连）作为兜底。
 */
export function buildApkCandidateUrls(apkUrl?: string, customMirrors?: string[]): string[] {
  const cleanOrigin = apkUrl?.trim();
  const candidates: string[] = [];

  const pushUnique = (u: string) => {
    const trimmed = u.trim();
    if (!trimmed || !/^https?:\/\//i.test(trimmed)) return;
    if (!candidates.includes(trimmed)) {
      candidates.push(trimmed);
    }
  };

  const resolveMirrorEntry = (entry: string): string => {
    if (!cleanOrigin) return entry;
    // 若条目本身已指向具体 apk 文件或完整链接（非以 / 结尾的代理前缀），直接使用
    if (/\.apk(\?.*)?$/i.test(entry) || entry.includes(cleanOrigin)) {
      return entry;
    }
    const prefix = entry.endsWith('/') ? entry : `${entry}/`;
    return `${prefix}${cleanOrigin}`;
  };

  if (customMirrors && customMirrors.length > 0) {
    for (const m of customMirrors) {
      pushUnique(resolveMirrorEntry(m));
    }
  } else if (cleanOrigin && isGithubDownloadUrl(cleanOrigin)) {
    for (const prefix of DEFAULT_APK_MIRROR_PREFIXES) {
      pushUnique(`${prefix}${cleanOrigin}`);
    }
  }

  if (cleanOrigin) {
    pushUnique(cleanOrigin);
  }

  return candidates;
}

export function getDownloadSourceLabel(url?: string): string {
  if (!url) return '默认线路';
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === 'edgeone.gh-proxy.org') return '加速线路 (EdgeOne)';
    if (host === 'gh-proxy.org') return '加速线路 (gh-proxy)';
    if (host === 'ghproxy.vip') return '加速线路 (ghproxy.vip)';
    if (host === 'wget.la') return '加速线路 (wget.la)';
    if (host === 'github.com' || host.endsWith('.githubusercontent.com')) {
      return 'GitHub 官方直连';
    }
    return `镜像线路 (${host})`;
  } catch {
    return '默认线路';
  }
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
 * 优先走国内友好且无匿名 API 限流的静态 version.json 多源通道
 * （fastly.jsdelivr -> EdgeOne 镜像 -> gh-proxy 镜像 -> cdn.jsdelivr -> raw.githubusercontent），
 * 全部不可用时再降级到 GitHub Releases API 兜底。
 */
export async function checkGithubUpdate(options?: {
  timeoutMs?: number;
  currentVersion?: string;
}): Promise<UpdateCheckResult> {
  const timeoutMs = options?.timeoutMs ?? 5000;
  const currentVersion = normalizeVersion(options?.currentVersion ?? APP_VERSION);

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { status: 'error', message: '当前处于离线状态，无法连接更新服务' };
  }

  // 1. 优先尝试多源静态 version.json 通道（不消耗 api.github.com 限额，附加时间戳防边缘缓存）
  const cacheBust = `?t=${Date.now()}`;
  const staticSources: Array<{ url: string; source: UpdateSource }> = [
    { url: `${GITHUB_FASTLY_CDN_VERSION_URL}${cacheBust}`, source: 'fastly' },
    { url: `https://edgeone.gh-proxy.org/${GITHUB_RAW_VERSION_URL}${cacheBust}`, source: 'mirror' },
    { url: `https://gh-proxy.org/${GITHUB_RAW_VERSION_URL}${cacheBust}`, source: 'mirror' },
    { url: `${GITHUB_CDN_VERSION_URL}${cacheBust}`, source: 'cdn' },
    { url: `${GITHUB_RAW_VERSION_URL}${cacheBust}`, source: 'raw' },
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
      return { status: 'error', message: '连接更新源超时，请稍后再试或直接打开发布页' };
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
  sourceUrl?: string;
  attempt?: number;
  totalAttempts?: number;
  stage?: 'connecting' | 'downloading' | 'verifying';
}

export interface ApkDownloadResult {
  status: 'installing' | 'permission_required';
  fileName: string;
  verifiedSha256?: boolean;
  usedUrl?: string;
}

interface AppUpdaterPlugin {
  downloadAndInstall(options: {
    url: string;
    urls?: string[];
    fileName?: string;
    sha256?: string;
  }): Promise<ApkDownloadResult>;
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

export function downloadAndInstallApk(
  url: string,
  fileName?: string,
  options?: { urls?: string[]; sha256?: string }
) {
  const urls = options?.urls && options.urls.length > 0 ? options.urls : [url];
  return nativeAppUpdater.downloadAndInstall({
    url: urls[0] ?? url,
    urls,
    fileName,
    sha256: normalizeSha256(options?.sha256),
  });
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
