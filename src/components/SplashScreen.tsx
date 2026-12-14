import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const TITLE_CHARS = ['醫', '古', '文', '精', '讀'];

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 2050);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, 2550);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onFinish, 320);
  };

  return (
    <div
      onClick={handleSkip}
      role="presentation"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center select-none overflow-hidden transition-all duration-500 ease-out"
      style={{
        background: 'radial-gradient(circle at 50% 38%, #FFFDF8 0%, #FAF7F0 55%, #EFE6D5 100%)',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'scale(1.03)' : 'scale(1)',
        pointerEvents: exiting ? 'none' : 'auto',
      }}
    >
      {/* 右上与左下极淡的水墨晕染光环 */}
      <div
        className="splash-ink-halo pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(58,95,95,0.22) 0%, transparent 70%)' }}
      />
      <div
        className="splash-ink-halo pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(184,59,42,0.16) 0%, transparent 70%)' }}
      />

      {/* 古籍四周边线装饰 */}
      <div
        className="pointer-events-none absolute inset-4 rounded-2xl"
        style={{ border: '1px solid rgba(184, 59, 42, 0.14)' }}
      />

      {/* 右上角轻量跳过按钮 */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSkip();
        }}
        className="absolute top-[calc(env(safe-area-inset-top,0px)+1.5rem)] right-6 px-3 py-1 rounded-full text-xs font-sans tracking-wider"
        style={{
          backgroundColor: 'rgba(44, 42, 41, 0.06)',
          color: '#6E665B',
        }}
      >
        跳过
      </button>

      {/* 主体视觉：古风印章图标 + 竖线 + 逐字浮现书题 */}
      <div className="relative flex flex-col items-center px-6">
        <div
          className="splash-seal w-28 h-28 rounded-[26px] overflow-hidden shadow-xl"
          style={{
            border: '1px solid rgba(184, 59, 42, 0.22)',
            boxShadow: '0 14px 36px -10px rgba(184, 59, 42, 0.22)',
          }}
        >
          <img
            src="./app-icon.png"
            alt="医古文精读"
            className="w-full h-full object-cover"
          />
        </div>

        {/* 细朱红竖线 */}
        <div
          className="splash-line w-[1.5px] h-8 my-5"
          style={{
            background: 'linear-gradient(to bottom, #B83B2A, rgba(184,59,42,0.15))',
          }}
        />

        {/* 典雅书题逐字浮现 */}
        <h1
          className="flex items-center gap-2.5 text-[28px] font-bold tracking-[0.18em]"
          style={{ color: '#2C2A29' }}
        >
          {TITLE_CHARS.map((ch, idx) => (
            <span
              key={ch}
              className="splash-char inline-block"
              style={{ animationDelay: `${0.42 + idx * 0.09}s` }}
            >
              {ch}
            </span>
          ))}
        </h1>

        {/* 副题与卷轴分隔 */}
        <div className="splash-sub mt-4 flex flex-col items-center">
          <div className="flex items-center gap-3">
            <span className="w-6 h-[1px]" style={{ backgroundColor: 'rgba(58,95,95,0.35)' }} />
            <p className="text-xs tracking-[0.28em] font-medium" style={{ color: '#3A5F5F' }}>
              博極醫源 · 精勤不倦
            </p>
            <span className="w-6 h-[1px]" style={{ backgroundColor: 'rgba(58,95,95,0.35)' }} />
          </div>
        </div>
      </div>

      {/* 底部典藏落款 */}
      <div
        className="splash-sub absolute bottom-[calc(env(safe-area-inset-bottom,0px)+2.25rem)] text-[11px] font-sans tracking-[0.2em]"
        style={{ color: '#9A9082' }}
      >
        離線經典六篇 · 簡繁對照 · 劃詞譯注
      </div>
    </div>
  );
}
