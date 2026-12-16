import { useEffect, useState, useRef } from 'react';
import { byId, correct, label, max, promptOf, chapters, type Item, type Study } from '../utils/study';
import { toggleZhongjiWrong } from '../utils/zhongjiStorage';
import { RecallHints, ScoreButtons } from './SelfReview';

export function Question({
  q,
  index,
  value = '',
  order,
  locked,
  change,
  score,
  rate,
  study,
  extra,
}: {
  q: Item;
  index: number;
  value?: string;
  order?: string;
  locked: boolean;
  change: (val: string) => void;
  score?: number;
  rate?: (n: number) => void;
  study?: Study;
  extra?: React.ReactNode;
}) {
  const id = q.id;
  const opts =
    'options' in q
      ? (order || q.options.map((o) => o.key).join(''))
          .split('')
          .map((k) => q.options.find((o) => o.key === k)!)
      : [];
  const keys = (val: string) => opts.map((o, i) => (val.includes(o.key) ? 'ABCDE'[i] : '')).join('');
  const ok = correct(q, value);
  const wrong = study?.wrong.find((w) => w.questionId === id);
  return (
    <article className="panel question" id={'item-' + id}>
      <div className="line">
        <small>
          {index + 1} · {chapters.find((c) => c.id === q.chapterId)?.shortTitle} · {label(q)} · {max(q)} 分
        </small>
        {extra}
        {study && (
          <button onClick={() => study.setWrong((old) => toggleZhongjiWrong(old, id))}>
            {wrong ? '移出错题' : '加错题'}
          </button>
        )}
      </div>
      <h3>{promptOf(q)}</h3>
      {'options' in q ? (
        opts.map((o, i) => (
          <button
            key={o.key}
            disabled={locked}
            aria-pressed={value.includes(o.key)}
            className={
              'option ' +
              (locked ? (q.answer.includes(o.key) ? 'yes' : value.includes(o.key) ? 'no' : '') : '')
            }
            onClick={() =>
              change(
                q.type === 'single_choice'
                  ? o.key
                  : value.includes(o.key)
                    ? value.replace(o.key, '')
                    : (value + o.key).split('').sort().join(''),
              )
            }
          >
            {'ABCDE'[i]}.　{o.text}
          </button>
        ))
      ) : 'prompt' in q ? (
        <textarea
          disabled={locked}
          rows={4}
          value={value}
          placeholder="默写答案或先口述"
          onChange={(e) => change(e.target.value)}
        />
      ) : (
        <input
          disabled={locked}
          value={value}
          placeholder="请输入填空答案"
          onChange={(e) => change(e.target.value)}
        />
      )}
      {locked &&
        ('prompt' in q ? (
          <div className="review">
            <RecallHints value={value} points={q.keyPoints} />
            {q.keyPoints.map((p, i) => (
              <p key={i}>
                {i + 1}. {p}
              </p>
            ))}
            <small>{q.scoringRule}</small>
            {rate ? (
              <ScoreButtons max={q.maxScore} score={score} onChange={rate} />
            ) : (
              <b>
                自评 {score ?? 0} / {max(q)}
              </b>
            )}
          </div>
        ) : (
          <div className="review">
            <b className={ok ? 'yes' : 'no'}>
              {ok ? '回答正确' : value ? '需要复习' : '未答'} · 正确答案{'　'}
              {opts.length ? keys(q.answer) : q.answer}
            </b>
            {'analysis' in q ? <p>{q.analysis}</p> : <p>{q.stem.replace('____', q.answer)}</p>}
          </div>
        ))}
      <details>
        <summary>{'source' in q ? q.source : '按章测试原题'} · 查看出处</summary>
        <small>
          {'source' in q && q.source === '校内资料改编'
            ? '中医基础理论试题及答案、重点整理等复习资料，未核实考试年份。'
            : '《09 习题册 · 按章测试》' +
              chapters.find((ch) => ch.id === q.chapterId)?.title +
              ' · ' +
              label(q) +
              ' ' +
              id.match(/\d+$/)?.[0]}
        </small>
      </details>
    </article>
  );
}
export function ZhongjiMockExam({
  study,
  random,
  close,
}: {
  study: Study;
  random: boolean;
  close: () => void;
}) {
  const s = (random ? study.random : study.draft)!;
  const set = random ? study.setRandom : study.setDraft;
  const scroll = useRef<HTMLDivElement>(null);
  const [now, tick] = useState(Date.now);
  const [sheet, show] = useState(false);
  const qs = s.ids.map((id) => byId.get(id)!);
  const left = Math.max(0, Math.ceil((s.end - now) / 1000));
  const expired = !!s.end && left === 0;
  const done = s.submitted || expired;
  const count = qs.filter((q) => s.values[q.id]?.trim()).length;
  const judged = qs.filter((q) => s.checked.includes(q.id));
  const right = judged.filter((q) => correct(q, s.values[q.id])).length;
  const scores = Object.fromEntries(
    qs.map((q) => [q.id, 'prompt' in q ? (s.scores[q.id] ?? 0) : correct(q, s.values[q.id]) ? max(q) : 0]),
  );
  const total = qs.reduce((n, q) => n + max(q), 0);
  const sum = Object.values(scores).reduce((a, b) => a + b, 0);
  const pending = qs.filter((q) => 'prompt' in q && s.scores[q.id] === undefined);
  function submit() {
    if (s.submitted) return;
    if (random)
      for (const q of qs)
        if (!s.checked.includes(q.id) && s.values[q.id])
          study.mark(q.id, s.values[q.id], correct(q, s.values[q.id]));
    set({ ...s, submitted: true });
    show(false);
    scroll.current?.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!s.end || s.submitted) return;
    const run = () => tick(Date.now());
    const t = setInterval(run, 1000);
    document.addEventListener('visibilitychange', run);
    window.addEventListener('focus', run);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', run);
      window.removeEventListener('focus', run);
    };
  }, [s.end, s.submitted]);
  useEffect(() => {
    if (expired && !s.submitted) submit();
  }, [expired, s.submitted]);
  function leave() {
    if (sheet) {
      show(false);
      return;
    }
    if (done || confirm('作答会自动保存，限时考试继续计时。暂时离开？')) close();
  }
  function jump(id: string) {
    show(false);
    requestAnimationFrame(() => document.getElementById('item-' + id)?.scrollIntoView({ block: 'start' }));
  }
  function save() {
    if (s.saved || !s.submitted) return;
    if (pending.length) {
      jump(pending[0].id);
      return;
    }
    if (!confirm('确认保存 ' + sum + ' 分？保存后本次评分将锁定。')) return;
    study.finish(s, scores);
    set({ ...s, saved: true });
    scroll.current?.scrollTo(0, 0);
  }
  return (
    <div className="study exam-room">
      <header className="line">
        <button data-zback onClick={leave}>
          返回
        </button>
        <b>{s.title}</b>
        <strong className={s.end && left < 300 ? 'no' : ''}>
          {done
            ? '已交卷'
            : s.end
              ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
              : '不限时'}
        </strong>
      </header>
      {!done && s.end > 0 && left <= 300 && (
        <div className="no text-center" role="status">
          {left <= 60 ? '最后 1 分钟' : '剩余不足 5 分钟'}，到时自动交卷
        </div>
      )}
      {!done && s.instant && judged.length > 0 && (
        <small className="text-center">
          已核对 {judged.length} 题 · 答对 {right} 题 · 正确率 {Math.round((100 * right) / judged.length)}%
        </small>
      )}
      <div ref={scroll} className="study-scroll">
        <div className="stack">
          {done && (
            <section className="panel">
              <small>
                {expired ? '时间到 · ' : ''}
                {pending.length
                  ? '还有 ' + pending.length + ' 道主观题待评'
                  : sum / total >= 0.8
                    ? '已过关'
                    : sum / total >= 0.6
                      ? '需巩固'
                      : '建议重读'}
              </small>
              <h2>
                {pending.length ? '当前得分' : '本次总分'}　{sum} / {total}
              </h2>
              <p>
                得分率 {Math.round((100 * sum) / total)}% · 答对或满分{' '}
                {qs.filter((q) => scores[q.id] === max(q)).length} / {qs.length} 题
              </p>
              {chapters.map((ch) => {
                const part = qs.filter((q) => q.chapterId === ch.id);
                return part.length ? (
                  <button
                    className="chip"
                    key={ch.id}
                    onClick={() => jump((part.find((q) => scores[q.id] !== max(q)) || part[0]).id)}
                  >
                    {ch.shortTitle} {part.reduce((n, q) => n + scores[q.id], 0)}/
                    {part.reduce((n, q) => n + max(q), 0)}
                  </button>
                ) : null;
              })}
              {!random && (
                <p>
                  {s.saved
                    ? '成绩已保存 · 低于八成的题已加入错题本'
                    : '请对照采分点自评，保存后统计成绩与错题。'}
                </p>
              )}
            </section>
          )}
          {qs.map((q, i) => {
            const id = q.id,
              locked = done || s.checked.includes(id),
              flag = s.flags.includes(id);
            return (
              <div key={id}>
                <Question
                  index={i}
                  q={q}
                  value={s.values[id]}
                  order={s.order[id]}
                  locked={locked}
                  score={s.scores[id]}
                  rate={s.saved ? undefined : (n) => set({ ...s, scores: { ...s.scores, [id]: n } })}
                  extra={
                    !done && (
                      <button
                        aria-pressed={flag}
                        onClick={() =>
                          set({ ...s, flags: flag ? s.flags.filter((k) => k !== id) : [...s.flags, id] })
                        }
                      >
                        {flag ? '★ 已标记' : '☆ 标记'}
                      </button>
                    )
                  }
                  change={(v) => {
                    if (s.end && Date.now() >= s.end) {
                      tick(Date.now());
                      return;
                    }
                    set({ ...s, values: { ...s.values, [id]: v } });
                  }}
                />
                {s.instant && !locked && (
                  <button
                    className="primary wide"
                    disabled={!s.values[id]}
                    onClick={() => {
                      study.mark(id, s.values[id], correct(q, s.values[id]));
                      set({ ...s, checked: [...s.checked, id] });
                    }}
                  >
                    核对本题
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {sheet && (
        <div className="sheet">
          <div className="line">
            <b>答题卡 · ★ 标记　空白未答</b>
            <button onClick={() => show(false)}>关闭</button>
          </div>
          <div className="numbers">
            {qs.map((q, i) => (
              <button
                key={q.id}
                aria-pressed={!!s.values[q.id]?.trim()}
                className={done && scores[q.id] < max(q) ? 'no' : ''}
                onClick={() => jump(q.id)}
              >
                {s.flags.includes(q.id) ? '★' : ''}
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
      <footer className="line">
        <button onClick={() => show(!sheet)}>
          答题卡 {count}/{qs.length}
        </button>
        {!done ? (
          <button
            className="primary"
            onClick={() => {
              if (confirm(qs.length - count + ' 题未答，' + s.flags.length + ' 题标记。确认交卷？'))
                submit();
            }}
          >
            交卷判分
          </button>
        ) : random || s.saved ? (
          <button className="primary" onClick={close}>
            完成复盘
          </button>
        ) : (
          <button className="primary" onClick={save}>
            {pending.length ? '去自评 · ' + pending.length : '保存成绩'}
          </button>
        )}
      </footer>
    </div>
  );
}
