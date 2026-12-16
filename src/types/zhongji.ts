export type SubjectMode = 'yiguwen' | 'zhongji';
export type ZhongjiTab = 'roadmap' | 'flashcards' | 'tables' | 'quiz';

export interface ZhongjiNotePoint {
  id: string;
  title: string;
  /** 支持 {{关键词}} 语法，开启挖空背诵模式时自动转为可点击揭晓的遮罩 */
  body: string;
  examTip?: string;
}

export interface ZhongjiChapter {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  weight: '核心必考' | '高频重点' | '常考基础';
  difficulty?: '基础' | '重点' | '难点' | '了解';
  estimatedMinutes: number;
  summary: string;
  mnemonic: string;
  points: ZhongjiNotePoint[];
}

export type FlashcardType = '名词解释' | '简答题' | '论述要点';
export type CardMastery = 'unseen' | 'forgot' | 'fuzzy' | 'known';

export interface ZhongjiFlashcard {
  id: string;
  chapterId: string;
  type: FlashcardType;
  question: string;
  /** 阅卷采分点关键词列表 */
  keywords: string[];
  answer: string;
  tip?: string;
}

export interface QuickTable {
  id: string;
  title: string;
  subtitle: string;
  headers: string[];
  rows: string[][];
}

export interface MatchPairItem {
  id: string;
  category: string;
  prompt: string;
  answer: string;
  distractors: string[];
  explain: string;
}

export type ZhongjiQuestionType = 'single_choice' | 'multi_choice';

export interface ZhongjiQuizQuestion {
  id: string;
  chapterId: string;
  type: ZhongjiQuestionType;
  stem: string;
  options: Array<{ key: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }>;
  /** 单选为单字母如 "B"，多选为按字母排序字符串如 "ABD" */
  answer: string;
  analysis: string;
  source?: string;
}

export interface ZhongjiWrongEntry {
  questionId: string;
  source: 'auto' | 'manual';
  wrongCount: number;
  lastWrongAnswer?: string;
  updatedAt: number;
}

export interface ZhongjiFillBlank {
  id: string;
  chapterId: string;
  /** 含 ____ 占位符的题干 */
  stem: string;
  /** 标准答案展示文本 */
  answer: string;
  /** 判定正确的可接受写法（自动忽略空格与常见标点） */
  acceptedAnswers: string[];
  source?: string;
}

export interface ZhongjiSubjectiveItem {
  id: string;
  type: 'term' | 'short' | 'essay';
  label: string;
  prompt: string;
  maxScore: number;
  keyPoints: string[];
  scoringRule?: string;
}

export interface ZhongjiMockPaper {
  id: string;
  chapterId: string;
  order: number;
  title: string;
  scope: string;
  difficulty: '基础' | '重点' | '难点' | '了解';
  durationMinutes: number;
  totalScore: number;
  passScore: number;
  singleIds: string[];
  multiIds: string[];
  fillIds: string[];
  subjectives: ZhongjiSubjectiveItem[];
}

export interface ZhongjiDailyDay {
  cards: number;
  quizzes: number;
  blanks: number;
  mocks: number;
}

export interface ZhongjiDailyStats {
  /** key 为本地日期 YYYY-MM-DD */
  days: Record<string, ZhongjiDailyDay>;
}

export interface ZhongjiMockRecord {
  bestScore: number;
  lastScore: number;
  attempts: number;
  updatedAt: number;
}
