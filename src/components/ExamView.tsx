import {RecallHints,ScoreButtons} from './SelfReview'
import {read} from '../utils/study'
import { getQuestionTranslation } from '../data/exams/translations'

import { RandomSetup } from './RandomSetup';
import { WrongBookView } from './WrongBookView';
import {
  bank, sample, RANDOM_ID,
  WRONG_BOOK_ID,
  collectWrongChoices,
  loadSession,
  loadWrongBook,
  randomPaper,
  recordWrongQuestion,
  removeWrongQuestion,
  saveSession,
  saveWrongBook,
  statsFor,
  toggleWrongQuestion,
  type Session,
  type WrongBookEntry,
} from '../utils/exam';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { EXAM_PAPERS } from '../data/exams';
import type { ExamPaper, ExamQuestion } from '../types/exam';
import type { SubjectMode } from '../types/zhongji';
import { ScrollPager } from './ScrollPager';
import { SubjectSwitcher } from './SubjectSwitcher';

interface ExamViewProps {
  selectedPaperId: string | null;
  onSelectPaper: (paperId: string | null) => void;
  onSwitchSubject: (next: SubjectMode) => void;
  onOpenSettings: () => void;
}

type AnswerRecord = Record<string, Record<string, string>>;

const EXAM_STORAGE_KEY = 'yiguwen_exam_answers_v1';

function loadExamAnswers(): AnswerRecord {
  try {
    const raw = localStorage.getItem(EXAM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const answers: AnswerRecord = {};
    for (const paper of EXAM_PAPERS) {
      const row: Record<string, string> = {};
      for (const q of paper.sections.flatMap(section => section.questions)) {
        const answer = parsed[paper.id]?.[q.id];
        if (typeof answer === 'string' && (!q.options || q.options.some(opt => opt.key === answer))) row[q.id] = answer;
      }
      answers[paper.id] = row;
    }
    return answers;
  } catch {
    return {};
  }
}

export function ExamView({
  selectedPaperId,
  onSelectPaper,
  onSwitchSubject,
  onOpenSettings,
}: ExamViewProps) {
  const [allAnswers, setAllAnswers] = useState<AnswerRecord>(() => loadExamAnswers());
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealAll, setRevealAll] = useState(false);

  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const paperScrollRef = useRef<HTMLDivElement | null>(null);

  const [ratings,rate]=useState<AnswerRecord>(()=>read('yiguwen_self_scores_v1',{}))
  useEffect(()=>{try{localStorage.setItem('yiguwen_self_scores_v1',JSON.stringify(ratings))}catch{setStorageError(true)}},[ratings])
  const [session, setSession] = useState(loadSession);
  const [wrongBook, setWrongBook] = useState<WrongBookEntry[]>(() => loadWrongBook());
  const wrongBookRef = useRef<WrongBookEntry[]>(wrongBook);
  wrongBookRef.current = wrongBook;
  const [storageError, setStorageError] = useState(false);
  const [autoAddedNotice, setAutoAddedNotice] = useState<string | null>(null);
  const pendingChoices = useRef(new Set<string>());
  const isWrongBook = selectedPaperId === WRONG_BOOK_ID;
  const isRandom = selectedPaperId === RANDOM_ID;
  const ids = session?.ids;
  const activePaper = useMemo(() => {
    if (isWrongBook) return null;
    return isRandom && ids ? randomPaper(ids) : EXAM_PAPERS.find(p => p.id === selectedPaperId) ?? null;
  }, [isWrongBook, isRandom, ids, selectedPaperId]);
  const submitted = isRandom && !!session?.submitted;
  const wrongBookIds = useMemo(() => new Set(wrongBook.map((e) => e.questionId)), [wrongBook]);

  const updateWrongBook = (updater: (prev: WrongBookEntry[]) => WrongBookEntry[]) => {
    const prev = wrongBookRef.current;
    const next = updater(prev);
    if (next === prev) return;
    wrongBookRef.current = next;
    if (!saveWrongBook(next)) {
      setStorageError(true);
    }
    setWrongBook(next);
  };

  const updateSession = (next: Session) => {
    if(next!==session&&!next.submitted&&!Object.keys(next.answers).length)rate(prev=>({...prev,random:{}}))
    setSession(next);
    if (!saveSession(next)) setStorageError(true);
  };
  const warning = storageError && <p role="alert">本机保存失败，请在离开前核对答案。</p>;

  // 固定卷静默自动收录答错的单选题（去重避免重复展开解析时叠加错误次数）
  const syncFixedPaperWrongChoices = (
    paper: ExamPaper,
    answers: Record<string, string>,
    onlyQuestionIds?: Set<string>
  ) => {
    const questions = paper.sections.flatMap((s) => s.questions);
    const toRecord: Array<{ id: string; picked: string }> = [];
    for (const q of questions) {
      if (!q.options) continue;
      if (onlyQuestionIds && !onlyQuestionIds.has(q.id)) continue;
      if (!pendingChoices.current.delete(q.id)) continue;
      const picked = answers[q.id];
      if (!picked || picked === q.answer) continue;
      toRecord.push({ id: q.id, picked });
    }
    if (!toRecord.length) return;
    const baseNow = Date.now();
    updateWrongBook((prev) => {
      let next = prev;
      toRecord.forEach((item, idx) => {
        next = recordWrongQuestion(next, item.id, item.picked, baseNow + idx);
      });
      return next;
    });
  };

  // 返回键或切换页面时也要结算刚作答的题，不能拿新页面的试卷替代旧卷。
  const latestAnswers = useRef(allAnswers);
  latestAnswers.current = allAnswers;

  useEffect(() => {
    try {
      localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(allAnswers));
    } catch { setStorageError(true); }
  }, [allAnswers]);

  useEffect(() => {
    setRevealedIds({});
    setRevealAll(false);
    setAutoAddedNotice(null);
    paperScrollRef.current?.scrollTo({ top: 0 });
    return () => {
      if (activePaper && !isRandom) syncFixedPaperWrongChoices(activePaper, latestAnswers.current[activePaper.id] ?? {});
    };
  }, [selectedPaperId]);

  const handleBackToList = () => {
    onSelectPaper(null);
  };

  const handleRemoveFromWrongBook = (questionId: string) => {
    pendingChoices.current.delete(questionId);
    updateWrongBook((prev) => removeWrongQuestion(prev, questionId));
  };

  const handleToggleWrongBook = (questionId: string, currentAnswer?: string) => {
    if (wrongBookIds.has(questionId)) {
      handleRemoveFromWrongBook(questionId);
      return;
    }
    updateWrongBook((prev) => toggleWrongQuestion(prev, questionId, currentAnswer).entries);
  };

  const answerQuestion = (paperId: string, questionId: string, value: string) => {
    if(ratings[paperId]?.[questionId]!==undefined)rate(prev=>{const row={...prev[paperId]};delete row[questionId];return {...prev,[paperId]:row}})
    if (isRandom) {
      if (session && !submitted) updateSession({...session, answers: {...session.answers, [questionId]: value}});
      return;
    }
    pendingChoices.current.add(questionId);
    const nextPaperAnswers = {
      ...(allAnswers[paperId] ?? {}),
      [questionId]: value,
    };
    setAllAnswers(prev => ({ ...prev, [paperId]: nextPaperAnswers }));
    // 若该题答案已展开，选错后立即自动收录
    if (activePaper && (revealAll || Boolean(revealedIds[questionId]))) {
      syncFixedPaperWrongChoices(activePaper, nextPaperAnswers, new Set([questionId]));
    }
  };

  const handleToggleReveal = (questionId: string) => {
    const willReveal = !revealedIds[questionId];
    setRevealedIds((prev) => ({
      ...prev,
      [questionId]: willReveal,
    }));
    if (willReveal && activePaper && !isRandom) {
      syncFixedPaperWrongChoices(activePaper, allAnswers[activePaper.id] ?? {}, new Set([questionId]));
    }
  };

  const handleResetPaper = (paperId: string) => {
    if (!window.confirm('清空本卷作答并重新开始？')) return;
    rate(prev=>({...prev,[paperId]:{}}))
    if (isRandom && session) {
      updateSession({...session, answers: {}, submitted: false});
      setAutoAddedNotice(null);
      paperScrollRef.current?.scrollTo({top: 0});
      return;
    }
    pendingChoices.current.clear();
    setAllAnswers((prev) => {
      const next = { ...prev };
      delete next[paperId];
      return next;
    });
    setRevealedIds({});
    setRevealAll(false);
  };

  // ===== 错题本页面 =====
  if (isWrongBook) {
    return (
      <WrongBookView
        entries={wrongBook}
        storageError={storageError}
        onBack={() => onSelectPaper(null)}
        onRemove={handleRemoveFromWrongBook}
        onToggleManual={(questionId) => handleToggleWrongBook(questionId)}
        onRecordPracticeWrong={(questionId, wrongAnswer) =>
          updateWrongBook((prev) => recordWrongQuestion(prev, questionId, wrongAnswer))
        }
        onClearAll={() => {
          pendingChoices.current.clear();
          updateWrongBook(() => []);
        }}
      />
    );
  }

  // ===== 试卷列表页 =====
  if (!activePaper) {
    const totalQuestions = EXAM_PAPERS.reduce(
      (sum, paper) => sum + paper.sections.reduce((s, sec) => s + sec.questions.length, 0),
      0
    );

    return (
      <div
        ref={listScrollRef}
        className="flex-1 min-h-0 h-full overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] font-sans"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-2xl mx-auto">
          <SubjectSwitcher
            subject="yiguwen"
            onChange={onSwitchSubject}
            onOpenSettings={onOpenSettings}
          />

          <header className="mb-5">
            <div className="flex items-center gap-2 mb-1">
              <ClipboardList className="w-5 h-5" style={{ color: 'var(--accent-cinnabar)' }} />
              <h1 className="text-xl font-serif font-bold tracking-wide">医古文期末试卷</h1>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {EXAM_PAPERS.length} 套练习 · {totalQuestions} 题 · 离线保存作答
            </p>
          </header>
          {warning}
          <div className="study mb-4"><details className="panel"><summary>按篇分析与错题回练</summary>
          <small>按固定卷已答选择题及已自评主观题统计，点击篇名练习本篇。</small>
          {[...new Set(bank.map(x=>x.q.sourceTag))].map(tag=>{
            const pool=bank.filter(x=>x.q.sourceTag===tag)
            const graded=pool.flatMap(({q,paperId})=>q.options?(allAnswers[paperId]?.[q.id]?[allAnswers[paperId][q.id]===q.answer]:[]):ratings[paperId]?.[q.id]!==undefined?[Number(ratings[paperId][q.id])>=q.score*.8]:[])
            return <button className="wide" key={tag} onClick={()=>{if(session&&!confirm('用本篇练习替换上次随机测试？固定卷和错题本会保留。'))return;updateSession({ids:sample(pool,Math.min(15,pool.length)),answers:{},submitted:false});onSelectPaper(RANDOM_ID)}}>{tag} · 达标 {graded.filter(Boolean).length}/{graded.length} · 共 {pool.length} 题</button>
          })}
          <button className="primary wide" onClick={()=>onSelectPaper(WRONG_BOOK_ID)}>回练错题 · {wrongBook.length}</button></details></div>
          {/* 错题本快捷入口卡片 */}
          <button
            type="button"
            onClick={() => onSelectPaper(WRONG_BOOK_ID)}
            className="wrong-book-banner w-full text-left rounded-2xl mb-4 p-4 flex items-center justify-between gap-3 transition-opacity active:opacity-85"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--accent-cinnabar-soft)',
                  color: 'var(--accent-cinnabar)',
                }}
              >
                <BookMarked className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-[15.5px]">错题本</span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                    style={{
                      backgroundColor:
                        wrongBook.length > 0
                          ? 'var(--accent-cinnabar)'
                          : 'var(--bg-surface)',
                      color: wrongBook.length > 0 ? '#FAF7F0' : 'var(--text-muted)',
                    }}
                  >
                    {wrongBook.length} 题
                  </span>
                </div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {wrongBook.length > 0
                    ? `自动收录 ${wrongBook.filter((e) => e.source === 'auto').length} 题 · 手动添加 ${wrongBook.filter((e) => e.source === 'manual').length} 题 · 点击复习重做`
                    : '单选答错或主观自评不足八成自动收录，也可手动添加与移除'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          </button>

          <RandomSetup session={session} onOpen={next => { updateSession(next); onSelectPaper(RANDOM_ID); }} />
          <h2 className="font-serif font-bold mb-2">广西考频、综合模拟与分篇练习</h2>
          <details className="mb-4 text-xs leading-relaxed" style={{color:'var(--text-secondary)'}}>
            <summary>题目来源与评分说明</summary>
            <p className="mt-2">广西考频题来自用户提供的课堂整理材料，保留所见卷别和星级。秦医专项是课堂题库，部分答案经校订。每题练习计 1 分，不代表原卷分值。A 至 K 卷为模拟练习。D 至 I 卷参考广西中医药大学医古文教研室公开课件编写。前三篇另参考江苏自考网《医古文（一）》模拟试题一至三。J、K 卷按本应用所收两篇原文编写。</p>
            <p>引文以本应用正文为准。主观题允许合理异译和不同断句，请对照解析自评。</p>
          </details>

          <div className="space-y-3.5">
            {[...EXAM_PAPERS].sort((a,b) => {
              const rank = (id: string) =>
                id === 'gx-sim-a' ? 6 :
                id === 'gx-sim-b' ? 5 :
                id === 'gx-sim-1' ? 4 :
                id === 'gx-sim-2' ? 3 :
                id === 'gx-sim-3' ? 2 :
                id === 'gx-bank' ? 1 : 0;
              return rank(b.id) - rank(a.id);
            }).map((paper) => {
              const paperAnswers = allAnswers[paper.id] ?? {};
              const stats = statsFor(paper, paperAnswers);
              const qCount = paper.sections.reduce((n, sec) => n + sec.questions.length, 0);

              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => onSelectPaper(paper.id)}
                  className="w-full text-left rounded-2xl p-4 transition-opacity active:opacity-85"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span
                          className="px-2 py-0.5 rounded text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-cinnabar-soft)',
                            color: 'var(--accent-cinnabar)',
                          }}
                        >
                          {paper.code}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--accent-celadon-soft)',
                            color: 'var(--accent-celadon)',
                          }}
                        >
                          {paper.difficulty}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 text-[11px]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Clock className="w-3 h-3" />
                          {paper.durationMinutes} 分钟 · {paper.totalScore} 分
                        </span>
                      </div>

                      <h2 className="font-serif font-bold text-[16px] leading-snug">
                        {paper.title}
                      </h2>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                        {paper.subtitle}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {paper.coverage.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md text-[11px]"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div
                        className="mt-3 pt-2.5 flex items-center justify-between text-[11px]"
                        style={{
                          borderTop: '1px dashed var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <span>
                          共 {paper.sections.length} 大题 · {qCount} 小题
                        </span>
                        {stats.answered > 0 ? (
                          <span style={{ color: 'var(--accent-celadon)' }} className="font-medium">
                            已答 {stats.answered}/{stats.count} 题
                          </span>
                        ) : (
                          <span>点击开始作答 / 核对解析</span>
                        )}
                      </div>
                    </div>

                    <ChevronRight
                      className="w-5 h-5 shrink-0 mt-1"
                      style={{ color: 'var(--text-muted)' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <ScrollPager containerRef={listScrollRef} deps={[selectedPaperId, wrongBook.length]} />
      </div>
    );
  }

  // ===== 单套试卷作答与解析页 =====
  const paperAnswers = (isRandom ? session?.answers : allAnswers[activePaper.id]) ?? {};
  const stats = statsFor(activePaper, paperAnswers);
  const row=ratings[activePaper.id]??{}
  const subjects=activePaper.sections.flatMap(s=>s.questions.filter(q=>!q.options))
  const earned=subjects.reduce((n,q)=>n+Number(row[q.id]??0),0)
  const graded=subjects.filter(q=>row[q.id]!==undefined).length

  const submit = () => {
    if (!session || submitted) return;
    const remaining = stats.count - stats.answered;
    if (remaining && !window.confirm('还有 ' + remaining + ' 题未答，仍要交卷吗？未答单选不得分。')) return;
    const allQuestions = activePaper.sections.flatMap((s) => s.questions);
    const { entries: nextWrongBook, addedCount, updatedCount } = collectWrongChoices(
      wrongBook,
      allQuestions,
      session.answers
    );
    const totalWrongRecorded = addedCount + updatedCount;
    if (totalWrongRecorded > 0) {
      wrongBookRef.current = nextWrongBook;
      setWrongBook(nextWrongBook);
      if (!saveWrongBook(nextWrongBook)) {
        setStorageError(true);
      }
      setAutoAddedNotice(`已自动将本次答错的 ${totalWrongRecorded} 道单选题收入错题本`);
    } else {
      setAutoAddedNotice(null);
    }
    updateSession({...session, submitted: true});
    paperScrollRef.current?.scrollTo({top:0});
  };
  const renderQuestionCard = (q: ExamQuestion, sectionType: string, num: number) => {
    const isChoice = sectionType === 'single_choice' && q.options;
    const picked = paperAnswers[q.id];
    const isCorrect = picked === q.answer;
    const showAnswer = isRandom ? submitted : revealAll || Boolean(revealedIds[q.id]);

    return (
      <div
        key={q.id}
        className="rounded-2xl p-4 space-y-3"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span
              className="px-2 py-0.5 rounded font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              第 {num} 题
            </span>
            {q.sourceTag && (!q.origins || showAnswer) && (
              <span
                className="px-2 py-0.5 rounded"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                }}
              >
                {q.sourceTag}
              </span>
            )}
          </div>
          <span style={{ color: 'var(--text-muted)' }}>{q.score} 分</span>
        </div>

        <p
          className={`leading-relaxed whitespace-pre-line ${
            sectionType === 'punctuation' || sectionType === 'translation'
              ? 'font-serif text-[15.5px]'
              : 'text-[14.5px]'
          }`}
          style={{ color: 'var(--text-primary)' }}
        >
          {q.origins && <span className="block mb-2 text-xs leading-relaxed" style={{color: 'var(--accent-celadon)'}}>
              {q.id.startsWith('gx-') ? `广西 · ${q.id.slice(3)} ${'★'.repeat(q.origins.length)} · ${q.origins.join(' / ')}` : `真题来源 · ${q.origins.join(' / ')}`}
            </span>}
            {q.stem}
        </p>

        {/* 选择题选项 */}
        {isChoice && q.options && (
          <div className="space-y-2 pt-0.5">
            {q.options.map((opt) => {
              const selected = picked === opt.key;
              const optIsCorrect = opt.key === q.answer;
              const revealState = showAnswer;

              let borderColor = 'var(--border-subtle)';
              let bgColor = 'var(--bg-surface)';
              let textColor = 'var(--text-primary)';

              if (selected && !revealState) {
                borderColor = 'var(--accent-celadon)';
                bgColor = 'var(--accent-celadon-soft)';
              }
              if (revealState) {
                if (optIsCorrect) {
                  borderColor = 'var(--accent-celadon)';
                  bgColor = 'var(--accent-celadon-soft)';
                  textColor = 'var(--accent-celadon)';
                } else if (selected && !optIsCorrect) {
                  borderColor = 'var(--accent-cinnabar)';
                  bgColor = 'var(--accent-cinnabar-soft)';
                  textColor = 'var(--accent-cinnabar)';
                }
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={submitted}
                  aria-pressed={selected}
                  onClick={() => answerQuestion(activePaper.id, q.id, opt.key)}
                  className="w-full text-left rounded-xl px-3.5 py-2.5 text-[13.5px] flex items-start gap-2.5 transition-colors"
                  style={{
                    backgroundColor: bgColor,
                    border: `1px solid ${borderColor}`,
                    color: textColor,
                  }}
                >
                  <span className="font-semibold shrink-0">{opt.key}.</span>
                  <span className="flex-1 leading-relaxed">{opt.text}</span>
                  {revealState && optIsCorrect && (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-celadon)' }} />
                  )}
                  {revealState && selected && !optIsCorrect && (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-cinnabar)' }} />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {!isChoice && (
          <div className="space-y-1">
            <label htmlFor={q.id} className="text-xs">我的作答</label>
            {sectionType === 'punctuation' && !picked && !submitted && (
              <button type="button" className="ml-3 text-xs underline" onClick={() => answerQuestion(activePaper.id, q.id, q.stem)}>填入原文再加标点</button>
            )}
            <textarea id={q.id} rows={sectionType === 'term_explain' ? 2 : 5}
              className="exam-input" placeholder={submitted ? '未作答' : '在这里写下你的答案'}
              readOnly={submitted} value={picked ?? ''}
              onChange={e => answerQuestion(activePaper.id, q.id, e.target.value)} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {!isRandom && !revealAll && (
            <button
              type="button"
              onClick={() => handleToggleReveal(q.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{
                backgroundColor: showAnswer ? 'var(--bg-surface)' : 'var(--accent-cinnabar-soft)',
                color: showAnswer ? 'var(--text-secondary)' : 'var(--accent-cinnabar)',
                border: `1px solid ${showAnswer ? 'var(--border-subtle)' : 'var(--accent-cinnabar)'}`,
              }}
            >
              {showAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showAnswer ? '收起参考答案' : '查看参考答案与解析'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleToggleWrongBook(q.id, picked)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{
              backgroundColor: wrongBookIds.has(q.id)
                ? 'var(--accent-celadon-soft)'
                : 'var(--bg-surface)',
              color: wrongBookIds.has(q.id)
                ? 'var(--accent-celadon)'
                : 'var(--text-secondary)',
              border: `1px solid ${wrongBookIds.has(q.id) ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
            }}
          >
            {wrongBookIds.has(q.id) ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>已入错题本</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>加入错题本</span>
              </>
            )}
          </button>
        </div>

        {/* 答案与解析卡片 */}
        {showAnswer && (
          <div
            className="rounded-xl p-3.5 space-y-2 text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                {isChoice ? `正确答案：${q.answer}` : '参考答案 · 自行核对'}
              </span>
              {isChoice && !picked && <span>未作答</span>}
              {isChoice && picked && (
                <span
                  className="font-medium"
                  style={{
                    color: isCorrect ? 'var(--accent-celadon)' : 'var(--accent-cinnabar)',
                  }}
                >
                  {isCorrect ? '回答正确' : `你选了 ${picked}`}
                </span>
              )}
            </div>

            {!isChoice && (
              <p
                className="font-serif text-[14px] leading-relaxed whitespace-pre-line"
                style={{ color: 'var(--text-primary)' }}
              >
                {q.answer}
              </p>
            )}

            {(() => {
              const sentenceZh = getQuestionTranslation(q, sectionType);
              if (!sentenceZh) return null;
              return (
                <div
                  className="rounded-lg px-3 py-2 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span className="font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                    原句译文：
                  </span>
                  {sentenceZh}
                </div>
              );
            })()}

            <div
              className="pt-2"
              style={{
                borderTop: '1px dashed var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                考点解析：
              </span>
              {q.analysis}
              {!isChoice&&<>
              {sectionType==='punctuation'?<p>重点核对停顿位置、引语边界和句意，合理的不同断法均可。</p>:<RecallHints points={[q.answer]} keywords={Array.from(q.analysis.matchAll(/“([^”]{1,8})”/g),x=>x[1]).filter(k=>q.answer.includes(k)).slice(0,6)} value={picked??''}/>}
              <ScoreButtons max={q.score} score={row[q.id]===undefined?undefined:Number(row[q.id])} onChange={n=>{
               if(n<.8*q.score&&(row[q.id]===undefined||Number(row[q.id])>=.8*q.score)&&!wrongBookIds.has(q.id))updateWrongBook(old=>recordWrongQuestion(old,q.id,picked))
               rate(prev=>({...prev,[activePaper.id]:{...prev[activePaper.id],[q.id]:String(n)}}))
              }}/><small>不足八成自动收入错题本，掌握后可手动移出。</small></>}
            </div>
          </div>
        )}
      </div>
    );
  };

  let runningNum = 0;

  return (
    <div className="flex-1 min-h-0 h-full flex flex-col font-sans overflow-hidden">
      {/* 固定顶栏 */}
      <header
        className="safe-top shrink-0 px-3"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="h-12 max-w-2xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleBackToList}
            className="inline-flex items-center gap-1.5 py-1.5 pr-2 min-w-0"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-cinnabar)' }} />
            <span className="font-serif font-bold text-sm truncate">
              {isRandom ? '返回试卷' : activePaper.code + ' · ' + activePaper.difficulty}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {isRandom ? (submitted
              ? <button className="text-sm" onClick={() => onSelectPaper(null)}>再抽一组</button>
              : <button className="exam-primary" onClick={submit}>交卷 {stats.answered}/{stats.count}</button>
            ) : <button
              type="button"
              onClick={() => {
                const nextReveal = !revealAll;
                setRevealedIds({});
                setRevealAll(nextReveal);
                if (nextReveal) {
                  syncFixedPaperWrongChoices(activePaper, allAnswers[activePaper.id] ?? {});
                }
              }}
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full text-xs font-medium"
              style={{
                backgroundColor: revealAll ? 'var(--accent-celadon-soft)' : 'var(--bg-surface)',
                color: revealAll ? 'var(--accent-celadon)' : 'var(--text-primary)',
                border: `1px solid ${revealAll ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
              }}
            >
              {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{revealAll ? '隐藏答案' : '全显答案'}</span>
            </button>}

            <button
              type="button"
              onClick={() => handleResetPaper(activePaper.id)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
              aria-label="重置本卷作答"
              title="重置本卷作答"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 单一主纵向滚动区 */}
      <div
        ref={paperScrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-2xl mx-auto space-y-6">
          {/* 卷头信息与得分概览 */}
          <div
            className="rounded-2xl p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h1 className="font-serif font-bold text-lg leading-snug">{activePaper.title}</h1>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {isRandom ? (submitted ? activePaper.coverage.join('、') : '随机测试') : activePaper.subtitle + ' · 建议用时 ' + activePaper.durationMinutes + ' 分钟'} · 满分 {activePaper.totalScore} 分
            </p>
            {warning}
            {autoAddedNotice && (
              <div
                className="rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2"
                style={{
                  backgroundColor: 'var(--accent-cinnabar-soft)',
                  color: 'var(--accent-cinnabar)',
                }}
              >
                <span>{autoAddedNotice}</span>
                <button
                  type="button"
                  onClick={() => onSelectPaper(WRONG_BOOK_ID)}
                  className="shrink-0 underline font-semibold"
                >
                  去复习
                </button>
              </div>
            )}
            <p className="text-xs leading-relaxed">
              {isRandom ? submitted ? '已交卷，答案和解析在各题下方。' : '交卷前可修改，交卷后统一显示答案。' : '可逐题查看解析，或点击上方全显答案。'}
              {subjects.length>0&&(!isRandom||submitted)&&<span className="block mt-2">主观已评 {graded}/{subjects.length} · 自评 {earned} 分 · 当前合计 {earned+stats.earnedScore}/{activePaper.totalScore} 分</span>}
            </p>
            <div
              className="pt-2.5 flex items-center justify-between text-xs"
              style={{ borderTop: '1px dashed var(--border-subtle)' }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>
                已答 {stats.answered} / {stats.count} 题
              </span>
              {stats.totalChoices > 0 && (!isRandom || submitted) && <strong style={{color:'var(--accent-celadon)'}}>
                单选答对 {stats.correctChoices}/{stats.totalChoices} · 得 {stats.earnedScore}/{stats.maxChoiceScore} 分
              </strong>}
            </div>
          </div>

          {activePaper.id === 'gx-bank' && <div className="flex flex-wrap gap-2">
            {activePaper.sections.map(s => <button key={s.id} className="text-sm border rounded-xl px-3 py-2"
              onClick={() => document.getElementById(s.id)?.scrollIntoView({block:'start'})}>{s.title}</button>)}
          </div>}
          {/* 题型分区 */}
          {activePaper.sections.map((section) => (
            <section id={section.id} key={section.id} className="space-y-3">
              <div className="px-1">
                <h2 className="font-serif font-bold text-base" style={{ color: 'var(--accent-cinnabar)' }}>
                  {section.title}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {section.description}
                </p>
              </div>

              <div className="space-y-3">
                {section.questions.map((q) => {
                  runningNum += 1;
                  return renderQuestionCard(q, section.type, runningNum);
                })}
              </div>
            </section>
          ))}
          {isRandom && (submitted
            ? <button className="exam-primary" onClick={() => onSelectPaper(null)}>返回题库，再抽一组</button>
            : <button className="exam-primary" onClick={submit}>交卷并查看答案解析</button>)}
        </div>
      </div>

      {/* 备用快速上下翻页微控钮 */}
      <ScrollPager
        containerRef={paperScrollRef}
        deps={[
          selectedPaperId,
          revealAll,
          submitted,
          Object.keys(revealedIds).length,
          autoAddedNotice,
        ]}
      />
    </div>
  );
}
