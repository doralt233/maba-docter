import { EXAM_PAPERS } from '../data/exams';
import type { ExamPaper, ExamQuestion, ExamSectionType } from '../types/exam';

export const RANDOM_ID = 'random';
export const WRONG_BOOK_ID = 'wrong-book';

export const labels: Record<ExamSectionType,string> = {
  single_choice: '单项选择', term_explain: '词语解释',
  punctuation: '断句标点', translation: '今译与理解', fill_blank: '填空题', characters: '汉字与注音', reading: '阅读理解',
};

export interface BankItem {
  q: ExamQuestion;
  type: ExamSectionType;
  paperId: string;
  paperCode: string;
  paperTitle: string;
}

export const bank: BankItem[] = EXAM_PAPERS.flatMap(p => p.sections.flatMap(s =>
  s.questions.map(q => ({ q, type: s.type, paperId: p.id, paperCode: p.code, paperTitle: p.title }))));
export const bankById = new Map<string, BankItem>(bank.map(item => [item.q.id, item]));
export const sources = [...new Set(bank.map(x => x.q.sourceTag!))];
export const origins = [...new Set(bank.flatMap(x => x.q.origins ?? []))].sort().reverse();
export const poolFor = (source: string, type: string, group = '') =>
  bank.filter(x => (!group || (group === 'practice' ? !x.q.origins :
    group === 'gx' ? !!x.q.origins : group === 'frequent' ? (x.q.origins?.length ?? 0) >= 2 :
    x.q.origins?.includes(group))) && (!source || x.q.sourceTag === source) && (!type || x.type === type));

export function sample(pool: typeof bank, count: number, rng = Math.random) {
  const items = pool.slice();
  if (!Number.isInteger(count) || count < 1 || count > items.length) throw Error('抽题数量超出范围');
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(rng() * (items.length - i));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, count).map(x => x.q.id);
}

export function randomPaper(ids: string[]): ExamPaper | null {
  if (!ids.length || new Set(ids).size !== ids.length) return null;
  const items = ids.flatMap(id => bankById.get(id) ?? []);
  if (items.length !== ids.length) return null;
  const sections = (Object.keys(labels) as ExamSectionType[]).map(type => ({
    id: type, type, title: labels[type],
    description: {
      single_choice: '每题只有一个正确选项。', term_explain: '解释【】内的字词。',
      punctuation: '请在原文中添加标点。',
      fill_blank: '按顺序填写各空。', characters: '按题干顺序写出答案。', reading: '阅读原文，按要求作答。',
      translation: '按题意回答，未特别说明时请译为现代汉语。',
    }[type],
    questions: items.filter(x => x.type === type).map(x => x.q),
  })).filter(s => s.questions.length);
  return {
    id: RANDOM_ID, code: '随机测试', title: '随机测试 · ' + ids.length + ' 题',
    subtitle: '按原题分值计分', difficulty: '标准期末', durationMinutes: 0,
    coverage: [...new Set(items.map(x => x.q.sourceTag!))],
    totalScore: items.reduce((sum, x) => sum + x.q.score, 0), sections,
  };
}

export type Answers = Record<string,string>;
export type Session = { ids: string[]; answers: Answers; submitted: boolean };
const SESSION_KEY = 'yiguwen_random_v1';
export function loadSession(): Session | null {
  try {
    const data = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
    if (!Array.isArray(data?.ids) || data.ids.length > bank.length || !randomPaper(data.ids) ||
      typeof data.submitted !== 'boolean' || !data.answers || typeof data.answers !== 'object' ||
      !Object.values(data.answers).every(x => typeof x === 'string')) return null;
    return data;
  } catch { return null; }
}
export function saveSession(session: Session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return true;
  } catch { return false; }
}

export function statsFor(paper: ExamPaper, answers: Answers) {
  const questions = paper.sections.flatMap(s => s.questions);
  const choices = questions.filter(q => q.options);
  const correct = choices.filter(q => answers[q.id] === q.answer);
  return {
    count: questions.length,
    answered: paper.sections.reduce((n, section) => n + section.questions.filter(q => {
      const value = answers[q.id]?.trim();
      return value && (section.type !== 'punctuation' || value !== q.stem.trim());
    }).length, 0),
    totalChoices: choices.length,
    correctChoices: correct.length,
    earnedScore: correct.reduce((n,q) => n + q.score,0),
    maxChoiceScore: choices.reduce((n,q) => n + q.score,0),
  };
}

export type WrongBookSource = 'auto' | 'manual';

export interface WrongBookEntry {
  questionId: string;
  addedAt: number;
  updatedAt: number;
  source: WrongBookSource;
  wrongCount: number;
  lastWrongAnswer?: string;
}

const WRONG_BOOK_KEY = 'yiguwen_wrong_book_v1';

export function loadWrongBook(): WrongBookEntry[] {
  try {
    const raw = localStorage.getItem(WRONG_BOOK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const valid: WrongBookEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const qid = item.questionId;
      if (typeof qid !== 'string' || seen.has(qid) || !bankById.has(qid)) continue;
      seen.add(qid);
      const source: WrongBookSource = item.source === 'manual' ? 'manual' : 'auto';
      const addedAt = typeof item.addedAt === 'number' && Number.isFinite(item.addedAt) ? item.addedAt : Date.now();
      const updatedAt = typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? item.updatedAt : addedAt;
      const wrongCount = typeof item.wrongCount === 'number' && item.wrongCount >= 0 ? Math.floor(item.wrongCount) : (source === 'auto' ? 1 : 0);
      const lastWrongAnswer = typeof item.lastWrongAnswer === 'string' && item.lastWrongAnswer.trim() ? item.lastWrongAnswer : undefined;
      valid.push({ questionId: qid, addedAt, updatedAt, source, wrongCount, lastWrongAnswer });
    }
    return valid.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function saveWrongBook(entries: WrongBookEntry[]): boolean {
  try {
    localStorage.setItem(WRONG_BOOK_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

export function recordWrongQuestion(
  entries: WrongBookEntry[],
  questionId: string,
  wrongAnswer?: string,
  now = Date.now()
): WrongBookEntry[] {
  if (!bankById.has(questionId)) return entries;
  const existing = entries.find((e) => e.questionId === questionId);
  const trimmedAnswer = wrongAnswer?.trim() || undefined;
  if (existing) {
    const updated: WrongBookEntry = {
      ...existing,
      source: existing.source === 'auto' ? 'auto' : 'auto',
      wrongCount: existing.wrongCount + 1,
      updatedAt: now,
      lastWrongAnswer: trimmedAnswer ?? existing.lastWrongAnswer,
    };
    return [updated, ...entries.filter((e) => e.questionId !== questionId)];
  }
  const created: WrongBookEntry = {
    questionId,
    addedAt: now,
    updatedAt: now,
    source: 'auto',
    wrongCount: 1,
    lastWrongAnswer: trimmedAnswer,
  };
  return [created, ...entries];
}

export function addManualWrongQuestion(
  entries: WrongBookEntry[],
  questionId: string,
  currentAnswer?: string,
  now = Date.now()
): WrongBookEntry[] {
  if (!bankById.has(questionId)) return entries;
  if (entries.some((e) => e.questionId === questionId)) return entries;
  const trimmedAnswer = currentAnswer?.trim() || undefined;
  const created: WrongBookEntry = {
    questionId,
    addedAt: now,
    updatedAt: now,
    source: 'manual',
    wrongCount: 0,
    lastWrongAnswer: trimmedAnswer,
  };
  return [created, ...entries];
}

export function removeWrongQuestion(
  entries: WrongBookEntry[],
  questionId: string
): WrongBookEntry[] {
  return entries.filter((e) => e.questionId !== questionId);
}

export function toggleWrongQuestion(
  entries: WrongBookEntry[],
  questionId: string,
  currentAnswer?: string,
  now = Date.now()
): { entries: WrongBookEntry[]; added: boolean } {
  if (entries.some((e) => e.questionId === questionId)) {
    return { entries: removeWrongQuestion(entries, questionId), added: false };
  }
  return { entries: addManualWrongQuestion(entries, questionId, currentAnswer, now), added: true };
}

/**
 * 批量收集一套试卷中作答错误的单选题（只收录已选且选错的题，避免未作答误收）
 */
export function collectWrongChoices(
  entries: WrongBookEntry[],
  questions: ExamQuestion[],
  answers: Answers,
  now = Date.now()
): { entries: WrongBookEntry[]; addedCount: number; updatedCount: number } {
  let next = entries;
  let addedCount = 0;
  let updatedCount = 0;
  let ts = now;
  for (const q of questions) {
    if (!q.options) continue;
    const picked = answers[q.id];
    if (!picked || picked === q.answer) continue;
    const prev = next.find((e) => e.questionId === q.id);
    // 同一错题若此前刚以同样错误选项记录过且不重复计次，需由调用方按单次核对去重；此处按批处理更新
    if (!prev) {
      addedCount += 1;
    } else {
      updatedCount += 1;
    }
    next = recordWrongQuestion(next, q.id, picked, ts++);
  }
  return { entries: next, addedCount, updatedCount };
}
