import { guangxi } from './guangxi';
import { GUANGXI_SIM_PAPERS } from './guangxiPapers';
import { GUANGXI_CUSTOM_PAPERS } from './guangxiCustomPapers';
import { CHAPTER_PAPERS } from './chapters';
import type { ExamPaper } from '../../types/exam';
import { EXAM_PAPER_01 } from './paper01';
import { EXAM_PAPER_02 } from './paper02';
import { EXAM_PAPER_03 } from './paper03';

export const EXAM_PAPERS: ExamPaper[] = [
  EXAM_PAPER_01,
  EXAM_PAPER_02,
  EXAM_PAPER_03,
  ...CHAPTER_PAPERS,
  guangxi,
  ...GUANGXI_SIM_PAPERS,
  ...GUANGXI_CUSTOM_PAPERS,
];
