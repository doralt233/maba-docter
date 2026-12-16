import { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpenText,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  GraduationCap,
  Languages,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import type { SubjectMode } from '../types/zhongji';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface OnboardingGuideProps {
  open: boolean;
  subject: SubjectMode;
  onFinish: () => void;
}

interface GuideStep {
  badge: string;
  title: string;
  subtitle: string;
  icon: typeof Languages;
  demo: React.ReactNode;
  tips: string[];
}

export function OnboardingGuide({ open, subject, onFinish }: OnboardingGuideProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollCtl = useAndroidSafeScroll(scrollRef, [open, subject, stepIdx]);

  useEffect(() => {
    if (open) {
      setStepIdx(0);
      scrollRef.current?.scrollTo({ top: 0 });
    }
  }, [open, subject]);

  if (!open) return null;

  const yiguwenSteps: GuideStep[] = [
    {
      badge: '第一步 · 精读与全字注音',
      title: '八篇经典 · 简繁切换 · 全文注音',
      subtitle: '完整收录 8 篇医古文名篇，上下功能栏常驻不遮挡',
      icon: Languages,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-sans">
            <span
              className="px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: 'var(--accent-cinnabar)', color: '#FAF7F0' }}
            >
              简 / 繁 一键切换
            </span>
            <span
              className="px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: 'var(--accent-celadon-soft)',
                color: 'var(--accent-celadon)',
              }}
            >
              全字带调注音
            </span>
            <span
              className="px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
            >
              含两篇《内经》选文
            </span>
          </div>
          <div
            className="rounded-xl p-3 font-serif text-[16px] leading-[2.3]"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          >
            <ruby className="ygw-ruby">居<rt data-pinyin="jū" aria-label="jū" /></ruby>
            <ruby className="ygw-ruby">肓<rt data-pinyin="huāng" aria-label="huāng" /></ruby>
            <ruby className="ygw-ruby">之<rt data-pinyin="zhī" aria-label="zhī" /></ruby>
            <ruby className="ygw-ruby">上<rt data-pinyin="shàng" aria-label="shàng" /></ruby>
            ，
            <ruby className="ygw-ruby">膏<rt data-pinyin="gāo" aria-label="gāo" /></ruby>
            <ruby className="ygw-ruby">之<rt data-pinyin="zhī" aria-label="zhī" /></ruby>
            <ruby className="ygw-ruby">下<rt data-pinyin="xià" aria-label="xià" /></ruby>
            ，
            <ruby className="ygw-ruby">若<rt data-pinyin="ruò" aria-label="ruò" /></ruby>
            <ruby className="ygw-ruby">我<rt data-pinyin="wǒ" aria-label="wǒ" /></ruby>
            <ruby className="ygw-ruby">何<rt data-pinyin="hé" aria-label="hé" /></ruby>
            ？
          </div>
        </div>
      ),
      tips: [
        '收录《秦医缓和》《扁鹊传》《华佗传》《伤寒杂病论序》《养生论》《大医精诚》《黄帝内经素问序》《宝命全形论》8 篇完整原文。',
        '点击顶栏「简 / 繁」一键切换规范简体与古籍正字；点击「注音」为正文所有汉字开启带声调拼音。',
      ],
    },
    {
      badge: '第二步 · 点词查注与生词本',
      title: '轻点标注词，秒查考点',
      subtitle: '覆盖通假字、古今异义、词类活用与中医术语',
      icon: Sparkles,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-3 text-left"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <p className="font-serif text-[16px] leading-loose">
            晋侯梦大
            <span className="term-btn term-btn-marked font-semibold">厉</span>
            ，
            <span className="term-btn term-btn-marked font-semibold">被</span>
            发及地，搏膺而踊。
          </p>
          <div
            className="rounded-xl p-3 space-y-1 font-sans"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--accent-cinnabar)',
            }}
          >
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-base">被</span>
              <span className="text-xs font-medium" style={{ color: 'var(--accent-celadon)' }}>
                pī
              </span>
              <span
                className="px-1.5 py-0.5 rounded text-[10px]"
                style={{ backgroundColor: 'var(--accent-cinnabar-soft)', color: 'var(--accent-cinnabar)' }}
              >
                通假字
              </span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              通“披”，披散。“被发”即披散着头发，读 pī。
            </p>
          </div>
        </div>
      ),
      tips: [
        '正文中带柔和朱砂虚线的重点字词，轻点即可弹出详注卡片。',
        '点击卡片底部的「加入生词本」，随时在底部「生词本」按篇目复习并一键跳回原句定位。',
      ],
    },
    {
      badge: '第三步 · 拖选与点首尾选词',
      title: '两种方式选字句，逐字逐句译',
      subtitle: '长按拖选或点顶栏「选词」点首尾两字，告别难拖的手柄',
      icon: BookOpenText,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left text-xs font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            className="rounded-lg p-2.5 flex items-start gap-2"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          >
            <span
              className="shrink-0 px-1.5 py-0.5 rounded font-medium"
              style={{ backgroundColor: 'var(--accent-cinnabar-soft)', color: 'var(--accent-cinnabar)' }}
            >
              点首尾选词
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              点顶栏「选词」后，轻点 1 字即可查单字原文义；再点末字可反向选、跨行选甚至滚动后跨段选句译。
            </span>
          </div>
          <div
            className="rounded-lg p-2.5 flex items-start gap-2"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          >
            <span
              className="shrink-0 px-1.5 py-0.5 rounded font-medium"
              style={{ backgroundColor: 'var(--accent-celadon-soft)', color: 'var(--accent-celadon)' }}
            >
              长按拖选
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              在普通阅读状态下也可直接长按拖选任意字词或句子（注音开启时不会混入拼音），点击底部浮现按钮查译。
            </span>
          </div>
        </div>
      ),
      tips: [
        '查单字时严格将「原文释义」与「其他常见义项」分列展示，不混在一起。',
        '在「选词」模式下，选完后点其他字可快速重选，点「退出」即恢复普通点词查注。',
      ],
    },
    {
      badge: '第四步 · 试卷与随机抽题',
      title: '305 题考练库 · 专项与随机测',
      subtitle: '综合模拟卷、8 篇专项卷与广西中医药大学考频题库全收录',
      icon: ClipboardList,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left text-xs font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl p-2" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
              <div className="font-bold text-sm" style={{ color: 'var(--accent-cinnabar)' }}>A–C 卷</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>综合模拟</div>
            </div>
            <div className="rounded-xl p-2" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
              <div className="font-bold text-sm" style={{ color: 'var(--accent-celadon)' }}>D–K 卷</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>八篇专项</div>
            </div>
            <div className="rounded-xl p-2" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
              <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>100 题</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>考频星级</div>
            </div>
          </div>
          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            在「随机抽题测试」中可按题源（全库 / 广西两星以上高频 / 指定卷别）、篇目和题型自由组卷，交卷后自动判分并逐题给出解析。
          </p>
        </div>
      ),
      tips: [
        '固定试卷支持逐题展开或顶栏「全显答案」；断句题可点「填入原文再加标点」直接断句练习。',
        '作答记录与最近一次随机测试进度均保存在本机，中途退出可随时继续。',
      ],
    },
    {
      badge: '第五步 · 智能错题本',
      title: '做错自动收录 · 随时手动增删',
      subtitle: '位于「试卷」页顶部，专攻薄弱考点反复重做巩固',
      icon: BookMarked,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left text-xs font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            className="rounded-xl p-3 flex items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center gap-2">
              <span
                className="px-2 py-0.5 rounded font-semibold"
                style={{ backgroundColor: 'var(--accent-cinnabar-soft)', color: 'var(--accent-cinnabar)' }}
              >
                自动收录
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>做错单选自动记录并计次</span>
            </div>
          </div>
          <div
            className="rounded-xl p-3 flex items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center gap-2">
              <span
                className="px-2 py-0.5 rounded font-semibold"
                style={{ backgroundColor: 'var(--accent-celadon-soft)', color: 'var(--accent-celadon)' }}
              >
                手动管理
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>题卡一键增删，或点「添题」全库勾选</span>
            </div>
          </div>
        </div>
      ),
      tips: [
        '随机测试交卷或固定卷核对解析时自动收录答错单选题，绝不提前剧透答案。',
        '错题本支持按篇目、题型与来源筛选，并可直接重做；重做答对后可一键「已掌握，移出错题本」。',
      ],
    },
    {
      badge: '第六步 · 篇章导图、检索与备份',
      title: '导图复习 · 护眼主题 · 本机备份',
      subtitle: '核心学习全程离线，支持导出本机备份与按需检测新版本',
      icon: Search,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl py-2.5 font-medium" style={{ backgroundColor: '#FAF7F0', color: '#2C2A29', border: '1px solid #E5DCC9' }}>
              宣纸护眼
            </div>
            <div className="rounded-xl py-2.5 font-medium" style={{ backgroundColor: '#FFFFFF', color: '#1F1F1F', border: '1px solid #E7E7E5' }}>
              素白简约
            </div>
            <div className="rounded-xl py-2.5 font-medium" style={{ backgroundColor: '#1A1A1A', color: '#E4DED2', border: '1px solid #353330' }}>
              暗夜墨色
            </div>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            目录页内置 8 篇课文思维导图、字词卡与译句默写复习；搜索页支持简繁互通与无声调拼音查词；顶部卡片可一键切往《中医基础理论》板块。
          </p>
        </div>
      ),
      tips: [
        '所有课文、译注、导图、试卷与错题本均内置本地，无网络环境也可完整学习。',
        '在目录篇章复习页可导出本机 JSON 学习备份；随时可在设置中重看本教程或检测新版本。',
      ],
    },
  ];

  const zhongjiSteps: GuideStep[] = [
    {
      badge: '第一步 · 10 关通关与冲刺计划',
      title: '绪论至第九章 · 零基础按关速通',
      subtitle: '紧扣校内教材与按章测试体系，每天按进度推 1～2 关',
      icon: GraduationCap,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-3 text-left text-xs font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            <div
              className="rounded-xl p-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="font-serif font-bold text-sm">医古文精读</div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                顶部随时一键切回
              </div>
            </div>
            <div
              className="rounded-xl p-2.5"
              style={{
                backgroundColor: 'var(--accent-celadon-soft)',
                border: '1.5px solid var(--accent-celadon)',
              }}
            >
              <div
                className="font-serif font-bold text-sm"
                style={{ color: 'var(--accent-celadon)' }}
              >
                中医基础理论
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                10 关带学 · 120 选择 · 40 填空
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div
              className="rounded-xl p-2"
              style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="font-bold" style={{ color: 'var(--accent-cinnabar)' }}>考前冲刺计划</div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>3/7/14/30 天倒计时</div>
            </div>
            <div
              className="rounded-xl p-2"
              style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="font-bold" style={{ color: 'var(--accent-celadon)' }}>薄弱章节分析</div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>自动统计各章掌握度</div>
            </div>
          </div>
        </div>
      ),
      tips: [
        '在「通关」主页按顺序点击关卡，每关均含核心精讲、速记口诀、考场提醒与挖空背诵。',
        '打开「冲刺与分析」可设定考试日期，自动生成每日复习任务与预计用时。',
      ],
    },
    {
      badge: '第二步 · 思维导图与挖空背诵',
      title: '先看脉络骨架 · 再遮关键词回想',
      subtitle: '树状交互思维导图 + 一键遮挡关键词 + 默写回想核对',
      icon: Compass,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left text-xs font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            className="rounded-xl p-3 space-y-2"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="font-serif font-bold text-sm" style={{ color: 'var(--accent-celadon)' }}>
              第二章 · 藏象（思维导图）
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span
                className="px-2 py-0.5 rounded font-medium"
                style={{ backgroundColor: 'var(--accent-celadon-soft)', color: 'var(--accent-celadon)' }}
              >
                藏而不泻
              </span>
              <span
                className="px-2 py-0.5 rounded font-medium"
                style={{ backgroundColor: 'var(--accent-celadon)', color: '#FAF7F0' }}
              >
                点击揭晓回想 2
              </span>
              <span
                className="px-2 py-0.5 rounded font-medium"
                style={{ backgroundColor: 'var(--accent-cinnabar-soft)', color: 'var(--accent-cinnabar)' }}
              >
                定位到精讲 →
              </span>
            </div>
          </div>
          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            在「通关」页打开思维导图，可逐层展开各章分支；开启「遮住关键词」后点击节点逐项回想，也可一键跳到对应考点精讲做默写核对。
          </p>
        </div>
      ),
      tips: [
        '进入具体关卡后点右上角「挖空背诵」，正文重点词会变为可点击揭晓的遮罩。',
        '每个核心考点均配有回想提问与默写自测框，合上答案试着复述效果最好。',
      ],
    },
    {
      badge: '第三步 · 间隔闪卡与速查经脉图',
      title: '50 张大题闪卡 · 速查表与流注图',
      subtitle: '名词解释/简答/论述按艾宾浩斯间隔到期提醒，易混表随时查',
      icon: Layers,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left text-xs font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            <div
              className="rounded-xl p-2.5 space-y-1"
              style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="font-semibold" style={{ color: 'var(--accent-cinnabar)' }}>
                50 张大题闪卡
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                先默写再翻面，五档自评分别在 10 分钟 / 3 小时 / 1 天 / 3 天 / 7 天后到期重背。
              </p>
            </div>
            <div
              className="rounded-xl p-2.5 space-y-1"
              style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                6 张速查表 + 流注图
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                五行五脏六腑经络六淫速查、可点按十二经流注图与 32 组配对练。
              </p>
            </div>
          </div>
        </div>
      ),
      tips: [
        '在「闪卡」页可按章节、题型（名词解释 / 简答题 / 论述要点）筛选，并开启「仅背未会」。',
        '在「速查」页可横向对比易混治法与脏腑特性，切到「配对练习」还能刷连击巩固。',
      ],
    },
    {
      badge: '第四步 · 模考刷题、搜索与备份',
      title: '40/100 分限时模考 · 全库搜 · 本机备份',
      subtitle: '覆盖选择、填空、原卷与自定义综合卷，错题自动汇总',
      icon: ClipboardList,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left text-xs font-sans"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl p-2" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
              <div className="font-bold text-sm" style={{ color: 'var(--accent-celadon)' }}>120 + 40</div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>选择 + 填空</div>
            </div>
            <div className="rounded-xl p-2" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
              <div className="font-bold text-sm" style={{ color: 'var(--accent-cinnabar)' }}>10 套原卷</div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>40 分限时测</div>
            </div>
            <div className="rounded-xl p-2" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
              <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>100 分卷</div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>自定义综合考</div>
            </div>
          </div>
          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            限时考试切页或锁屏会自动保留草稿并按截止时间锁卷；交卷后客观自动判分、主观对照采分点自评，低分与错题自动收入中基错题本。
          </p>
        </div>
      ),
      tips: [
        '通关页顶部支持全库离线搜索，输入任意术语直达考点、闪卡、速查表或真题。',
        '可在通关页打开「学习备份与恢复」定期导出本机 JSON 备份；随时可在设置中重看本教程。',
      ],
    },
  ];

  const steps = subject === 'zhongji' ? zhongjiSteps : yiguwenSteps;
  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeIdx];
  const Icon = current.icon;
  const isLast = safeIdx === steps.length - 1;

  const goStep = (next: number) => {
    setStepIdx(next);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col font-sans"
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
      role="dialog"
      aria-modal="true"
      aria-label="首次使用引导教程"
    >
      {/* 固定顶栏 */}
      <header
        className="safe-top shrink-0 px-4"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="h-12 max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="./app-icon.png"
              alt="中医大学习"
              className="w-6 h-6 rounded object-cover"
            />
            <span className="font-serif font-bold text-sm tracking-wide">
              {subject === 'zhongji' ? '中基使用引导' : '医古文使用引导'}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {safeIdx + 1} / {steps.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onFinish}
            className="px-3 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            跳过引导
          </button>
        </div>
      </header>

      {/* 唯一主纵向滚动区（严格遵循 min-h-0 + overflow-y-auto） */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-5 py-6"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-xl mx-auto flex flex-col items-center text-center space-y-5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm"
            style={{
              backgroundColor: 'var(--accent-cinnabar-soft)',
              color: 'var(--accent-cinnabar)',
            }}
          >
            <Icon className="w-7 h-7" />
          </div>

          <div>
            <div
              className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium mb-2"
              style={{
                backgroundColor: 'var(--accent-celadon-soft)',
                color: 'var(--accent-celadon)',
              }}
            >
              {current.badge}
            </div>
            <h2 className="text-xl font-serif font-bold tracking-wide">{current.title}</h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {current.subtitle}
            </p>
          </div>

          <div className="w-full">{current.demo}</div>

          <ul className="w-full space-y-2 text-left">
            {current.tips.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2.5 text-xs leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                  style={{ backgroundColor: 'var(--accent-cinnabar)' }}
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          {/* 进度指示点 */}
          <div className="flex items-center gap-2 pt-2">
            {steps.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => goStep(i)}
                aria-label={`第 ${i + 1} 步`}
                className="h-2 rounded-full transition-all"
                style={{
                  width: i === safeIdx ? '22px' : '8px',
                  backgroundColor:
                    i === safeIdx ? 'var(--accent-cinnabar)' : 'var(--border-subtle)',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 固定底栏：小屏/超大字号下始终可见，溢出时提供备用向下翻页 */}
      <footer
        className="safe-bottom shrink-0 px-4 py-3"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div className="max-w-xl mx-auto space-y-2">
          {scrollCtl.canScrollDown && (
            <button
              type="button"
              onClick={scrollCtl.pageDown}
              className="w-full h-8 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent-celadon)',
              }}
            >
              <ChevronDown className="w-3.5 h-3.5" />
              <span>向下查看本页其余说明</span>
            </button>
          )}

          <div className="flex items-center gap-3">
            {safeIdx > 0 ? (
              <button
                type="button"
                onClick={() => goStep(safeIdx - 1)}
                className="h-11 px-4 rounded-xl text-sm font-medium inline-flex items-center gap-1 shrink-0"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>上一步</span>
              </button>
            ) : (
              <div className="w-0" />
            )}

            <button
              type="button"
              onClick={() => (isLast ? onFinish() : goStep(safeIdx + 1))}
              className="flex-1 h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1"
              style={{
                backgroundColor:
                  subject === 'zhongji' ? 'var(--accent-celadon)' : 'var(--accent-cinnabar)',
                color: '#FAF7F0',
              }}
            >
              <span>
                {isLast
                  ? subject === 'zhongji'
                    ? '开始学习《中基》'
                    : '开始精读《医古文》'
                  : '下一步'}
              </span>
              {!isLast && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
