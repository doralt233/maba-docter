import { useState } from 'react';
import {
  bank,
  byId,
  chapters,
  choices,
  fills,
  papers,
  correct,
  promptOf,
  compose,
  poolFor,
  standard,
  session,
  shuffle,
  max,
  type Session,
  type Study,
  type Answers,
  type Item,
} from '../utils/study';
import { Question } from './ZhongjiMockExam';

export const modes = ['分章刷题', '随机抽题', '填空练习', '模拟考', '错题本', '综合组卷'] as const;
export type Mode = (typeof modes)[number];
export function ChapterSelect({
  value,
  onChange,
  allowAll = true,
}: {
  value: string;
  allowAll?: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <select aria-label="选择章节" value={value} onChange={(e) => onChange(e.target.value)}>
      {allowAll && <option value="">全部章节</option>}
      {chapters.map((c) => (
        <option value={c.id} key={c.id}>
          {c.order} · {c.shortTitle}
        </option>
      ))}
    </select>
  );
}
type Props = {
  study: Study;
  mode: Mode;
  chapter: string;
  go: (mode: Mode, chapter?: string) => void;
  open: (s: Session) => void;
};
function Build({ study, mode, chapter, go, open }: Props) {
  const random = mode === '随机抽题';
  const [n, size] = useState(15),
    [filter, scope] = useState('全部'),
    [instant, immediate] = useState(true),
    [mix, shuffleOpts] = useState(true);
  const [ids, select] = useState<string[]>([]),
    [counts, change] = useState(standard);
  const [mins, timer] = useState(mode === '模拟考' ? 30 : 90);
  const saved = random ? study.random : study.draft;
  const weak = study.report.filter((x) => x.accuracy !== null && x.accuracy < 80).map((x) => x.ch.id);
  const pool = choices.filter(
    (q) =>
      (!chapter || chapter === q.chapterId) &&
      (filter === '全部' ||
        (filter === '未做'
          ? study.latest[q.id] === undefined && !study.answers[q.id]
          : filter === '错题'
            ? study.wrong.some((w) => w.questionId === q.id)
            : weak.includes(q.chapterId))),
  );
  const available = poolFor(ids);
  const actual = counts.map((v, i) => Math.min(v, available[i].length));
  const total = actual.reduce((a, v, i) => a + v * [1, 2, 1, 3, 8, 10][i], 0);
  function start(s: Session) {
    if (
      saved &&
      !saved.saved &&
      !(random && saved.submitted) &&
      !confirm('将替换上次未完成的作答，确定放弃上次进度？')
    )
      return;
    open(s);
  }
  return (
    <>
      {saved && (
        <section className="panel">
          <b>
            {saved.title} ·{' '}
            {saved.saved
              ? '已保存'
              : saved.submitted
                ? '已交卷'
                : saved.end && saved.end <= Date.now()
                  ? '已到时'
                  : '有作答记录'}
          </b>
          <button className="primary wide" onClick={() => open(saved)}>
            {saved.saved ? '查看上次试卷' : '继续上次作答'}
          </button>
        </section>
      )}
      <section className="panel">
        {random ? (
          <>
            <h3>随机抽题 · 每次重新作答</h3>
            <ChapterSelect value={chapter} onChange={(ch) => go(mode, ch)} />
            <div className="row">
              {['全部', '未做', '错题', '薄弱章节'].map((x) => (
                <button key={x} aria-pressed={filter === x} onClick={() => scope(x)}>
                  {x}
                </button>
              ))}
            </div>
            <small>共 {pool.length} 道选择题 · 薄弱章节指已练正确率低于 80% 的章节</small>
            <div className="row">
              {[10, 15, 20, 30, 50].map((x) => (
                <button key={x} aria-pressed={n === x} onClick={() => size(x)}>
                  {x}
                </button>
              ))}
            </div>
            <label>
              <input type="checkbox" checked={instant} onChange={() => immediate(!instant)} />{' '}
              逐题核对（关闭后交卷看解析）
            </label>
            <label>
              <input type="checkbox" checked={mix} onChange={() => shuffleOpts(!mix)} /> 打乱选项顺序
            </label>
            <button
              className="primary wide"
              disabled={!pool.length}
              onClick={() =>
                start(session('随机测验', 'random', shuffle(pool).slice(0, n), 0, mix, instant))
              }
            >
              随机 {Math.min(n, pool.length)} 题
            </button>
          </>
        ) : (
          <>
            <h3>{mode === '模拟考' ? '按章原卷 · 每套 40 分' : '跨章综合卷 · 目标 100 分'}</h3>
            <div className="row">
              {[0, 30, 60, 90, 120].map((m) => (
                <button key={m} aria-pressed={mins === m} onClick={() => timer(m)}>
                  {m ? m + ' 分' : '不限时'}
                </button>
              ))}
            </div>
            <small>80% 过关，低于 60% 建议重读。离开后继续计时，到时锁卷。</small>
            {mode === '模拟考' ? (
              papers.map((p) => {
                const r = study.records[p.id];
                return (
                  <div key={p.id} className="line">
                    <div>
                      <b>{p.title}</b>
                      <small>
                        {r
                          ? '最高 ' + r.bestScore + ' 分 · ' + r.attempts + ' 次'
                          : p.difficulty + ' · 17 题'}
                      </small>
                    </div>
                    <button
                      onClick={() =>
                        start(
                          session(
                            p.title,
                            p.id,
                            [
                              ...p.singleIds,
                              ...p.multiIds,
                              ...p.fillIds,
                              ...p.subjectives.map((q) => q.id),
                            ].map((id) => byId.get(id)!),
                            mins,
                            false,
                          ),
                        )
                      }
                    >
                      {r ? '再考一次' : '开始测试'}
                    </button>
                  </div>
                );
              })
            ) : (
              <>
                <div className="row">
                  <button aria-pressed={!ids.length} onClick={() => select([])}>
                    全部
                  </button>
                  <button
                    onClick={() =>
                      select(
                        chapters
                          .filter((c) => c.difficulty === '重点' || c.difficulty === '难点')
                          .map((c) => c.id),
                      )
                    }
                  >
                    重点与难点
                  </button>
                  {chapters.map((c) => (
                    <button
                      key={c.id}
                      aria-pressed={ids.includes(c.id)}
                      onClick={() =>
                        select(ids.includes(c.id) ? ids.filter((x) => x !== c.id) : [...ids, c.id])
                      }
                    >
                      {c.shortTitle}
                    </button>
                  ))}
                </div>
                <small>自定题量 · 每题沿用原卷分值，题库不足时按可用数抽取</small>
                {['单选', '多选', '填空', '名词解释', '简答', '论述'].map((t, i) => (
                  <label key={t} className="line">
                    {t} × {[1, 2, 1, 3, 8, 10][i]} 分
                    <select
                      aria-label={t + '题数'}
                      value={actual[i]}
                      onChange={(e) => change(counts.map((x, j) => (i === j ? Number(e.target.value) : x)))}
                    >
                      {available[i].map((_, j) => (
                        <option value={j} key={j}>
                          {j} 题
                        </option>
                      ))}
                      <option value={available[i].length}>{available[i].length} 题</option>
                    </select>
                  </label>
                ))}
                <button
                  onClick={() => {
                    select([]);
                    change(standard);
                  }}
                >
                  恢复百分卷
                </button>
                <button
                  disabled={!total}
                  className="primary wide"
                  onClick={() => start(session('综合模拟卷', 'custom', compose(ids, actual), mins, true))}
                >
                  开始考试 · {actual.reduce((a, b) => a + b, 0)} 题 / {total} 分
                </button>
              </>
            )}
          </>
        )}
      </section>
      {!random && study.history.length > 0 && (
        <section className="panel">
          <h3>最近考试</h3>
          {study.history.slice(0, 10).map((h) => (
            <details key={h.id}>
              <summary>
                {new Date(h.time).toLocaleDateString()} {h.title}　{h.score}/{h.total}
              </summary>
              {h.wrong.map((id) => (
                <p key={id}>{byId.has(id) && promptOf(byId.get(id)!)}</p>
              ))}
              {!h.wrong.length && '全部达标'}
            </details>
          ))}
        </section>
      )}
    </>
  );
}
export function Practice(props: Props) {
  const { study, mode, go, chapter } = props;
  const [draft, edit] = useState<Answers>({}),
    [checked, set] = useState<Answers>({}),
    [scores, rate] = useState<Record<string, number>>({});
  const wrong = mode === '错题本',
    fill = mode === '填空练习';
  const [revealed, reveal] = useState<string[]>([]);
  const saved = wrong ? checked : fill ? study.fill : study.answers;
  const qs: Item[] = (
    wrong ? bank.filter((q) => study.wrong.some((w) => w.questionId === q.id)) : fill ? fills : choices
  ).filter((q) => !chapter || chapter === q.chapterId);
  const answered = qs.filter(
      (q) => saved[q.id] !== undefined && (!('prompt' in q) || scores[q.id] !== undefined),
    ),
    right = answered.filter((q) =>
      'prompt' in q ? (scores[q.id] ?? 0) >= max(q) * 0.8 : correct(q, saved[q.id]),
    ).length;
  const percent = answered.length ? Math.round((right * 100) / answered.length) : 0;
  return (
    <>
      <div className="three">
        {modes.map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => go(m)}>
            {m}
            {m === '错题本' ? ' ' + study.wrong.length : ''}
          </button>
        ))}
      </div>
      {['随机抽题', '模拟考', '综合组卷'].includes(mode) ? (
        <Build {...props} />
      ) : (
        <>
          <section className="panel">
            <ChapterSelect value={chapter} onChange={(ch) => go(mode, ch)} />
            <div className="line">
              <small>
                已答 {answered.length}/{qs.length} · {right} 题达标 · {percent}%{' '}
                {qs.length > 0 && answered.length === qs.length && right / qs.length >= 0.8 ? '已过关' : ''}
              </small>
              <button
                onClick={() => {
                  if (!confirm('重做当前组？错题收藏和学习统计会保留。')) return;
                  if (!wrong)
                    (fill ? study.setFill : study.setAnswers)((old) =>
                      Object.fromEntries(
                        Object.entries(old).filter(([id]) => !qs.some((q) => q.id === id)),
                      ),
                    );
                  const keep = (id: string) => !qs.some((q) => q.id === id);
                  edit((old) => Object.fromEntries(Object.entries(old).filter(([id]) => keep(id))));
                  set((old) => Object.fromEntries(Object.entries(old).filter(([id]) => keep(id))));
                  rate((old) => Object.fromEntries(Object.entries(old).filter(([id]) => keep(id))));
                  reveal((old) => old.filter(keep));
                }}
              >
                重做本组
              </button>
            </div>
          </section>
          {!qs.length && <p>这里还没有错题。选择、填空和自评未达标的大题都会收录。</p>}
          {qs.map((q, i) => {
            const id = q.id,
              locked = saved[id] !== undefined,
              value = locked ? saved[id] : (draft[id] ?? '');
            function submit(v: string) {
              if (locked) return;
              if (wrong) set((old) => ({ ...old, [id]: v }));
              if (!('prompt' in q)) study.mark(id, v, correct(q, v), !wrong);
            }
            const entry = study.wrong.find((w) => w.questionId === id);
            return (
              <div key={id}>
                <Question
                  q={q}
                  study={study}
                  index={i}
                  value={value}
                  locked={locked}
                  score={scores[id]}
                  rate={
                    scores[id] === undefined
                      ? (n) => {
                          rate((old) => ({ ...old, [id]: n }));
                          study.mark(id, value, n >= max(q) * 0.8);
                        }
                      : undefined
                  }
                  change={(v) => {
                    if ('type' in q && q.type === 'single_choice') submit(v);
                    else edit((old) => ({ ...old, [id]: v }));
                  }}
                />
                {wrong && entry && <small>累计错 {entry.wrongCount} 次</small>}
                {!locked && 'acceptedAnswers' in q && (
                  <>
                    <button
                      onClick={() =>
                        reveal(revealed.includes(id) ? revealed.filter((x) => x !== id) : [...revealed, id])
                      }
                    >
                      {revealed.includes(id) ? '收起答案' : '显示参考答案'}
                    </button>
                    {revealed.includes(id) && <b>　{q.answer}</b>}
                  </>
                )}
                {!locked && (!('options' in q) || q.type === 'multi_choice') && (
                  <button
                    className="wide primary"
                    disabled={!value.trim() && !('prompt' in q)}
                    onClick={() => submit(value || '未答')}
                  >
                    {value || !('prompt' in q) ? '核对答案' : '按口述自评'}
                  </button>
                )}
              </div>
            );
          })}
        </>
      )}
    </>
  );
}
