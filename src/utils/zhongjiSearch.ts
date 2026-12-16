import {
  ZHONGJI_CHAPTERS,
  ZHONGJI_FILL_BLANKS,
  ZHONGJI_FLASHCARDS,
  ZHONGJI_QUICK_TABLES,
  ZHONGJI_QUIZ_QUESTIONS,
} from '../data/zhongji';
import { meridians } from '../data/zhongji/meridians';
import type { ZhongjiFillBlank } from '../types/zhongji';

export type ZhongjiSearchKind = 'chapter' | 'flashcard' | 'table' | 'fill' | 'quiz';

export interface ZhongjiSearchHit {
  id: string;
  kind: ZhongjiSearchKind;
  kindLabel: string;
  chapterId?: string;
  title: string;
  snippet: string;
  targetId: string;
}

function stripCloze(text: string): string {
  return text.replace(/\{\{([^}]+)\}\}/g, '$1');
}

function makeSnippet(text: string, q: string, radius = 32): string {
  const clean = stripCloze(text);
  const idx = clean.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return clean.slice(0, 72) + (clean.length > 72 ? '…' : '');
  const start = Math.max(0, idx - radius);
  const end = Math.min(clean.length, idx + q.length + radius);
  return (start > 0 ? '…' : '') + clean.slice(start, end) + (end < clean.length ? '…' : '');
}

/**
 * 离线检索《中医基础理论》全库（章节考点、大题闪卡、速查总表、填空原题、客观真题）
 */
export function searchZhongjiAll(rawQuery: string, limit = 40): ZhongjiSearchHit[] {
  const q = rawQuery.trim();
  if (!q) return [];
  const lower = q.toLowerCase();
  const hits: ZhongjiSearchHit[] = [];

  for (const ch of ZHONGJI_CHAPTERS) {
    for (const pt of ch.points) {
      const plain = stripCloze(pt.body);
      const hay = `${ch.title} ${pt.title} ${plain} ${pt.examTip ?? ''}`.toLowerCase();
      if (hay.includes(lower)) {
        hits.push({
          id: `ch:${pt.id}`,
          kind: 'chapter',
          kindLabel: '章节考点',
          chapterId: ch.id,
          title: `${ch.shortTitle} · ${pt.title}`,
          snippet: makeSnippet(`${plain}${pt.examTip ? ' ' + pt.examTip : ''}`, q),
          targetId: ch.id,
        });
      }
    }
  }

  for (const fc of ZHONGJI_FLASHCARDS) {
    const hay = `${fc.question} ${fc.answer} ${fc.keywords.join(' ')} ${fc.tip ?? ''}`.toLowerCase();
    if (hay.includes(lower)) {
      hits.push({
        id: `fc:${fc.id}`,
        kind: 'flashcard',
        kindLabel: fc.type,
        chapterId: fc.chapterId,
        title: fc.question,
        snippet: makeSnippet(fc.answer, q),
        targetId: fc.chapterId,
      });
    }
  }

  for (const tbl of ZHONGJI_QUICK_TABLES) {
    const rowText = tbl.rows.map((r) => r.join(' · ')).join('；');
    const hay =
      `${tbl.id === 'tbl-jingluo' ? meridians.join(' ') : ''} ${tbl.title} ${tbl.subtitle} ${rowText}`.toLowerCase();
    if (hay.includes(lower)) {
      hits.push({
        id:
          'tbl:' +
          tbl.id +
          (tbl.rows.some((r) => r.join(' ').includes(q))
            ? '-' + tbl.rows.findIndex((r) => r.join(' ').includes(q))
            : ''),
        kind: 'table',
        kindLabel: '速查总表',
        title: tbl.title,
        snippet: makeSnippet(rowText, q),
        targetId: tbl.id,
      });
    }
  }

  for (const fb of ZHONGJI_FILL_BLANKS) {
    const hay = `${fb.stem} ${fb.answer}`.toLowerCase();
    if (hay.includes(lower)) {
      hits.push({
        id: `fb:${fb.id}`,
        kind: 'fill',
        kindLabel: '填空原题',
        chapterId: fb.chapterId,
        title: fb.stem,
        snippet: `参考答案：${fb.answer}`,
        targetId: fb.chapterId,
      });
    }
  }

  for (const item of ZHONGJI_QUIZ_QUESTIONS) {
    const optText = item.options.map((o) => `${o.key}.${o.text}`).join(' ');
    const hay = `${item.stem} ${optText} ${item.analysis}`.toLowerCase();
    if (hay.includes(lower)) {
      hits.push({
        id: `qz:${item.id}`,
        kind: 'quiz',
        kindLabel: item.type === 'multi_choice' ? '多选题' : '单选题',
        chapterId: item.chapterId,
        title: item.stem,
        snippet: makeSnippet(`答案 ${item.answer}：${item.analysis}`, q),
        targetId: item.chapterId,
      });
    }
  }

  return hits.slice(0, limit);
}

/** 规范化填空输入（去空白、书名号及常见标点），用于宽松判分 */
export function normalizeFillText(raw: string): string {
  return raw
    .normalize('NFKC')
    .trim()
    .replace(/[\s\u3000《》<>「」『』“”"'()（）,，、。；;：:]/g, '')
    .toLowerCase();
}

export function checkFillBlankAnswer(item: ZhongjiFillBlank, userInput: string): boolean {
  const norm = normalizeFillText(userInput);
  if (!norm) return false;
  return item.acceptedAnswers.some((ans) => normalizeFillText(ans) === norm);
}
