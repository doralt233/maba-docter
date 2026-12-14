export interface ContextCharResolution {
  pinyin: string;
  pos: string;
  /** 仅限当前原文语境下的唯一精准释义 */
  inContextMeaning: string;
  /** 该字的其他常见古汉语/中医义项（与文中义严格分离） */
  otherMeanings: string[];
  /** 是否需要下方自动补充上下文原句译文 */
  needsContext?: boolean;
}

interface SenseRule {
  pinyin: string;
  pos: string;
  meaning: string;
  /** 匹配繁体原字（如 髮 vs 發、餘 vs 余） */
  tcChar?: string;
  /** 匹配“前文+当前字+后文”的正则（规范简体，已去空白） */
  pattern?: RegExp;
  needsContext?: boolean;
}

/**
 * 医古文 6 篇高频多义单字的语境精准判别表：
 * 每字列出所有义项，按语境精确命中唯一“文中义”，其余义项自动分离至“其他义项”列表。
 */
const MULTI_SENSE_RULES: Record<string, SenseRule[]> = {
  发: [
    { pinyin: 'fà', pos: '名词', meaning: '头发', tcChar: '髮' },
    { pinyin: 'fā', pos: '动词', meaning: '派遣、遣送', pattern: /发遣/ },
    { pinyin: 'fā', pos: '动词', meaning: '生发、发散（发汗）', pattern: /发汗|发为五色|先发大慈|但发惭愧/ },
    { pinyin: 'fā', pos: '动词', meaning: '发作、发动（疾病复发）', pattern: /暴发|每发|复发|发病|当发|一小发|竟发|发动/ },
    { pinyin: 'fā', pos: '动词', meaning: '发出、呼出（气息）', pattern: /发息/ },
    { pinyin: 'fā', pos: '动词', meaning: '发生、显发、起发' },
  ],
  余: [
    { pinyin: 'yú', pos: '形容词', meaning: '多出、超过、剩余', tcChar: '餘' },
    { pinyin: 'yú', pos: '代词', meaning: '我、我的（第一人称代词）', tcChar: '余' },
  ],
  病: [
    { pinyin: 'bìng', pos: '动词', meaning: '忧患、担忧、苦恼', pattern: /之所病|病疾多|病道少/ },
    { pinyin: 'bìng', pos: '形容词', meaning: '病情危重、病势沉重', pattern: /公疾病|病甚|病笃重|体病|病困/ },
    { pinyin: 'bìng', pos: '动词', meaning: '患病、生病', pattern: /太子病|君病|病咽塞|又有一郡守病|得病/ },
    { pinyin: 'bìng', pos: '名词', meaning: '疾病、重病' },
  ],
  疾: [
    { pinyin: 'jí', pos: '名词', meaning: '疾病、轻病（与重病“病”相对，常泛指疾病）', pattern: /疾|病/ },
    { pinyin: 'jí', pos: '形容词', meaning: '急速、迅速' },
  ],
  卒: [
    { pinyin: 'cù', pos: '副词', meaning: '通“猝”，突然、仓促间', pattern: /卒然|昕卒头眩/, needsContext: true },
    { pinyin: 'zú', pos: '动词', meaning: '终了、说完、结束', pattern: /言未卒/ },
    { pinyin: 'zú', pos: '副词', meaning: '终于、最终', pattern: /卒可得寐/ },
    { pinyin: 'zú', pos: '动词', meaning: '死亡、去世', pattern: /陷而卒|五日卒/ },
  ],
  间: [
    { pinyin: 'jiàn', pos: '副词', meaning: '私下、悄悄地（避开旁人）', pattern: /间与语/, needsContext: true },
    { pinyin: 'jiàn', pos: '动词', meaning: '病势减轻、好转或痊愈', pattern: /必间|间必有言/, needsContext: true },
    { pinyin: 'jiān', pos: '名词', meaning: '片刻、一会儿', pattern: /有间/ },
    { pinyin: 'jiān', pos: '名词', meaning: '中间、期间、之中', pattern: /肠胃间|一月之间|胸脏之间|中间三日/ },
  ],
  视: [
    { pinyin: 'shì', pos: '动词', meaning: '诊视、诊察病情', pattern: /视之|视病|视脉|视平|专视|视死别生/ },
    { pinyin: 'shì', pos: '动词', meaning: '看、观看、审视', pattern: /视见垣|以隙视文|内视|瞻视/ },
  ],
  汤: [
    { pinyin: 'tāng', pos: '专名', meaning: '商汤（商朝开国君主，借指大旱之世）', pattern: /汤之世/ },
    { pinyin: 'tāng', pos: '名词', meaning: '热水、温水', pattern: /温汤|易汤|汤令暖之|汤熨/ },
    { pinyin: 'tāng', pos: '名词', meaning: '汤药、煎剂' },
  ],
  差: [
    { pinyin: 'chā', pos: '名词', meaning: '差别、差异', pattern: /浅深之差/ },
    { pinyin: 'chài', pos: '动词', meaning: '通“瘥”，病愈、病情好转', pattern: /行差|日差|已差|则差|寻差|随手而差|小差|复差|我差|治差/ },
  ],
  乐: [
    { pinyin: 'yuè', pos: '名词', meaning: '音乐、乐曲', pattern: /先王之乐|广乐|三代之乐/ },
    { pinyin: 'lè', pos: '形容词/名词', meaning: '快乐、欢愉、享乐', pattern: /甚乐|不乐|哀乐|乐足/ },
  ],
  难: [
    { pinyin: 'nàn', pos: '动词', meaning: '质问、诘问', pattern: /或难其异/, needsContext: true },
    { pinyin: 'nàn', pos: '名词', meaning: '灾祸、患难', pattern: /众难/ },
    { pinyin: 'nán', pos: '形容词', meaning: '困难、不易' },
  ],
  易: [
    { pinyin: 'yì', pos: '动词', meaning: '更换、改变', pattern: /易形|易汤/ },
    { pinyin: 'yì', pos: '形容词', meaning: '容易、轻易' },
  ],
  舍: [
    { pinyin: 'shè', pos: '名词', meaning: '客馆、旅舍、房屋', pattern: /舍长|舍客|亲人舍/ },
    { pinyin: 'shě', pos: '动词', meaning: '放弃、停止、告辞离开', pattern: /乃舍|舍去/ },
  ],
  市: [
    { pinyin: 'shì', pos: '动词', meaning: '购买、买来', pattern: /则市而用之/ },
    { pinyin: 'shì', pos: '名词', meaning: '集市、市场', pattern: /市有先死者/ },
  ],
  如: [
    { pinyin: 'rú', pos: '动词', meaning: '往、到（某处去）', pattern: /如厕/ },
    { pinyin: 'rú', pos: '动词', meaning: '依照、按照', pattern: /如佗言|如言/ },
    { pinyin: 'rú', pos: '动词', meaning: '像、如同、比得上', pattern: /如梦|如蛊|如之|如死状|如欲生|如常|如成者|如至亲|如无味|如此|何如/ },
    { pinyin: 'rú', pos: '连词', meaning: '如果、假若' },
  ],
  见: [
    { pinyin: 'xiàn', pos: '动词', meaning: '通“现”，显现、显露', pattern: /见于大表|见于面/, needsContext: true },
    { pinyin: 'jiàn', pos: '助动词', meaning: '表被动，相当于“被”', pattern: /以医见业|佗见收|尽不见察/, needsContext: true },
    { pinyin: 'jiàn', pos: '动词', meaning: '拜见、进见', pattern: /出见|入朝见|复见|早见我/ },
    { pinyin: 'jiàn', pos: '动词', meaning: '看见、见到、察见' },
  ],
  去: [
    { pinyin: 'jǔ', pos: '动词', meaning: '通“庋”，收藏、藏匿', pattern: /无急去药/, needsContext: true },
    { pinyin: 'qù', pos: '动词', meaning: '距离、相距', pattern: /去生更远/ },
    { pinyin: 'qù', pos: '动词', meaning: '除去、排出、消除', pattern: /胎不去|胎未去|病自当去|去三虫/ },
    { pinyin: 'qù', pos: '动词', meaning: '离开、离去', pattern: /舍去|逃去|弃去|促去|得药去/ },
  ],
  安: [
    { pinyin: 'ān', pos: '代词', meaning: '哪里、怎么（疑问代词）', pattern: /毛将安附/, needsContext: true },
    { pinyin: 'ān', pos: '动词/形容词', meaning: '安定、安稳、安然' },
  ],
  足: [
    { pinyin: 'zú', pos: '名词', meaning: '脚、足部', pattern: /不及足|手足|蹄足/ },
    { pinyin: 'zú', pos: '形容词', meaning: '足够、充足、值得', pattern: /不足|乐足/ },
  ],
  书: [
    { pinyin: 'shū', pos: '动词', meaning: '书写、记录', pattern: /书而藏之/ },
    { pinyin: 'shū', pos: '名词', meaning: '信件、书信', pattern: /留书|家书|累书/ },
    { pinyin: 'shū', pos: '名词', meaning: '书籍、典籍', pattern: /禁方书|一卷书/ },
  ],
  方: [
    { pinyin: 'fāng', pos: '副词', meaning: '才、刚刚、正要', pattern: /而方震栗|方欲暂还/ },
    { pinyin: 'fāng', pos: '名词', meaning: '方向、一边', pattern: /垣一方人/ },
    { pinyin: 'fāng', pos: '名词', meaning: '医方、药方、方术' },
  ],
  适: [
    { pinyin: 'shì', pos: '副词', meaning: '恰好、正好', pattern: /适有所学|适至|适值/ },
    { pinyin: 'shì', pos: '动词', meaning: '调适、调和、适应', pattern: /更适阴阳|不能适/ },
  ],
  曾: [
    { pinyin: 'zēng', pos: '副词', meaning: '竟然、连……都（加强否定语气）', pattern: /曾不可以|曾不留神|曾无仿佛/, needsContext: true },
    { pinyin: 'céng', pos: '副词', meaning: '曾经', pattern: /曾子/ },
  ],
  更: [
    { pinyin: 'gēng', pos: '副词', meaning: '交替、轮番', pattern: /以更熨/ },
    { pinyin: 'gèng', pos: '副词', meaning: '重新、再、更加', pattern: /更适|更呼|更索|去生更远|变更/ },
  ],
  藏: [
    { pinyin: 'zàng', pos: '名词', meaning: '通“脏”，五脏', pattern: /藏气|支兰藏/ },
    { pinyin: 'cáng', pos: '动词', meaning: '收藏、珍藏', pattern: /书而藏之/ },
  ],
  强: [
    { pinyin: 'qiǎng', pos: '副词', meaning: '非正常地、勉强、强行', pattern: /强死|亦不强|强禁/ },
    { pinyin: 'qiáng', pos: '形容词', meaning: '强盛、强健', pattern: /大夫强|强健/ },
  ],
  少: [
    { pinyin: 'shào', pos: '形容词', meaning: '年少、年轻', pattern: /少时|少俞|少师/ },
    { pinyin: 'shǎo', pos: '形容词/副词', meaning: '稀少、减少、略微', pattern: /病道少|少觉悟|少庶几|少私寡欲/ },
  ],
  重: [
    { pinyin: 'chóng', pos: '副词', meaning: '重复、再次（加重）', pattern: /重泉|重加其疾/ },
    { pinyin: 'zhòng', pos: '形容词/动词', meaning: '沉重、珍贵、看重' },
  ],
  著: [
    { pinyin: 'zhuó', pos: '动词', meaning: '附着、粘连、敷涂', pattern: /燥着|著粉/ },
    { pinyin: 'zhù', pos: '形容词', meaning: '显著、明显、彰显', pattern: /救之于著|独著/ },
  ],
  行: [
    { pinyin: 'xíng', pos: '副词', meaning: '将、不久、很快', pattern: /行差|行复差/ },
    { pinyin: 'xíng', pos: '动词', meaning: '施行、践行、行走、运行' },
  ],
  处: [
    { pinyin: 'chǔ', pos: '动词', meaning: '开具处方', pattern: /便处汤药|处判针药|处以珍贵/ },
    { pinyin: 'chǔ', pos: '动词', meaning: '处于、处在', pattern: /处头|处险/ },
    { pinyin: 'chù', pos: '名词', meaning: '部位、地方、处所', pattern: /一两处|每处|一处|处所|要急之处/ },
  ],
  宿: [
    { pinyin: 'sù', pos: '副词', meaning: '平素、素来、向来', pattern: /宿尚/ },
    { pinyin: 'xiǔ', pos: '名词', meaning: '一夜、整夜', pattern: /中宿死/ },
    { pinyin: 'sù', pos: '动词', meaning: '留宿、过夜', pattern: /止宿/ },
  ],
  朝: [
    { pinyin: 'zhāo', pos: '名词', meaning: '早晨、清晨', pattern: /终朝|朝阳/ },
    { pinyin: 'cháo', pos: '名词', meaning: '朝廷、上朝', pattern: /入朝|朝歌/ },
  ],
  载: [
    { pinyin: 'zǎi', pos: '动词', meaning: '记载、记录', pattern: /记籍所载/ },
    { pinyin: 'zài', pos: '动词', meaning: '用车运载', pattern: /载归家|车载/ },
  ],
  语: [
    { pinyin: 'yù', pos: '动词', meaning: '告诉、嘱咐', pattern: /语诸大夫|语其节度|语人|语之曰|佗语普曰/ },
    { pinyin: 'yǔ', pos: '动词/名词', meaning: '交谈、话语', pattern: /间与语|斯语|多语/ },
  ],
  利: [
    { pinyin: 'lì', pos: '名词', meaning: '腹泻（通“痢”，如“下利”）', pattern: /下利/ },
    { pinyin: 'lì', pos: '名词', meaning: '名利、财利', pattern: /好利|名利/ },
    { pinyin: 'lì', pos: '形容词/动词', meaning: '通畅、有益、灵活、补益', pattern: /小便不利|利蹄足|利五脏/ },
  ],
  治: [
    { pinyin: 'zhì', pos: '形容词', meaning: '正常、有序（与“乱”相对）', pattern: /血脉治也/ },
    { pinyin: 'zhì', pos: '动词', meaning: '举行（祭祀祈祷）', pattern: /治穰/ },
    { pinyin: 'zhì', pos: '动词', meaning: '医治、治疗' },
  ],
  活: [
    { pinyin: 'huó', pos: '动词', meaning: '使……活命、救活（使动用法）', pattern: /可以活人/ },
    { pinyin: 'huó', pos: '动词', meaning: '存活、活命' },
  ],
  生: [
    { pinyin: 'shēng', pos: '动词', meaning: '使……复活、救活（使动用法）', pattern: /臣能生之|欲生之|生死人/ },
    { pinyin: 'shēng', pos: '动词', meaning: '产生、滋生、生育、生长', pattern: /降生|生疾|生两儿|不得生|生百病|生七年|生于丰/ },
    { pinyin: 'shēng', pos: '形容词', meaning: '生的、未熟的', pattern: /生鱼脍/ },
    { pinyin: 'shēng', pos: '名词', meaning: '生命、生存、养生' },
  ],
  为: [
    { pinyin: 'wéi', pos: '动词', meaning: '医治、治疗', pattern: /医缓为之|疾不可为|不可为也/ },
    { pinyin: 'wèi', pos: '介词', meaning: '替、给、为了', pattern: /厚为之礼|馈人为之|为之|为卿|为我|何为其/, needsContext: true },
    { pinyin: 'wéi', pos: '动词', meaning: '担任、作为、成为、变成', pattern: /为人舍长|为医|为大夫|为二竖子|为蛊|为功|为伤寒|为导引|为苍生|为大哲|为异物|即为/ },
    { pinyin: 'wéi', pos: '动词', meaning: '做、施行、认为', needsContext: true },
  ],
  之: [
    { pinyin: 'zhī', pos: '动词', meaning: '往、到（某处去）', pattern: /我之帝所|夜之厕/ },
    { pinyin: 'zhī', pos: '代词', meaning: '代指前文提到的人、病或事物（他/它）', pattern: /为之|逃之|攻之|达之|归之|视之|节之|奇之|遇之|射之|赐之|生之|诞之|举之|取之|煮之|客之|杀之|下之|省之|除之|骂之|送之|宥之|烧之|报之|害之|用之|论之|得之|肆之|攻之者|谓之|审之|益之|损之|彻之|壅之|冷之|温之/, needsContext: true },
    { pinyin: 'zhī', pos: '助词', meaning: '结构助词“的”，或置于主谓之间取消句子独立性', needsContext: true },
  ],
  耳: [
    { pinyin: 'ěr', pos: '名词', meaning: '耳朵', pattern: /心耳|耳鸣|耳目|耳目痹医|凑耳/ },
    { pinyin: 'ěr', pos: '语气词', meaning: '用于句末，相当于“罢了、而已”', needsContext: true },
  ],
  夫: [
    { pinyin: 'fū', pos: '名词', meaning: '人、先生、夫人、士大夫', pattern: /大夫|夫子|夫人|士大夫/ },
    { pinyin: 'fú', pos: '语气词', meaning: '句首发语词，用于引出议论（不译）', needsContext: true },
  ],
  向: [
    { pinyin: 'xiàng', pos: '动词', meaning: '面向、对着', pattern: /向隅/ },
    { pinyin: 'xiàng', pos: '副词', meaning: '从前、原先、刚才', pattern: /向来|向余二百/ },
  ],
  故: [
    { pinyin: 'gù', pos: '名词', meaning: '旧状、原貌、旧例', pattern: /复故|故事/ },
    { pinyin: 'gù', pos: '形容词', meaning: '前任的、已故的', pattern: /故甘陵相|故督邮/ },
    { pinyin: 'gù', pos: '副词', meaning: '特意、专门、本来', pattern: /故自刳裂|已故到谯|故当死/ },
    { pinyin: 'gù', pos: '名词', meaning: '缘故、原因', pattern: /问其故/ },
    { pinyin: 'gù', pos: '连词', meaning: '所以、因此', needsContext: true },
  ],
  省: [
    { pinyin: 'xǐng', pos: '动词', meaning: '探视、探望、察看病情', pattern: /省之|省疾|省病/ },
    { pinyin: 'shěng', pos: '动词', meaning: '减省、节省' },
  ],
  属: [
    { pinyin: 'zhǔ', pos: '动词', meaning: '嘱托、叮嘱、托付', pattern: /帝属我|属使勿逐/ },
    { pinyin: 'shǔ', pos: '名词', meaning: '类、这一类', pattern: /水蛭之属/ },
  ],
  长: [
    { pinyin: 'zhǎng', pos: '名词', meaning: '主管、首领、年长者', pattern: /舍长|长幼/ },
    { pinyin: 'cháng', pos: '形容词/名词', meaning: '长久、长度、特长本领', pattern: /长全|长终|长潸|长可尺所|所长/ },
  ],
  道: [
    { pinyin: 'dào', pos: '动词', meaning: '说、议论', pattern: /道听途说|道说是非/ },
    { pinyin: 'dào', pos: '名词', meaning: '道路、中途', pattern: /行道|道边|中道|冥运道/ },
    { pinyin: 'dào', pos: '名词', meaning: '医道、方法、道理、准则', pattern: /病道少|小道|医道|忠恕之道/ },
  ],
  当: [
    { pinyin: 'dāng', pos: '动词', meaning: '正值、处于、充当', pattern: /当晋昭公|谁当良臣|以当导引/ },
    { pinyin: 'dāng', pos: '副词', meaning: '刚刚、恰巧', pattern: /当得家书/ },
    { pinyin: 'dāng', pos: '助动词', meaning: '应当、将要、必定' },
  ],
  信: [
    { pinyin: 'xìn', pos: '副词', meaning: '确实、果真', pattern: /若妻信病/ },
    { pinyin: 'xìn', pos: '动词', meaning: '相信、信任', pattern: /信巫不信医/ },
  ],
  反: [
    { pinyin: 'fǎn', pos: '动词', meaning: '通“返”，返回', pattern: /不得反|不反/ },
    { pinyin: 'fǎn', pos: '动词', meaning: '违背、相反', pattern: /反此则是/ },
  ],
  微: [
    { pinyin: 'wēi', pos: '形容词', meaning: '细微的征兆、微小之处', pattern: /预知微|亡之于微|成于微/ },
    { pinyin: 'wēi', pos: '形容词', meaning: '精深微妙、幽深', pattern: /幽微|精微|微妙/ },
  ],
  善: [
    { pinyin: 'shàn', pos: '动词', meaning: '擅长、善于', pattern: /不善持生|善养生|善针术/ },
    { pinyin: 'shàn', pos: '形容词', meaning: '友好、善良', pattern: /善友/ },
  ],
  快: [
    { pinyin: 'kuài', pos: '形容词', meaning: '舒适、畅快、痛快', pattern: /不快|快自养/ },
    { pinyin: 'kuài', pos: '形容词', meaning: '敏捷、快捷', pattern: /俊快/ },
  ],
};

/**
 * 将普通单字字典中以分号分隔的多义文本拆分为 [首义, ...其余义项]
 */
export function splitDictMeanings(rawMeaning: string): {
  primary: string;
  others: string[];
} {
  const parts = rawMeaning
    .split(/[；;]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length <= 1) {
    return { primary: rawMeaning.trim(), others: [] };
  }
  return {
    primary: parts[0],
    others: parts.slice(1),
  };
}

/**
 * 在当前原文上下文中精准解析单个汉字的“文中唯一释义”，并将其余义项严格分列
 */
export function resolveMultiSenseChar(
  chSc: string,
  chTc: string,
  windowTextSc: string
): ContextCharResolution | null {
  const rules = MULTI_SENSE_RULES[chSc];
  if (!rules || rules.length === 0) return null;

  let matchedIndex = -1;

  // 1. 优先同时满足 tcChar 与 pattern
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    if (r.tcChar && r.pattern && r.tcChar === chTc && r.pattern.test(windowTextSc)) {
      matchedIndex = i;
      break;
    }
  }

  // 2. 匹配精确的上下文模式 pattern
  if (matchedIndex === -1) {
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (!r.tcChar && r.pattern && r.pattern.test(windowTextSc)) {
        matchedIndex = i;
        break;
      }
    }
  }

  // 3. 匹配繁体正字区分（如 髮 vs 發、餘 vs 余）
  if (matchedIndex === -1) {
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (r.tcChar && r.tcChar === chTc) {
        matchedIndex = i;
        break;
      }
    }
  }

  // 4. 兜底使用最后一个无条件默认义项
  if (matchedIndex === -1) {
    matchedIndex = rules.length - 1;
  }

  const primary = rules[matchedIndex];
  const otherMeanings = rules
    .filter((_, idx) => idx !== matchedIndex)
    .map((r) => {
      const prefixParts: string[] = [];
      if (r.pinyin !== primary.pinyin) prefixParts.push(`读 ${r.pinyin}`);
      if (r.tcChar && r.tcChar !== chTc) prefixParts.push(`繁作“${r.tcChar}”`);
      const prefix = prefixParts.length > 0 ? `${prefixParts.join('，')}（${r.pos}）：` : `（${r.pos}）`;
      return `${prefix}${r.meaning}`;
    });

  return {
    pinyin: primary.pinyin,
    pos: primary.pos,
    inContextMeaning: primary.meaning,
    otherMeanings,
    needsContext: primary.needsContext,
  };
}
