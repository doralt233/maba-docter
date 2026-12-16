import { useMemo } from 'react';
import { normalizeFillText } from '../utils/zhongjiSearch';

// Only show literal overlaps. Neither a synonym nor missing punctuation implies a lost point.
export function RecallHints({
  value,
  points,
  keywords,
}: {
  value: string;
  points: string[];
  keywords?: string[];
}) {
  const norm = normalizeFillText(value.replace(/^(译文|答案|参考答案)[：:]?/, '').trim());
  const hits = useMemo(() => {
    const out: string[] = [];
    for (const phrase of points
      .map((x) => x.replace(/^(译文|答案|参考答案)[：:]/, ''))
      .join('。')
      .match(/[\u3400-\u9fff]{2,}/g) || []) {
      for (let i = 0; i < phrase.length; i++) {
        for (let n = Math.min(12, phrase.length - i); n >= 2; n--) {
          const part = phrase.slice(i, i + n);
          if (norm.includes(part)) {
            if (!out.some((x) => x.includes(part))) out.push(part);
            i += n - 1;
            break;
          }
        }
        if (out.length >= 10) return out;
      }
    }
    return out;
  }, [norm, points]);
  return (
    <div className="recall-hints">
      {keywords?.length ? (
        <>
          <b>逐项回想 · 绿色为原文命中</b>
          <div>
            {keywords
              .flatMap((x) => x.split('/'))
              .map((x, i) => (
                <span key={i} className={norm.includes(normalizeFillText(x)) ? 'met' : ''}>
                  {x}
                </span>
              ))}
          </div>
        </>
      ) : null}
      {norm ? (
        <>
          <b>与参考答案相同的片段</b>
          <div>
            {hits.length
              ? hits.map((x) => (
                  <span key={x} className="met">
                    {x}
                  </span>
                ))
              : '暂无连续相同的词句'}
          </div>
        </>
      ) : (
        <b>未输入文字，可按口述内容自评</b>
      )}
      <small>只提示字面重合，请核对语意、遗漏和顺序。同义表达也可以得分。</small>
    </div>
  );
}
export function ScoreButtons({
  score,
  max,
  onChange,
}: {
  score?: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="self-score">
      <b>
        我的自评　{score ?? '—'} / {max} 分
      </b>
      <div>
        {Array.from({ length: max + 1 }, (_, i) => (
          <button type="button" key={i} aria-pressed={score === i} onClick={() => onChange(i)}>
            {i}
          </button>
        ))}
      </div>
    </div>
  );
}
