import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import {
  randomPaper,
  statsFor,
  bank,
  origins,
  labels,
  poolFor,
  sample,
  sources,
  type Session,
} from '../utils/exam';

interface Props {
  session: Session | null;
  onOpen: (s: Session) => void;
}

export function RandomSetup({ session, onOpen }: Props) {
  const [source, setSource] = useState('');
  const [type, setType] = useState('');
  const [limit, setLimit] = useState(10);
  const [group, setGroup] = useState('');
  const pool = poolFor(source, type, group);
  const count = Math.min(limit, pool.length);
  const counts = [...new Set([5, 10, 15, 20, 30, 50].map((n) => Math.min(n, pool.length)))];
  const done = session && statsFor(randomPaper(session.ids)!, session.answers).answered;
  const start = () => {
    if (session && !window.confirm('重新抽题会替换上次随机测试的题目和作答，固定试卷不受影响。继续吗？'))
      return;
    onOpen({ ids: sample(pool, count), answers: {}, submitted: false });
  };
  return (
    <section className="random-setup rounded-2xl mb-5 p-4 space-y-3">
      <div className="flex gap-2 items-center">
        <Shuffle size={18} />
        <h2 className="font-serif font-bold">随机抽题测试</h2>
        <span className="ml-auto text-xs">题库共 {bank.length} 题</span>
      </div>
      {session && (
        <button type="button" className="resume" onClick={() => onOpen(session)}>
          {session.submitted ? '查看上次答案与解析' : '继续上次测试'} · 已答 {done}/{session.ids.length}
        </button>
      )}
      <select
        className="w-full"
        aria-label="抽题来源"
        value={group}
        onChange={(e) => {
          setGroup(e.target.value);
          setSource('');
          setType('');
        }}
      >
        <option value="">全部题源</option>
        <option value="gx">广西中医药大学 · 全部 100 题</option>
        <option value="frequent">广西高频 · 两星及以上</option>
        <option value="practice">模拟卷与分篇练习</option>
        {origins.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <div className="grid grid-cols-2 gap-2">
        <select
          aria-label="抽题篇目"
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setType('');
          }}
        >
          <option value="">全部篇目与考点</option>
          {sources
            .filter((s) => poolFor(s, '', group).length)
            .map((s) => (
              <option key={s}>{s}</option>
            ))}
        </select>
        <select aria-label="抽题题型" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">混合题型</option>
          {Object.entries(labels)
            .filter(([k]) => poolFor(source, k, group).length)
            .map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-2 items-center text-sm">
        {counts.map((n) => (
          <button key={n} aria-pressed={count === n} className="count" onClick={() => setLimit(n)}>
            {n} 题
          </button>
        ))}
        <span className="ml-auto text-xs">可抽 {pool.length} 题</span>
      </div>
      <button className="exam-primary" disabled={!count} onClick={start}>
        {session ? '重新抽题' : '开始测试'} · {count} 题
      </button>
      <p className="text-xs leading-relaxed">
        同次测试不重复。交卷后逐题显示答案和解析，单选自动判分，主观题自行核对。
      </p>
    </section>
  );
}
