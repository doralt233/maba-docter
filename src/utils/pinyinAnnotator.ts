import type { Paragraph } from '../types/article';
import { CLASSICAL_CHAR_DICT } from '../data/charDictionary';
import { resolveMultiSenseChar } from '../data/contextualCharSenses';

const HAN_CHAR_RE = /[\u3400-\u9FFF\uF900-\uFAFF]/;
const STRIP_PUNCT_RE = /[\s，。、；：？！“”‘’「」『』（）《》〈〉—…·,.;:?!'"()\-]/g;

export interface AnnotatedChar {
  char: string;
  pinyin: string | null;
}

function normalizePinyinToken(raw: string): string {
  const first = raw.split('/')[0]?.trim() ?? '';
  return first;
}

function parseAnnotationSyllables(rawPinyin: string, hanCount: number): string[] | null {
  const cleaned = rawPinyin
    .replace(/（[^）]*）|\([^)]*\)/g, '')
    .replace(/[，,、。；;·]+/g, ' ')
    .trim();
  if (!cleaned) return null;
  const tokens = cleaned
    .split(/\s+/)
    .map(normalizePinyinToken)
    .filter(Boolean);
  if (tokens.length === hanCount) {
    return tokens;
  }
  return null;
}

/**
 * 为整段文本的所有 TextSegment 生成逐字注音（开启注音时覆盖正文全部汉字）
 * 优先级：重点词教材注音 > 语境多音字规则 > 全量离线单字字典
 */
export function buildParagraphPinyinMap(
  paragraph: Paragraph,
  script: 'sc' | 'tc'
): Map<string, AnnotatedChar[]> {
  const rawSc = paragraph.segments.map((s) => s.sc).join('');
  const cleanSc = rawSc.replace(STRIP_PUNCT_RE, '');

  const result = new Map<string, AnnotatedChar[]>();
  let cleanCursor = 0;

  for (const seg of paragraph.segments) {
    const scChars = Array.from(seg.sc);
    const tcChars = Array.from(seg.tc);
    const displayChars = script === 'tc' ? tcChars : scChars;

    const hanCount = scChars.filter((c) => HAN_CHAR_RE.test(c)).length;
    const annoSyllables = seg.annotation
      ? parseAnnotationSyllables(seg.annotation.pinyin, hanCount)
      : null;

    const annotated: AnnotatedChar[] = [];
    let annoIdx = 0;

    for (let i = 0; i < scChars.length; i++) {
      const chSc = scChars[i];
      const chTc = tcChars[i] ?? chSc;
      const chDisplay = displayChars[i] ?? chSc;
      const isCleanChar = chSc.replace(STRIP_PUNCT_RE, '').length > 0;
      const currentCleanOffset = cleanCursor;
      if (isCleanChar) {
        cleanCursor += 1;
      }

      if (!HAN_CHAR_RE.test(chSc)) {
        annotated.push({ char: chDisplay, pinyin: null });
        continue;
      }

      let pinyin: string | null = null;

      // 1. 重点词本身携带的权威教材读音
      if (annoSyllables && annoSyllables[annoIdx]) {
        pinyin = annoSyllables[annoIdx];
      }
      annoIdx += 1;

      // 2. 上下文多音字规则
      if (!pinyin && isCleanChar) {
        const winStart = Math.max(0, currentCleanOffset - 10);
        const winEnd = Math.min(cleanSc.length, currentCleanOffset + 11);
        const sense = resolveMultiSenseChar(
          chSc,
          chTc,
          cleanSc.slice(winStart, winEnd),
          currentCleanOffset - winStart
        );
        if (sense?.pinyin) {
          pinyin = normalizePinyinToken(sense.pinyin);
        }
      }

      // 3. 全量离线单字字典兜底（覆盖全部 6974 字）
      if (!pinyin) {
        const entry = CLASSICAL_CHAR_DICT[chSc];
        if (entry?.pinyin) {
          pinyin = normalizePinyinToken(entry.pinyin);
        }
      }

      annotated.push({ char: chDisplay, pinyin });
    }

    result.set(seg.id, annotated);
  }

  return result;
}
