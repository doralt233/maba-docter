export type ExamSectionType =
  | 'single_choice'
  | 'term_explain'
  | 'punctuation'
  | 'translation' | 'fill_blank' | 'characters' | 'reading';

export interface ExamOption {
  key: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
}

export interface ExamQuestion {
  id: string;
  stem: string;
  sourceTag?: string;
  origins?: string[];
  score: number;
  options?: ExamOption[];
  answer: string;
  analysis: string;
  translation?: string;
}

export interface ExamSection {
  id: string;
  title: string;
  type: ExamSectionType;
  description: string;
  questions: ExamQuestion[];
}

export interface ExamPaper {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  difficulty: '基础巩固' | '标准期末' | '拔高冲刺';
  durationMinutes: number;
  totalScore: number;
  coverage: string[];
  sections: ExamSection[];
}
