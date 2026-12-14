import type { ReaderSettings, ReadingProgress, VocabItem } from '../types/article';

const SETTINGS_KEY = 'yiguwen_reader_settings_v1';
const PROGRESS_KEY = 'yiguwen_reader_progress_v1';
const VOCAB_KEY = 'yiguwen_reader_vocab_v1';
const ONBOARDING_KEY = 'yiguwen_onboarding_done_v1';

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingSeen(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, '1');
  } catch {
    // ignore
  }
}

export const DEFAULT_SETTINGS: ReaderSettings = {
  scriptMode: 'sc',
  parallelOrder: 'tc-sc',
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
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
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

export function loadVocab(): VocabItem[] {
  try {
    const raw = localStorage.getItem(VOCAB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
