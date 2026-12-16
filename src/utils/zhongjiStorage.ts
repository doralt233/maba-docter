import type {
  CardMastery,
  SubjectMode,
  ZhongjiDailyDay,
  ZhongjiDailyStats,
  ZhongjiMockRecord,
  ZhongjiWrongEntry,
} from '../types/zhongji';

const SUBJECT_KEY = 'yiguwen_active_subject_v1';
const ZJ_CHAPTER_DONE_KEY = 'yiguwen_zj_chapters_done_v1';
const ZJ_FLASHCARD_KEY = 'yiguwen_zj_flashcards_v1';
const ZJ_QUIZ_ANSWERS_KEY = 'yiguwen_zj_quiz_answers_v1';
const ZJ_WRONG_BOOK_KEY = 'yiguwen_zj_wrong_book_v1';
const ZJ_EXAM_DATE_KEY = 'yiguwen_zj_exam_date_v1';
const ZJ_DAILY_STATS_KEY = 'yiguwen_zj_daily_stats_v1';
const ZJ_MOCK_RECORDS_KEY = 'yiguwen_zj_mock_records_v1';
const ZJ_FILL_ANSWERS_KEY = 'yiguwen_zj_fill_answers_v1';

export function loadActiveSubject(): SubjectMode {
  try {
    return localStorage.getItem(SUBJECT_KEY) === 'zhongji' ? 'zhongji' : 'yiguwen';
  } catch {
    return 'yiguwen';
  }
}

export function saveActiveSubject(mode: SubjectMode): void {
  try {
    localStorage.setItem(SUBJECT_KEY, mode);
  } catch {
    // ignore
  }
}

export function loadCompletedChapters(): string[] {
  try {
    const raw = localStorage.getItem(ZJ_CHAPTER_DONE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCompletedChapters(ids: string[]): void {
  try {
    localStorage.setItem(ZJ_CHAPTER_DONE_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadFlashcardMastery(): Record<string, CardMastery> {
  try {
    const raw = localStorage.getItem(ZJ_FLASHCARD_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, CardMastery>) : {};
  } catch {
    return {};
  }
}

export function saveFlashcardMastery(map: Record<string, CardMastery>): void {
  try {
    localStorage.setItem(ZJ_FLASHCARD_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadZhongjiAnswers(): Record<string, string> {
  try {
    const raw = localStorage.getItem(ZJ_QUIZ_ANSWERS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveZhongjiAnswers(answers: Record<string, string>): void {
  try {
    localStorage.setItem(ZJ_QUIZ_ANSWERS_KEY, JSON.stringify(answers));
  } catch {
    // ignore
  }
}

export function loadZhongjiWrongBook(): ZhongjiWrongEntry[] {
  try {
    const raw = localStorage.getItem(ZJ_WRONG_BOOK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ZhongjiWrongEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveZhongjiWrongBook(entries: ZhongjiWrongEntry[]): void {
  try {
    localStorage.setItem(ZJ_WRONG_BOOK_KEY, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function recordZhongjiWrong(
  entries: ZhongjiWrongEntry[],
  questionId: string,
  wrongAnswer: string,
  now = Date.now()
): ZhongjiWrongEntry[] {
  const existing = entries.find((e) => e.questionId === questionId);
  if (existing) {
    const updated: ZhongjiWrongEntry = {
      ...existing,
      source: 'auto',
      wrongCount: existing.wrongCount + 1,
      lastWrongAnswer: wrongAnswer,
      updatedAt: now,
    };
    return [updated, ...entries.filter((e) => e.questionId !== questionId)];
  }
  return [
    {
      questionId,
      source: 'auto',
      wrongCount: 1,
      lastWrongAnswer: wrongAnswer,
      updatedAt: now,
    },
    ...entries,
  ];
}

export function toggleZhongjiWrong(
  entries: ZhongjiWrongEntry[],
  questionId: string,
  now = Date.now()
): ZhongjiWrongEntry[] {
  if (entries.some((e) => e.questionId === questionId)) {
    return entries.filter((e) => e.questionId !== questionId);
  }
  return [
    {
      questionId,
      source: 'manual',
      wrongCount: 0,
      updatedAt: now,
    },
    ...entries,
  ];
}

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadZhongjiExamDate(): string {
  try {
    return localStorage.getItem(ZJ_EXAM_DATE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveZhongjiExamDate(dateStr: string): void {
  try {
    if (!dateStr) localStorage.removeItem(ZJ_EXAM_DATE_KEY);
    else localStorage.setItem(ZJ_EXAM_DATE_KEY, dateStr);
  } catch {
    // ignore
  }
}

export function computeDaysUntilExam(examDateStr: string, now = new Date()): number | null {
  if (!examDateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(examDateStr);
  if (!match) return null;
  const target = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function loadZhongjiDailyStats(): ZhongjiDailyStats {
  try {
    const raw = localStorage.getItem(ZJ_DAILY_STATS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object' && parsed.days && typeof parsed.days === 'object') {
      return parsed as ZhongjiDailyStats;
    }
    return { days: {} };
  } catch {
    return { days: {} };
  }
}

export function saveZhongjiDailyStats(stats: ZhongjiDailyStats): void {
  try {
    localStorage.setItem(ZJ_DAILY_STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function bumpZhongjiDailyStat(
  stats: ZhongjiDailyStats,
  field: keyof ZhongjiDailyDay,
  delta = 1,
  dateKey = getTodayDateKey()
): ZhongjiDailyStats {
  const cur: ZhongjiDailyDay = stats.days[dateKey] ?? {
    cards: 0,
    quizzes: 0,
    blanks: 0,
    mocks: 0,
  };
  return {
    days: {
      ...stats.days,
      [dateKey]: {
        ...cur,
        [field]: cur[field] + delta,
      },
    },
  };
}

export function computeStudyStreak(stats: ZhongjiDailyStats, now = new Date()): number {
  let streak = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i < 365; i++) {
    const key = getTodayDateKey(cursor);
    const rec = stats.days[key];
    const active = rec && rec.cards + rec.quizzes + rec.blanks + rec.mocks > 0;
    if (active) {
      streak += 1;
    } else if (i === 0) {
      // 今天尚未打卡时，允许从昨天起算连续天数
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function loadZhongjiMockRecords(): Record<string, ZhongjiMockRecord> {
  try {
    const raw = localStorage.getItem(ZJ_MOCK_RECORDS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, ZhongjiMockRecord>)
      : {};
  } catch {
    return {};
  }
}

export function saveZhongjiMockRecords(records: Record<string, ZhongjiMockRecord>): void {
  try {
    localStorage.setItem(ZJ_MOCK_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // ignore
  }
}

export function recordZhongjiMockResult(
  records: Record<string, ZhongjiMockRecord>,
  paperId: string,
  score: number,
  now = Date.now()
): Record<string, ZhongjiMockRecord> {
  const prev = records[paperId];
  return {
    ...records,
    [paperId]: {
      bestScore: prev ? Math.max(prev.bestScore, score) : score,
      lastScore: score,
      attempts: prev ? prev.attempts + 1 : 1,
      updatedAt: now,
    },
  };
}

export function loadZhongjiFillAnswers(): Record<string, string> {
  try {
    const raw = localStorage.getItem(ZJ_FILL_ANSWERS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveZhongjiFillAnswers(map: Record<string, string>): void {
  try {
    localStorage.setItem(ZJ_FILL_ANSWERS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}
