import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 2200);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, 2700);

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
        background: 'radial-gradient(circle at 38% 46%, #FFFFFF 0%, #FFFFFF 54%, #F4F0E6 100%)',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'scale(1.02)' : 'scale(1)',
        pointerEvents: exiting ? 'none' : 'auto',
      }}
    >
      {/* 极淡的水墨与朱砂气韵光晕 */}
      <div
        className="splash-ink-halo pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(58,95,95,0.16) 0%, transparent 70%)' }}
      />
      <div
        className="splash-ink-halo pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(184,59,42,0.12) 0%, transparent 70%)' }}
      />

      {/* 细雅书卷边线 */}
      <div
        className="pointer-events-none absolute inset-4 rounded-2xl"
        style={{ border: '1px solid rgba(58, 95, 95, 0.12)' }}
      />

      {/* 右上角跳过按钮 */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSkip();
        }}
        className="absolute top-[calc(env(safe-area-inset-top,0px)+1.5rem)] right-6 px-3 py-1 rounded-full text-xs font-sans tracking-wider z-10"
        style={{
          backgroundColor: 'rgba(44, 42, 41, 0.06)',
          color: '#6E665B',
        }}
      >
        跳过
      </button>

      {/* 主视觉区：左侧渐入主图 + 右侧竖排艺术字「医一时，务一世」 */}
      <div className="relative w-full max-w-sm px-6 flex items-center justify-center gap-4">
        {/* 渐入人像图（纯白底自然融入画布，底部轻柔羽化） */}
        <div className="splash-portrait-fade relative w-48 h-48 sm:w-52 sm:h-52 shrink-0 rounded-3xl overflow-hidden bg-white">
          <img
            src="./splash-art.png"
            alt="中医大学习"
            className="w-full h-full object-cover object-top"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, transparent 62%, rgba(255,255,255,0.88) 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
            style={{
              background: 'linear-gradient(to top, rgba(255,255,255,0.96), transparent)',
            }}
          />
        </div>

        {/* 细竖分割线 */}
        <div
          className="splash-line w-[1px] h-32 shrink-0"
          style={{
            background:
              'linear-gradient(to bottom, transparent, rgba(184,59,42,0.45), transparent)',
          }}
        />

        {/* 右侧竖排书法艺术字：医一时，务一世 */}
        <div className="flex items-start gap-2.5 shrink-0 py-1">
          <div
            className="splash-art-col flex flex-col items-center pt-5"
            style={{ animationDelay: '0.62s' }}
          >
            <span
              className="splash-art-cinnabar text-[28px] font-bold leading-none tracking-[0.26em]"
              style={{ writingMode: 'vertical-rl' }}
            >
              务一世
            </span>
            <span
              className="mt-2.5 inline-flex items-center justify-center w-5 h-5 rounded-[4px] text-[10px] font-serif font-bold leading-none"
              style={{
                backgroundColor: '#B83B2A',
                color: '#FAF7F0',
                boxShadow: '0 2px 6px rgba(184,59,42,0.28)',
              }}
            >
              医
            </span>
          </div>

          <div
            className="splash-art-col flex flex-col items-center"
            style={{ animationDelay: '0.36s' }}
          >
            <span
              className="splash-art-ink text-[28px] font-bold leading-none tracking-[0.26em]"
              style={{ writingMode: 'vertical-rl' }}
            >
              医一时
            </span>
            <span
              className="mt-1.5 text-sm font-serif"
              style={{ color: 'rgba(184, 59, 42, 0.55)' }}
            >
              ，
            </span>
          </div>
        </div>
      </div>

      {/* 应用名与副标渐入 */}
      <div className="splash-sub mt-9 flex flex-col items-center px-6">
        <h1
          className="font-serif text-[24px] font-bold tracking-[0.22em]"
          style={{ color: '#2C2A29' }}
        >
          中医大学习
        </h1>
        <div className="mt-2.5 flex items-center gap-3">
          <span className="w-6 h-[1px]" style={{ backgroundColor: 'rgba(58,95,95,0.32)' }} />
          <p className="text-xs tracking-[0.2em] font-medium" style={{ color: '#3A5F5F' }}>
            医古文精读 · 中医基础理论
          </p>
          <span className="w-6 h-[1px]" style={{ backgroundColor: 'rgba(58,95,95,0.32)' }} />
        </div>
      </div>

      {/* 底部轻量版本落款 */}
      <div
        className="splash-sub absolute bottom-[calc(env(safe-area-inset-bottom,0px)+2rem)] text-[11px] font-sans tracking-[0.18em]"
        style={{ color: '#9A9082' }}
      >
        离线双科精学 · 导图背诵 · 真题模考
      </div>
    </div>
  );
}
