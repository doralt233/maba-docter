import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { EXAM_PAPERS } from '../data/exams';
import type { ExamPaper, ExamQuestion } from '../types/exam';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';

interface ExamViewProps {
  selectedPaperId: string | null;
  onSelectPaper: (paperId: string | null) => void;
}

type AnswerRecord = Record<string, Record<string, string>>;

const EXAM_STORAGE_KEY = 'yiguwen_exam_answers_v1';

function loadExamAnswers(): AnswerRecord {
  try {
    const raw = localStorage.getItem(EXAM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as AnswerRecord) : {};
  } catch {
    return {};
  }
}

function saveExamAnswers(data: AnswerRecord): void {
  try {
    localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function getPaperChoiceStats(paper: ExamPaper, answers: Record<string, string>) {
  let totalChoices = 0;
  let answeredChoices = 0;
  let correctChoices = 0;
  let earnedScore = 0;
  let maxChoiceScore = 0;

  for (const sec of paper.sections) {
    if (sec.type !== 'single_choice') continue;
    for (const q of sec.questions) {
      totalChoices += 1;
      maxChoiceScore += q.score;
      const picked = answers[q.id];
      if (picked) {
        answeredChoices += 1;
        if (picked === q.answer) {
          correctChoices += 1;
          earnedScore += q.score;
        }
      }
    }
  }

  return { totalChoices, answeredChoices, correctChoices, earnedScore, maxChoiceScore };
}

export function ExamView({ selectedPaperId, onSelectPaper }: ExamViewProps) {
  const [allAnswers, setAllAnswers] = useState<AnswerRecord>(() => loadExamAnswers());
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealAll, setRevealAll] = useState(false);

  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const paperScrollRef = useRef<HTMLDivElement | null>(null);

  const activePaper = useMemo(
    () => EXAM_PAPERS.find((p) => p.id === selectedPaperId) ?? null,
    [selectedPaperId]
  );

  const listScrollCtl = useAndroidSafeScroll(listScrollRef, [selectedPaperId]);
  const paperScrollCtl = useAndroidSafeScroll(paperScrollRef, [
    selectedPaperId,
    revealAll,
    Object.keys(revealedIds).length,
  ]);

  useEffect(() => {
    saveExamAnswers(allAnswers);
  }, [allAnswers]);

  useEffect(() => {
    setRevealedIds({});
    setRevealAll(false);
    paperScrollRef.current?.scrollTo({ top: 0 });
  }, [selectedPaperId]);

  const handleChooseOption = (paperId: string, questionId: string, optionKey: string) => {
    setAllAnswers((prev) => ({
      ...prev,
      [paperId]: {
        ...(prev[paperId] ?? {}),
        [questionId]: optionKey,
      },
    }));
  };

  const handleToggleReveal = (questionId: string) => {
    setRevealedIds((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleResetPaper = (paperId: string) => {
    setAllAnswers((prev) => {
      const next = { ...prev };
      delete next[paperId];
      return next;
    });
    setRevealedIds({});
    setRevealAll(false);
  };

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
          <header className="mb-5">
            <div className="flex items-center gap-2 mb-1">
              <ClipboardList className="w-5 h-5" style={{ color: 'var(--accent-cinnabar)' }} />
              <h1 className="text-xl font-serif font-bold tracking-wide">医古文期末试卷</h1>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              精选 {EXAM_PAPERS.length} 套中医药本科《医古文》期末考试全真模拟卷（共 {totalQuestions} 题），含选择题自动判分与全套参考答案解析，全程离线可用。
            </p>
          </header>

          <div className="space-y-3.5">
            {EXAM_PAPERS.map((paper) => {
              const paperAnswers = allAnswers[paper.id] ?? {};
              const stats = getPaperChoiceStats(paper, paperAnswers);
              const qCount = paper.sections.reduce((n, sec) => n + sec.questions.length, 0);

              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => onSelectPaper(paper.id)}
                  className="w-full text-left rounded-2xl p-4 transition-all active:scale-[0.99]"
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
                        {stats.answeredChoices > 0 ? (
                          <span style={{ color: 'var(--accent-celadon)' }} className="font-medium">
                            单选已答 {stats.answeredChoices}/{stats.totalChoices} · 得 {stats.earnedScore}/{stats.maxChoiceScore} 分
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

        {listScrollCtl.isOverflowing && (
          <div className="fixed right-3 bottom-[calc(env(safe-area-inset-bottom,0px)+4.4rem)] z-20 flex flex-col gap-1.5">
            {listScrollCtl.canScrollUp && (
              <button
                type="button"
                onClick={listScrollCtl.pageUp}
                className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm opacity-80"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
                aria-label="向上翻页"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            )}
            {listScrollCtl.canScrollDown && (
              <button
                type="button"
                onClick={listScrollCtl.pageDown}
                className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm opacity-80"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--accent-celadon)',
                  border: '1px solid var(--border-subtle)',
                }}
                aria-label="向下翻页"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // ===== 单套试卷作答与解析页 =====
  const paperAnswers = allAnswers[activePaper.id] ?? {};
  const stats = getPaperChoiceStats(activePaper, paperAnswers);

  const renderQuestionCard = (q: ExamQuestion, sectionType: string, num: number) => {
    const isChoice = sectionType === 'single_choice' && q.options;
    const picked = paperAnswers[q.id];
    const isCorrect = picked === q.answer;
    const showAnswer = revealAll || Boolean(revealedIds[q.id]) || (isChoice && Boolean(picked));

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
            {q.sourceTag && (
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
          {q.stem}
        </p>

        {/* 选择题选项 */}
        {isChoice && q.options && (
          <div className="space-y-2 pt-0.5">
            {q.options.map((opt) => {
              const selected = picked === opt.key;
              const optIsCorrect = opt.key === q.answer;
              const revealState = Boolean(picked) || revealAll;

              let borderColor = 'var(--border-subtle)';
              let bgColor = 'var(--bg-surface)';
              let textColor = 'var(--text-primary)';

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
                  onClick={() => handleChooseOption(activePaper.id, q.id, opt.key)}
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

        {/* 主观题展开答案按钮 */}
        {!isChoice && !revealAll && (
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
                {isChoice ? `正确答案：${q.answer}` : '参考答案'}
              </span>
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
            onClick={() => onSelectPaper(null)}
            className="inline-flex items-center gap-1.5 py-1.5 pr-2 min-w-0"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-cinnabar)' }} />
            <span className="font-serif font-bold text-sm truncate">
              {activePaper.code} · {activePaper.difficulty}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setRevealAll((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full text-xs font-medium"
              style={{
                backgroundColor: revealAll ? 'var(--accent-celadon-soft)' : 'var(--bg-surface)',
                color: revealAll ? 'var(--accent-celadon)' : 'var(--text-primary)',
                border: `1px solid ${revealAll ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
              }}
            >
              {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{revealAll ? '隐藏答案' : '全显答案'}</span>
            </button>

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
              {activePaper.subtitle} · 满分 {activePaper.totalScore} 分 · 建议用时 {activePaper.durationMinutes} 分钟
            </p>
            <div
              className="pt-2.5 flex items-center justify-between text-xs"
              style={{ borderTop: '1px dashed var(--border-subtle)' }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>
                单选题进度：{stats.answeredChoices} / {stats.totalChoices} 题
              </span>
              <span className="font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                单选得分：{stats.earnedScore} / {stats.maxChoiceScore} 分
              </span>
            </div>
          </div>

          {/* 题型分区 */}
          {activePaper.sections.map((section) => (
            <section key={section.id} className="space-y-3">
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
        </div>
      </div>

      {/* 备用快速上下翻页微控钮 */}
      {paperScrollCtl.isOverflowing && (
        <div className="fixed right-3 bottom-[calc(env(safe-area-inset-bottom,0px)+4.4rem)] z-20 flex flex-col gap-1.5">
          {paperScrollCtl.canScrollUp && (
            <button
              type="button"
              onClick={paperScrollCtl.pageUp}
              className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm opacity-80"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
              aria-label="向上翻页"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          )}
          {paperScrollCtl.canScrollDown && (
            <button
              type="button"
              onClick={paperScrollCtl.pageDown}
              className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm opacity-80"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--accent-celadon)',
                border: '1px solid var(--border-subtle)',
              }}
              aria-label="向下翻页"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
