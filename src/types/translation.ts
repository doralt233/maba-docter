import type { Annotation } from './article';

export interface SentenceTranslation {
  /** 经核对可逐项对应的断句层级，未标记的句子不自动拆译。 */
  split?: "clause" | "sentence" | "semicolon";
  /** 与原文严格对齐的简体原文分句 */
  src: string;
  /** 准确晓畅的现代汉语白话译文 */
  zh: string;
}

/** 某篇文章按段落 ID 索引的分句译文映射 */
export type ArticleTranslations = Record<string, SentenceTranslation[]>;

export type SelectionLookupMode = 'char' | 'phrase' | 'clause' | 'multi';

export interface MatchedSentenceItem {
  paragraphId: string;
  paragraphIndex: number;
  sentenceIndex: number;
  srcSc: string;
  zh: string;
  isMatched: boolean;
}

export interface DirectExplanation {
  /** 标题词/字（原样展示） */
  termSc: string;
  termTc?: string;
  pinyin?: string;
  badge: string;
  /** 仅展示该字/词在当前原文中的准确意思 */
  meaning: string;
  /** 该字的其他常见义项，严格与文中义分离展示 */
  otherMeanings?: string[];
  detail?: string;
  /** 当选中单字属于某个复合词内部时，附带该所属词组注释 */
  parentTerm?: {
    sc: string;
    tc: string;
    annotation: Annotation;
  };
  /** 无法直接整词释义的短片段可给出逐字拆解 */
  charBreakdown?: Array<{
    char: string;
    pinyin: string;
    meaning: string;
  }>;
}

export interface SelectionTranslationResult {
  articleId: string;
  selectedText: string;
  mode: SelectionLookupMode;
  /** 模式 1/2（单字或词组）：直接给出的字词释义 */
  direct?: DirectExplanation;
  /** 模式 3（单句/子句）：精准对应的本句/本子句译文 */
  clausePair?: {
    exact: boolean;
    srcSc: string;
    zh: string;
    paragraphIndex: number;
  };
  /** 是否因为该字/句无法脱离语境单独解释，而需要主动在下方展示上下文理解翻译 */
  needsContext: boolean;
  /** 为什么展示上下文的简短说明，如“虚词需结合语境理解”、“该句承接上文，附上下文对照” */
  contextReason?: string;
  /** 命中句或上下文补充句（用于多句模式，或 needsContext 时展示，或按需折叠展开） */
  contextSentences: MatchedSentenceItem[];
  /** 涉及的完整段落（用于一键展开整段完整对照译文） */
  involvedParagraphs: Array<{
    paragraphId: string;
    paragraphIndex: number;
    sentences: SentenceTranslation[];
  }>;
}
