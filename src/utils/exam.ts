import { EXAM_PAPERS } from '../data/exams';
import type { ExamPaper, ExamSectionType } from '../types/exam';

export const RANDOM_ID = 'random';
export const labels: Record<ExamSectionType,string> = {
  single_choice: '单项选择', term_explain: '词语解释',
  punctuation: '断句标点', translation: '今译与理解',
};
export const bank = EXAM_PAPERS.flatMap(p => p.sections.flatMap(s =>
  s.questions.map(q => ({ q, type: s.type }))));
export const sources = [...new Set(bank.map(x => x.q.sourceTag!))];
export const poolFor = (source: string, type: string) =>
  bank.filter(x => (!source || x.q.sourceTag === source) && (!type || x.type === type));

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
  const items = ids.flatMap(id => bank.filter(x => x.q.id === id));
  if (items.length !== ids.length) return null;
  const sections = (Object.keys(labels) as ExamSectionType[]).map(type => ({
    id: type, type, title: labels[type],
    description: {
      single_choice: '每题只有一个正确选项。', term_explain: '解释【】内的字词。',
      punctuation: '请在原文中添加标点。', translation: '按题意回答，未特别说明时请译为现代汉语。',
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
