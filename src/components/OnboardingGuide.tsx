import { useRef, useState } from 'react';
import {
  BookMarked,
  BookOpenText,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Languages,
  Search,
  Sparkles,
} from 'lucide-react';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface OnboardingGuideProps {
  open: boolean;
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

export function OnboardingGuide({ open, onFinish }: OnboardingGuideProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const scrollCtl = useAndroidSafeScroll(scrollRef, [open, stepIdx]);

  if (!open) return null;

  const steps: GuideStep[] = [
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
      badge: '第六步 · 搜索、主题与更新',
      title: '简繁拼音检索 · 护眼与版本更新',
      subtitle: '核心学习全程离线，支持按需检查 GitHub 最新版本',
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
            搜索页支持简繁互通与无声调拼音查重点词（如输入 ruoling 查“弱龄”）；联网时可自动或在「阅读设置」中手动检测 GitHub 新版本，支持跳过本次更新。
          </p>
        </div>
      ),
      tips: [
        '所有课文、译注、搜索、试卷与错题本均内置本地，无网络环境也可完整学习。',
        '随时可在右上角「阅读设置」中切换主题字号、检查更新或重新打开本引导教程。',
      ],
    },
    {badge:'第七步 · 双学科复习',title:'读一段，合上答案再回想',subtitle:'在顶部切换医古文与中医基础理论',icon:BookOpenText,
demo:<p>医古文目录里可按篇复习字词、今译和生词本。中基通关页提供思维导图、冲刺计划与章节分析。</p>,
tips:['背完一张后选择掌握程度，下一轮优先复习到期卡片。','试卷可对照参考答案自评。限时模考离开后继续计时。','定期从复习页导出学习备份，换机时再导入。']},
  ];

  const current = steps[stepIdx];
  const Icon = current.icon;
  const isLast = stepIdx === steps.length - 1;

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
            <span className="font-serif font-bold text-sm tracking-wide">使用引导</span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {stepIdx + 1} / {steps.length}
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
                  width: i === stepIdx ? '22px' : '8px',
                  backgroundColor:
                    i === stepIdx ? 'var(--accent-cinnabar)' : 'var(--border-subtle)',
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
            {stepIdx > 0 ? (
              <button
                type="button"
                onClick={() => goStep(stepIdx - 1)}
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
              onClick={() => (isLast ? onFinish() : goStep(stepIdx + 1))}
              className="flex-1 h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1"
              style={{
                backgroundColor: 'var(--accent-cinnabar)',
                color: '#FAF7F0',
              }}
            >
              <span>{isLast ? '开始精读《医古文》' : '下一步'}</span>
              {!isLast && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
