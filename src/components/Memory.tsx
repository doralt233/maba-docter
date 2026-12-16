import { outlines } from '../data/readingMap';
import { useState, useEffect, useRef } from 'react';
import { cards, chapters, delays, intervals, shuffle, useStored, type Study } from '../utils/study';
import { ARTICLES } from '../data/articles';
import { ARTICLE_TRANSLATIONS } from '../data/translations';
import { loadVocab } from '../utils/storage';
import { RecallHints } from './SelfReview';
import { ChapterSelect } from './Practice';
import { Backup } from './StudyBackup';

type Flash = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  type: string;
  tip?: string;
};
type Node = {
  title: string;
  gloss?: string[];
  body: string;
  terms: string[];
  tip?: string;
  action?: () => void;
};
export function Tree({ title, nodes, intro }: { title: string; nodes: Node[]; intro: string }) {
  const [hide, mask] = useState(false);
  const [opened, expand] = useState<number[]>([0]);
  const [seen, see] = useState<string[]>([]);
  const [term, focus] = useState('');
  return (
    <div className="map">
      <div className="line">
        <button onClick={() => expand(opened.length === nodes.length ? [] : nodes.map((_, i) => i))}>
          {opened.length === nodes.length ? '全部收起' : '展开全部'}
        </button>
        <button
          aria-pressed={hide}
          onClick={() => {
            mask(!hide);
            see([]);
          }}
        >
          {hide ? '显示全部' : '遮住关键词'}
        </button>
      </div>
      <h2>{title}</h2>
      <p>{intro}</p>
      <div className="trunk">
        {nodes.map((n, i) => {
          const open = opened.includes(i);
          return (
            <div key={i} className="branch">
              <button
                aria-expanded={open}
                onClick={() => expand(open ? opened.filter((x) => x !== i) : [...opened, i])}
              >
                {open ? '−' : '＋'}　{n.title}
              </button>
              {open && (
                <div className="leaves">
                  <div className="row">
                    {n.terms.map((t, j) => {
                      const k = i + '-' + j;
                      return (
                        <button
                          key={j}
                          onClick={() => {
                            if (!hide) focus(term === k ? '' : k);
                            else see(seen.includes(k) ? seen.filter((x) => x !== k) : [...seen, k]);
                          }}
                        >
                          {hide && !seen.includes(k) ? '回想 ' + (j + 1) : t}
                        </button>
                      );
                    })}
                  </div>
                  {!hide && n.gloss && term.startsWith(i + '-') && (
                    <p>{n.gloss[Number(term.split('-')[1])]}</p>
                  )}
                  <details>
                    <summary>展开原文与说明</summary>
                    <p>{n.body}</p>
                    {n.tip && <p>{n.tip}</p>}
                  </details>
                  {n.action && <button onClick={n.action}>定位到精讲 →</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
export function ChapterMap({
  ch,
  locate,
}: {
  ch: (typeof chapters)[number];
  locate: (id: string) => void;
}) {
  return (
    <Tree
      key={ch.id}
      title={ch.shortTitle}
      intro={ch.summary}
      nodes={ch.points.map((pt) => ({
        title: pt.title,
        terms: [...pt.body.matchAll(/\{\{(.*?)\}\}/g)].map((x) => x[1]),
        body: pt.body.replace(/[{}]/g, ''),
        tip: pt.examTip,
        action: () => locate(pt.id),
      }))}
    />
  );
}
function Deck({
  items,
  due,
  rate,
  known,
  initial = '',
  dueOnly = false,
}: {
  items: Flash[];
  due: Record<string, number>;
  rate: (id: string, n: number) => void;
  known: (id: string) => boolean;
  initial?: string;
  dueOnly?: boolean;
}) {
  const [filter, choose] = useState(dueOnly ? '到期' : '全部');
  const [seen, setSeen] = useState<string[]>([]);
  const [order, setOrder] = useState<string[]>(() =>
    [...items]
      .sort(
        (a, b) =>
          Number(b.id === initial) - Number(a.id === initial) ||
          Number(known(a.id)) - Number(known(b.id)) ||
          (due[a.id] || 0) - (due[b.id] || 0),
      )
      .map((c) => c.id),
  );
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  const ready = items.filter((c) => due[c.id] && due[c.id] <= now);
  const pool =
    filter === '到期' ? ready : filter === '仅背未会' ? items.filter((c) => !known(c.id)) : items;
  const remaining = order.filter(
    (id) => pool.some((c) => c.id === id) && (!seen.includes(id) || filter === '到期'),
  );
  const current = pool.find((c) => c.id === remaining[0]);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="stack">
      <div className="row">
        {['全部', '仅背未会', '到期'].map((t) => (
          <button
            key={t}
            aria-pressed={filter === t}
            onClick={() => {
              choose(t);
              setSeen([]);
            }}
          >
            {t}
            {t === '到期' ? ' ' + ready.length : ''}
          </button>
        ))}
        <button
          onClick={() => {
            setOrder(shuffle(order));
            setSeen([]);
          }}
        >
          洗牌
        </button>
      </div>
      <small>
        已掌握 {items.filter((c) => known(c.id)).length}/{items.length} · 本轮剩余 {remaining.length} 张
      </small>
      {current ? (
        <Card
          key={filter + current.id}
          card={current}
          next={(n) => {
            rate(current.id, n);
            setSeen([...seen, current.id]);
            requestAnimationFrame(() => ref.current?.scrollIntoView({ block: 'start' }));
          }}
        />
      ) : (
        <div className="panel">
          <h3>{pool.length ? '本轮已完成' : '当前没有待背卡片'}</h3>
          <button
            onClick={() => {
              choose('全部');
              setSeen([]);
            }}
          >
            再背一轮
          </button>
        </div>
      )}
    </div>
  );
}
function Card({ card, next }: { card: Flash; next: (n: number) => void }) {
  const [text, write] = useState(''),
    [flip, reveal] = useState(false),
    [hints, hint] = useState(0);
  return (
    <article className="panel memory-card">
      <small>{card.type}</small>
      <h2>{card.question}</h2>
      <textarea
        rows={3}
        readOnly={flip}
        value={text}
        onChange={(e) => write(e.target.value)}
        placeholder="先默背，也可以写下自己的答案"
      />
      {!flip ? (
        <>
          {hints > 0 && (
            <p>
              {card.keywords.slice(0, hints).join(' · ') ||
                card.answer.slice(0, Math.min(hints * 2, Math.max(1, card.answer.length - 1))) + '…'}
            </p>
          )}
          <div className="line">
            <button onClick={() => hint(hints + 1)}>给点提示</button>
            <button className="primary" onClick={() => reveal(true)}>
              翻面核对
            </button>
          </div>
        </>
      ) : (
        <>
          <RecallHints points={[card.answer]} value={text} keywords={card.keywords} />
          <p>{card.answer}</p>
          <small>{card.tip}</small>
          <small>按掌握程度安排下次复习</small>
          <div className="grades">
            {intervals.map(([name], i) => (
              <button aria-label={name} key={name} onClick={() => next(i)}>
                {name}
                <small>{delays[i]}</small>
              </button>
            ))}
          </div>
        </>
      )}
    </article>
  );
}
export function StudyCards({ study, chapter, target }: { study: Study; chapter: string; target: string }) {
  const [ch, select] = useState(chapter),
    [type, kind] = useState('');
  const deck = cards.filter((c) => (!ch || ch === c.chapterId) && (!type || type === c.type));
  return (
    <>
      <h2>大题闪卡</h2>
      <ChapterSelect value={ch} onChange={select} />
      <div className="row">
        {['', '名词解释', '简答题', '论述要点'].map((t) => (
          <button key={t} aria-pressed={t === type} onClick={() => kind(t)}>
            {t || '全部题型'}
          </button>
        ))}
      </div>
      <Deck
        key={ch + type}
        items={deck}
        due={study.due}
        rate={study.rate}
        known={(id) => study.mastery[id] === 'known'}
        initial={target}
        dueOnly={target === 'due'}
      />
    </>
  );
}
export function Classics({ initial }: { initial: string }) {
  const [mode, set] = useState(''),
    [id, select] = useState(initial);
  const [times, save] = useStored<Record<string, number>>('classic_due', {});
  const [levels, rate] = useStored<Record<string, number>>('classic_levels', {});
  const a = ARTICLES.find((x) => x.id === id) ?? ARTICLES[0];
  const tr = ARTICLE_TRANSLATIONS[a.id];
  const nodes = a.paragraphs.map((p, i) => ({
    title: '第 ' + (i + 1) + ' 段 · ' + outlines[a.id][i],
    body: p.segments.map((s) => s.sc).join(''),
    terms: p.segments.filter((s) => s.annotation).map((s) => s.sc),
    gloss: p.segments
      .filter((s) => s.annotation)
      .map((s) => s.sc + ' · ' + s.annotation!.pinyin + '　' + s.annotation!.meaning),
    tip: tr[p.id]?.map((x) => x.zh).join(''),
  }));
  const words = a.paragraphs.flatMap((p) =>
    p.segments
      .filter((s) => s.annotation)
      .map((s) => ({
        id: a.id + ':' + p.id + ':' + s.id,
        type: '字词 · ' + a.titleSc,
        question: s.sc,
        answer: s.annotation!.meaning,
        tip:
          s.annotation!.pinyin +
          ' ' +
          (s.annotation!.detail ?? '') +
          '｜' +
          p.segments.map((x) => x.sc).join(''),
        keywords: [],
      })),
  );
  const lines = a.paragraphs.flatMap((p) =>
    (tr[p.id] || []).map((s, i) => ({
      id: a.id + '/line/' + p.id + '/' + i,
      type: '今译 · ' + a.titleSc,
      question: s.src,
      answer: s.zh,
      keywords: [],
    })),
  );
  const items =
    mode === '生词本'
      ? loadVocab().map((v) => ({
          id: v.key,
          question: v.sc,
          type: v.articleTitleSc,
          answer: v.annotation.meaning,
          tip: v.annotation.pinyin + ' · ' + v.contextSc,
          keywords: [],
        }))
      : mode === '字词闪卡'
        ? words
        : lines;
  const tabs = ['篇章导图', '字词闪卡', '译句默写', '生词本'];
  const review = [...words, ...lines].filter((x) => times[x.id] && times[x.id] <= Date.now()).length;
  return (
    <div className="study mb-4">
      <button className="wide primary" onClick={() => set(tabs[0])}>
        篇章导图 · 字词与译句复习
      </button>
      {mode && (
        <div className="study-overlay" role="dialog" aria-label="篇章复习">
          <div className="stack">
            <div className="line">
              <button data-zback onClick={() => set('')}>
                返回目录
              </button>
              <b>医古文 · 复习</b>
            </div>
            <div className="two">
              {tabs.map((t) => (
                <button key={t} aria-pressed={mode === t} onClick={() => set(t)}>
                  {t}
                </button>
              ))}
            </div>
            {mode !== '生词本' && (
              <select aria-label="选择篇目" value={a.id} onChange={(e) => select(e.target.value)}>
                {ARTICLES.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.titleSc}
                  </option>
                ))}
              </select>
            )}
            {mode === tabs[0] ? (
              <>
                <small>
                  本篇 {words.length} 个重点词 · {lines.length} 组译句 · {review} 张到期
                </small>
                <Tree
                  key={a.id}
                  title={a.titleSc}
                  intro={a.intro + '　点词查看拼音与释义。'}
                  nodes={nodes}
                />
              </>
            ) : (
              <Deck
                key={a.id + mode}
                items={items}
                due={times}
                known={(k) => levels[k] >= 3}
                rate={(k, n) => {
                  save({ ...times, [k]: Date.now() + intervals[n][1] * 60000 });
                  rate({ ...levels, [k]: n });
                }}
              />
            )}
            <Backup />
          </div>
        </div>
      )}
    </div>
  );
}
