export interface ContextCharResolution {
  pinyin: string;
  pos: string;
  /** 仅限当前原文语境下的唯一精准释义 */
  inContextMeaning: string;
  /** 该字的其他常见古汉语/中医义项（与文中义严格分离） */
  otherMeanings: string[];
  /** 是否需要下方自动补充上下文原句译文 */
  needsContext?: boolean;
  isReference?: boolean;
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
 * 医古文 8 篇高频多义单字的语境精准判别表：
 * 每字列出所有义项，按语境精确命中唯一“文中义”，其余义项自动分离至“其他义项”列表。
 */
const MULTI_SENSE_RULES: Record<string, SenseRule[]> = {
  矜: [
    { pinyin: 'jīn', pos: '动词', meaning: '自夸', pattern: /自矜己德/ },
  ],
  荐: [
    { pinyin: 'jiàn', pos: '动词', meaning: '进献、端上', pattern: /珍羞迭荐/ },
  ],
  及: [
    { pinyin: 'jí', pos: '连词', meaning: '等到', pattern: /及治病/ },
  ],
  审: [
    { pinyin: 'shěn', pos: '动词', meaning: '仔细辨明', pattern: /以审之/ },
  ],
  固: [
    { pinyin: 'gù', pos: '副词', meaning: '本来', pattern: /固非耳目/ },
  ],
  尚: [
    { pinyin: 'shàng', pos: '形容词', meaning: '久远', pattern: /由来尚/ },
  ],
  日: [
    { pinyin: 'rì', pos: '名词作状语', meaning: '一天天地', pattern: /和理日济/ },
  ],
  肆: [
    { pinyin: 'sì', pos: '动词', meaning: '放纵', pattern: /轻而肆之/ },
  ],
  旦: [
    { pinyin: 'dàn', pos: '名词', meaning: '天亮', pattern: /达旦/ },
  ],
  衔: [
    { pinyin: 'xián', pos: '动词', meaning: '怀着', pattern: /衔哀/ },
  ],
  致: [
    { pinyin: 'zhì', pos: '动词', meaning: '达到', pattern: /所能致/ },
  ],
  稔: [
    { pinyin: 'rěn', pos: '名词', meaning: '年，古时谷物一年一熟', pattern: /未十稔/ },
  ],
  素: [
    { pinyin: 'sù', pos: '副词', meaning: '平素、向来', pattern: /素多/ },
  ],
  赍: [
    { pinyin: 'jī', pos: '动词', meaning: '怀有、带着', pattern: /赍百年/ },
  ],
  婴: [
    { pinyin: 'yīng', pos: '动词', meaning: '受到、被缠上', pattern: /婴非常/ },
  ],
  就: [
    { pinyin: 'jiù', pos: '动词', meaning: '赴任、就职', pattern: /皆不就/ },
  ],
  逆: [
    { pinyin: 'nì', pos: '副词', meaning: '迎面', pattern: /逆见/ },
  ],
  且: [
    { pinyin: 'qiě', pos: '副词', meaning: '将近', pattern: /年且百岁/ },
  ],
  走: [
    { pinyin: 'zǒu', pos: '动词', meaning: '跑、逃跑', pattern: /退走/ },
  ],
  专: [
    { pinyin: 'zhuān', pos: '动词', meaning: '独揽', pattern: /专国事/ },
  ],
  谨: [
    { pinyin: 'jǐn', pos: '副词', meaning: '恭敬地', pattern: /谨遇之/ },
  ],
  归: [
    { pinyin: 'guī', pos: '使动用法', meaning: '使他回去', pattern: /礼而归之/ },
  ],
  示: [
    { pinyin: 'shì', pos: '动词', meaning: '给人看', pattern: /示而杀之/ },
  ],
  末: [
    { pinyin: 'mò', pos: '名词', meaning: '四肢', pattern: /风淫末疾/ },
  ],
  御: [
    { pinyin: 'yù', pos: '动词', meaning: '劝阻、制止', pattern: /主不能御/ },
  ],
  觉: [
    { pinyin: 'jué', pos: '动词', meaning: '睡醒', pattern: /公觉/ },
  ],
  夭: [
    { pinyin: 'yāo', pos: '动词', meaning: '早亡', pattern: /夭枉/ },
  ],
  先: [
    { pinyin: 'xiān', pos: '动词', meaning: '放在前面', pattern: /以先针/ },
  ],
  须: [
    { pinyin: 'xū', pos: '动词', meaning: '等待', pattern: /须其实|须其虚/ },
  ],
  私: [
    { pinyin: 'sī', pos: '副词', meaning: '暗自', pattern: /私虑/ },
  ],
  悉: [
    { pinyin: 'xī', pos: '副词', meaning: '全部、都', pattern: /悉备/ },
  ],
  全: [
    { pinyin: 'quán', pos: '动词', meaning: '保全', pattern: /全形|全真/ },
  ],
  应: [
    { pinyin: 'yìng', pos: '动词', meaning: '顺应、应合', pattern: /应四时|随应而动/ },
  ],
  胜: [
    { pinyin: 'shèng', pos: '名词', meaning: '占优势的五行之气', pattern: /五胜/ },
  ],
  冠: [
    { pinyin: 'guàn', pos: '动词', meaning: '加在前面', pattern: /冠针服|冠篇首/ },
  ],
  张: [
    { pinyin: 'zhāng', pos: '姓氏', meaning: '姓张，此处为尊称', pattern: /张公/ },
    { pinyin: 'zhāng', pos: '名词', meaning: '张宿，星宿名', pattern: /奎张/ },
  ],
  年: [
    { pinyin: 'nián', pos: '名词', meaning: '年龄', pattern: /年且百岁|年老/ },
  ],
  过: [
    { pinyin: 'guò', pos: '名词', meaning: '过失、过错', pattern: /一过之害/ },
    { pinyin: 'guò', pos: '动词', meaning: '经过、路过', pattern: /过虢|过齐|过邯郸|过雒阳|过小国/ },
    { pinyin: 'guò', pos: '动词', meaning: '超过限度', pattern: /过则为菑|不过/ },
  ],
  佗: [
    { pinyin: 'tuó', pos: '人名', meaning: '指华佗，字元化', pattern: /佗/ },
  ],
  鹊: [
    { pinyin: 'què', pos: '人名', meaning: '扁鹊，古代名医', pattern: /扁鹊/ },
  ],
  扁: [
    { pinyin: 'biǎn', pos: '人名', meaning: '扁鹊，古代名医', pattern: /扁鹊/ },
  ],
  华: [
    { pinyin: 'huà', pos: '姓氏', meaning: '指华佗', pattern: /华公/ },
    { pinyin: 'huā', pos: '名词', meaning: '同“花”，花朵', pattern: /华叶递荣/ },
    { pinyin: 'huà', pos: '姓氏', meaning: '华佗的姓', pattern: /华佗/ },
    { pinyin: 'huá', pos: '名词', meaning: '华夏，古代对中原地区的称呼', pattern: /华夷/ },
  ],
  下: [
    { pinyin: 'xià', pos: '动词', meaning: '用攻下法', pattern: /汤下之|当下之/ },
  ],
  饮: [
    { pinyin: 'yìn', pos: '动词', meaning: '给人喝、让人服下', pattern: /煮熟便饮|便饮其麻沸散|三升饮之/ },
    { pinyin: 'yǐn', pos: '动词', meaning: '喝、服用', pattern: /饮药|饮是|饮酒|饮食/ },
  ],
  有: [
    { pinyin: 'yǒu', pos: '动词', meaning: '有、存在', pattern: /有疾|有病|有余|有一/ },
    { pinyin: 'yòu', pos: '通假字', meaning: '通“又”，连接分数的分母和分子', pattern: /三分有二/ },
  ],
  止: [
    { pinyin: 'zhǐ', pos: '动词', meaning: '居住、留宿', pattern: /共止|止宿|止亲人舍/ },
    { pinyin: 'zhǐ', pos: '动词', meaning: '遏制、阻止', pattern: /不能止|不能自止/ },
  ],
  寻: [
    { pinyin: 'xún', pos: '人名', meaning: '倪寻，文中的府吏', pattern: /倪寻|寻当下|寻外实/ },
    { pinyin: 'xún', pos: '副词', meaning: '不久、很快', pattern: /所患寻差/ },
    { pinyin: 'xún', pos: '动词', meaning: '探究、研读', pattern: /寻余所集|寻此贰途/ },
  ],
  相: [
    { pinyin: 'xiāng', pos: '副词', meaning: '互相、彼此', pattern: /相对|相悬|相倾|相终|相战/ },
    { pinyin: 'xiàng', pos: '官名', meaning: '国相，官职名', pattern: /沛相|甘陵相/ },
    { pinyin: 'xiàng', pos: '动词', meaning: '辅佐治理', pattern: /相晋国/ },
    { pinyin: 'xiāng', pos: '副词', meaning: '互相', pattern: /相亲|相应|相同|相及|相见/ },
  ],
  期: [
    { pinyin: 'jī', pos: '量词', meaning: '一周年', pattern: /三期/ },
    { pinyin: 'qī', pos: '名词', meaning: '期限、约定的时间', pattern: /乞期|依期/ },
  ],
  许: [
    { pinyin: 'xǔ', pos: '助词', meaning: '接在数量后，表示大约', pattern: /三升许/ },
    { pinyin: 'xǔ', pos: '名词', meaning: '处所、地方', pattern: /主人许|某许/ },
    { pinyin: 'xǔ', pos: '地名', meaning: '许县，指当时的都城', pattern: /许狱/ },
  ],
  而: [
    { pinyin: 'ér', pos: '代词', meaning: '通“尔”，你或你的', pattern: /而何怪|而国男女|及而子/ },
    { pinyin: 'ér', pos: '连词', meaning: '表转折，却', pattern: /而公族弱|而不知|而不信|而不齿/ },
    { pinyin: 'ér', pos: '连词', meaning: '表顺承，接着', pattern: /书而藏之|市而用之|陷而卒/ },
  ],
  数: [
    { pinyin: 'shǔ', pos: '动词', meaning: '列举、计数', pattern: /胜数/ },
    { pinyin: 'shù', pos: '名词', meaning: '数目，十数指以十计', pattern: /十数/ },
    { pinyin: 'shuò', pos: '副词', meaning: '屡次、多次', pattern: /数为易汤|数乞期/ },
    { pinyin: 'shù', pos: '数词', meaning: '几、若干', pattern: /数经|数种|数人|数里|数寸|数升|数百|数十|数事/ },
    { pinyin: 'shǔ', pos: '动词', meaning: '计数', pattern: /动数发息/ },
  ],
  壮: [
    { pinyin: 'zhuàng', pos: '量词', meaning: '艾灸的计数单位', pattern: /七八壮/ },
    { pinyin: 'zhuàng', pos: '形容词', meaning: '壮年的，年富力强的', pattern: /壮容|之壮/ },
  ],
  县: [
    { pinyin: 'xiàn', pos: '名词', meaning: '地方行政区划', pattern: /县吏|郡县/ },
    { pinyin: 'xuán', pos: '通假字', meaning: '通“悬”，悬挂', pattern: /县车边|县此蛇/ },
  ],
  齐: [
    { pinyin: 'qí', pos: '国名', meaning: '齐国', pattern: /在齐|齐桓侯|过齐|齐侯|齐勃海/ },
    { pinyin: 'jì', pos: '通假字', meaning: '通“剂”，药剂', pattern: /八减之齐/ },
  ],
  所: [
    { pinyin: 'suǒ', pos: '助词', meaning: '与后面的动词组成名词性短语', pattern: /所病|所苦|所患|所集|所闻/ },
    { pinyin: 'suǒ', pos: '名词', meaning: '地方、处所', pattern: /帝所|所在/ },
    { pinyin: 'suǒ', pos: '助词', meaning: '表示约数，左右', pattern: /尺所/ },
  ],
  于: [
    { pinyin: 'yú', pos: '介词', meaning: '向、对', pattern: /求医于秦|请于帝/ },
    { pinyin: 'yú', pos: '介词', meaning: '在、到', pattern: /入于室|游于钧天|见于面|于大表|于中阙/ },
  ],
  以: [
    { pinyin: 'yǐ', pos: '介词', meaning: '用、拿', pattern: /以管|以隙|以上池|以针|以尾闾|以畎浍/ },
    { pinyin: 'yǐ', pos: '连词', meaning: '用来、目的是', pattern: /以求|以养|以疗|以救|以保|以全|以待/ },
    { pinyin: 'yǐ', pos: '介词', meaning: '因为、由于', pattern: /是以|以彼富贵/ },
  ],
  自: [
    { pinyin: 'zì', pos: '副词', meaning: '自己、亲自', pattern: /自谓|自以|自悔|自矜/ },
  ],
  寤: [
    { pinyin: 'wù', pos: '动词', meaning: '察觉、发觉', pattern: /不自寤|亦不寤/ },
  ],
  男: [
    { pinyin: 'nán', pos: '名词', meaning: '男子', pattern: /男子|男女|女惑男/ },
  ],
  女: [
    { pinyin: 'nǚ', pos: '名词', meaning: '女子、女色', pattern: /近女|女不可|女阳物/ },
  ],
  贵: [
    { pinyin: 'guì', pos: '意动', meaning: '看重、尊重', pattern: /贵妇人|贵人/ },
  ],
  普: [
    { pinyin: 'pǔ', pos: '人名', meaning: '吴普，华佗的学生', pattern: /吴普|普依|语普|普施/ },
    { pinyin: 'pǔ', pos: '副词', meaning: '普遍、一概', pattern: /普救|普同/ },
  ],
  阿: [
    { pinyin: 'ā', pos: '人名', meaning: '樊阿，华佗的学生', pattern: /樊阿|阿善|阿针|阿从/ },
  ],
  造: [
    { pinyin: 'zào', pos: '动词', meaning: '拜访', pattern: /欲造佗/ },
  ],
  苦: [
    { pinyin: 'kǔ', pos: '动词', meaning: '苦于、受困于', pattern: /苦头风|苦咳嗽|苦四支/ },
  ],
  客: [
    { pinyin: 'kè', pos: '意动', meaning: '把他当作宾客', pattern: /客之/ },
  ],
  奇: [
    { pinyin: 'qí', pos: '意动', meaning: '认为他不同寻常', pattern: /奇之/ },
  ],
  被: [
    { pinyin: 'pī', pos: '通假字', meaning: '通“披”，披散', pattern: /被发/ },
  ],
  王: [
    { pinyin: 'wáng', pos: '姓氏', meaning: '王乔，传说中的仙人', pattern: /王乔/ },
  ],
  延: [
    { pinyin: 'yán', pos: '人名', meaning: '指府吏李延', pattern: /李延|延当发汗|延内实/ },
  ],
  成: [
    { pinyin: 'chéng', pos: '人名', meaning: '指军吏李成', pattern: /李成|成得药|成者|谓成|成与之|成病竟发/ },
  ],
  收: [
    { pinyin: 'shōu', pos: '动词', meaning: '拘捕', pattern: /见收|收送/ },
    { pinyin: 'shōu', pos: '动词', meaning: '收殓遗体', pattern: /收乎/ },
  ],
  曲: [
    { pinyin: 'qū', pos: '副词', meaning: '细致地、逐一地', pattern: /不可曲止|曲碎/ },
  ],
  种: [
    { pinyin: 'zhòng', pos: '动词', meaning: '种植', pattern: /田种者/ },
  ],
  率: [
    { pinyin: 'lǜ', pos: '名词', meaning: '比例，配比', pattern: /以是为率/ },
    { pinyin: 'shuài', pos: '副词', meaning: '轻率地', pattern: /率尔/ },
  ],
  主: [
    { pinyin: 'zhǔ', pos: '称谓', meaning: '对赵孟的尊称，您', pattern: /主是谓|主相晋|主不能御/ },
  ],
  得: [
    { pinyin: 'dé', pos: '动词', meaning: '患上、染上', pattern: /得疾|得病/ },
  ],
  假: [
    { pinyin: 'jiǎ', pos: '动词', meaning: '宽容、宽限', pattern: /宽假/ },
  ],
  散: [
    { pinyin: 'sàn', pos: '动词', meaning: '散失', pattern: /散于末学/ },
    { pinyin: 'sǎn', pos: '名词', meaning: '粉末状的药物，散剂', pattern: /麻沸散|散两钱|此散|两钱散|青黏散/ },
  ],
  亡: [
    { pinyin: 'wáng', pos: '动词', meaning: '丧失、损耗', pattern: /亡之于微/ },
  ],
  命: [
    { pinyin: 'mìng', pos: '动词', meaning: '命名、称作', pattern: /命之曰人/ },
    { pinyin: 'mìng', pos: '名词', meaning: '性命、生命', pattern: /爱命|性命|人命|寿命|身命|养命/ },
    { pinyin: 'mìng', pos: '动词', meaning: '命令', pattern: /帝命我/ },
  ],
  缓: [
    { pinyin: 'huǎn', pos: '人名', meaning: '秦国医生缓', pattern: /医缓/ },
  ],
  和: [
    { pinyin: 'hè', pos: '动词', meaning: '应和、响应', pattern: /和之者若响/ },
    { pinyin: 'huó', pos: '动词', meaning: '混合、调和', pattern: /齐和煮之/ },
    { pinyin: 'hé', pos: '人名', meaning: '秦国医生和', pattern: /医和|和闻之/ },
  ],
  恶: [
    { pinyin: 'wù', pos: '动词', meaning: '厌恶、讨厌', pattern: /恶见/ },
  ],
  好: [
    { pinyin: 'hào', pos: '动词', meaning: '爱好、贪求', pattern: /好利|好色/ },
    { pinyin: 'hào', pos: '名词', meaning: '喜爱的事物', pattern: /嗜好/ },
    { pinyin: 'hǎo', pos: '副词', meaning: '好好地', pattern: /好自将爱/ },
  ],
  诸: [
    { pinyin: 'zhū', pos: '兼词', meaning: '相当于“之于”，指把晋侯从厕所里背出', pattern: /出诸厕/ },
  ],
  中: [
    { pinyin: 'zhòng', pos: '动词', meaning: '击中、刺中', pattern: /中熊|中罴|误中肝/ },
  ],
  分: [
    { pinyin: 'fēn', pos: '动词', meaning: '划分', pattern: /分为/ },
    { pinyin: 'fēn', pos: '名词', meaning: '表示分数中的一份', pattern: /三分有二/ },
  ],
  发: [
    { pinyin: 'fā', pos: '动词', meaning: '萌生、产生', pattern: /先发大慈|但发惭愧/ },
    { pinyin: 'fā', pos: '动词', meaning: '显现、表现', pattern: /发为五色/ },
    { pinyin: 'fà', pos: '名词', meaning: '头发', tcChar: '髮' },
    { pinyin: 'fā', pos: '动词', meaning: '派遣、遣送', pattern: /发遣/ },
    { pinyin: 'fā', pos: '动词', meaning: '生发、发散（发汗）', pattern: /发汗/ },
    { pinyin: 'fā', pos: '动词', meaning: '发作、发动（疾病复发）', pattern: /暴发|每发|复发|发病|当发|一小发|竟发|发动/ },
    { pinyin: 'fā', pos: '动词', meaning: '发出、呼出（气息）', pattern: /发息/ },
    { pinyin: 'fā', pos: '动词', meaning: '发生、显发、起发' },
  ],
  余: [
    { pinyin: 'yú', pos: '形容词', meaning: '多出、超过、剩余', tcChar: '餘' },
    { pinyin: 'yú', pos: '代词', meaning: '我、我的（第一人称代词）', tcChar: '余' },
  ],
  病: [
    { pinyin: 'bìng', pos: '动词', meaning: '担忧、忧虑', pattern: /所病|病疾多|病道少/ },
    { pinyin: 'bìng', pos: '名词', meaning: '疾病', pattern: /得病|君病深|太子病所谓|病不得生/ },
    { pinyin: 'bìng', pos: '形容词', meaning: '病情危重、病势沉重', pattern: /公疾病|病甚|病笃重|体病|病困/ },
    { pinyin: 'bìng', pos: '动词', meaning: '患病、生病', pattern: /太子病血气|君病肠痈|病咽塞|郡守病/ },
    { pinyin: 'bìng', pos: '名词', meaning: '疾病、重病' },
  ],
  疾: [
    { pinyin: 'jí', pos: '动词', meaning: '患病', pattern: /不疾者/ },
    { pinyin: 'jí', pos: '动词', meaning: '患病', pattern: /简子疾|公疾病/ },
    { pinyin: 'jí', pos: '名词', meaning: '疾病', pattern: /疾/ },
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
    { pinyin: 'jiàn', pos: '动词', meaning: '病势减轻、好转', pattern: /必间|间必有言/, needsContext: true },
    { pinyin: 'jiàn', pos: '名词', meaning: '片刻、一会儿', pattern: /有间/ },
    { pinyin: 'jiān', pos: '名词', meaning: '中间、期间、之中', pattern: /肠胃间|一月之间|胸脏之间|中间三日/ },
  ],
  视: [
    { pinyin: 'shì', pos: '动词', meaning: '诊视、诊察病情', pattern: /视之|视病|视脉|视平|专视|视死别生/ },
    { pinyin: 'shì', pos: '动词', meaning: '看、观看、审视', pattern: /视见垣|以隙视文|内视|瞻视/ },
  ],
  汤: [
    { pinyin: 'tāng', pos: '名词', meaning: '热水', pattern: /温汤|易汤|汤令暖之/ },
    { pinyin: 'tāng', pos: '专名', meaning: '商汤（商朝开国君主，借指大旱之世）', pattern: /汤之世/ },
    { pinyin: 'tāng', pos: '名词', meaning: '热水、温水', pattern: /温汤|易汤|汤令暖之|汤熨/ },
    { pinyin: 'tāng', pos: '名词', meaning: '汤药、煎剂' },
  ],
  差: [
    { pinyin: 'cī', pos: '词素', meaning: '“参差”在这里指差错', pattern: /参差/ },
    { pinyin: 'chā', pos: '名词', meaning: '差别、差异', pattern: /浅深之差/ },
    { pinyin: 'chài', pos: '动词', meaning: '通“瘥”，病愈、病情好转', pattern: /行差|日差|已差|则差|寻差|随手而差|小差|复差|我差|治差/ },
  ],
  乐: [
    { pinyin: 'yuè', pos: '名词', meaning: '音乐、乐曲', pattern: /先王之乐|广乐|三代之乐/ },
    { pinyin: 'lè', pos: '形容词/名词', meaning: '快乐、欢愉、享乐', pattern: /甚乐|不乐|哀乐|乐足/ },
  ],
  较: [
    { pinyin: 'jiào', pos: '通假字', meaning: '按广西中医药大学课件，通“皎”，明显、明晰。', pattern: /较而论之/ },
  ],
  俞: [
    { pinyin: 'yú', pos: '人名', meaning: '古代医家名中的用字', pattern: /俞跗|少俞/ },
    { pinyin: 'shù', pos: '名词', meaning: '腧穴', pattern: /俞穴|府俞/ },
  ],
  殆: [
    { pinyin: 'dài', pos: '副词', meaning: '大概、恐怕', pattern: /殆非人/ },
    { pinyin: 'dài', pos: '形容词', meaning: '危险', pattern: /其不殆/ },
  ],
  难: [
    { pinyin: 'nàn', pos: '名词', meaning: '疑难问题，这里是书名用字', pattern: /八十一难/ },
    { pinyin: 'nàn', pos: '动词', meaning: '质问、诘问', pattern: /或难其异/, needsContext: true },
    { pinyin: 'nàn', pos: '名词', meaning: '灾祸、患难', pattern: /众难/ },
    { pinyin: 'nán', pos: '形容词', meaning: '困难、不易' },
  ],
  易: [
    { pinyin: 'yì', pos: '动词', meaning: '换、更换', pattern: /易汤/ },
    { pinyin: 'yì', pos: '专名', meaning: '《周易》，古书名', pattern: /周易/ },
    { pinyin: 'yì', pos: '动词', meaning: '更换、改变', pattern: /易形|易汤/ },
    { pinyin: 'yì', pos: '形容词', meaning: '容易、轻易' },
  ],
  舍: [
    { pinyin: 'shè', pos: '名词', meaning: '旅舍、住处', pattern: /舍客|舍长|亲人舍/ },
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
    { pinyin: 'jiàn', pos: '动词', meaning: '看见', pattern: /望见|视见|尽见|见佗/ },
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
    { pinyin: 'ān', pos: '动词', meaning: '使安定', pattern: /安神|安心/ },
    { pinyin: 'ān', pos: '代词', meaning: '哪里、怎么（疑问代词）', pattern: /毛将安附/, needsContext: true },
    { pinyin: 'ān', pos: '动词/形容词', meaning: '安定、安稳、安然' },
  ],
  足: [
    { pinyin: 'zú', pos: '动词', meaning: '足够、充足', pattern: /不足|乐足/ },
    { pinyin: 'zú', pos: '名词', meaning: '脚、足部', pattern: /不及足|手足|蹄足/ },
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
    { pinyin: 'zēng', pos: '姓氏', meaning: '指曾子，孔子的弟子', pattern: /曾子/ },
    { pinyin: 'zēng', pos: '副词', meaning: '竟然、连……都（加强否定语气）', pattern: /曾不可以|曾不留神|曾无仿佛/, needsContext: true },
    { pinyin: 'céng', pos: '副词', meaning: '曾经', pattern: /曾子/ },
  ],
  更: [
    { pinyin: 'gēng', pos: '动词', meaning: '更替、替代', pattern: /更代/ },
    { pinyin: 'gēng', pos: '副词', meaning: '交替、轮流', pattern: /更立/ },
    { pinyin: 'gēng', pos: '副词', meaning: '轮流、交替', pattern: /以更熨/ },
    { pinyin: 'gēng', pos: '动词', meaning: '更换、改变', pattern: /变更/ },
    { pinyin: 'gèng', pos: '副词', meaning: '重新、再、更加', pattern: /更适|更呼|更索|去生更远|变更/ },
  ],
  藏: [
    { pinyin: 'cáng', pos: '动词', meaning: '收藏、保存', pattern: /师氏藏之|旧藏之卷/ },
    { pinyin: 'zàng', pos: '名词', meaning: '通“脏”，五脏', pattern: /藏气|支兰藏/ },
    { pinyin: 'cáng', pos: '动词', meaning: '收藏、珍藏', pattern: /书而藏之/ },
  ],
  强: [
    { pinyin: 'qiǎng', pos: '动词', meaning: '勉强、强求', pattern: /亦不强/ },
    { pinyin: 'qiǎng', pos: '副词', meaning: '强行、勉强', pattern: /强禁/ },
    { pinyin: 'qiǎng', pos: '副词', meaning: '非正常地，指不该死而死', pattern: /强死/ },
    { pinyin: 'qiáng', pos: '形容词', meaning: '强盛、强健', pattern: /大夫强|强健/ },
  ],
  少: [
    { pinyin: 'shǎo', pos: '副词', meaning: '稍微、略微', pattern: /少觉悟|少庶几/ },
    { pinyin: 'shǎo', pos: '动词', meaning: '减少', pattern: /少私/ },
    { pinyin: 'shào', pos: '形容词', meaning: '年少、年轻', pattern: /少时|少俞|少师/ },
    { pinyin: 'shǎo', pos: '形容词/副词', meaning: '稀少、减少、略微', pattern: /病道少|少觉悟|少庶几|少私寡欲/ },
  ],
  重: [
    { pinyin: 'chóng', pos: '副词', meaning: '重复、再次', pattern: /重叠|重出|重合经/ },
    { pinyin: 'zhòng', pos: '动词', meaning: '看重、重视', pattern: /重财|自重/ },
    { pinyin: 'chóng', pos: '形容词', meaning: '层层的，形容深', pattern: /重泉/ },
    { pinyin: 'chóng', pos: '副词', meaning: '重复、再次（加重）', pattern: /重泉|重加其疾/ },
    { pinyin: 'zhòng', pos: '形容词/动词', meaning: '沉重、珍贵、看重' },
  ],
  著: [
    { pinyin: 'zhuó', pos: '动词', meaning: '附着', pattern: /著于骨髓/ },
    { pinyin: 'zhuó', pos: '动词', meaning: '附着、粘连、敷涂', pattern: /燥着|著粉/ },
    { pinyin: 'zhù', pos: '形容词', meaning: '显著、明显、彰显', pattern: /救之于著|独著/ },
  ],
  行: [
    { pinyin: 'xíng', pos: '动词', meaning: '行走', pattern: /行道|行数里/ },
    { pinyin: 'xíng', pos: '动词', meaning: '施行、做', pattern: /行阳|行阴/ },
    { pinyin: 'xíng', pos: '副词', meaning: '将、不久、很快', pattern: /行差|行复差/ },
    { pinyin: 'xíng', pos: '动词', meaning: '施行、践行、行走、运行' },
  ],
  处: [
    { pinyin: 'chù', pos: '名词', meaning: '地方、位置', pattern: /补其处/ },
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
    { pinyin: 'zhāo', pos: '地名', meaning: '朝歌，古地名', pattern: /朝歌/ },
    { pinyin: 'zhāo', pos: '名词', meaning: '早晨、清晨', pattern: /终朝|朝阳/ },
    { pinyin: 'cháo', pos: '名词', meaning: '朝廷、上朝', pattern: /入朝/ },
  ],
  载: [
    { pinyin: 'zǎi', pos: '名词', meaning: '年', pattern: /千载/ },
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
    { pinyin: 'zhì', pos: '动词', meaning: '医治、治疗', pattern: /治病|治疾|不治|治差|攻治/ },
    { pinyin: 'zhì', pos: '形容词', meaning: '正常、有序（与“乱”相对）', pattern: /血脉治也/ },
    { pinyin: 'zhì', pos: '动词', meaning: '举行（祭祀祈祷）', pattern: /治穰/ },
    { pinyin: 'zhì', pos: '动词', meaning: '医治、治疗' },
  ],
  活: [
    { pinyin: 'huó', pos: '动词', meaning: '使……活命、救活（使动用法）', pattern: /可以活人/ },
    { pinyin: 'huó', pos: '动词', meaning: '存活、活命' },
  ],
  生: [
    { pinyin: 'shēng', pos: '动词', meaning: '发生、产生', pattern: /生疾|降生|病不得生|生百病/ },
    { pinyin: 'shēng', pos: '动词', meaning: '生育', pattern: /生两儿|遂不得生/ },
    { pinyin: 'shēng', pos: '动词', meaning: '生长', pattern: /生七年|生于丰/ },
    { pinyin: 'shēng', pos: '动词', meaning: '保全性命、活下来', pattern: /太子可生|自当生|望其生/ },
    { pinyin: 'shēng', pos: '动词', meaning: '使……复活、救活（使动用法）', pattern: /臣能生之|欲生之|生死人/ },
    { pinyin: 'shēng', pos: '形容词', meaning: '生的、未熟的', pattern: /生鱼脍/ },
    { pinyin: 'shēng', pos: '名词', meaning: '生命、生存、养生' },
  ],
  为: [
    { pinyin: 'wéi', pos: '动词', meaning: '做、处理', pattern: /为之奈何/ },
    { pinyin: 'wéi', pos: '动词', meaning: '作为、成为', pattern: /天地为之/ },
    { pinyin: 'wéi', pos: '动词', meaning: '医治', pattern: /医缓为之/ },
    { pinyin: 'wéi', pos: '动词', meaning: '做、准备', pattern: /馈人为之/ },
    { pinyin: 'wéi', pos: '动词', meaning: '判作、认为', pattern: /以为年|以为其人|以为不然|以吾言为/ },
    { pinyin: 'wèi', pos: '介词', meaning: '为了、因为', pattern: /徒为/ },
    { pinyin: 'wéi', pos: '动词', meaning: '成为、化为', pattern: /发为|征为|分为|序为|过则为/ },
    { pinyin: 'wéi', pos: '动词', meaning: '配制', pattern: /为汤|为五分/ },
    { pinyin: 'wéi', pos: '动词', meaning: '做、从事', pattern: /为稼|为方|为劳事/ },
    { pinyin: 'wéi', pos: '动词', meaning: '作为、用作', pattern: /为率|为药|为名|以为殉/ },
    { pinyin: 'wèi', pos: '介词', meaning: '替、给', pattern: /数为易汤|为卿|为我/ },
    { pinyin: 'wéi', pos: '动词', meaning: '变成', pattern: /疾为二竖子|变为异物/ },
    { pinyin: 'wéi', pos: '动词', meaning: '担任、做', pattern: /为人舍长|为大夫|为带下医|为小儿医|为耳目痹医/ },
    { pinyin: 'wéi', pos: '动词', meaning: '撰写、编成', pattern: /为伤寒杂病论/ },
    { pinyin: 'wéi', pos: '动词', meaning: '医治、治疗', pattern: /医缓为之|疾不可为|不可为也/ },
    { pinyin: 'wèi', pos: '介词', meaning: '替、给、为了', pattern: /厚为之礼|馈人为之|为之|为卿|为我|何为其/, needsContext: true },
    { pinyin: 'wéi', pos: '动词', meaning: '担任、作为、成为、变成', pattern: /为人舍长|为医|为大夫|为二竖子|为蛊|为功|为伤寒|为导引|为苍生|为大哲|为异物|即为/ },
    { pinyin: 'wéi', pos: '动词', meaning: '做、施行、认为', needsContext: true },
  ],
  之: [
    { pinyin: 'zhī', pos: '代词', meaning: '指代上文提到的事物', pattern: /藏之|闻之|知之|用之|服之/ },
    { pinyin: 'zhī', pos: '助词', meaning: '连接定语与中心语，相当于“的”', pattern: /养生之事|先生之方|天下之|生之道/ },
    { pinyin: 'zhī', pos: '代词', meaning: '它，指前面的判断或事物', pattern: /论之|用之|服之/ },
    { pinyin: 'zhī', pos: '助词', meaning: '用于主谓之间，取消句子的独立性', pattern: /先生之为方|夫子之为方|越人之为方|医之好利/ },
    { pinyin: 'zhī', pos: '代词', meaning: '它，指代前文说的事情', pattern: /闻之|知之|言之/ },
    { pinyin: 'zhī', pos: '助词', meaning: '用在主谓之间，使整个短语充当句子成分', pattern: /皮之不存|人之所病|医之所病|神之于形骸/ },
    { pinyin: 'zhī', pos: '代词', meaning: '他，指前文中的人', pattern: /宥之|奇之|遇之|臣能生之/ },
    { pinyin: 'zhī', pos: '代词', meaning: '指前文提到的病人或事物', pattern: /未之闻|与之|营之|事之|养之|守之|服之|望之|察之|推之|断之|告之|学之|有之|欲之|求之|较而论之/ },
    { pinyin: 'zhī', pos: '动词', meaning: '往、到（某处去）', pattern: /我之帝所|夜之厕/ },
    { pinyin: 'zhī', pos: '代词', meaning: '代指前文提到的人、病或事物（他/它）', pattern: /为之|逃之|攻之|达之|归之|视之|节之|奇之|遇之|射之|赐之|生之|诞之|举之|取之|煮之|客之|杀之|汤下之|当下之|省之|除之|骂之|送之|宥之|烧之|报之|害之|用之|论之|得之|肆之|攻之者|谓之|审之|益之|损之|彻之|壅之|冷之|温之/, needsContext: true },
    { pinyin: 'zhī', pos: '助词', meaning: '结构助词“的”，或置于主谓之间取消句子独立性', needsContext: true },
  ],
  耳: [
    { pinyin: 'ěr', pos: '名词', meaning: '耳朵', pattern: /耳务|耳聪|耳不/ },
    { pinyin: 'ěr', pos: '名词', meaning: '耳朵', pattern: /心耳|耳鸣|耳目|耳目痹医|凑耳/ },
    { pinyin: 'ěr', pos: '语气词', meaning: '用于句末，相当于“罢了、而已”', needsContext: true },
  ],
  夫: [
    { pinyin: 'fú', pos: '发语词', meaning: '引起下文议论', pattern: /夫人生于地/ },
    { pinyin: 'fū', pos: '名词', meaning: '人、先生、夫人、士大夫', pattern: /大夫|夫子|夫人|士大夫/ },
    { pinyin: 'fú', pos: '语气词', meaning: '句首发语词，用于引出议论（不译）', needsContext: true },
  ],
  向: [
    { pinyin: 'xiàng', pos: '动词', meaning: '面向、对着', pattern: /向隅/ },
    { pinyin: 'xiàng', pos: '副词', meaning: '从前、原先、刚才', pattern: /向来|向余二百/ },
  ],
  故: [
    { pinyin: 'gù', pos: '形容词', meaning: '从前担任某职的', pattern: /故甘陵相|故督邮/ },
    { pinyin: 'gù', pos: '名词', meaning: '旧状、原貌、旧例', pattern: /复故|故事/ },
    { pinyin: 'gù', pos: '副词', meaning: '特意、专门、本来', pattern: /故自刳裂|已故到谯|故当死/ },
    { pinyin: 'gù', pos: '名词', meaning: '缘故、原因', pattern: /问其故/ },
    { pinyin: 'gù', pos: '连词', meaning: '所以、因此', needsContext: true },
  ],
  省: [
    { pinyin: 'xǐng', pos: '动词', meaning: '探视、探望、察看病情', pattern: /省之|省疾|省病/ },
    { pinyin: 'shěng', pos: '动词', meaning: '减省、节省' },
  ],
  属: [
    { pinyin: 'zhǔ', pos: '动词', meaning: '连续、接续', pattern: /累属/ },
    { pinyin: 'zhǔ', pos: '动词', meaning: '嘱托、叮嘱、托付', pattern: /帝属我|属使勿逐/ },
    { pinyin: 'shǔ', pos: '名词', meaning: '类、这一类', pattern: /水蛭之属/ },
  ],
  长: [
    { pinyin: 'cháng', pos: '专名', meaning: '长桑君，扁鹊的老师', pattern: /长桑/ },
    { pinyin: 'zhǎng', pos: '名词', meaning: '主管、首领、年长者', pattern: /舍长|长幼/ },
    { pinyin: 'cháng', pos: '形容词/名词', meaning: '长久、长度、特长本领', pattern: /长全|长终|长潸|长可尺所|所长/ },
  ],
  道: [
    { pinyin: 'dào', pos: '名词', meaning: '方法、医术', pattern: /病道少/ },
    { pinyin: 'dào', pos: '动词', meaning: '说、议论', pattern: /道说是非/ },
    { pinyin: 'dào', pos: '名词', meaning: '道路、中途', pattern: /道听途说|行道|道边|中道|冥运道/ },
    { pinyin: 'dào', pos: '名词', meaning: '医道、方法、道理、准则', pattern: /病道少|小道|医道|忠恕之道/ },
  ],
  当: [
    { pinyin: 'dàng', pos: '动词', meaning: '当作、代替', pattern: /以当导引/ },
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
    { pinyin: 'shàn', pos: '动词', meaning: '擅长', pattern: /善养生|善针术|善持生/ },
    { pinyin: 'shàn', pos: '动词', meaning: '擅长、善于', pattern: /不善持生|善养生|善针术/ },
    { pinyin: 'shàn', pos: '形容词', meaning: '友好、善良', pattern: /善友/ },
  ],
  快: [
    { pinyin: 'kuài', pos: '形容词', meaning: '舒适、舒服', pattern: /不快/ },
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
  windowTextSc: string,
  offset: number
): ContextCharResolution | null {
  const rules = MULTI_SENSE_RULES[chSc];
  if (!rules || rules.length === 0) return null;

  // 规则必须覆盖选中的那个字。逐个起点检查，避免相邻同字抢先命中。
  const matches = (rule: SenseRule) => {
    if (rule.tcChar && rule.tcChar !== chTc) return false;
    if (!rule.pattern) return Boolean(rule.tcChar);
    for (let start = offset; start >= 0; start--) {
      const hit = rule.pattern.exec(windowTextSc.slice(start));
      if (hit?.index === 0 && start + hit[0].length > offset) return true;
    }
    return false;
  };
  let matchedIndex = rules.findIndex(matches);
  const isReference = matchedIndex < 0;
  if (isReference) matchedIndex = rules.findIndex(r => !r.pattern && !r.tcChar);
  if (matchedIndex < 0) return null;

  const primary = rules[matchedIndex];
  const otherMeanings = rules
    .filter((r, idx) => idx !== matchedIndex && rules.findIndex(other => other.meaning === r.meaning) === idx)
    .filter(r => r.meaning !== primary.meaning && !['人名', '地名', '专名', '姓氏'].includes(r.pos))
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
    needsContext: isReference || primary.needsContext,
    isReference,
  };
}
