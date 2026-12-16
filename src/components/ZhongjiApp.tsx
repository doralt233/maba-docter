import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Compass, Layers, Table2, ClipboardCheck, Network, CalendarDays } from 'lucide-react';
import { chapters, cards, useStudy, useStored, type Session } from '../utils/study';
import {
  computeDaysUntilExam,
  computeStudyStreak,
  getTodayDateKey,
  loadZhongjiExamDate,
  saveZhongjiExamDate,
} from '../utils/zhongjiStorage';
import { type ZhongjiSearchHit } from '../utils/zhongjiSearch';
import { SubjectSwitcher } from './SubjectSwitcher';
import { ZhongjiRoadmapView, ZhongjiTablesView } from './ZhongjiStudyViews';
import { ZhongjiSearchModal } from './ZhongjiSearchModal';
import { ZhongjiMockExam } from './ZhongjiMockExam';
import { ChapterSelect, Practice, type Mode } from './Practice';
import { ChapterMap, StudyCards } from './Memory';
import { Backup } from './StudyBackup';
import { ScrollPager } from './ScrollPager';
import type { SubjectMode, ZhongjiTab } from '../types/zhongji';
interface ZhongjiAppProps {
  activeTab: ZhongjiTab;
  activeChapterId: string | null;
  onChangeTab: (tab: ZhongjiTab) => void;
  onSelectChapter: (chapterId: string | null) => void;
  onSwitchSubject: (next: SubjectMode) => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{ id: ZhongjiTab; label: string; icon: typeof Compass }> = [
  { id: 'roadmap', label: '通关', icon: Compass },
  { id: 'flashcards', label: '闪卡', icon: Layers },
  { id: 'tables', label: '速查', icon: Table2 },
  { id: 'quiz', label: '刷题', icon: ClipboardCheck },
];

export function ZhongjiApp({
  activeTab: tab,
  activeChapterId,
  onChangeTab,
  onSelectChapter,
  onSwitchSubject,
  onOpenSettings,
}: ZhongjiAppProps) {
  const study = useStudy();
  const [completed, toggle] = useStored<string[]>('chapters_done', []);
  const [date, setDate] = useState(loadZhongjiExamDate);
  const [mode, change] = useState<Mode>('分章刷题');
  const [chapter, select] = useState('');
  const [extra, panel] = useState('');
  const [target, point] = useState('');
  const [room, enter] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const [now, day] = useState(Date.now);
  const today = getTodayDateKey(new Date(now));
  useEffect(() => {
    const t = setInterval(() => day(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const stats = study.daily.days[today] ?? { cards: 0, quizzes: 0, blanks: 0, mocks: 0 };
  const due = cards.filter((c) => study.due[c.id] <= Date.now()).length;
  const days = Math.max(1, computeDaysUntilExam(date) ?? 7);
  const weak = [...study.report].sort((a, b) => a.progress - b.progress);
  const ch = chapters.find((c) => c.id === chapter) || weak[0].ch;
  const wrongBook = study.wrong,
    activeTab = tab;
  const common = { onSwitchSubject, onOpenSettings };
  function navigate(t: ZhongjiTab, id = '', focus = '') {
    panel('');
    select(id);
    point(focus);
    onSelectChapter(null);
    onChangeTab(t);
    scroll.current?.scrollTo(0, 0);
  }
  function go(m: Mode, id = '', focus = '') {
    change(m);
    navigate('quiz', id, focus);
  }
  function open(s: Session) {
    const random = s.paper === 'random';
    (random ? study.setRandom : study.setDraft)(s);
    enter(random ? 'random' : 'mock');
  }
  function locate(id: string, focus: string) {
    navigate('roadmap', '', focus);
    onSelectChapter(id);
  }
  function hit(h: ZhongjiSearchHit) {
    setSearchOpen(false);
    const focus = h.id.split(':')[1];
    if (h.kind === 'chapter') locate(h.targetId, focus);
    else if (h.kind === 'flashcard') navigate('flashcards', h.targetId, focus);
    else if (h.kind === 'table') navigate('tables', '', focus);
    else go(h.kind === 'fill' ? '填空练习' : '分章刷题', h.targetId, focus);
  }
  useLayoutEffect(() => {
    if (!target) return;
    const el = document.getElementById('item-' + target);
    if (el) {
      el.scrollIntoView({ block: 'center' });
      el.classList.add('located');
      return () => el.classList.remove('located');
    }
  }, [target, tab, mode, chapter, activeChapterId]);
  function setExam(d: string) {
    setDate(d);
    saveZhongjiExamDate(d);
  }
  const next = weak.find((x) => x.progress < 100)?.ch ?? weak[0].ch;
  const remainingCards = cards.filter((c) => study.mastery[c.id] !== 'known').length;
  const goal = Math.max(
    1,
    Math.ceil(
      (remainingCards +
        cards.filter((c) => study.mastery[c.id] === 'known' && study.seen[today + 'cards' + c.id]).length) /
        days,
    ),
  );
  const practiceGoal = Math.ceil(160 / days);
  const progress = Math.round(
    50 * (Math.min(1, stats.cards / goal) + Math.min(1, (stats.quizzes + stats.blanks) / practiceGoal)),
  );
  const hub = (
    <div className="study stack">
      <div className="two">
        <button
          onClick={() => {
            select(next.id);
            panel('思维导图');
          }}
        >
          <Network size={18} />
          思维导图
        </button>
        <button onClick={() => panel('冲刺计划')}>
          <CalendarDays size={18} />
          冲刺与分析
        </button>
      </div>
      {study.draft && !study.draft.saved && (
        <button className="primary" onClick={() => open(study.draft!)}>
          继续 · {study.draft.title}
        </button>
      )}
      <button onClick={() => navigate('flashcards', '', due ? 'due' : '')}>
        到期复习 {due} 张 · 今日已背 {stats.cards} 张 →
      </button>
      <Backup />
    </div>
  );
  if (room) return <ZhongjiMockExam study={study} random={room === 'random'} close={() => enter('')} />;
  return (
    <div className="relative h-full w-full flex flex-col overflow-hidden">
      <main className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
        {tab === 'roadmap' && !extra ? (
          <ZhongjiRoadmapView
            {...common}
            hub={hub}
            activeChapterId={activeChapterId}
            completedChapterIds={completed}
            examDate={date}
            todayStats={stats}
            streakDays={computeStudyStreak(study.daily)}
            onChangeExamDate={setExam}
            onOpenSearch={() => setSearchOpen(true)}
            onSelectChapter={(id) => {
              point('');
              onSelectChapter(id);
            }}
            onToggleChapterDone={(id) =>
              toggle(completed.includes(id) ? completed.filter((k) => k !== id) : [...completed, id])
            }
            onGoChapterCards={(id) => navigate('flashcards', id)}
            onGoChapterQuiz={(id) => go('分章刷题', id)}
          />
        ) : tab === 'tables' ? (
          <ZhongjiTablesView {...common} />
        ) : (
          <div className="study-scroll" ref={scroll} key={tab + extra}>
            <div className="stack">
              <SubjectSwitcher
                subject="zhongji"
                onChange={onSwitchSubject}
                onOpenSettings={onOpenSettings}
              />
              <div className="study stack">
                {extra && (
                  <div className="line">
                    <button data-zback onClick={() => panel('')}>
                      返回
                    </button>
                    <h2>{extra}</h2>
                  </div>
                )}
                {extra === '思维导图' ? (
                  <>
                    <ChapterSelect
                      value={ch.id}
                      onChange={(id) => select(id || chapters[0].id)}
                      allowAll={false}
                    />
                    <ChapterMap ch={ch} locate={(k) => locate(ch.id, k)} />
                    <div className="two">
                      <button onClick={() => navigate('flashcards', ch.id)}>背本章</button>
                      <button onClick={() => go('分章刷题', ch.id)}>练本章</button>
                    </div>
                  </>
                ) : extra ? (
                  <>
                    <section className="panel">
                      <h3>考前冲刺 · {date ? days + ' 天安排' : '默认 7 天'}</h3>
                      <small>选择天数会同步设置考试日期，按剩余时间分配每日任务。</small>
                      <div className="row">
                        {[3, 7, 14, 30].map((n) => (
                          <button
                            key={n}
                            aria-pressed={n === days}
                            onClick={() => {
                              const d = new Date();
                              d.setDate(d.getDate() + n);
                              setExam(getTodayDateKey(d));
                            }}
                          >
                            {n} 天
                          </button>
                        ))}
                      </div>
                      <progress max="100" value={progress} />
                      <small>
                        今日进度 {progress}% · 预计还需{' '}
                        {Math.ceil(
                          Math.max(0, goal - stats.cards) * 1.5 +
                            Math.max(0, practiceGoal - stats.quizzes - stats.blanks) * 0.7,
                        )}{' '}
                        分钟
                      </small>
                      <button className="wide" onClick={() => locate(next.id, '')}>
                        优先精讲 · {next.shortTitle}
                      </button>
                      <button className="wide" onClick={() => navigate('flashcards', '', due ? 'due' : '')}>
                        到期 {due} 张 · 今日闪卡 {stats.cards}/{goal}
                      </button>
                      <button className="wide" onClick={() => go('分章刷题', next.id)}>
                        今日练习 {stats.quizzes + stats.blanks}/{practiceGoal}
                      </button>
                      <button className="wide" onClick={() => go('错题本')}>
                        回练错题 · {wrongBook.length}
                      </button>
                      <button className="wide" onClick={() => go('综合组卷')}>
                        跨章模拟 · 今日已考 {stats.mocks} 次
                      </button>
                    </section>
                    <section className="panel">
                      <h3>章节掌握 · 从低到高</h3>
                      <small>进度按最近达标题和已掌握闪卡占本章总数计算。未做题不计入正确率。</small>
                      {weak.map(({ ch, accuracy, progress, learned, cards, attempted }) => (
                        <div className="progress-row" key={ch.id}>
                          <b>
                            {ch.shortTitle}　{progress}%
                          </b>
                          <progress max="100" value={progress} />
                          <small>
                            练过 {attempted} 题 · 正确率 {accuracy === null ? '—' : accuracy + '%'} · 闪卡{' '}
                            {learned}/{cards}
                          </small>
                          <div className="three">
                            <button onClick={() => locate(ch.id, '')}>精讲</button>
                            <button onClick={() => navigate('flashcards', ch.id)}>背诵</button>
                            <button onClick={() => go('分章刷题', ch.id)}>练习</button>
                          </div>
                        </div>
                      ))}
                    </section>
                  </>
                ) : tab === 'flashcards' ? (
                  <StudyCards study={study} chapter={chapter} target={target} />
                ) : (
                  <Practice key={mode} mode={mode} study={study} chapter={chapter} go={go} open={open} />
                )}
              </div>
            </div>
            <ScrollPager
              hidden={!!extra || tab === 'flashcards'}
              containerRef={scroll}
              deps={[mode, chapter, extra]}
            />
          </div>
        )}
      </main>
      {/* 中基模式专属底部 4 栏导航 */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 safe-bottom font-sans"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-subtle)',
        }}
        aria-label="中基备考主导航"
      >
        <div className="grid grid-cols-4 h-14 max-w-2xl mx-auto">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className="relative flex flex-col items-center justify-center gap-0.5 transition-colors"
                style={{
                  color: active ? 'var(--accent-celadon)' : 'var(--text-secondary)',
                }}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                  {id === 'quiz' && wrongBook.length > 0 && (
                    <span
                      className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--accent-cinnabar)',
                        color: '#FAF7F0',
                      }}
                    >
                      {wrongBook.length > 99 ? '99+' : wrongBook.length}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ZhongjiSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onSelectHit={hit} />
    </div>
  );
}
