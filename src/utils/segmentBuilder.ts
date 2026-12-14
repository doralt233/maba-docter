import type { Annotation, Paragraph, TextSegment } from '../types/article';

export type SegmentTuple =
  | readonly [sc: string, tc: string]
  | readonly [sc: string, tc: string, annotation: Annotation];

/**
 * 构建单个段落的片段数组，保证 sc 与 tc 严格一一对应且每个片段拥有稳定唯一 ID。
 */
export function buildParagraph(id: string, tuples: readonly SegmentTuple[]): Paragraph {
  const segments: TextSegment[] = tuples.map((tuple, index) => {
    const [sc, tc, annotation] = tuple;
    return {
      id: `${id}-s${index + 1}`,
      sc,
      tc,
      ...(annotation ? { annotation } : {}),
    };
  });
  return { id, segments };
}

export function countArticleChars(paragraphs: Paragraph[]): number {
  let total = 0;
  for (const p of paragraphs) {
    for (const s of p.segments) {
      total += s.sc.replace(/[\s，。、；：？！“”‘’（）《》〈〉—…·]/g, '').length;
    }
  }
  return total;
}

export function countArticleAnnotations(paragraphs: Paragraph[]): number {
  let total = 0;
  for (const p of paragraphs) {
    for (const s of p.segments) {
      if (s.annotation) total += 1;
    }
  }
  return total;
}

export function getParagraphPlainText(paragraph: Paragraph, script: 'sc' | 'tc'): string {
  return paragraph.segments.map((s) => (script === 'sc' ? s.sc : s.tc)).join('');
}
