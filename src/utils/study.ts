import { useState, useLayoutEffect } from 'react';
import {
  ZHONGJI_CHAPTERS as chapters,
  ZHONGJI_QUIZ_QUESTIONS as choices,
  ZHONGJI_FILL_BLANKS as fills,
  ZHONGJI_MOCK_PAPERS as papers,
  ZHONGJI_FLASHCARDS as cards,
} from '../data/zhongji';
import { checkFillBlankAnswer } from './zhongjiSearch';
import * as db from './zhongjiStorage';
import type { ZhongjiDailyDay, ZhongjiMockRecord, CardMastery } from '../types/zhongji';
export { chapters, choices, fills, papers, cards };
export const essays = papers.flatMap((p) => p.subjectives.map((q) => ({ ...q, chapterId: p.chapterId })));
export const bank = [...choices, ...fills, ...essays];
export type Item = (typeof bank)[number];
export const byId = new Map(bank.map((q) => [q.id, q]));
export type Answers = Record<string, string>;
export const label = (q: Item) =>
  'label' in q ? q.label : 'options' in q ? (q.type === 'multi_choice' ? '多选' : '单选') : '填空';
export const promptOf = (q: Item) => ('prompt' in q ? q.prompt : q.stem);
export const max = (q: Item) =>
  'maxScore' in q ? q.maxScore : 'options' in q && q.type === 'multi_choice' ? 2 : 1;
export const correct = (q: Item, value = '') =>
  'acceptedAnswers' in q ? checkFillBlankAnswer(q, value) : 'answer' in q && q.answer === value;
export function shuffle<T>(arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
export function useStored<T>(name: string, initial: T) {
  const key = 'yiguwen_zj_' + name + '_v1';
  const [value, set] = useState<T>(() => read(key, initial));
  useLayoutEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      alert('存储空间不足，请先导出学习记录。');
    }
  }, [value, key]);
  return [value, set] as const;
}
export const intervals = [
  ['不会', 10],
  ['模糊', 180],
  ['记得', 1440],
  ['熟练', 4320],
  ['掌握', 10080],
] as const;
export const delays = ['10 分钟', '3 小时', '明天', '3 天', '7 天'];
export type Result = {
  id: string;
  paper: string;
  title: string;
  time: number;
  score: number;
  total: number;
  wrong: string[];
  scores: Record<string, number>;
};
export function useStudy() {
  const [answers, setAnswers] = useStored<Answers>('quiz_answers', {});
  const [fill, setFill] = useStored<Answers>('fill_answers', {});
  const [wrong, setWrong] = useStored<ReturnType<typeof db.loadZhongjiWrongBook>>('wrong_book', []);
  const [due, setDue] = useStored<Record<string, number>>('due', {});
  const [mastery, setMastery] = useStored<Record<string, CardMastery>>('flashcards', {});
  const [daily, setDaily] = useStored<ReturnType<typeof db.loadZhongjiDailyStats>>('daily_stats', {
    days: {},
  });
  const [seen, setSeen] = useStored<Record<string, boolean>>('seen', {});
  const [latest, setLatest] = useStored<Record<string, boolean>>('latest', {});
  const [records, setRecords] = useStored<Record<string, ZhongjiMockRecord>>('mock_records', {});
  const [history, setHistory] = useStored<Result[]>('history', []);
  const [draft, setDraft] = useStored<Session | null>('draft', null);
  const [random, setRandom] = useStored<Session | null>('random', null);
  function count(field: keyof ZhongjiDailyDay, id: string) {
    const today = db.getTodayDateKey();
    const key = today + field + id;
    if (seen[key]) return;
    setSeen((prev) => ({
      ...Object.fromEntries(Object.entries(prev).filter(([k]) => k.startsWith(today))),
      [key]: true,
    }));
    setDaily((prev) => db.bumpZhongjiDailyStat(prev, field));
  }
  function rate(id: string, level: number) {
    setMastery((prev) => ({ ...prev, [id]: level === 0 ? 'forgot' : level <= 2 ? 'fuzzy' : 'known' }));
    setDue((prev) => ({ ...prev, [id]: Date.now() + intervals[level][1] * 60000 }));
    count('cards', id);
  }
  function mark(id: string, val: string, ok: boolean, save = false) {
    const q = byId.get(id)!;
    if (save) ('options' in q ? setAnswers : setFill)((prev) => ({ ...prev, [id]: val }));
    setLatest((prev) => ({ ...prev, [id]: ok }));
    if (!ok) setWrong((prev) => db.recordZhongjiWrong(prev, id, val));
    count('acceptedAnswers' in q ? 'blanks' : 'quizzes', id);
  }
  const report = chapters.map((ch) => {
    const qs = bank.filter((q) => q.chapterId === ch.id);
    const results = qs
      .map(
        (q) =>
          latest[q.id] ??
          (answers[q.id] || fill[q.id] ? correct(q, answers[q.id] || fill[q.id]) : undefined),
      )
      .filter((x) => x !== undefined);
    const deck = cards.filter((c) => c.chapterId === ch.id);
    const learned = deck.filter((c) => mastery[c.id] === 'known').length;
    const right = results.filter(Boolean).length;
    return {
      ch,
      attempted: results.length,
      right,
      learned,
      cards: deck.length,
      progress: Math.round((100 * (right + learned)) / (qs.length + deck.length)),
      accuracy: results.length ? Math.round((100 * right) / results.length) : null,
    };
  });
  function finish(s: Session, scores: Record<string, number>) {
    if (history.some((h) => h.id === s.id)) return;
    const total = s.ids.reduce((a, id) => a + max(byId.get(id)!), 0);
    const score = Object.values(scores).reduce((a, b) => a + b, 0);
    const missed = s.ids.filter((id) => scores[id] < max(byId.get(id)!) * 0.8);
    const now = Date.now();
    setWrong((prev) =>
      missed.reduce((book, id) => db.recordZhongjiWrong(book, id, s.values[id] || '未答'), prev),
    );
    setLatest((prev) => ({
      ...prev,
      ...Object.fromEntries(s.ids.map((id) => [id, !missed.includes(id)])),
    }));
    setHistory((prev) =>
      [
        { id: s.id, paper: s.paper, title: s.title, score, total, time: now, wrong: missed, scores },
        ...prev,
      ].slice(0, 100),
    );
    setRecords((prev: Record<string, ZhongjiMockRecord>) =>
      db.recordZhongjiMockResult(prev, s.paper, score),
    );
    count('mocks', s.id);
  }
  return {
    seen,
    answers,
    setAnswers,
    fill,
    setFill,
    wrong,
    setWrong,
    due,
    mastery,
    daily,
    rate,
    mark,
    report,
    records,
    history,
    finish,
    draft,
    setDraft,
    random,
    setRandom,
    latest,
  };
}
export type Study = ReturnType<typeof useStudy>;
export type Session = {
  id: string;
  paper: string;
  title: string;
  ids: string[];
  values: Answers;
  order: Answers;
  flags: string[];
  scores: Record<string, number>;
  end: number;
  submitted: boolean;
  instant: boolean;
  checked: string[];
  saved: boolean;
};
export function session(
  title: string,
  paper: string,
  items: Item[],
  minutes: number,
  mix: boolean,
  instant = false,
): Session {
  const order: Answers = {};
  for (const q of items)
    if ('options' in q) order[q.id] = (mix ? shuffle(q.options) : q.options).map((o) => o.key).join('');
  return {
    title,
    paper,
    id: Date.now() + '-' + Math.random(),
    ids: items.map((q) => q.id),
    values: {},
    order,
    flags: [],
    scores: {},
    end: minutes ? Date.now() + minutes * 60000 : 0,
    submitted: false,
    instant,
    checked: [],
    saved: false,
  };
}
// 30 单选 + 10 多选 + 10 填空 + 4 名词 + 1 简答 + 2 论述
export const groups = [
  choices.filter((q) => q.type === 'single_choice'),
  choices.filter((q) => q.type === 'multi_choice'),
  fills,
  ...(['term', 'short', 'essay'] as const).map((t) => essays.filter((q) => q.type === t)),
];
export const standard = [30, 10, 10, 4, 1, 2];
export const poolFor = (ids: string[]) =>
  groups.map((g) => g.filter((q) => !ids.length || ids.includes(q.chapterId)));
export function compose(ids: string[], counts: number[]) {
  return poolFor(ids).flatMap((g, i) => shuffle<Item>(g).slice(0, counts[i]));
}
