import {RecallHints,ScoreButtons} from './SelfReview'
import { getQuestionTranslation } from '../data/exams/translations'
function RetryScore({max}:{max:number}){const [n,set]=useState<number>();return <ScoreButtons score={n} max={max} onChange={set}/>}
import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type { ExamSectionType } from '../types/exam';
import {
  bank,
  bankById,
  labels,
  sources,
  type WrongBookEntry,
} from '../utils/exam';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';
import { ScrollPager } from './ScrollPager';

interface WrongBookViewProps {
  entries: WrongBookEntry[];
  storageError: boolean;
  onBack: () => void;
  onRemove: (questionId: string) => void;
  onToggleManual: (questionId: string) => void;
  onRecordPracticeWrong: (questionId: string, wrongAnswer: string) => void;
  onClearAll: () => void;
}

type OriginFilter = '' | 'auto' | 'manual';

export function WrongBookView({
  entries,
  storageError,
  onBack,
  onRemove,
  onToggleManual,
  onRecordPracticeWrong,
  onClearAll,
}: WrongBookViewProps) {
  const [sourceFilter, setSourceFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<'' | ExamSectionType>('');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('');
  const [revealAll, setRevealAll] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  // 错题本内独立重做状态（不覆盖原试卷历史记录）
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, string>>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSource, setPickerSource] = useState('');
  const [pickerType, setPickerType] = useState<'' | ExamSectionType>('');
  const [pickerQuery, setPickerQuery] = useState('');

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pickerScrollRef = useRef<HTMLDivElement | null>(null);

  const entryIdSet = useMemo(() => new Set(entries.map((e) => e.questionId)), [entries]);

  const autoCount = useMemo(
    () => entries.filter((e) => e.source === 'auto').length,
    [entries]
  );
  const manualCount = entries.length - autoCount;

  const filteredItems = useMemo(() => {
    return entries
      .map((entry) => {
        const item = bankById.get(entry.questionId);
        return item ? { entry, item } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .filter(({ entry, item }) => {
        if (sourceFilter && item.q.sourceTag !== sourceFilter) return false;
        if (typeFilter && item.type !== typeFilter) return false;
        if (originFilter && entry.source !== originFilter) return false;
        return true;
      });
  }, [entries, sourceFilter, typeFilter, originFilter]);

  const pickerItems = useMemo(() => {
    const q = pickerQuery.trim();
    return bank.filter((item) => {
      if (pickerSource && item.q.sourceTag !== pickerSource) return false;
      if (pickerType && item.type !== pickerType) return false;
      if (q) {
        const haystack = `${item.paperCode} ${item.q.sourceTag ?? ''} ${item.q.stem} ${item.q.answer}`;
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [pickerSource, pickerType, pickerQuery]);

  const pickerScrollCtl = useAndroidSafeScroll(pickerScrollRef, [
    pickerOpen,
    pickerItems.length,
  ]);

  const handlePracticeChoice = (questionId: string, pickedKey: string, correctKey: string) => {
    const prevPicked = practiceAnswers[questionId];
    setPracticeAnswers((prev) => ({ ...prev, [questionId]: pickedKey }));
    if (pickedKey !== correctKey && prevPicked !== pickedKey) {
      onRecordPracticeWrong(questionId, pickedKey);
    }
  };

  const handlePracticeText = (questionId: string, value: string) => {
    setPracticeAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleResetPractice = () => {
    setPracticeAnswers({});
    setRevealedIds({});
    setRevealAll(false);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const handleConfirmClearAll = () => {
    if (!entries.length) return;
    if (!window.confirm(`确定清空全部 ${entries.length} 道错题记录吗？此操作不影响原试卷作答。`)) {
      return;
    }
    onClearAll();
    setPracticeAnswers({});
    setRevealedIds({});
    setRevealAll(false);
  };

  const hasPracticeData =
    Object.keys(practiceAnswers).length > 0 ||
    Object.keys(revealedIds).length > 0 ||
    revealAll;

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
            onClick={onBack}
            className="inline-flex items-center gap-1.5 py-1.5 pr-2 min-w-0"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-cinnabar)' }} />
            <span className="font-serif font-bold text-sm truncate">
              错题本（{entries.length}）
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'var(--accent-cinnabar-soft)',
                color: 'var(--accent-cinnabar)',
                border: '1px solid var(--accent-cinnabar)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>添题</span>
            </button>

            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setRevealedIds({});
                  setRevealAll((v) => !v);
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
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 唯一主纵向滚动区 */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
      >
        <div className="max-w-2xl mx-auto space-y-4">
          {storageError && (
            <p
              role="alert"
              className="rounded-xl px-3 py-2 text-xs"
              style={{
                backgroundColor: 'var(--accent-cinnabar-soft)',
                color: 'var(--accent-cinnabar)',
              }}
            >
              本机保存失败，请在离开前核对记录。
            </p>
          )}

          {/* 统计与操作概览 */}
          <section
            className="rounded-2xl p-4 space-y-3"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="font-serif font-bold text-base flex items-center gap-1.5">
                  <BookMarked className="w-4 h-4" style={{ color: 'var(--accent-cinnabar)' }} />
                  <span>医古文错题复习本</span>
                </h1>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  做错的单选题会自动收录；可在试卷中或点击右上角「添题」随时手动增删。错题本内可直接重做检验掌握情况。
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div
                className="rounded-xl py-2 px-2"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  {entries.length}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  全部收录
                </div>
              </div>
              <div
                className="rounded-xl py-2 px-2"
                style={{ backgroundColor: 'var(--accent-cinnabar-soft)' }}
              >
                <div className="text-base font-bold" style={{ color: 'var(--accent-cinnabar)' }}>
                  {autoCount}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--accent-cinnabar)' }}>
                  自动收录
                </div>
              </div>
              <div
                className="rounded-xl py-2 px-2"
                style={{ backgroundColor: 'var(--accent-celadon-soft)' }}
              >
                <div className="text-base font-bold" style={{ color: 'var(--accent-celadon)' }}>
                  {manualCount}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--accent-celadon)' }}>
                  手动添加
                </div>
              </div>
            </div>

            {entries.length > 0 && (
              <div
                className="pt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                style={{ borderTop: '1px dashed var(--border-subtle)' }}
              >
                <button
                  type="button"
                  onClick={handleResetPractice}
                  disabled={!hasPracticeData}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重置本页重做</span>
                </button>

                <button
                  type="button"
                  onClick={handleConfirmClearAll}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--accent-cinnabar)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空错题本</span>
                </button>
              </div>
            )}
          </section>

          {/* 筛选控件 */}
          {entries.length > 0 && (
            <section
              className="rounded-2xl p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="按篇目筛选错题"
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="wrong-select"
                >
                  <option value="">全部篇目与考点</option>
                  {sources.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="按题型筛选错题"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as '' | ExamSectionType)}
                  className="wrong-select"
                >
                  <option value="">全部题型</option>
                  {(Object.entries(labels) as Array<[ExamSectionType, string]>).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className="flex items-center gap-2 overflow-x-auto no-scrollbar"
                data-horizontal-scroll="true"
                style={{ touchAction: 'pan-x' }}
              >
                {(
                  [
                    { key: '', label: `全部 (${entries.length})` },
                    { key: 'auto', label: `做错自动 (${autoCount})` },
                    { key: 'manual', label: `手动添加 (${manualCount})` },
                  ] as const
                ).map((chip) => {
                  const active = originFilter === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() => setOriginFilter(chip.key)}
                      className="shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--accent-celadon)'
                          : 'var(--bg-surface)',
                        color: active ? '#FAF7F0' : 'var(--text-secondary)',
                        border: `1px solid ${active ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 空状态 */}
          {entries.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center space-y-3"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px dashed var(--border-subtle)',
              }}
            >
              <div
                className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                }}
              >
                <BookMarked className="w-6 h-6" />
              </div>
              <div className="font-serif font-bold text-base">错题本还是空的</div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                在模拟卷或随机测试中答错的单选题会自动收录到这里；你也可以在任意题卡上点击「加入错题本」，或直接从题库手动挑题加入。
              </p>
              <div className="pt-1 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="px-4 h-10 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--accent-cinnabar)',
                    color: '#FAF7F0',
                  }}
                >
                  <Plus className="w-4 h-4" />
                  <span>手动添加题目</span>
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="px-4 h-10 rounded-xl text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  去刷试卷
                </button>
              </div>
            </div>
          ) : filteredItems.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <p className="text-sm font-medium">当前筛选条件下没有错题</p>
              <button
                type="button"
                onClick={() => {
                  setSourceFilter('');
                  setTypeFilter('');
                  setOriginFilter('');
                }}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-celadon-soft)',
                  color: 'var(--accent-celadon)',
                }}
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredItems.map(({ entry, item }, idx) => {
                const { q, type, paperCode } = item;
                const isChoice = type === 'single_choice' && Boolean(q.options);
                const picked = practiceAnswers[q.id];
                const isCorrect = isChoice && picked === q.answer;
                const showAnswer =
                  revealAll || Boolean(revealedIds[q.id]) || (isChoice && Boolean(picked));

                return (
                  <article
                    key={q.id}
                    className="rounded-2xl p-4 space-y-3"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {/* 顶部标签栏与移出按钮 */}
                    <div className="flex items-start justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          className="px-2 py-0.5 rounded font-semibold"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {idx + 1} · {paperCode}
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
                        <span
                          className="px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {labels[type]}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded font-medium"
                          style={{
                            backgroundColor:
                              entry.wrongCount > 0
                                ? 'var(--accent-cinnabar-soft)'
                                : 'var(--accent-celadon-soft)',
                            color:
                              entry.wrongCount > 0
                                ? 'var(--accent-cinnabar)'
                                : 'var(--accent-celadon)',
                          }}
                        >
                          {entry.wrongCount > 0 ? `错 ${entry.wrongCount} 次` : '手动添加'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemove(q.id)}
                        className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                        aria-label="移出错题本"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>移出</span>
                      </button>
                    </div>

                    {/* 题干 */}
                    <p
                      className={`leading-relaxed whitespace-pre-line ${
                        type === 'punctuation' || type === 'translation'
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

                    {/* 单选题重做选项 */}
                    {isChoice && q.options && (
                      <div className="space-y-2 pt-0.5">
                        {q.options.map((opt) => {
                          const selected = picked === opt.key;
                          const optIsCorrect = opt.key === q.answer;
                          let borderColor = 'var(--border-subtle)';
                          let bgColor = 'var(--bg-surface)';
                          let textColor = 'var(--text-primary)';

                          if (showAnswer) {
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
                              aria-pressed={selected}
                              onClick={() => handlePracticeChoice(q.id, opt.key, q.answer)}
                              className="w-full text-left rounded-xl px-3.5 py-2.5 text-[13.5px] flex items-start gap-2.5 transition-colors"
                              style={{
                                backgroundColor: bgColor,
                                border: `1px solid ${borderColor}`,
                                color: textColor,
                              }}
                            >
                              <span className="font-semibold shrink-0">{opt.key}.</span>
                              <span className="flex-1 leading-relaxed">{opt.text}</span>
                              {showAnswer && optIsCorrect && (
                                <CheckCircle2
                                  className="w-4 h-4 shrink-0 mt-0.5"
                                  style={{ color: 'var(--accent-celadon)' }}
                                />
                              )}
                              {showAnswer && selected && !optIsCorrect && (
                                <XCircle
                                  className="w-4 h-4 shrink-0 mt-0.5"
                                  style={{ color: 'var(--accent-cinnabar)' }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* 主观题重做练习区 */}
                    {!isChoice && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor={`wb-${q.id}`} style={{ color: 'var(--text-secondary)' }}>
                            复习默写 / 重做
                          </label>
                          {type === 'punctuation' && !picked && (
                            <button
                              type="button"
                              className="underline"
                              style={{ color: 'var(--accent-celadon)' }}
                              onClick={() => handlePracticeText(q.id, q.stem)}
                            >
                              填入原文再加标点
                            </button>
                          )}
                        </div>
                        <textarea
                          id={`wb-${q.id}`}
                          rows={type === 'term_explain' ? 2 : 4}
                          className="exam-input"
                          placeholder="可先在此默写或作答，再展开答案核对"
                          value={picked ?? ''}
                          onChange={(e) => handlePracticeText(q.id, e.target.value)}
                        />
                      </div>
                    )}

                    {/* 展开答案按钮（单选未作答时也可直接查看） */}
                    {!revealAll && !(isChoice && picked) && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                        style={{
                          backgroundColor: showAnswer
                            ? 'var(--bg-surface)'
                            : 'var(--accent-cinnabar-soft)',
                          color: showAnswer ? 'var(--text-secondary)' : 'var(--accent-cinnabar)',
                          border: `1px solid ${showAnswer ? 'var(--border-subtle)' : 'var(--accent-cinnabar)'}`,
                        }}
                      >
                        {showAnswer ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>{showAnswer ? '收起参考答案' : '查看参考答案与解析'}</span>
                      </button>
                    )}

                    {/* 答案与解析区 */}
                    {showAnswer && (
                      <div
                        className="rounded-xl p-3.5 space-y-2 text-xs leading-relaxed"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold" style={{ color: 'var(--accent-celadon)' }}>
                            {isChoice ? `正确答案：${q.answer}` : '参考答案 · 对照自评'}
                          </span>
                          <div className="flex items-center gap-2">
                            {isChoice && picked && (
                              <span
                                className="font-medium"
                                style={{
                                  color: isCorrect
                                    ? 'var(--accent-celadon)'
                                    : 'var(--accent-cinnabar)',
                                }}
                              >
                                {isCorrect ? '本次重做答对' : `本次选了 ${picked}`}
                              </span>
                            )}
                            {entry.lastWrongAnswer && isChoice && (
                              <span style={{ color: 'var(--text-muted)' }}>
                                历史误选：{entry.lastWrongAnswer}
                              </span>
                            )}
                          </div>
                        </div>

                        {!isChoice && (
                          <p
                            className="font-serif text-[14px] leading-relaxed whitespace-pre-line"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {q.answer}
                          </p>
                        )}

                        {!isChoice && entry.lastWrongAnswer && (
                          <div
                            className="rounded-lg px-2.5 py-1.5 text-[11px]"
                            style={{
                              backgroundColor: 'var(--bg-elevated)',
                              color: 'var(--text-secondary)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            <span className="font-medium">收录时作答记录：</span>
                            {entry.lastWrongAnswer}
                          </div>
                        )}

                        {(() => {
                          const sentenceZh = getQuestionTranslation(q, type);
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
                          {q.analysis}{!isChoice&&<><RecallHints points={[q.answer]} value={picked??''}/><RetryScore key={picked} max={q.score}/></>}
                        </div>

                        <div className="pt-1.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onRemove(q.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium"
                            style={{
                              backgroundColor: isCorrect
                                ? 'var(--accent-celadon)'
                                : 'var(--bg-elevated)',
                              color: isCorrect ? '#FAF7F0' : 'var(--accent-celadon)',
                              border: '1px solid var(--accent-celadon)',
                            }}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>已掌握，移出错题本</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 备用快速上下翻页微控钮 */}
      <ScrollPager
        containerRef={scrollRef}
        deps={[
          filteredItems.length,
          revealAll,
          Object.keys(revealedIds).length,
          Object.keys(practiceAnswers).length,
        ]}
        hidden={pickerOpen}
      />

      {/* 全屏手动添题弹窗（遵循安卓单纵向滚动与备用翻页规范） */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col font-sans"
          style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
          role="dialog"
          aria-modal="true"
          aria-label="手动添加错题"
        >
          <header
            className="safe-top shrink-0 px-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <div className="h-12 max-w-2xl mx-auto flex items-center justify-between">
              <span className="font-serif font-bold text-base">从题库手动添题</span>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-2 -mr-1 rounded-full"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="关闭添题弹窗"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* 固定筛选栏 */}
          <div
            className="shrink-0 px-4 py-3"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <div className="max-w-2xl mx-auto space-y-2">
              <div className="relative">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type="search"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="搜索题干关键字、字词或卷别…"
                  className="wrong-select w-full pl-9 pr-3"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="题库篇目筛选"
                  value={pickerSource}
                  onChange={(e) => setPickerSource(e.target.value)}
                  className="wrong-select"
                >
                  <option value="">全部篇目与考点</option>
                  {sources.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="题库题型筛选"
                  value={pickerType}
                  onChange={(e) => setPickerType(e.target.value as '' | ExamSectionType)}
                  className="wrong-select"
                >
                  <option value="">全部题型</option>
                  {(Object.entries(labels) as Array<[ExamSectionType, string]>).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 唯一主纵向滚动区 */}
          <div
            ref={pickerScrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 py-3"
            style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
          >
            <div className="max-w-2xl mx-auto space-y-2.5 pb-4">
              <div className="text-xs px-1" style={{ color: 'var(--text-muted)' }}>
                匹配 {pickerItems.length} / {bank.length} 题 · 点击右侧按钮即可加入或移出错题本
              </div>

              {pickerItems.map((item) => {
                const inBook = entryIdSet.has(item.q.id);
                return (
                  <div
                    key={item.q.id}
                    className="rounded-xl p-3 flex items-start gap-3"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: `1px solid ${inBook ? 'var(--accent-celadon)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1 text-[11px]">
                        <span
                          className="px-1.5 py-0.5 rounded font-semibold"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {item.paperCode}
                        </span>
                        {item.q.sourceTag && (
                          <span
                            className="px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: 'var(--accent-celadon-soft)',
                              color: 'var(--accent-celadon)',
                            }}
                          >
                            {item.q.sourceTag}
                          </span>
                        )}
                        <span style={{ color: 'var(--text-muted)' }}>{labels[item.type]}</span>
                      </div>
                      <p
                        className="text-xs leading-relaxed line-clamp-3"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.q.stem}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleManual(item.q.id)}
                      className="shrink-0 h-8 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                      style={{
                        backgroundColor: inBook
                          ? 'var(--accent-celadon-soft)'
                          : 'var(--accent-cinnabar-soft)',
                        color: inBook ? 'var(--accent-celadon)' : 'var(--accent-cinnabar)',
                        border: `1px solid ${inBook ? 'var(--accent-celadon)' : 'var(--accent-cinnabar)'}`,
                      }}
                    >
                      {inBook ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{inBook ? '已收录' : '加入'}</span>
                    </button>
                  </div>
                );
              })}

              {pickerItems.length === 0 && (
                <div className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  未找到匹配的题目，请调整筛选条件
                </div>
              )}
            </div>
          </div>

          {/* 固定底栏：备用翻页 + 完成主按钮 */}
          <footer
            className="safe-bottom shrink-0 px-4 py-3"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <div className="max-w-2xl mx-auto flex items-center gap-2">
              {pickerScrollCtl.isOverflowing && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={pickerScrollCtl.pageUp}
                    disabled={!pickerScrollCtl.canScrollUp}
                    className="h-11 px-3 rounded-xl text-xs font-medium inline-flex items-center disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                    aria-label="向上翻页"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={pickerScrollCtl.pageDown}
                    disabled={!pickerScrollCtl.canScrollDown}
                    className="h-11 px-3 rounded-xl text-xs font-medium inline-flex items-center disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--accent-celadon)',
                      border: '1px solid var(--border-subtle)',
                    }}
                    aria-label="向下翻页"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="flex-1 h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--accent-cinnabar)',
                  color: '#FAF7F0',
                }}
              >
                <Check className="w-4 h-4" />
                <span>完成（已收录 {entries.length} 题）</span>
              </button>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}
