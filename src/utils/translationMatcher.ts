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
import { normalizeForSearch } from './searchEngine';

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

  const selectedText = extractCleanRangeText(range);
  if (!selectedText || stripPunct(selectedText).length === 0) return null;

  const findParaBlock = (node: Node): HTMLElement | null => {
    const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    return el?.closest('[data-para-block="true"]') as HTMLElement | null;
  };

  const startBlock = findParaBlock(range.startContainer);
  const endBlock = findParaBlock(range.endContainer);

  const startParaId = startBlock?.dataset.paraId ?? null;
  const endParaId = endBlock?.dataset.paraId ?? startParaId;

  const startCleanOffset = startBlock
    ? getCleanOffsetInContainer(startBlock, range.startContainer, range.startOffset)
    : 0;
  const endCleanOffset = endBlock
    ? getCleanOffsetInContainer(endBlock, range.endContainer, range.endOffset)
    : startCleanOffset + stripPunct(selectedText).length;

  return {
    selectedText,
    startParaId,
    endParaId,
    startCleanOffset,
    endCleanOffset,
  };
}

/**
 * 在段落中按纯净汉字偏移取出对应位置的简体字、繁体正字及前后局部语境窗口
 */
function extractCharContextAtOffset(
  paragraph: Paragraph,
  cleanOffset: number
): { chSc: string; chTc: string; windowSc: string } {
  const scChars: string[] = [];
  const tcChars: string[] = [];

  for (const seg of paragraph.segments) {
    const sArr = Array.from(seg.sc);
    const tArr = Array.from(seg.tc);
    const len = Math.min(sArr.length, tArr.length);
    for (let i = 0; i < len; i++) {
      if (!STRIP_PUNCT_RE.test(sArr[i])) {
        scChars.push(sArr[i]);
        tcChars.push(tArr[i]);
      }
      STRIP_PUNCT_RE.lastIndex = 0;
    }
  }

  const idx = Math.max(0, Math.min(cleanOffset, scChars.length - 1));
  const winStart = Math.max(0, idx - 6);
  const winEnd = Math.min(scChars.length, idx + 7);
  return {
    chSc: scChars[idx] ?? '',
    chTc: tcChars[idx] ?? scChars[idx] ?? '',
    windowSc: scChars.slice(winStart, winEnd).join(''),
  };
}

/**
 * 收集某单字除当前文中义之外的其他常见义项（去重，绝不混入主释义）
 */
function collectOtherMeanings(
  chSc: string,
  chTc: string,
  windowSc: string,
  primaryMeaning: string
): string[] {
  const multi = resolveMultiSenseChar(chSc, chTc, windowSc);
  const candidates: string[] = [];

  if (multi) {
    if (!primaryMeaning.includes(multi.inContextMeaning) && !multi.inContextMeaning.includes(primaryMeaning)) {
      candidates.push(`（${multi.pos}）${multi.inContextMeaning}`);
    }
    candidates.push(...multi.otherMeanings);
  } else {
    const dictEntry = CLASSICAL_CHAR_DICT[chSc];
    if (dictEntry) {
      const { primary, others } = splitDictMeanings(dictEntry.meaning);
      for (const item of [primary, ...others]) {
        if (!primaryMeaning.includes(item) && !item.includes(primaryMeaning)) {
          candidates.push(item);
        }
      }
    }
  }

  return Array.from(new Set(candidates)).filter(Boolean);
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

/**
 * 尝试将一整句按对称标点（分号 → 逗号）细分为子句，精准提取用户选中的那一小句译文
 */
function tryExtractSubClause(
  sent: SentenceTranslation,
  normSelected: string,
  allArticles: Article[]
): { srcSc: string; zh: string; isExactSubClause: boolean } | null {
  const delimiters = [/[；;]/, /[；;，,]/];

  for (const re of delimiters) {
    const srcParts = sent.src.split(re).map((s) => s.trim()).filter(Boolean);
    const zhParts = sent.zh.split(re).map((s) => s.trim()).filter(Boolean);

    // 仅当原文与译文的分句结构完全一一对应时才进行精细切分，确保零错位
    if (srcParts.length > 1 && srcParts.length === zhParts.length) {
      const hitIndices: number[] = [];
      for (let i = 0; i < srcParts.length; i++) {
        const cleanPart = stripPunct(normalizeForSearch(srcParts[i], allArticles));
        if (!cleanPart) continue;
        if (cleanPart.includes(normSelected) || normSelected.includes(cleanPart)) {
          hitIndices.push(i);
        }
      }

      if (hitIndices.length > 0 && hitIndices.length < srcParts.length) {
        const first = hitIndices[0];
        const last = hitIndices[hitIndices.length - 1];
        const joinedSrc = srcParts.slice(first, last + 1).join('，');
        const joinedZh = zhParts.slice(first, last + 1).join('，');
        return {
          srcSc: joinedSrc,
          zh: joinedZh,
          isExactSubClause: true,
        };
      }
    }
  }
  return null;
}

/**
 * 收集紧邻上下文句子（优先本句 + 若需补上文则附前一句）
 */
function buildContextWindow(
  sentences: SentenceTranslation[],
  paragraphId: string,
  paragraphIndex: number,
  hitIndices: number[],
  includePrevIfNeeded: boolean
): MatchedSentenceItem[] {
  const indexSet = new Set<number>(hitIndices);
  if (includePrevIfNeeded && hitIndices.length > 0 && hitIndices[0] > 0) {
    indexSet.add(hitIndices[0] - 1);
  }
  const sorted = Array.from(indexSet).sort((a, b) => a - b);
  return sorted.map((sIdx) => ({
    paragraphId,
    paragraphIndex,
    sentenceIndex: sIdx,
    srcSc: sentences[sIdx].src,
    zh: sentences[sIdx].zh,
    isMatched: hitIndices.includes(sIdx),
  }));
}

/**
 * 真正的逐字、逐词、逐句精准译注匹配引擎（简繁互通）：
 * - 单选 1 个字：优先精确单字注释/字典释义；仅当该字为虚词、多义语境字、复音词成分或生僻字时，自动在下方补充上下文理解翻译。
 * - 选 2~6 字词组：优先精确词组注释；若是跨词残段或无法单独解释，给出逐字拆解 + 下方上下文理解翻译。
 * - 选单个句子/分句：精准定位并输出该句（或该对称子句）直译；仅当句子残缺或高度依赖上文指代时，下方才自动附加「上下文理解翻译」。
 * - 选多句/跨段：逐句清晰对照。
 */
export function matchSelectionToTranslations(
  article: Article,
  allArticles: Article[],
  articleTranslations: ArticleTranslations,
  ctx: RawSelectionContext
): SelectionTranslationResult | null {
  const normSelected = stripPunct(normalizeForSearch(ctx.selectedText, allArticles));
  if (!normSelected) return null;

  const paraIds = article.paragraphs.map((p) => p.id);
  let startIdx = ctx.startParaId ? paraIds.indexOf(ctx.startParaId) : -1;
  let endIdx = ctx.endParaId ? paraIds.indexOf(ctx.endParaId) : startIdx;

  // 若未能从 DOM 拿到段落 ID，则通过简繁归一化文本定位
  if (startIdx === -1) {
    for (let i = 0; i < article.paragraphs.length; i++) {
      const pId = article.paragraphs[i].id;
      const sentences = articleTranslations[pId] ?? [];
      const paraClean = stripPunct(sentences.map((s) => s.src).join(''));
      if (paraClean.includes(normSelected)) {
        startIdx = i;
        endIdx = i;
        break;
      }
    }
  }

  if (startIdx === -1) return null;
  if (endIdx < startIdx) {
    const tmp = startIdx;
    startIdx = endIdx;
    endIdx = tmp;
  }

  const involvedParagraphs: SelectionTranslationResult['involvedParagraphs'] = [];
  const allMatchedItems: MatchedSentenceItem[] = [];
  let singleParaMatchedIndices: number[] = [];
  let singleParaExactSelBegin = ctx.startCleanOffset;

  for (let pIndex = startIdx; pIndex <= endIdx; pIndex++) {
    const pId = paraIds[pIndex];
    const sentences = articleTranslations[pId] ?? [];
    if (sentences.length === 0) continue;

    involvedParagraphs.push({
      paragraphId: pId,
      paragraphIndex: pIndex,
      sentences,
    });

    let cursor = 0;
    const spans = sentences.map((s) => {
      const clean = stripPunct(normalizeForSearch(s.src, allArticles));
      const begin = cursor;
      const end = cursor + clean.length;
      cursor = end;
      return { begin, end, clean };
    });

    const fullParaClean = spans.map((s) => s.clean).join('');

    let selBegin: number;
    let selEnd: number;

    if (startIdx === endIdx) {
      const exactIdx = fullParaClean.indexOf(normSelected, Math.max(0, ctx.startCleanOffset - 4));
      if (exactIdx !== -1) {
        selBegin = exactIdx;
        selEnd = exactIdx + normSelected.length;
      } else {
        const fallbackIdx = fullParaClean.indexOf(normSelected);
        if (fallbackIdx !== -1) {
          selBegin = fallbackIdx;
          selEnd = fallbackIdx + normSelected.length;
        } else {
          selBegin = Math.min(ctx.startCleanOffset, fullParaClean.length);
          selEnd = Math.max(selBegin + 1, Math.min(ctx.endCleanOffset, fullParaClean.length));
        }
      }
      singleParaExactSelBegin = selBegin;
    } else if (pIndex === startIdx) {
      selBegin = Math.min(ctx.startCleanOffset, Math.max(0, fullParaClean.length - 1));
      selEnd = fullParaClean.length;
    } else if (pIndex === endIdx) {
      selBegin = 0;
      selEnd = Math.max(1, Math.min(ctx.endCleanOffset, fullParaClean.length));
    } else {
      selBegin = 0;
      selEnd = fullParaClean.length;
    }

    sentences.forEach((sent, sIdx) => {
      const { begin, end } = spans[sIdx];
      if (end > selBegin && begin < selEnd) {
        if (startIdx === endIdx) singleParaMatchedIndices.push(sIdx);
        allMatchedItems.push({
          paragraphId: pId,
          paragraphIndex: pIndex,
          sentenceIndex: sIdx,
          srcSc: sent.src,
          zh: sent.zh,
          isMatched: true,
        });
      }
    });
  }

  if (allMatchedItems.length === 0 && involvedParagraphs.length > 0) {
    const first = involvedParagraphs[0];
    singleParaMatchedIndices = [0];
    allMatchedItems.push({
      paragraphId: first.paragraphId,
      paragraphIndex: first.paragraphIndex,
      sentenceIndex: 0,
      srcSc: first.sentences[0].src,
      zh: first.sentences[0].zh,
      isMatched: true,
    });
  }

  const chars = Array.from(normSelected);
  const isSinglePara = startIdx === endIdx;
  const targetPara = article.paragraphs[startIdx];
  const targetParaSentences = articleTranslations[targetPara.id] ?? [];

  // =========================================================================
  // 模式 1：单字精准释义（选中 1 个汉字 —— 只给原文中这个字的意思，其他义项单独分列）
  // =========================================================================
  if (isSinglePara && chars.length === 1) {
    const ch = chars[0];
    const { exact, parent } = findAnnotationAtOffset(targetPara, singleParaExactSelBegin, 1);
    const { chTc, windowSc } = extractCharContextAtOffset(targetPara, singleParaExactSelBegin);
    const multiResolved = resolveMultiSenseChar(ch, chTc, windowSc);
    const dictEntry = CLASSICAL_CHAR_DICT[ch];
    const displayTc = chTc && chTc !== ch ? chTc : ctx.selectedText !== ch ? ctx.selectedText : undefined;

    // 1A. 精准命中该段重点单字注解（如通假字、古今异义单字）
    if (exact && exact.annotation) {
      const anno = exact.annotation;
      const otherMeanings = collectOtherMeanings(ch, exact.tc, windowSc, anno.meaning);
      const needsCtx = Boolean(
        anno.tag === '通假字' || anno.tag === '虚词' || anno.tag === '词类活用' || multiResolved?.needsContext
      );
      return {
        articleId: article.id,
        selectedText: ctx.selectedText,
        mode: 'char',
        direct: {
          termSc: exact.sc,
          termTc: exact.tc !== exact.sc ? exact.tc : undefined,
          pinyin: anno.pinyin,
          badge: anno.tag ? `文中义 · ${anno.tag}` : '文中义',
          meaning: anno.meaning,
          otherMeanings: otherMeanings.length > 0 ? otherMeanings : undefined,
          detail: anno.detail,
        },
        needsContext: needsCtx,
        contextReason: needsCtx ? '该字在本句有特定语法/通假用法，附所在句对照理解' : undefined,
        contextSentences: buildContextWindow(
          targetParaSentences,
          targetPara.id,
          startIdx,
          singleParaMatchedIndices,
          false
        ),
        involvedParagraphs,
      };
    }

    // 1B. 命中高频多义单字语境判别器：锁定唯一文中义，其余义项严格分列
    if (multiResolved) {
      const inCompound = Boolean(parent && parent.annotation && stripPunct(parent.sc).length > 1);
      const needsCtx = Boolean(multiResolved.needsContext || inCompound);
      let reason: string | undefined;
      if (inCompound && parent) {
        reason = `“${ch}”在此处为复合词“${parent.sc}”的组成部分，附词组与原句辅助理解`;
      } else if (multiResolved.needsContext) {
        reason = `“${ch}”在句中属虚词或特定语法用法，附所在句对照理解`;
      }

      return {
        articleId: article.id,
        selectedText: ctx.selectedText,
        mode: 'char',
        direct: {
          termSc: ch,
          termTc: displayTc,
          pinyin: multiResolved.pinyin,
          badge: `文中义 · ${multiResolved.pos}`,
          meaning: multiResolved.inContextMeaning,
          otherMeanings:
            multiResolved.otherMeanings.length > 0 ? multiResolved.otherMeanings : undefined,
          parentTerm:
            inCompound && parent && parent.annotation
              ? { sc: parent.sc, tc: parent.tc, annotation: parent.annotation }
              : undefined,
        },
        needsContext: needsCtx,
        contextReason: reason,
        contextSentences: buildContextWindow(
          targetParaSentences,
          targetPara.id,
          startIdx,
          singleParaMatchedIndices,
          false
        ),
        involvedParagraphs,
      };
    }

    // 1C. 命中通用单字字典：首义作主释义，其余义项拆分至“其他义项”不混写
    if (dictEntry) {
      const { primary, others } = splitDictMeanings(dictEntry.meaning);
      const inCompound = Boolean(parent && parent.annotation && stripPunct(parent.sc).length > 1);
      const needsCtx = Boolean(dictEntry.contextDependent || inCompound);
      let reason: string | undefined;
      if (inCompound && parent) {
        reason = `“${ch}”在此处为复合词“${parent.sc}”的组成部分，需结合词组与原句理解`;
      } else if (dictEntry.contextDependent) {
        reason = `“${ch}”为多义/虚词，需结合所在句上下文确定含义`;
      }

      return {
        articleId: article.id,
        selectedText: ctx.selectedText,
        mode: 'char',
        direct: {
          termSc: ch,
          termTc: displayTc,
          pinyin: dictEntry.pinyin,
          badge: `文中义 · ${dictEntry.pos}`,
          meaning: primary,
          otherMeanings: others.length > 0 ? others : undefined,
          parentTerm:
            inCompound && parent && parent.annotation
              ? { sc: parent.sc, tc: parent.tc, annotation: parent.annotation }
              : undefined,
        },
        needsContext: needsCtx,
        contextReason: reason,
        contextSentences: buildContextWindow(
          targetParaSentences,
          targetPara.id,
          startIdx,
          singleParaMatchedIndices,
          false
        ),
        involvedParagraphs,
      };
    }

    // 1D. 生僻字或专名用字：无法脱离语境孤立解释，自动在下方附上上下文理解
    return {
      articleId: article.id,
      selectedText: ctx.selectedText,
      mode: 'char',
      direct: {
        termSc: ch,
        termTc: displayTc,
        badge: '语境单字',
        meaning:
          parent && parent.annotation
            ? `为文中“${parent.sc}”用字（${parent.annotation.meaning}）`
            : '该字多用于专名、联绵词或特定语境中，不宜孤立单解，请结合下方原句理解。',
        parentTerm:
          parent && parent.annotation
            ? { sc: parent.sc, tc: parent.tc, annotation: parent.annotation }
            : undefined,
      },
      needsContext: true,
      contextReason: '该单字无法脱离语境独立解释，已自动补充所在句上下文译文',
      contextSentences: buildContextWindow(
        targetParaSentences,
        targetPara.id,
        startIdx,
        singleParaMatchedIndices,
        false
      ),
      involvedParagraphs,
    };
  }

  // =========================================================================
  // 模式 2：短词/词组精准释义（2~6 字，优先匹配精准词注）
  // =========================================================================
  if (isSinglePara && chars.length >= 2 && chars.length <= 6) {
    const { exact, parent } = findAnnotationAtOffset(
      targetPara,
      singleParaExactSelBegin,
      chars.length
    );

    // 2A. 精准命中本段重点词注
    if (exact && exact.annotation) {
      return {
        articleId: article.id,
        selectedText: ctx.selectedText,
        mode: 'phrase',
        direct: {
          termSc: exact.sc,
          termTc: exact.tc !== exact.sc ? exact.tc : undefined,
          pinyin: exact.annotation.pinyin,
          badge: exact.annotation.tag ? `词义 · ${exact.annotation.tag}` : '重点词释义',
          meaning: exact.annotation.meaning,
          detail: exact.annotation.detail,
        },
        needsContext: false,
        contextSentences: buildContextWindow(
          targetParaSentences,
          targetPara.id,
          startIdx,
          singleParaMatchedIndices,
          false
        ),
        involvedParagraphs,
      };
    }

    // 2B. 在全库 6 篇重点词注中精确匹配相同词形（如其他段出现过的“膏肓”“腠理”“麻沸散”等）
    let globalSeg: TextSegment | null = null;
    outer: for (const art of allArticles) {
      for (const p of art.paragraphs) {
        for (const s of p.segments) {
          if (s.annotation && stripPunct(s.sc) === normSelected) {
            globalSeg = s;
            break outer;
          }
        }
      }
    }

    if (globalSeg && globalSeg.annotation) {
      return {
        articleId: article.id,
        selectedText: ctx.selectedText,
        mode: 'phrase',
        direct: {
          termSc: globalSeg.sc,
          termTc: globalSeg.tc !== globalSeg.sc ? globalSeg.tc : undefined,
          pinyin: globalSeg.annotation.pinyin,
          badge: globalSeg.annotation.tag ? `词义 · ${globalSeg.annotation.tag}` : '词组释义',
          meaning: globalSeg.annotation.meaning,
          detail: globalSeg.annotation.detail,
        },
        needsContext: false,
        contextSentences: buildContextWindow(
          targetParaSentences,
          targetPara.id,
          startIdx,
          singleParaMatchedIndices,
          false
        ),
        involvedParagraphs,
      };
    }

    // 2C. 若刚好是一个完整独立子句（如“阴淫寒疾”“如厕”“不可为也”），交给下方子句模式处理；
    //     否则作为短语片段，提供逐字拆解 + 自动在下方展示上下文理解翻译！
    const singleHit =
      allMatchedItems.length === 1 ? targetParaSentences[singleParaMatchedIndices[0]] : null;
    const subClause = singleHit ? tryExtractSubClause(singleHit, normSelected, allArticles) : null;

    if (!subClause) {
      const breakdown: NonNullable<DirectExplanation['charBreakdown']> = [];
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const { chTc, windowSc } = extractCharContextAtOffset(targetPara, singleParaExactSelBegin + i);
        const multi = resolveMultiSenseChar(ch, chTc, windowSc);
        if (multi) {
          breakdown.push({ char: ch, pinyin: multi.pinyin, meaning: multi.inContextMeaning });
        } else {
          const entry = CLASSICAL_CHAR_DICT[ch];
          if (entry) {
            const { primary } = splitDictMeanings(entry.meaning);
            breakdown.push({ char: ch, pinyin: entry.pinyin, meaning: primary });
          }
        }
      }

      return {
        articleId: article.id,
        selectedText: ctx.selectedText,
        mode: 'phrase',
        direct: {
          termSc: normSelected,
          termTc: ctx.selectedText !== normSelected ? ctx.selectedText : undefined,
          badge: '语境短语',
          meaning:
            parent && parent.annotation
              ? `属于“${parent.sc}”的一部分：${parent.annotation.meaning}`
              : '该片段需结合原句语义连贯理解，以下提供逐字义项与所在句对照译文。',
          parentTerm:
            parent && parent.annotation
              ? { sc: parent.sc, tc: parent.tc, annotation: parent.annotation }
              : undefined,
          charBreakdown: breakdown.length > 0 ? breakdown : undefined,
        },
        needsContext: true,
        contextReason: '短语片段无法脱离句子单独直译，已自动补充上下文理解翻译',
        contextSentences: buildContextWindow(
          targetParaSentences,
          targetPara.id,
          startIdx,
          singleParaMatchedIndices,
          CONTEXT_DEPENDENT_CLAUSE_START_RE.test(normSelected)
        ),
        involvedParagraphs,
      };
    }
  }

  // =========================================================================
  // 模式 3：单句 / 分句精准释义（选区落在单个句子内）
  // =========================================================================
  if (isSinglePara && singleParaMatchedIndices.length === 1) {
    const sIdx = singleParaMatchedIndices[0];
    const hitSentence = targetParaSentences[sIdx];
    const cleanHitSentence = stripPunct(normalizeForSearch(hitSentence.src, allArticles));

    // 先尝试精确匹配对称小句（如逗号/分号并列分句）
    const subClause = tryExtractSubClause(hitSentence, normSelected, allArticles);
    if (subClause) {
      const subClean = stripPunct(normalizeForSearch(subClause.srcSc, allArticles));
      const needsPrevContext =
        CONTEXT_DEPENDENT_CLAUSE_START_RE.test(subClean) ||
        (subClean.length <= 3 && sIdx > 0);
      const isPartialFragment = normSelected.length < subClean.length * 0.65;
      const needsContext = needsPrevContext || isPartialFragment;

      return {
        articleId: article.id,
        selectedText: ctx.selectedText,
        mode: 'clause',
        clausePair: {
          srcSc: subClause.srcSc,
          zh: subClause.zh,
          paragraphIndex: startIdx,
        },
        needsContext,
        contextReason: isPartialFragment
          ? '选区为分句局部片段，附完整原句便于连贯理解'
          : needsPrevContext
            ? '该句承接前文或省略主语，附上下文完整译文辅助理解'
            : undefined,
        contextSentences: buildContextWindow(
          targetParaSentences,
          targetPara.id,
          startIdx,
          [sIdx],
          needsPrevContext
        ),
        involvedParagraphs,
      };
    }

    // 整句匹配：判断该句本身是否依赖前文承接，或选区只是长句里一小段无法再拆分的残句
    const isShortFragmentOfLongSentence =
      cleanHitSentence.length >= 24 && normSelected.length < cleanHitSentence.length * 0.45;
    const startsWithReference =
      sIdx > 0 &&
      (CONTEXT_DEPENDENT_CLAUSE_START_RE.test(cleanHitSentence) ||
        CONTEXT_DEPENDENT_CLAUSE_START_RE.test(normSelected));

    const needsContext = startsWithReference || isShortFragmentOfLongSentence;

    return {
      articleId: article.id,
      selectedText: ctx.selectedText,
      mode: 'clause',
      clausePair: {
        srcSc: hitSentence.src,
        zh: hitSentence.zh,
        paragraphIndex: startIdx,
      },
      needsContext,
      contextReason: startsWithReference
        ? '该句承接上文语境，已在下方附前文对照以便理解'
        : isShortFragmentOfLongSentence
          ? '所选片段位于长句结构内部，以上为该完整句的连贯译文'
          : undefined,
      contextSentences: buildContextWindow(
        targetParaSentences,
        targetPara.id,
        startIdx,
        [sIdx],
        startsWithReference
      ),
      involvedParagraphs,
    };
  }

  // =========================================================================
  // 模式 4：跨多句 / 跨段落对照翻译
  // =========================================================================
  return {
    articleId: article.id,
    selectedText: ctx.selectedText,
    mode: 'multi',
    needsContext: false,
    contextSentences: allMatchedItems,
    involvedParagraphs,
  };
}
