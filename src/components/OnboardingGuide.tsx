import { useRef, useState } from 'react';
import {
  BookOpenText,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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
      badge: '第一步 · 字形与注音',
      title: '简繁对照 · 行间注音',
      subtitle: '专为手机竖屏打造的古典医籍精读排版',
      icon: Languages,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-2.5 text-left"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 text-[11px] font-sans">
            <span
              className="px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: 'var(--accent-cinnabar)', color: '#FAF7F0' }}
            >
              简 / 繁 / 上下对照
            </span>
            <span
              className="px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: 'var(--accent-celadon-soft)',
                color: 'var(--accent-celadon)',
              }}
            >
              行间拼音开关
            </span>
          </div>
          <div
            className="rounded-xl p-3 font-serif text-[15px] leading-relaxed"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          >
            <div>
              <span
                className="inline-block mr-1.5 px-1 rounded text-[10px] font-sans"
                style={{ backgroundColor: 'var(--accent-cinnabar-soft)', color: 'var(--accent-cinnabar)' }}
              >
                繁
              </span>
              居
              <ruby className="ygw-ruby mx-0.5">
                肓之上，膏之下
                <rt>huāng zhī shàng, gāo zhī xià</rt>
              </ruby>
              ，若我何？
            </div>
            <div
              className="mt-2 pt-2 text-[14px]"
              style={{
                borderTop: '1px dashed var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span
                className="inline-block mr-1.5 px-1 rounded text-[10px] font-sans"
                style={{ backgroundColor: 'var(--accent-celadon-soft)', color: 'var(--accent-celadon)' }}
              >
                简
              </span>
              居肓之上，膏之下，若我何？
            </div>
          </div>
        </div>
      ),
      tips: [
        '点击顶栏「简/繁/对照」一键切换古籍正字与竖屏上下对照。',
        '点击顶栏「注音」即可在重点字词上方开启或隐藏带声调拼音。',
      ],
    },
    {
      badge: '第二步 · 点词查注',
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
        '点击卡片底部的「加入生词本」，随时按篇目复习并一键跳回原句。',
      ],
    },
    {
      badge: '第三步 · 任意划词译注',
      title: '选中任意字句，逐字逐句译',
      subtitle: '单选字出字义，单选句出句译，需语境才补上下文',
      icon: BookOpenText,
      demo: (
        <div
          className="rounded-2xl p-4 space-y-3 text-left"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="space-y-1.5 text-xs font-sans">
            <div
              className="rounded-lg p-2.5 flex items-start gap-2"
              style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
            >
              <span
                className="shrink-0 px-1.5 py-0.5 rounded font-medium"
                style={{ backgroundColor: 'var(--accent-cinnabar-soft)', color: 'var(--accent-cinnabar)' }}
              >
                单选 1 字
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                如选「脉」直接显示单字拼音与字义；选多义虚词「之」「乃」则自动在下方附上下文理解。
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
                划选句子
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                长按拖动选中任意短句或长句，轻点底部浮现的「查看选中译文」即看精准白话直译。
              </span>
            </div>
          </div>
        </div>
      ),
      tips: [
        '支持简体、繁体、对照与注音开启状态下自由长按划选。',
        '仅对难以脱离语境的虚词或承前省略句，自动附加「上下文理解翻译」。',
      ],
    },
    {
      badge: '第四步 · 离线畅读',
      title: '简繁互通搜索 · 护眼精读',
      subtitle: '全程零联网、零广告，打开即刻沉浸学习',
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
            内置 6 篇完整《医古文》经典原文与离线检索引擎：搜简体能找繁体、搜繁体也能找简体与注释，点击命中结果即刻定位高亮。
          </p>
        </div>
      ),
      tips: [
        '阅读进度、字号、行距、主题与生词本全部自动保存在本机。',
        '随时可在右上角「阅读设置」最底部重新打开本引导教程。',
      ],
    },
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
              alt="医古文精读"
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
