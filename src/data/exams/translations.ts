import type { ExamQuestion, ExamSectionType } from '../../types/exam';
import { ARTICLE_TRANSLATIONS } from '../translations';

/**
 * 针对断句题、阅读理解长文题以及课外/跨句引文题的精准现代汉语整句译文。
 * 课文单句引文题会自动匹配 ARTICLE_TRANSLATIONS 中的权威译文。
 */
export const EXACT_QUESTION_TRANSLATIONS: Record<string, string> = {
  // === 14 道断句题完整译文 ===
  'a-q19':
    '自然界有六种气候变化（六气），下降而生五味，发散表现为五色，应验表现为五声，六气过盛失常就会产生六种疾病。六气就是阴、阳、风、雨、晦、明；它们划分为春夏秋冬四时，按次序排列为五节，太过就会成为灾病。',
  'a-q20':
    '有六种情况的病不能治：骄横放纵不讲道理，是第一种不治；轻视生命看重财物，是第二种不治；衣着饮食不能调适，是第三种不治；阴阳错乱、脏气不稳，是第四种不治；形体极度羸弱不能服药，是第五种不治；迷信巫术不相信医学，是第六种不治。',
  'b-q19':
    '有修养的人懂得形体依靠精神才能立身，精神需要形体才能存留；领悟到生命规律容易失守，明白一次过失也会损害生命。所以修养性情来保养精神，安宁心神来保全形体，让喜爱与憎恶不滞留于情志，忧愁与狂喜不停留于心意，淡泊宁静而不受外物扰动，从而使形体与气血平和安泰。',
  'b-q20':
    '行医的准则：不可多话调笑、闲谈戏谑、喧哗吵闹，不可搬弄是非、议论他人，不可炫耀名声、诋毁同行、自夸德行；倘若偶然治好一个病，就昂首挺胸露出沾沾自喜的样子，自称天下无双，这正是行医者的致命弊病（膏肓之疾）。',
  'c-q19':
    '因此古代懂得养生之道的人做导引锻炼，像熊攀树悬吊、像猫头鹰回头顾盼一样，伸展牵引腰部和躯体，活动全身关节，以求延缓衰老。我有一套养生术，名叫“五禽戏”：一叫虎戏，二叫鹿戏，三叫熊戏，四叫猿戏，五叫鸟戏，同样可以消除疾病，兼能使四肢灵活，可以当作导引之法。',
  'c-q20':
    '（我）痛感昔日宗族人口凋零沦丧，哀伤亲人横死夭折而无人能救，于是勤奋研求古代医训，广泛搜集各方良方，撰集采用《素问》《九卷》《八十一难》《阴阳大论》《胎胪药录》，并结合《平脉辨证》，写成《伤寒杂病论》共十六卷。',
  'chapter-D-punctuation-0':
    '君子亲近琴瑟音乐，是用来节制仪态和情志的，而不是用来放纵心神、沉溺享乐的。',
  'chapter-E-punctuation-0':
    '扁鹊路过齐国，齐桓侯把他当贵客招待。扁鹊上朝拜见时说：“您有小病在肌肤纹理间，如果不治疗，将会深入体内。”',
  'chapter-F-punctuation-0':
    '华佗的精湛绝技大致都像这一类。然而他原本是读书人（士人），却因行医谋生作为职业，心里常常为此感到懊悔。',
  'chapter-G-punctuation-0':
    '看当今的医生，不想着研求医经要旨来推演发挥自己所学，只是各自沿袭家传技艺，从头到尾因循守旧。',
  'chapter-H-punctuation-0':
    '极为精微的事物，只可凭理性去领悟，难以仅靠肉眼识别，就好像豫樟两种树苗，要生长七年以后才能分辨清楚一样。',
  'chapter-I-punctuation-0':
    '看见病人的痛苦烦恼，就像自己亲身承受一样，内心深感悲痛怜悯；不要回避险峻坎坷、白天黑夜、严寒酷暑、饥渴疲劳，一心一意前去救治，绝不怀着卖弄炫耀或计较人情世故的念头。',
  'chapter-J-punctuation-0':
    '凡是（我整理注释时）增补的文字，都用朱红色墨水书写正文，使后世增补与古代原文截然分开，文字不致混杂错乱。',
  'chapter-K-punctuation-0':
    '自然界有阴阳之分，人体也有十二经脉（十二节）与之相应；自然界有寒冷暑热的变化，人体也有虚弱与实盛的不同。',

  // === 长篇古文阅读理解题完整译文 ===
  'gx-100':
    '孙思邈勉励行医者说：“品行要方正，智谋要圆通，心思要细密，胆识要果敢。”唉！良医的全部标准都在这四句话里了。内心淳厚谨慎，举止安详平和，不轻率多言，不东张西望，不起嫉妒之心，不生贪婪之念，不轻视贫贱之人，不畏惧辛劳疲惫，勤查医典而精益求精，面对疾苦而怀悲悯之情——做到这样，就叫做“行方”。诊察病人禀赋有厚薄、年岁有老少、身形有肥瘦、性情有缓急、境遇有贵贱、水土风气有柔强、天时有寒暖、病情在昼夜有轻重、气色有吉凶、声音有高下、得病有新久、五运六气有太过与不及，既懂常规又通变法，能达神明之境——做到这样，就叫做“智圆”。望闻问切务必详尽，补泻寒温必须辨明，常思人命关天、因果难逃，一旦误治则永远无可挽回，岂能不万分谨慎——做到这样，就叫做“心小”。剖析医理详尽透彻，定方用药果断不模棱两可——做到这样，就叫做“胆大”。这四项看似分开，实则融为一体。',

  // === 跨句/课外古文单选与填空引句译文 ===
  'b-q6':
    '不能计较病人的富贵贫贱……也不能左顾右盼、犹豫不决，只顾自己考虑吉凶得失、爱惜自身性命。',
  'c-q6':
    '（病邪）躲在肓的上面、膏的下面（即心下膈上、药石针灸都难以触及的深处）。',
  'gx-001':
    '您的祖父一瓢先生（清代名医薛雪，号一瓢）。',
  'gx-007':
    '我正打算辑录他的生平事迹概要，用来使他的美名长久流传于世。',
  'gx-011':
    '阴阳之道既已确立，天、地、人（三才）也就各得其位了。',
  'gx-019':
    '润泽安详的容貌，清瘦精干的身形，兴致勃勃、娓娓道来的谈论（主谓倒装，强调名医风神）。',
  'gx-046':
    '人生最重要的大事莫过于生死，能够保全先天的真气，也就合乎自然天道了，所以全书第一篇定名为《摄生类》。',
  'gx-047':
    '这部书稿倘若也能有一点愚者千虑中的偶有所得，就将有幸被后世贤明之人采择采用吧。',
  'gx-063':
    '您的祖父一瓢先生，是医界名垂不朽的人物，高寿辞世了（“不禄”是对士人去世的委婉说法）。',
  'gx-075':
    '真是天下独一无二的人物（古人以“北斗以南”泛指天下/四海之内）。',
};

const cleanHan = (text: string): string => text.replace(/[^\p{Script=Han}]/gu, '');

interface IndexedSentence {
  src: string;
  zh: string;
  clean: string;
}

let cachedSentences: IndexedSentence[] | null = null;

function getIndexedArticleSentences(): IndexedSentence[] {
  if (cachedSentences) return cachedSentences;
  const list: IndexedSentence[] = [];
  for (const paraMap of Object.values(ARTICLE_TRANSLATIONS)) {
    for (const sents of Object.values(paraMap)) {
      for (const s of sents) {
        const cleaned = cleanHan(s.src);
        if (cleaned.length >= 6) {
          list.push({ src: s.src, zh: s.zh, clean: cleaned });
        }
      }
    }
  }
  cachedSentences = list;
  return list;
}

/**
 * 获取医古文题目的「原句译文」：
 * - 翻译题本身答案即为译文，返回 undefined 避免重复；
 * - 优先使用题目自带 translation 或 EXACT_QUESTION_TRANSLATIONS 精准译文；
 * - 其余含较长古文引句（>= 6 汉字）的题目，自动从 8 篇权威译文中匹配原句译文。
 */
export function getQuestionTranslation(
  question: ExamQuestion,
  sectionType?: ExamSectionType | string
): string | undefined {
  if (sectionType === 'translation') return undefined;
  if (question.translation && question.translation.trim()) {
    return question.translation.trim();
  }
  const exact = EXACT_QUESTION_TRANSLATIONS[question.id];
  if (exact) return exact;

  const quotes = Array.from(question.stem.matchAll(/“([^”]+)”/g))
    .map((m) => m[1])
    .filter((seg) => cleanHan(seg).length >= 6);

  if (quotes.length === 0) return undefined;

  // 优先取最长的一段文言引句去匹配权威译文
  const longestQuote = quotes.reduce((best, cur) =>
    cleanHan(cur).length > cleanHan(best).length ? cur : best
  );
  const targetClean = cleanHan(longestQuote);
  const sentences = getIndexedArticleSentences();

  // 1. 优先精确包含匹配
  const exactMatch = sentences.find(
    (s) => s.clean === targetClean || s.clean.includes(targetClean)
  );
  if (exactMatch) return exactMatch.zh;

  // 2. 若引句跨了相邻两句，尝试按顺序拼接命中的原文句译
  const contained = sentences.filter(
    (s) => s.clean.length >= 6 && targetClean.includes(s.clean)
  );
  if (contained.length > 0) {
    const uniqueZhs: string[] = [];
    for (const item of contained) {
      if (!uniqueZhs.includes(item.zh)) uniqueZhs.push(item.zh);
    }
    return uniqueZhs.join('');
  }

  return undefined;
}
