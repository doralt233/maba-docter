import {Channels} from './Channels'
import {RecallPoint} from './RecallPoint'
import {shuffle} from '../utils/study';
import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Table2,
  XCircle,
} from 'lucide-react';
import {
  ZHONGJI_CHAPTERS,

  ZHONGJI_MATCH_PAIRS,
  ZHONGJI_QUICK_TABLES,
  ZHONGJI_QUIZ_QUESTIONS,
} from '../data/zhongji';
import type {


  SubjectMode,
  ZhongjiChapter,
  ZhongjiDailyDay,
} from '../types/zhongji';
import { computeDaysUntilExam } from '../utils/zhongjiStorage';
import { ScrollPager } from './ScrollPager';
import { SubjectSwitcher } from './SubjectSwitcher';

/** 解析带 {{关键词}} 的考点文本为普通文本与可点按挖空片段 */
function renderClozeText(
  text: string,
  clozeOn: boolean,
  revealedSet: Set<string>,
  prefix: string,
  onToggleToken: (tokenKey: string) => void
) {
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return parts.map((part, idx) => {
    if (!part.startsWith('{{') || !part.endsWith('}}')) {
      return <span key={idx}>{part}</span>;
    }
    const word = part.slice(2, -2);
    const tokenKey = `${prefix}:${idx}`;
    const isHidden = clozeOn && !revealedSet.has(tokenKey);

    if (!clozeOn) {
      return (
        <strong
          key={idx}
          className="font-semibold px-0.5 rounded"
          style={{
            color: 'var(--accent-cinnabar)',
            backgroundColor: 'var(--accent-cinnabar-soft)',
          }}
        >
          {word}
        </strong>
      );
    }

    return (
      <button
        key={idx}
        type="button"
        onClick={() => onToggleToken(tokenKey)}
        className="inline-block mx-0.5 px-1.5 py-0.5 rounded text-[13px] font-medium align-baseline transition-colors"
        style={{
          backgroundColor: isHidden ? 'var(--accent-celadon)' : 'var(--accent-celadon-soft)',
          color: isHidden ? 'transparent' : 'var(--accent-celadon)',
          border: '1px solid var(--accent-celadon)',
          minWidth: `${Math.max(2, word.length)}em`,
          userSelect: 'none',
        }}
        title={isHidden ? '点击揭晓关键词' : '点击重新遮住'}
      >
        {word}
      </button>
    );
  });
}

/* ===========================
 * 1. 保姆级闯关路线图 + 章节速记挖空
 * =========================== */
interface RoadmapProps {
 hub: React.ReactNode;
  activeChapterId: string | null;
  completedChapterIds: string[];
  examDate: string;
  todayStats: ZhongjiDailyDay;
  streakDays: number;
  onChangeExamDate: (next: string) => void;
  onOpenSearch: () => void;
  onSelectChapter: (chapterId: string | null) => void;
  onToggleChapterDone: (chapterId: string) => void;
  onGoChapterQuiz: (chapterId: string) => void;
  onGoChapterCards: (chapterId: string) => void;
  onSwitchSubject: (next: SubjectMode) => void;
  onOpenSettings: () => void;
}

export function ZhongjiRoadmapView({hub,
  activeChapterId,
  completedChapterIds,
  examDate,
  todayStats,
  streakDays,
  onChangeExamDate,
  onOpenSearch,
  onSelectChapter,
  onToggleChapterDone,
  onGoChapterQuiz,
  onGoChapterCards,
  onSwitchSubject,
  onOpenSettings,
}: RoadmapProps) {
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const [clozeMode, setClozeMode] = useState(false);
  const [revealedTokens, setRevealedTokens] = useState<Set<string>>(() => new Set());

  const doneSet = useMemo(() => new Set(completedChapterIds), [completedChapterIds]);
  const activeChapter: ZhongjiChapter | null = useMemo(
    () => ZHONGJI_CHAPTERS.find((c) => c.id === activeChapterId) ?? null,
    [activeChapterId]
  );

  const nextChapter = useMemo(
    () => ZHONGJI_CHAPTERS.find((c) => !doneSet.has(c.id)) ?? ZHONGJI_CHAPTERS[0],
    [doneSet]
  );

  const toggleToken = (key: string) => {
    setRevealedTokens((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  // ----- 单关卡详情：精简考点 + 挖空背诵 -----
  if (activeChapter) {
    const isDone = doneSet.has(activeChapter.id);
    const nextIdx = ZHONGJI_CHAPTERS.findIndex((c) => c.id === activeChapter.id) + 1;
    const followingChapter = ZHONGJI_CHAPTERS[nextIdx] ?? null;

    return (
      <div className="flex-1 min-h-0 h-full flex flex-col font-sans overflow-hidden">
        <div
          className="safe-top shrink-0 px-3 pb-2 pt-2 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setClozeMode(false);
              setRevealedTokens(new Set());
              onSelectChapter(null);
            }}
            className="inline-flex items-center gap-1.5 py-1 pr-2 min-w-0"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-celadon)' }} />
            <span className="font-serif font-bold text-sm truncate">
              第 {activeChapter.order} 关 · {activeChapter.shortTitle}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setClozeMode((v) => !v);
              setRevealedTokens(new Set());
            }}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 h-8 rounded-full text-xs font-medium"
            style={{
              backgroundColor: clozeMode ? 'var(--accent-celadon)' : 'var(--bg-surface)',
              color: clozeMode ? '#FAF7F0' : 'var(--text-primary)',
              border: `1px solid ${clozeMode ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
            }}
          >
            {clozeMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{clozeMode ? '退出挖空' : '挖空背诵'}</span>
          </button>
        </div>

        <div
          ref={detailScrollRef}
          className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
        >
          <div className="max-w-2xl mx-auto space-y-4">
            {/* 关卡导学与记忆口诀 */}
            <div
              className="rounded-2xl p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-center gap-2 text-xs">
                <span
                  className="px-2 py-0.5 rounded font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar-soft)',
                    color: 'var(--accent-cinnabar)',
                  }}
                >
                  {activeChapter.weight}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>
                  预计 {activeChapter.estimatedMinutes} 分钟掌握
                </span>
              </div>
              <h1 className="font-serif font-bold text-lg">{activeChapter.title}</h1>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {activeChapter.summary}
              </p>
              <div
                className="rounded-xl px-3 py-2 text-xs font-medium leading-relaxed"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                }}
              >
                {activeChapter.mnemonic}
              </div>
              {clozeMode && (
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  已开启挖空背诵：轻点青色遮罩块即可逐个揭晓关键词，检验自己是否真正记住。
                </p>
              )}
            </div>

            {/* 核心考点卡片 */}
            <div className="space-y-3">
              {activeChapter.points.map((pt, idx) => (
                <article
                  key={pt.id} id={'item-'+pt.id}
                  className="rounded-2xl p-4 space-y-2"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-full text-[11px] font-bold inline-flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-cinnabar-soft)',
                        color: 'var(--accent-cinnabar)',
                      }}
                    >
                      {idx + 1}
                    </span>
                    <h2 className="font-serif font-bold text-[15px]">{pt.title}</h2>
                  </div>
                  <p
                    className="text-[14px] leading-[1.9] whitespace-pre-line"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {renderClozeText(pt.body, clozeMode, revealedTokens, pt.id, toggleToken)}
                  </p>
                  <RecallPoint point={pt} ch={activeChapter.order} index={idx}/>
                  {pt.examTip && (
                    <div
                      className="pt-2 text-xs leading-relaxed"
                      style={{
                        borderTop: '1px dashed var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span className="font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                        考场提醒：
                      </span>
                      {pt.examTip}
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* 关底保姆级“下一步”行动区 */}
            <div
              className="rounded-2xl p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                学完本关，趁热巩固：
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onGoChapterCards(activeChapter.id)}
                  className="h-10 rounded-xl text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--accent-celadon-soft)',
                    color: 'var(--accent-celadon)',
                    border: '1px solid var(--accent-celadon)',
                  }}
                >
                  背本关大题闪卡
                </button>
                <button
                  type="button"
                  onClick={() => onGoChapterQuiz(activeChapter.id)}
                  className="h-10 rounded-xl text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar-soft)',
                    color: 'var(--accent-cinnabar)',
                    border: '1px solid var(--accent-cinnabar)',
                  }}
                >
                  刷本关 {ZHONGJI_QUIZ_QUESTIONS.filter((q) => q.chapterId === activeChapter.id).length} 道练习题
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleChapterDone(activeChapter.id)}
                  className="flex-1 h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: isDone ? 'var(--bg-surface)' : 'var(--accent-celadon)',
                    color: isDone ? 'var(--accent-celadon)' : '#FAF7F0',
                    border: `1px solid ${isDone ? 'var(--accent-celadon)' : 'transparent'}`,
                  }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isDone ? '本关已通关（点此取消）' : '标记本关已学完'}</span>
                </button>
                {followingChapter && (
                  <button
                    type="button"
                    onClick={() => {
                      setClozeMode(false);
                      setRevealedTokens(new Set());
                      onSelectChapter(followingChapter.id);
                      detailScrollRef.current?.scrollTo({ top: 0 });
                    }}
                    className="h-11 px-4 rounded-xl text-xs font-semibold shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-cinnabar)',
                      color: '#FAF7F0',
                    }}
                  >
                    下一关
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <ScrollPager containerRef={detailScrollRef} deps={[activeChapter.id, clozeMode]} />
      </div>
    );
  }

  // ----- 10 关路线图主页 -----
  const pct = Math.round((completedChapterIds.length / ZHONGJI_CHAPTERS.length) * 100);
  const daysLeft = computeDaysUntilExam(examDate);
  const todayPracticeCount = todayStats.quizzes + todayStats.blanks;

  return (
    <div
      ref={listScrollRef}
      className="flex-1 min-h-0 h-full overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] font-sans"
    >
      <div className="max-w-2xl mx-auto space-y-4">
        <SubjectSwitcher
          subject="zhongji"
          onChange={onSwitchSubject}
          onOpenSettings={onOpenSettings}
        />

        {/* 全库离线搜索入口 */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full h-11 px-3.5 rounded-2xl flex items-center gap-2.5 text-left transition-opacity active:opacity-85"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-celadon)' }} />
          <span className="text-xs flex-1 truncate">
            离线搜全库：考点精讲 / 50 闪卡 / 6 总表 / 40 填空 / 120 练习题…
          </span>
        </button>

        {hub}
        {/* 考前倒计时 + 今日学习看板 */}
        <section
          className="rounded-2xl p-3.5 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <CalendarClock className="w-4 h-4" style={{ color: 'var(--accent-cinnabar)' }} />
              {daysLeft === null ? (
                <span style={{ color: 'var(--text-secondary)' }}>设置中基期末考倒计时</span>
              ) : daysLeft > 0 ? (
                <span>
                  距期末考还有{' '}
                  <strong className="text-sm" style={{ color: 'var(--accent-cinnabar)' }}>
                    {daysLeft}
                  </strong>{' '}
                  天
                </span>
              ) : daysLeft === 0 ? (
                <span style={{ color: 'var(--accent-cinnabar)' }}>今天就是中基考试日，稳住！</span>
              ) : (
                <span style={{ color: 'var(--text-secondary)' }}>考试日已过，可重置新日期</span>
              )}
            </div>

            <label
              className="relative px-2.5 h-7 rounded-lg text-[11px] font-medium inline-flex items-center cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent-celadon)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span>{examDate ? '修改日期' : '设定日期'}</span>
              <input
                type="date"
                aria-label="设定中基考试日期"
                value={examDate}
                onChange={(e) => onChangeExamDate(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </label>
          </div>

          <div
            className="grid grid-cols-3 gap-2 pt-2 text-center"
            style={{ borderTop: '1px dashed var(--border-subtle)' }}
          >
            <div className="rounded-xl py-2 px-1" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="text-sm font-bold" style={{ color: 'var(--accent-celadon)' }}>
                {todayStats.cards}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                今日背闪卡
              </div>
            </div>
            <div className="rounded-xl py-2 px-1" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="text-sm font-bold" style={{ color: 'var(--accent-cinnabar)' }}>
                {todayPracticeCount}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                今日刷题数
              </div>
            </div>
            <div className="rounded-xl py-2 px-1" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="text-sm font-bold inline-flex items-center justify-center gap-0.5">
                <Flame className="w-3.5 h-3.5" style={{ color: 'var(--accent-cinnabar)' }} />
                <span>{streakDays}</span>
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                连续学习天
              </div>
            </div>
          </div>
        </section>

        {/* 顶部通关总览卡片 */}
        <section
          className="rounded-2xl p-4 space-y-3"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--accent-celadon)' }}>
                <Compass className="w-4 h-4" />
                <span>校内资料精编 · 保姆级期末通关路线</span>
              </div>
              <h1 className="font-serif font-bold text-lg mt-1">
                中医基础理论 · {ZHONGJI_CHAPTERS.length} 关速通
              </h1>
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                紧扣教材绪论至第九章：先看速记挖空，再翻大题闪卡、刷本关 12 道学校练习题，再用模拟卷查漏补缺。
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xl font-bold font-serif" style={{ color: 'var(--accent-cinnabar)' }}>
                {pct}%
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {completedChapterIds.length}/{ZHONGJI_CHAPTERS.length} 关
              </div>
            </div>
          </div>

          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                backgroundColor: 'var(--accent-celadon)',
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => onSelectChapter(nextChapter.id)}
            className="w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'var(--accent-cinnabar)',
              color: '#FAF7F0',
            }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {completedChapterIds.length === ZHONGJI_CHAPTERS.length
                ? '已全部通关 · 重新复习第 1 关'
                : `继续学习：第 ${nextChapter.order} 关 ${nextChapter.shortTitle}`}
            </span>
          </button>
        </section>

        {/* 9 大关卡列表 */}
        <div className="space-y-2.5">
          {ZHONGJI_CHAPTERS.map((ch) => {
            const done = doneSet.has(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className="w-full text-left rounded-2xl p-4 flex items-start gap-3 transition-opacity active:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: `1px solid ${done ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
                }}
              >
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-serif font-bold text-sm mt-0.5"
                  style={{
                    backgroundColor: done ? 'var(--accent-celadon)' : 'var(--accent-cinnabar-soft)',
                    color: done ? '#FAF7F0' : 'var(--accent-cinnabar)',
                  }}
                >
                  {done ? <CheckCircle2 className="w-4 h-4" /> : ch.order}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="font-serif font-bold text-[15px]">{ch.title}</span>
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                      style={{
                        backgroundColor:
                          ch.weight === '核心必考'
                            ? 'var(--accent-cinnabar-soft)'
                            : 'var(--bg-surface)',
                        color:
                          ch.weight === '核心必考'
                            ? 'var(--accent-cinnabar)'
                            : 'var(--text-secondary)',
                      }}
                    >
                      {ch.weight}
                    </span>
                    {ch.difficulty && (
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                        style={{
                          backgroundColor: 'var(--accent-celadon-soft)',
                          color: 'var(--accent-celadon)',
                        }}
                      >
                        {ch.difficulty}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {ch.summary}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    <span>{ch.points.length} 个核心考点</span>
                    <span>约 {ch.estimatedMinutes} 分钟</span>
                    {done && (
                      <span style={{ color: 'var(--accent-celadon)' }} className="font-medium">
                        已学完
                      </span>
                    )}
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--text-muted)' }} />
              </button>
            );
          })}
        </div>
      </div>

      <ScrollPager containerRef={listScrollRef} deps={[completedChapterIds.length]} />
    </div>
  );
}

/* ===========================
 * 2. 速查表与配对练习
 * =========================== */
interface TablesProps {
  onSwitchSubject: (next: SubjectMode) => void;
  onOpenSettings: () => void;
}

export function ZhongjiTablesView({ onSwitchSubject, onOpenSettings }: TablesProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [subMode, setSubMode] = useState<'tables' | 'match'>('tables');
  const [pairIdx, setPairIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const [pairs,setPairs]=useState(()=>shuffle(ZHONGJI_MATCH_PAIRS))
  const currentPair=pairs[pairIdx]
  const shuffledOptions=useMemo(()=>shuffle([currentPair.answer,...currentPair.distractors]),[currentPair])
  const handlePickPair = (opt: string) => {
    if (pickedOpt) return;
    setPickedOpt(opt);
    if (opt === currentPair.answer) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > bestStreak) setBestStreak(nextStreak);
    } else {
      setStreak(0);
    }
  };

  return (
    <div
      ref={scrollRef}
      className="flex-1 min-h-0 h-full overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] font-sans"
    >
      <div className="max-w-2xl mx-auto space-y-4">
        <SubjectSwitcher
          subject="zhongji"
          onChange={onSwitchSubject}
          onOpenSettings={onOpenSettings}
        />

        <div
          className="rounded-2xl p-1.5 grid grid-cols-2 gap-1.5"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setSubMode('tables')}
            className="h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: subMode === 'tables' ? 'var(--accent-celadon)' : 'transparent',
              color: subMode === 'tables' ? '#FAF7F0' : 'var(--text-secondary)',
            }}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>期末必背速查表</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('match')}
            className="h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: subMode === 'match' ? 'var(--accent-cinnabar)' : 'transparent',
              color: subMode === 'match' ? '#FAF7F0' : 'var(--text-secondary)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>配对速记小测验</span>
          </button>
        </div>

        {subMode === 'tables' ? (
          <div className="space-y-4">
            {ZHONGJI_QUICK_TABLES.map((tb) => (
              <section
                key={tb.id} id={'item-'+tb.id}
                className="rounded-2xl p-4 space-y-2.5"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <h2 className="font-serif font-bold text-[15px]">{tb.title}</h2>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {tb.subtitle}
                  </p>
                </div>

                {tb.id==='tbl-jingluo'&&<Channels/>}
                <div
                  className="overflow-x-auto rounded-xl" 
                  data-horizontal-scroll="true"
                  style={{
                    touchAction: 'pan-x pan-y',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <table className="study-table w-full text-xs border-collapse">
                    <thead>
                      <tr style={{ backgroundColor: 'var(--bg-surface)' }}>
                        {tb.headers.map((h) => (
                          <th
                            key={h}
                            className="px-2.5 py-2 text-left font-semibold whitespace-nowrap"
                            style={{
                              borderBottom: '1px solid var(--border-subtle)',
                              color: 'var(--accent-cinnabar)',
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tb.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx} id={'item-'+tb.id+'-'+rIdx}
                          style={{
                            borderTop: rIdx > 0 ? '1px solid var(--border-subtle)' : undefined,
                          }}
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx} data-heading={tb.headers[cIdx]}
                              className={`px-2.5 py-2 align-top leading-relaxed ${
                                cIdx === 0 ? 'font-semibold whitespace-nowrap' : ''
                              }`}
                              style={{
                                color: cIdx === 0 ? 'var(--accent-celadon)' : 'var(--text-primary)',
                                backgroundColor: cIdx === 0 ? 'var(--bg-surface)' : undefined,
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section
            className="rounded-2xl p-5 space-y-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between text-xs">
              <span
                className="px-2 py-0.5 rounded font-medium"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                }}
              >
                {currentPair.category}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                当前连对 <strong style={{ color: 'var(--accent-cinnabar)' }}>{streak}</strong> · 最高 {bestStreak}
              </span>
            </div>

            <h2 className="font-serif font-bold text-lg text-center py-2">
              {currentPair.prompt}
            </h2>

            <div className="grid grid-cols-1 gap-2">
              {shuffledOptions.map((opt) => {
                const isPicked = pickedOpt === opt;
                const isRight = opt === currentPair.answer;
                let bg = 'var(--bg-surface)';
                let border = 'var(--border-subtle)';
                let color = 'var(--text-primary)';

                if (pickedOpt) {
                  if (isRight) {
                    bg = 'var(--accent-celadon-soft)';
                    border = 'var(--accent-celadon)';
                    color = 'var(--accent-celadon)';
                  } else if (isPicked) {
                    bg = 'var(--accent-cinnabar-soft)';
                    border = 'var(--accent-cinnabar)';
                    color = 'var(--accent-cinnabar)';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handlePickPair(opt)}
                    className="w-full rounded-xl px-4 py-3 text-sm font-medium text-left flex items-center justify-between"
                    style={{ backgroundColor: bg, border: `1px solid ${border}`, color }}
                  >
                    <span>{opt}</span>
                    {pickedOpt && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {pickedOpt && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {pickedOpt && (
              <div
                className="rounded-xl p-3 text-xs leading-relaxed space-y-2.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                <div>
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    速记解析：
                  </span>
                  {currentPair.explain}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPickedOpt(null);
                    if(pairIdx+1===pairs.length){setPairs(shuffle(pairs));setPairIdx(0)}else setPairIdx(pairIdx+1);
                  }}
                  className="w-full h-10 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar)',
                    color: '#FAF7F0',
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>下一题（{(pairIdx % ZHONGJI_MATCH_PAIRS.length) + 1}/{ZHONGJI_MATCH_PAIRS.length}）</span>
                </button>
              </div>
            )}
          </section>
        )}
      </div>

      <ScrollPager containerRef={scrollRef} deps={[subMode, pairIdx]} />
    </div>
  );
}
