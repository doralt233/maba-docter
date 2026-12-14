export interface Annotation {
  pinyin: string;       // 带声调拼音，如 "huàn"
  tag?: string;         // 如 "通假字" | "古今异义" | "中医术语" | "词类活用" | "难读字" | "虚词" | "重点实词"
  meaning: string;      // 简明释义
  detail?: string;      // 补充说明或语境解析
}

export interface TextSegment {
  id: string;
  sc: string;           // 简体文本片段
  tc: string;           // 繁体文本片段（与 sc 严格一一对应）
  annotation?: Annotation; // 存在此字段即表示可点击查注的重点词
}

export interface Paragraph {
  id: string;
  segments: TextSegment[];
}

export interface Article {
  id: string;
  titleSc: string;
  titleTc: string;
  author: string;
  source: string;
  intro: string;
  paragraphs: Paragraph[];
}

export type ScriptMode = 'sc' | 'tc' | 'parallel';
export type ParallelOrder = 'tc-sc' | 'sc-tc';
export type ThemeMode = 'xuan' | 'white' | 'dark';
export type FontSizeLevel = 1 | 2 | 3 | 4;
export type LineHeightLevel = 'compact' | 'normal' | 'relaxed';
export type ActiveTab = 'toc' | 'reader' | 'search' | 'vocab';

export interface ReaderSettings {
  scriptMode: ScriptMode;
  parallelOrder: ParallelOrder;
  showPinyin: boolean;
  showHighlights: boolean;
  theme: ThemeMode;
  fontSize: FontSizeLevel;
  lineHeight: LineHeightLevel;
}

export interface ReadingProgress {
  currentArticleId: string;
  scrollPositions: Record<string, number>;
}

export interface VocabItem {
  key: string; // `${articleId}:${paragraphId}:${segmentId}`
  articleId: string;
  articleTitleSc: string;
  articleTitleTc: string;
  paragraphId: string;
  segmentId: string;
  sc: string;
  tc: string;
  annotation: Annotation;
  contextSc: string;
  addedAt: number;
}

export interface JumpTarget {
  articleId: string;
  paragraphId: string;
  segmentId?: string;
  keyword?: string;
  nonce: number;
}
