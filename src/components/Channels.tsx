import { useState } from 'react';
import { meridians } from '../data/zhongji/meridians';
export function Channels() {
  const [i, pick] = useState(0),
    [hide, mask] = useState(false);
  return (
    <div className="study stack">
      <div className="line">
        <b>十二经脉 · 顺序与表里</b>
        <button aria-pressed={hide} onClick={() => mask(!hide)}>
          {hide ? '显示经名' : '遮名回想'}
        </button>
      </div>
      <small>每行两经互为表里，按序号相接，最后回到肺经。</small>
      <div className="two">
        {meridians.map((m, j) => (
          <button key={m} aria-pressed={i === j} onClick={() => pick(j)}>
            {j + 1} {hide && j !== i ? '？' : m}
          </button>
        ))}
      </div>
      <p>
        {meridians[i]} · {['从胸走手', '从手走头', '从头走足', '从足走腹'][i % 4]}
        <br />
        {hide ? '试说出表里经和下一经' : '表里经为' + meridians[i ^ 1] + '，接' + meridians[(i + 1) % 12]}
      </p>
      <div className="two">
        <button onClick={() => pick(i ^ 1)}>看表里经</button>
        <button onClick={() => pick((i + 1) % 12)}>下一经 →</button>
      </div>
    </div>
  );
}
