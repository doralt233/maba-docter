import { suwenxuTranslations } from './07-suwenxu';
import { baomingTranslations } from './08-baoming';
import { hanshuyiwenzhiTranslations } from './09-hanshuyiwenzhi';
import type { ArticleTranslations } from '../../types/translation';
import { qinyihuanheTranslations } from './01-qinyihuanhe';
import { bianquezhuanTranslations } from './02-bianquezhuan';
import { huatuozhuanTranslations } from './03-huatuozhuan';
import { shanghanzabinglunxuTranslations } from './04-shanghanzabinglunxu';
import { yangshenglunTranslations } from './05-yangshenglun';
import { dayijingchengTranslations } from './06-dayijingcheng';

export const ARTICLE_TRANSLATIONS: Record<string, ArticleTranslations> = {
  qinyihuanhe: qinyihuanheTranslations,
  bianquezhuan: bianquezhuanTranslations,
  huatuozhuan: huatuozhuanTranslations,
  shanghanzabinglunxu: shanghanzabinglunxuTranslations,
  yangshenglun: yangshenglunTranslations,
  dayijingcheng: dayijingchengTranslations,
  suwenxu: suwenxuTranslations, baoming: baomingTranslations, hanshuyiwenzhi: hanshuyiwenzhiTranslations,
};
