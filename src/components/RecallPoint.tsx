import { useState } from 'react';
import { normalizeFillText } from '../utils/zhongjiSearch';
import { recall } from '../data/zhongji/recall';
import type { ZhongjiNotePoint } from '../types/zhongji';

export function RecallPoint({ point, ch, index }: { point: ZhongjiNotePoint; ch: number; index: number }) {
  const [value, write] = useState(''),
    [check, show] = useState(false);
  const keys = [...new Set([...point.body.matchAll(/\{\{(.*?)\}\}/g)].map((m) => m[1]))];
  const hit = keys.filter((k) => normalizeFillText(value).includes(normalizeFillText(k)));
  return (
    <details className="study">
      <summary>换个说法想一想 · 默写自测</summary>
      <p>{recall[ch][index]}</p>
      <textarea
        placeholder="先遮住上文，写出记住的关键词"
        value={value}
        onChange={(e) => {
          write(e.target.value);
          show(false);
        }}
      />
      <button onClick={() => show(!check)}>{check ? '收起提示' : '核对关键词'}</button>
      {check && (
        <div className="recall-hints">
          字面命中 {hit.length}/{keys.length}，同义表达请自己核对。
          <div>
            {keys.map((k) => (
              <span key={k} className={hit.includes(k) ? 'met' : ''}>
                {k}
              </span>
            ))}
          </div>
        </div>
      )}
    </details>
  );
}
