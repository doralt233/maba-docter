import { suwenxu } from './07-suwenxu';
import { baoming } from './08-baoming';
import { hanshuyiwenzhi } from './09-hanshuyiwenzhi';
import type { Article } from '../../types/article';
import { qinyihuanhe } from './01-qinyihuanhe';
import { bianquezhuan } from './02-bianquezhuan';
import { huatuozhuan } from './03-huatuozhuan';
import { shanghanzabinglunxu } from './04-shanghanzabinglunxu';
import { yangshenglun } from './05-yangshenglun';
import { dayijingcheng } from './06-dayijingcheng';

export const ARTICLES: Article[] = [
  qinyihuanhe,
  bianquezhuan,
  huatuozhuan,
  shanghanzabinglunxu,
  yangshenglun,
  dayijingcheng,
  suwenxu, baoming, hanshuyiwenzhi,
];

export function getArticleById(id: string): Article {
  return ARTICLES.find((a) => a.id === id) ?? ARTICLES[0];
}
