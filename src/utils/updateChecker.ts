export const APP_VERSION = 'v1.0.7';
export const GITHUB_REPO = 'doralt233/yiguwen-reader';
export const GITHUB_RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases`;
export const GITHUB_LATEST_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

const SKIPPED_VERSION_KEY = 'yiguwen_skipped_update_version_v1';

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
  | { status: 'update_available'; release: ReleaseInfo }
  | { status: 'up_to_date'; currentVersion: string; latestVersion: string }
  | { status: 'error'; message: string };

export function normalizeVersion(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^v/i.test(trimmed) ? `v${trimmed.slice(1)}` : `v${trimmed}`;
}

function parseVersionParts(raw: string): number[] {
  const cleaned = raw.trim().replace(/^v/i, '').split(/[-+]/)[0] ?? '';
  return cleaned
    .split('.')
    .map((part) => {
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
    // ignore storage errors
  }
}

export function clearSkippedVersion(): void {
  try {
    localStorage.removeItem(SKIPPED_VERSION_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * 判断是否应当弹窗提示本次更新：
 * - 只有 latestVersion > currentVersion 才会提示
 * - 自动检测模式（auto）下，若用户已跳过该版本（或更高版本），则不再重复提示
 * - 手动检测模式（manual）下，即使此前跳过也会展示供用户决定
 */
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

export async function checkGithubUpdate(options?: {
  timeoutMs?: number;
  currentVersion?: string;
}): Promise<UpdateCheckResult> {
  const timeoutMs = options?.timeoutMs ?? 7500;
  const currentVersion = normalizeVersion(options?.currentVersion ?? APP_VERSION);

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { status: 'error', message: '当前处于离线状态，无法连接 GitHub' };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(GITHUB_LATEST_API_URL, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
      },
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!res.ok) {
      if (res.status === 403 || res.status === 429) {
        return { status: 'error', message: 'GitHub 接口请求频率受限，请稍后再试或直接打开发布页' };
      }
      return { status: 'error', message: `检查更新失败（HTTP ${res.status}）` };
    }

    const data = (await res.json()) as GithubReleaseResponse;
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
      };
    }

    const apkAsset = Array.isArray(data.assets)
      ? data.assets.find((a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && a.browser_download_url)
      : undefined;

    const release: ReleaseInfo = {
      version: latestVersion,
      name: data.name?.trim() || `医古文精读 ${latestVersion}`,
      body: data.body?.trim() || '本次更新包含体验优化与问题修复，请前往发布页查看详情。',
      htmlUrl: data.html_url?.trim() || GITHUB_RELEASES_URL,
      apkUrl: apkAsset?.browser_download_url,
      apkName: apkAsset?.name,
      apkSizeBytes: apkAsset?.size,
      publishedAt: data.published_at,
    };

    return { status: 'update_available', release };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { status: 'error', message: '连接 GitHub 超时，请稍后再试或直接打开发布页' };
    }
    return { status: 'error', message: '无法连接 GitHub，请检查网络或代理设置' };
  } finally {
    window.clearTimeout(timer);
  }
}
