import { ARTICLES } from '../data/articles';
import type { ReaderSettings, ReadingProgress, VocabItem } from '../types/article';

const SETTINGS_KEY = 'yiguwen_reader_settings_v1';
const PROGRESS_KEY = 'yiguwen_reader_progress_v1';
const VOCAB_KEY = 'yiguwen_reader_vocab_v1';
const ONBOARDING_KEY = 'yiguwen_onboarding_done_v1';
const ZHONGJI_ONBOARDING_KEY = 'yiguwen_zj_onboarding_done_v1';

export function hasSeenOnboarding(subject: 'yiguwen' | 'zhongji' = 'yiguwen'): boolean {
  try {
    const key = subject === 'zhongji' ? ZHONGJI_ONBOARDING_KEY : ONBOARDING_KEY;
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingSeen(subject: 'yiguwen' | 'zhongji' = 'yiguwen'): void {
  try {
    const key = subject === 'zhongji' ? ZHONGJI_ONBOARDING_KEY : ONBOARDING_KEY;
    localStorage.setItem(key, '1');
  } catch {
    // ignore
  }
}

export const DEFAULT_SETTINGS: ReaderSettings = {
  scriptMode: 'sc',
  showPinyin: false,
  showHighlights: true,
  theme: 'xuan',
  fontSize: 2,
  lineHeight: 'normal',
};

export function loadSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ReaderSettings> & { scriptMode?: string };
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      scriptMode: parsed.scriptMode === 'tc' ? 'tc' : 'sc',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(defaultArticleId: string): ReadingProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      return { currentArticleId: defaultArticleId, scrollPositions: {} };
    }
    const parsed = JSON.parse(raw) as Partial<ReadingProgress>;
    return {
      currentArticleId: parsed.currentArticleId || defaultArticleId,
      scrollPositions: parsed.scrollPositions || {},
    };
  } catch {
    return { currentArticleId: defaultArticleId, scrollPositions: {} };
  }
}

export function saveProgress(progress: ReadingProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

// 旧版按片段序号保存收藏。正文拆分后按段落和词形重新定位，保留原收藏时间。
export function refreshVocab(item: VocabItem): VocabItem {
  const article = ARTICLES.find(a => a.id === item.articleId);
  const para = article?.paragraphs.find(p => p.id === item.paragraphId);
  if (!para) return item;
  const matches = para.segments.filter(s => s.sc === item.sc && s.annotation);
  const seg = matches.find(s => s.id === item.segmentId) ?? (matches.length === 1 ? matches[0] : undefined);
  if (!seg?.annotation) return item;
  return { ...item, key: [item.articleId, para.id, seg.id].join(':'), segmentId: seg.id, annotation: seg.annotation };
}

export function loadVocab(): VocabItem[] {
  try {
    const raw = localStorage.getItem(VOCAB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(refreshVocab) : [];
  } catch {
    return [];
  }
}

export function saveVocab(items: VocabItem[]): void {
  try {
    localStorage.setItem(VOCAB_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}
