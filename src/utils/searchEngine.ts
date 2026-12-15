import type { Article, Paragraph } from '../types/article';

export interface SearchHit {
  id: string;
  articleId: string;
  paragraphId: string;
  paragraphIndex: number;
  segmentId?: string;
  matchSource: 'text' | 'annotation';
  annotationTerm?: string;
  snippetBefore: string;
  snippetMatch: string;
  snippetAfter: string;
}

export interface ArticleSearchGroup {
  article: Article;
  hits: SearchHit[];
}

// 基础古籍繁简补充映射（与正文片段动态提取的映射合并使用）
const BASE_TC_TO_SC: Record<string, string> = {
  醫: '医', 藥: '药', 氣: '气', 脈: '脉', 臟: '脏', 餘: '余', 後: '后', 發: '发', 髮: '发',
  爲: '为', 為: '为', 於: '于', 與: '与', 無: '无', 來: '来', 時: '时', 見: '见', 問: '问',
  聞: '闻', 診: '诊', 療: '疗', 癒: '愈', 傷: '伤', 論: '论', 養: '养', 誠: '诚', 傳: '传',
  緩: '缓', 鵲: '鹊', 華: '华', 雜: '杂', 經: '经', 絡: '络', 陰: '阴', 陽: '阳', 虛: '虚',
  實: '实', 熱: '热', 證: '证', 針: '针', 鍼: '针', 湯: '汤', 劑: '剂', 補: '补', 瀉: '泻',
  歸: '归', 難: '难', 說: '说', 語: '语', 謂: '谓', 視: '视', 聽: '听', 處: '处', 當: '当',
  應: '应', 獨: '独', 雖: '虽', 則: '则', 盡: '尽', 過: '过', 遠: '远', 還: '还', 進: '进',
  達: '达', 適: '适', 遲: '迟', 遺: '遗', 體: '体', 腸: '肠', 膽: '胆', 腦: '脑', 腎: '肾',
  衛: '卫', 營: '营', 壽: '寿', 歲: '岁', 歷: '历', 舊: '旧', 學: '学', 術: '术', 書: '书',
  錄: '录', 記: '记', 載: '载', 覽: '览', 觀: '观', 覺: '觉', 議: '议', 識: '识', 諸: '诸',
  誰: '谁', 謙: '谦', 謹: '谨', 讓: '让', 讚: '赞', 變: '变', 豈: '岂', 賢: '贤', 貴: '贵',
  貧: '贫', 賤: '贱', 財: '财', 資: '资', 賴: '赖', 贈: '赠', 趨: '趋', 躍: '跃', 軀: '躯',
  轉: '转', 輕: '轻', 辭: '辞', 辯: '辩', 農: '农', 運: '运', 違: '违', 遙: '遥', 鄭: '郑',
  鄉: '乡', 鄰: '邻', 釋: '释', 錯: '错', 鏡: '镜', 關: '关', 闡: '阐', 際: '际', 隨: '随',
  隱: '隐', 離: '离', 雲: '云', 靈: '灵', 靜: '静', 響: '响', 順: '顺', 須: '须', 頌: '颂',
  預: '预', 頓: '顿', 領: '领', 頭: '头', 頻: '频', 類: '类', 顧: '顾', 顯: '显', 風: '风',
  飛: '飞', 飲: '饮', 飯: '饭', 飽: '饱', 飾: '饰', 館: '馆', 馬: '马', 馳: '驰', 驅: '驱',
  驚: '惊', 驗: '验', 驟: '骤', 魚: '鱼', 鮮: '鲜', 鳥: '鸟', 鳴: '鸣', 齊: '齐', 齒: '齿',
  齡: '龄', 龍: '龙', 龜: '龟', 廣: '广', 廢: '废', 廟: '庙', 廳: '厅', 開: '开', 閉: '闭',
  間: '间', 閱: '阅', 閣: '阁', 門: '门', 衝: '冲', 復: '复', 複: '复', 徵: '征', 徹: '彻',
  憶: '忆', 憂: '忧', 憊: '惫', 憐: '怜', 憑: '凭', 懼: '惧', 懷: '怀', 戀: '恋', 戲: '戏',
  戰: '战', 戶: '户', 執: '执', 報: '报', 場: '场', 塊: '块', 塗: '涂', 塵: '尘', 增: '增',
  壞: '坏', 壯: '壮', 壺: '壶', 夢: '梦', 奪: '夺', 獎: '奖', 奮: '奋', 婦: '妇', 嬰: '婴',
  孫: '孙', 寧: '宁', 審: '审', 寫: '写', 寬: '宽', 寵: '宠', 寶: '宝', 將: '将', 專: '专',
  尋: '寻', 對: '对', 導: '导', 爾: '尔', 嘗: '尝', 層: '层', 屬: '属', 巖: '岩', 嶺: '岭',
  嶽: '岳', 師: '师', 帳: '帐', 帶: '带', 幫: '帮', 幹: '干', 幾: '几', 庫: '库', 異: '异',
  棄: '弃', 張: '张', 強: '强', 彈: '弹', 彙: '汇', 彥: '彦', 癥: '症', 蟲: '虫', 穀: '谷',
};

let cachedTcToScMap: Map<string, string> | null = null;

function getTcToScMap(articles: Article[]): Map<string, string> {
  if (cachedTcToScMap) return cachedTcToScMap;

  const map = new Map<string, string>(Object.entries(BASE_TC_TO_SC));

  // 从所有文章的 (sc, tc) 严格对齐片段中自动学习完整的繁简字符映射
  for (const article of articles) {
    const pairs: Array<[string, string]> = [[article.titleSc, article.titleTc]];
    for (const para of article.paragraphs) {
      for (const seg of para.segments) {
        pairs.push([seg.sc, seg.tc]);
      }
    }
    for (const [sc, tc] of pairs) {
      const scChars = Array.from(sc);
      const tcChars = Array.from(tc);
      if (scChars.length === tcChars.length) {
        for (let i = 0; i < scChars.length; i++) {
          if (tcChars[i] !== scChars[i] && !map.has(tcChars[i])) {
            map.set(tcChars[i], scChars[i]);
          }
        }
      }
    }
  }

  cachedTcToScMap = map;
  return map;
}

/**
 * 将任意繁/简混合字符串归一化为简体小写，用于简繁互通检索
 */
export function normalizeForSearch(text: string, articles: Article[]): string {
  const map = getTcToScMap(articles);
  const chars = Array.from(text.trim().toLowerCase());
  return chars.map((ch) => map.get(ch) ?? ch).join('');
}

function buildSnippet(fullText: string, start: number, len: number, radius = 18) {
  const beforeStart = Math.max(0, start - radius);
  const afterEnd = Math.min(fullText.length, start + len + radius);
  return {
    snippetBefore: (beforeStart > 0 ? '…' : '') + fullText.slice(beforeStart, start),
    snippetMatch: fullText.slice(start, start + len),
    snippetAfter: fullText.slice(start + len, afterEnd) + (afterEnd < fullText.length ? '…' : ''),
  };
}

function findSegmentIdAtOffset(paragraph: Paragraph, offset: number): string | undefined {
  let cursor = 0;
  for (const seg of paragraph.segments) {
    const next = cursor + seg.sc.length;
    if (offset >= cursor && offset < next) {
      return seg.id;
    }
    cursor = next;
  }
  return paragraph.segments[0]?.id;
}

/**
 * 离线全文简繁互通检索引擎
 */
export function searchArticles(
  articles: Article[],
  rawQuery: string,
  displayScript: 'sc' | 'tc' = 'sc'
): ArticleSearchGroup[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const normQuery = normalizeForSearch(trimmed, articles);
  if (!normQuery) return [];

  // 兼容无声调、无空格的输入，ü 也可以写成 v。
  const foldPinyin = (s: string) => s.toLowerCase().replace(/[üǖǘǚǜ]/g,'v')
    .normalize('NFD').replace(/[\u0300-\u036f\s]/g,'');
  const pyQuery = foldPinyin(normQuery);
  const groups: ArticleSearchGroup[] = [];

  for (const article of articles) {
    const hits: SearchHit[] = [];

    article.paragraphs.forEach((paragraph, pIndex) => {
      const fullSc = paragraph.segments.map((s) => s.sc).join('');
      const fullTc = paragraph.segments.map((s) => s.tc).join('');
      const displayFull = displayScript === 'tc' ? fullTc : fullSc;
      const normFull = normalizeForSearch(fullSc, articles);

      // 1. 检索正文（支持简繁互通）
      let pos = 0;
      let matchCountInPara = 0;
      while (pos <= normFull.length - normQuery.length && matchCountInPara < 5) {
        const idx = normFull.indexOf(normQuery, pos);
        if (idx === -1) break;
        const snippet = buildSnippet(displayFull, idx, normQuery.length);
        hits.push({
          id: `${article.id}:${paragraph.id}:text:${idx}`,
          articleId: article.id,
          paragraphId: paragraph.id,
          paragraphIndex: pIndex,
          segmentId: findSegmentIdAtOffset(paragraph, idx),
          matchSource: 'text',
          ...snippet,
        });
        pos = idx + normQuery.length;
        matchCountInPara += 1;
      }

      // 2. 检索重点词注释（释义、详注、拼音、标签）
      for (const seg of paragraph.segments) {
        if (!seg.annotation) continue;
        const anno = seg.annotation;
        const annoBlob = `${anno.meaning}${anno.detail ? `；${anno.detail}` : ''}`;
        const normBlob = normalizeForSearch(annoBlob, articles);
        const normPinyin = anno.pinyin.toLowerCase();
        const idx = normBlob.indexOf(normQuery);

        if (idx !== -1) {
          const snippet = buildSnippet(annoBlob, idx, normQuery.length, 20);
          hits.push({
            id: `${article.id}:${paragraph.id}:anno:${seg.id}`,
            articleId: article.id,
            paragraphId: paragraph.id,
            paragraphIndex: pIndex,
            segmentId: seg.id,
            matchSource: 'annotation',
            annotationTerm: displayScript === 'tc' ? seg.tc : seg.sc,
            ...snippet,
          });
        } else if (pyQuery && foldPinyin(normPinyin).includes(pyQuery)) {
          hits.push({
            id: `${article.id}:${paragraph.id}:pinyin:${seg.id}`,
            articleId: article.id,
            paragraphId: paragraph.id,
            paragraphIndex: pIndex,
            segmentId: seg.id,
            matchSource: 'annotation',
            annotationTerm: `${displayScript === 'tc' ? seg.tc : seg.sc} (${anno.pinyin})`,
            snippetBefore: '',
            snippetMatch: anno.meaning,
            snippetAfter: anno.detail ? ` — ${anno.detail.slice(0, 28)}…` : '',
          });
        }
      }
    });

    if (hits.length > 0) {
      groups.push({ article, hits });
    }
  }

  return groups;
}
