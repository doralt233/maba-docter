import type { Article, Paragraph, TextSegment } from '../types/article';
import type {
  ArticleTranslations,
  DirectExplanation,
  MatchedSentenceItem,
  SelectionTranslationResult,
  SentenceTranslation,
} from '../types/translation';
import { CLASSICAL_CHAR_DICT } from '../data/charDictionary';
import { resolveMultiSenseChar, splitDictMeanings } from '../data/contextualCharSenses';
import { selectionGlosses } from '../data/selectionGlosses';

const STRIP_PUNCT_RE = /[\s，。、；：？！“”‘’「」『』（）《》〈〉—…·,.;:?!'"()\-]/g;

// 承前指代或省略主语的短句特征：单独看往往缺主语/前因，需要下方自动补充上下文理解
const CONTEXT_DEPENDENT_CLAUSE_START_RE =
  /^(此|是|彼|其|若|故|遂|乃|然|因|是以|于是|如此|由是|斯|兹|而|则|又|亦|复|果|即|不治|不可|未也|未之|何如|何谓|若我何|皆同|皆如|如言|一如|良由此|反此|所以尔者)/;

function stripPunct(str: string): string {
  return str.replace(STRIP_PUNCT_RE, '');
}

/**
 * 克隆 Range 内容并移除 <rt> 注音与标记为 data-ignore-selection 的角标，提取纯净原文
 */
export function extractCleanRangeText(range: Range): string {
  const fragment = range.cloneContents();
  fragment.querySelectorAll('rt, [data-ignore-selection="true"]').forEach((node) => node.remove());
  return (fragment.textContent ?? '').replace(/\s+/g, '').trim();
}

function getCleanOffsetInContainer(container: Element, node: Node, offset: number): number {
  try {
    const pre = document.createRange();
    pre.selectNodeContents(container);
    pre.setEnd(node, offset);
    return stripPunct(extractCleanRangeText(pre)).length;
  } catch {
    return 0;
  }
}

export interface RawSelectionContext {
  selectedText: string;
  startParaId: string | null;
  endParaId: string | null;
  startCleanOffset: number;
  endCleanOffset: number;
}

/**
 * 从当前浏览器 Selection 提取选区文本与起止段落及字符偏移
 */
export function readReaderSelection(readerRoot: HTMLElement | null): RawSelectionContext | null {
  if (!readerRoot) return null;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;

  const range = sel.getRangeAt(0);
  if (!readerRoot.contains(range.commonAncestorContainer)) return null;

  let selectedText = extractCleanRangeText(range);
  if (!selectedText || stripPunct(selectedText).length === 0) return null;

  const findParaBlock = (node: Node): HTMLElement | null => {
    const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    return el?.closest('[data-para-block="true"]') as HTMLElement | null;
  };

  const startBlock = findParaBlock(range.startContainer);
  const endBlock = findParaBlock(range.endContainer);

  if (!startBlock || !endBlock) return null;
  const startParaId = startBlock.dataset.paraId ?? null;
  const endParaId = endBlock.dataset.paraId ?? null;
  const startCleanOffset = getCleanOffsetInContainer(startBlock, range.startContainer, range.startOffset);
  const endCleanOffset = getCleanOffsetInContainer(endBlock, range.endContainer, range.endOffset);

  // 对照阅读时，跨行选择可能包含同一段的两份文字。按实际起止位置只取一次。
  if (startBlock !== endBlock) {
    const seen = new Set<string>();
    const parts: string[] = [];
    for (const block of readerRoot.querySelectorAll<HTMLElement>('[data-para-block="true"]')) {
      const id = block.dataset.paraId;
      if (!id || seen.has(id) || !range.intersectsNode(block)) continue;
      seen.add(id);
      const sub = document.createRange();
      sub.selectNodeContents(block);
      const text = stripPunct(extractCleanRangeText(sub));
      const from = id === startParaId ? startCleanOffset : 0;
      const to = id === endParaId ? endCleanOffset : text.length;
      if (from < to) parts.push(text.slice(from, to));
    }
    selectedText = parts.join('');
    if (!selectedText) return null;
  }

  return {
    selectedText,
    startParaId,
    endParaId,
    startCleanOffset,
    endCleanOffset,
  };
}

function paragraphText(p: Paragraph, script: 'sc' | 'tc') {
  return stripPunct(p.segments.map(seg => seg[script]).join(''));
}

/**
 * 在指定段落中按纯净汉字偏移查找落入的重点词 Segment
 */
function findAnnotationAtOffset(
  paragraph: Paragraph,
  cleanOffset: number,
  cleanLen: number
): { exact?: TextSegment; parent?: TextSegment } {
  let cursor = 0;
  const selEnd = cleanOffset + cleanLen;

  for (const seg of paragraph.segments) {
    const segCleanLen = stripPunct(seg.sc).length;
    const segStart = cursor;
    const segEnd = cursor + segCleanLen;
    cursor = segEnd;

    if (!seg.annotation) continue;

    if (segStart === cleanOffset && segEnd === selEnd) {
      return { exact: seg };
    }
    if (cleanOffset >= segStart && selEnd <= segEnd) {
      return { parent: seg };
    }
  }
  return {};
}

// 只在已核对的断句层级按位置取译文，不能用重复字串或标点总数猜测。
function alignedClause(sent: SentenceTranslation, from: number, to: number) {
  if (!sent.split) return null;
  const separator = sent.split === 'clause' ? /[，；。！？]/ :
    sent.split === 'sentence' ? /[；。！？]/ : /；/;
  const parts = (text: string) => text.split(separator)
    .map(part => part.replace(/^[”’“‘]+|[”’“‘]+$/g, '')).filter(part => stripPunct(part));
  const src = parts(sent.src);
  const zh = parts(sent.zh);
  if (src.length !== zh.length) return null;
  let cursor = 0;
  let first = -1;
  for (let i = 0; i < src.length; i++) {
    if (from === cursor) first = i;
    cursor += stripPunct(src[i]).length;
    if (first >= 0 && cursor === to) {
      return { srcSc: src.slice(first, i + 1).join('，'), zh: zh.slice(first, i + 1).join('，') };
    }
  }
  return null;
}

function explainChar(p: Paragraph, sc: string, tc: string, at: number): DirectExplanation {
  const ch = sc[at];
  const { exact, parent } = findAnnotationAtOffset(p, at, 1);
  const start = Math.max(0, at - 10);
  const sense = resolveMultiSenseChar(ch, tc[at], sc.slice(start, at + 11), at - start);
  const entry = CLASSICAL_CHAR_DICT[ch];
  const term = { termSc: ch, termTc: tc[at] !== ch ? tc[at] : undefined };
  if (exact?.annotation) {
    const { pinyin, meaning, detail, tag } = exact.annotation;
    return { ...term, pinyin, meaning, detail, badge: tag ? '文中义 · ' + tag : '文中义',
      otherMeanings: sense?.otherMeanings };
  }
  const parentTerm = parent?.annotation ? { sc: parent.sc, tc: parent.tc, annotation: parent.annotation } : undefined;
  if (sense && !sense.isReference) {
    return { ...term, parentTerm, badge: '文中义 · ' + sense.pos, pinyin: sense.pinyin,
      meaning: sense.inContextMeaning, otherMeanings: sense.otherMeanings };
  }
  if (parentTerm && parent) {
    const i = at - stripPunct(p.segments.slice(0, p.segments.indexOf(parent)).map(s => s.sc).join('')).length;
    const syllables = parentTerm.annotation.pinyin.split(/[ ,，]+/);
    return { ...term, parentTerm, badge: '词中用字', meaning: '“' + parentTerm.sc + '”在这里指' + parentTerm.annotation.meaning,
      pinyin: syllables.length === stripPunct(parentTerm.sc).length ? syllables[i] : undefined };
  }
  if (sense) return { ...term, badge: '常见义 · ' + sense.pos, meaning: sense.inContextMeaning,
    pinyin: sense.pinyin, otherMeanings: sense.otherMeanings };
  if (entry) {
    const { primary, others } = splitDictMeanings(entry.meaning);
    return { ...term, pinyin: entry.pinyin, badge: entry.pos === '字义' ? '常见义' : '常见义 · ' + entry.pos, meaning: primary, otherMeanings: others };
  }
  return { ...term, badge: '结合原句', meaning: '暂未收录这个字的独立释义，请对照下方译文。' };
}

export function matchSelectionToTranslations(
  article: Article,
  allArticles: Article[],
  articleTranslations: ArticleTranslations,
  ctx: RawSelectionContext
): SelectionTranslationResult | null {
  const start = article.paragraphs.findIndex(p => p.id === ctx.startParaId);
  const end = article.paragraphs.findIndex(p => p.id === ctx.endParaId);
  if (start < 0 || end < start) return null;
  const selected = stripPunct(ctx.selectedText);
  if (!selected) return null;
  const involvedParagraphs: SelectionTranslationResult['involvedParagraphs'] = [];
  const hits: MatchedSentenceItem[] = [];
  let localFrom = 0;
  let selectionSc = '';
  let selectionTc = '';
  for (let i = start; i <= end; i++) {
    const para = article.paragraphs[i];
    const sc = paragraphText(para, 'sc');
    const from = i === start ? ctx.startCleanOffset : 0;
    const to = i === end ? ctx.endCleanOffset : sc.length;
    if (from < 0 || to < from || to > sc.length) return null;
    if (from === to) continue;
    selectionSc += sc.slice(from, to);
    selectionTc += paragraphText(para, 'tc').slice(from, to);
    const sentences = articleTranslations[para.id];
    if (!sentences?.length) return null;
    involvedParagraphs.push({ paragraphId: para.id, paragraphIndex: i, sentences });
    let cursor = 0;
    sentences.forEach((sent, sentenceIndex) => {
      const next = cursor + stripPunct(sent.src).length;
      if (next > from && cursor < to) {
        localFrom = from - cursor;
        hits.push({ paragraphId: para.id, paragraphIndex: i, sentenceIndex,
          srcSc: sent.src, zh: sent.zh, isMatched: true });
      }
      cursor = next;
    });
  }
  if (!hits.length || selected.length !== selectionSc.length ||
    selected.split('').some((ch, i) => ch !== selectionSc[i] && ch !== selectionTc[i])) return null;
  const base = { articleId: article.id, selectedText: ctx.selectedText, involvedParagraphs, contextSentences: hits };
  if (hits.length > 1) return { ...base, mode: 'multi', needsContext: false };

  const hit = hits[0];
  const p = article.paragraphs[hit.paragraphIndex];
  const sc = paragraphText(p, 'sc');
  const tc = paragraphText(p, 'tc');
  const at = hit.paragraphIndex === start ? ctx.startCleanOffset : 0;
  const size = selectionSc.length;
  if (size === 1) {
    const direct = explainChar(p, sc, tc, at);
    return { ...base, mode: 'char', direct, needsContext: true };
  }

  const { exact, parent } = findAnnotationAtOffset(p, at, size);
  if (exact?.annotation) {
    const { pinyin, meaning, detail, tag } = exact.annotation;
    return { ...base, mode: 'phrase', needsContext: false, direct: {
      termSc: exact.sc, termTc: exact.tc !== exact.sc ? exact.tc : undefined,
      pinyin, meaning, detail, badge: tag || '重点词释义' } };
  }
  // 同形词不能跨篇照搬。只为固定术语复用重点词注。
  if (['腠理', '麻沸散', '尸蹶', '头风', '伤寒', '禁方', '五禽之戏'].includes(selectionSc)) {
    const term = allArticles.flatMap(a => a.paragraphs).flatMap(para => para.segments)
      .find(seg => seg.sc === selectionSc && seg.annotation);
    if (term?.annotation) {
      const { pinyin, meaning } = term.annotation;
      return { ...base, mode: 'phrase', needsContext: true, direct: {
        termSc: selectionSc, termTc: selectionSc === selectionTc ? undefined : selectionTc,
        pinyin, meaning, badge: '术语参考' } };
    }
  }
  const sent = articleTranslations[p.id][hit.sentenceIndex];
  const full = size === stripPunct(sent.src).length;
  const gloss = selectionGlosses[p.id]?.[selectionSc];
  const pair = full ? { srcSc: sent.src, zh: sent.zh } : gloss ? { srcSc: selectionSc, zh: gloss } :
    alignedClause(sent, localFrom, localFrom + size);
  if (pair || size > 6) {
    const needsPrev = hit.sentenceIndex > 0 && CONTEXT_DEPENDENT_CLAUSE_START_RE.test(selectionSc);
    if (needsPrev) {
      const prev = articleTranslations[p.id][hit.sentenceIndex - 1];
      hits.unshift({ ...hit, sentenceIndex: hit.sentenceIndex - 1, srcSc: prev.src, zh: prev.zh, isMatched: false });
    }
    return { ...base, mode: 'clause', needsContext: needsPrev,
      clausePair: { ...(pair ?? { srcSc: sent.src, zh: sent.zh }), exact: !!pair, paragraphIndex: hit.paragraphIndex } };
  }

  const charBreakdown = selectionSc.split('').map((char, i) => {
    const item = explainChar(p, sc, tc, at + i);
    return { char, pinyin: item.pinyin ?? '', meaning: item.badge.startsWith('常见义') ? '常见义：' + item.meaning : item.meaning };
  });
  return { ...base, mode: 'phrase', needsContext: true, direct: {
    termSc: selectionSc, termTc: selectionSc !== selectionTc ? selectionTc : undefined,
    badge: '短语参考', meaning: parent?.annotation ? '属于“' + parent.sc + '”：' + parent.annotation.meaning :
      '请结合下方原句理解，逐字释义不能直接拼成译文。', charBreakdown } };
}
