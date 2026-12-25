import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { THEME_BACKDROP_IMAGE } from '../data/portfolioData';

interface PreloaderProps {
  readyToExit?: boolean;
  onExitStart?: () => void;
  onComplete: () => void;
}

const CYLINDER_ROWS: {
  items: string[];
  direction: 'left' | 'right';
  duration: string;
  rotateX: number;
  translateZ: number;
  opacity: number;
}[] = [
  {
    items: ['Python', 'JavaScript', 'HTML5', 'CSS3'],
    direction: 'left',
    duration: '18s',
    rotateX: 24,
    translateZ: -8,
    opacity: 0.78,
  },
  {
    items: ['Chrome MV3', 'Streamlit', 'Scikit-learn', 'pdfplumber'],
    direction: 'right',
    duration: '15s',
    rotateX: 8,
    translateZ: 34,
    opacity: 1,
  },
  {
    items: ['Git', 'GitHub', 'VS Code', 'pytest'],
    direction: 'left',
    duration: '16s',
    rotateX: -8,
    translateZ: 34,
    opacity: 1,
  },
  {
    items: ['DBMS', 'Operating Systems', 'Computer Networks', 'OOP'],
    direction: 'right',
    duration: '20s',
    rotateX: -24,
    translateZ: -8,
    opacity: 0.78,
  },
];

export const Preloader: React.FC<PreloaderProps> = ({
  readyToExit = true,
  onExitStart,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'welcome' | 'exit'>('loading');

  const readyRef = useRef(readyToExit);
  const onExitStartRef = useRef(onExitStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    readyRef.current = readyToExit;
  }, [readyToExit]);

  useEffect(() => {
    onExitStartRef.current = onExitStart;
    onCompleteRef.current = onComplete;
  }, [onExitStart, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const minDurationMs = prefersReduced ? 550 : 2100;
    const maxWaitMs = prefersReduced ? 1500 : 5000;
    const welcomeHoldMs = prefersReduced ? 120 : 420;
    const exitMs = prefersReduced ? 500 : 2560;
    const startTime = performance.now();

    let rafId = 0;
    let rafId2 = 0;
    let holdTimer = 0;
    let exitTimer = 0;
    let displayed = 0;
    let lastPct = -1;
    let cancelled = false;
    let finished = false;

    const beginExit = () => {
      if (cancelled || finished) return;
      finished = true;
      setProgress(100);
      setPhase('welcome');
      // Brief WELCOME beat matching reference video, then launch exact 2.5s smooth portal zoom
      holdTimer = window.setTimeout(() => {
        if (cancelled) return;
        rafId = requestAnimationFrame(() => {
          if (cancelled) return;
          rafId2 = requestAnimationFrame(() => {
            if (cancelled) return;
            setPhase('exit');
            onExitStartRef.current?.();
            exitTimer = window.setTimeout(() => {
              if (!cancelled) onCompleteRef.current();
            }, exitMs);
          });
        });
      }, welcomeHoldMs);
    };

    let lastNow = startTime;
    const tick = (now: number) => {
      if (cancelled || finished) return;
      const elapsed = now - startTime;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const t = Math.min(1, elapsed / minDurationMs);
      const baseTarget = (0.5 - Math.cos(t * Math.PI) / 2) * 100;
      const isSceneReady = readyRef.current || elapsed >= maxWaitMs;
      // Glide smoothly to 96% while WebGL compiles behind the curtain, then sweep straight through 100%
      const target = isSceneReady ? baseTarget : Math.min(96, baseTarget);
      const followSpeed = isSceneReady && t >= 1 ? 14 : 9;
      displayed += (target - displayed) * Math.min(1, dt * followSpeed);

      if (isSceneReady && t >= 1 && displayed >= 99.4) {
        beginExit();
        return;
      }

      const nextPct = Math.min(99, Math.round(displayed));
      if (nextPct !== lastPct) {
        lastPct = nextPct;
        setProgress(nextPct);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(rafId2);
      window.clearTimeout(holdTimer);
      window.clearTimeout(exitTimer);
    };
  }, []);

  const isExiting = phase === 'exit';

  return (
    <div
      className={`preloader-overlay-fade fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#000000] text-[#F5F3FF] ${
        isExiting ? 'preloader-overlay-fade--exit' : ''
      }`}
      role="status"
      aria-label="Loading portfolio"
      data-preloader-phase={phase}
      data-preloader-progress={progress}
    >
      {/* Subtle purple radial backdrop from uploaded theme image */}
      <img
        src={THEME_BACKDROP_IMAGE}
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ease-in-out ${
          isExiting ? 'opacity-0' : 'opacity-45'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.16),rgba(0,0,0,0.94)_72%)]"
      />

      {/* Minimal top strip */}
      <div
        className={`relative z-10 flex items-center justify-center px-6 sm:px-10 py-6 transition-opacity duration-[1100ms] ease-in-out ${
          isExiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#DDD6FE]/75">
          Shreeshail S Sangolge
        </span>
      </div>

      {/* Center 3D curved kinetic skill cylinder wall — stays full-scale and fades cleanly */}
      <div className="preloader-cylinder-stage relative z-10 flex flex-1 items-center justify-center overflow-hidden select-none">
        {/* Soft left/right edge fade masks for cylindrical wrap feel */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 z-20 w-24 sm:w-40 bg-gradient-to-r from-[#000000] via-[#000000]/65 to-transparent transition-opacity duration-[1200ms] ease-in-out ${
            isExiting ? 'opacity-0' : 'opacity-100'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-24 sm:w-40 bg-gradient-to-l from-[#000000] via-[#000000]/65 to-transparent transition-opacity duration-[1200ms] ease-in-out ${
            isExiting ? 'opacity-0' : 'opacity-100'
          }`}
        />

        <div
          className={`preloader-cylinder-drum flex w-full flex-col gap-2 sm:gap-3 lg:gap-4 ${
            isExiting ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {CYLINDER_ROWS.map((row, rowIdx) => {
            const loopItems = [...row.items, ...row.items];
            return (
              <div
                key={rowIdx}
                className="w-full overflow-hidden"
                style={{
                  transform: `rotateX(${row.rotateX}deg) translateZ(${row.translateZ}px)`,
                  opacity: row.opacity,
                }}
              >
                <div
                  className={`flex w-max items-center whitespace-nowrap ${
                    row.direction === 'left'
                      ? 'animate-marquee-left'
                      : 'animate-marquee-right'
                  }`}
                  style={
                    {
                      '--marquee-duration': row.duration,
                    } as React.CSSProperties
                  }
                >
                  {loopItems.map((skill, idx) => (
                    <span
                      key={`${rowIdx}-${idx}`}
                      className="inline-flex items-center gap-5 sm:gap-8 lg:gap-10 pr-5 sm:pr-8 lg:pr-10 font-display text-[clamp(2.5rem,7.2vw,6.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white"
                    >
                      <span>{skill}</span>
                      <ArrowRight
                        className="h-[0.72em] w-[0.72em] shrink-0 text-[#A855F7] drop-shadow-[0_0_16px_rgba(168,85,247,0.65)]"
                        strokeWidth={2.8}
                        aria-hidden="true"
                      />
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Center floating loading capsule pill in its own 2D overlay layer so 3D cylinder text never clips in front */}
      <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden">
        {/* Soft ambient purple outer glow */}
        <div
          aria-hidden="true"
          className={`preloader-pill-halo pointer-events-none absolute h-32 w-72 rounded-full bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.58)_0%,rgba(91,33,182,0.22)_44%,rgba(0,0,0,0)_76%)] ${
            isExiting ? 'preloader-pill-halo--exit' : ''
          }`}
        />

        {/* Borderless solid black capsule portal that zooms smoothly to fill viewport over 2.5s */}
        <div
          aria-hidden="true"
          data-testid="preloader-pill-portal"
          className={`preloader-pill-portal pointer-events-none absolute h-[60px] w-[264px] rounded-full bg-[#000000] ${
            isExiting ? 'preloader-pill-portal--exit' : ''
          }`}
        />

        {/* Crisp capsule rim sheen + shadow (fades out cleanly before scaling could thicken border) */}
        <div
          data-testid="preloader-pill"
          className={`preloader-pill-wrap relative inline-flex h-[60px] w-[264px] items-center justify-center rounded-full border border-[#A855F7]/55 bg-[#030107] shadow-[0_0_46px_rgba(124,58,237,0.45),inset_0_1px_0_rgba(196,181,253,0.45)] ${
            isExiting ? 'preloader-pill-wrap--exit' : ''
          }`}
        >
          {/* Subtle glowing purple rim sweep along the top edge matching the reference video */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px left-6 right-6 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#A855F7] to-transparent opacity-90"
          />
          <div
            className={`preloader-pill-content inline-flex items-center justify-center gap-3 ${
              isExiting ? 'preloader-pill-content--exit' : ''
            }`}
          >
            {phase === 'welcome' || isExiting ? (
              <>
                <span
                  className="pill-cursor-blink h-3.5 w-2 rounded-[1px] bg-[#E9D5FF] shadow-[0_0_10px_rgba(192,132,252,0.85)]"
                  aria-hidden="true"
                />
                <span className="font-mono text-sm font-semibold uppercase tracking-[0.22em] text-[#FFFFFF]">
                  Welcome
                </span>
              </>
            ) : (
              <>
                <span className="font-mono text-sm font-semibold uppercase tracking-[0.22em] text-[#F5F3FF]">
                  Loading
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-[#E9D5FF]">
                  <span>{progress}%</span>
                  <span
                    className="pill-cursor-blink h-3.5 w-2 rounded-[1px] bg-[#F5F3FF] shadow-[0_0_10px_rgba(192,132,252,0.7)]"
                    aria-hidden="true"
                  />
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom sleek hairline progress bar (GPU scaleX for stutter-free motion) */}
      <div
        className={`relative z-10 px-6 sm:px-10 py-6 space-y-2.5 transition-opacity duration-[1100ms] ease-in-out ${
          isExiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-[#B8AAD1]">
          <span>
            {progress >= 100 ? 'Ready — Entering Portfolio' : 'Initializing 3D Experience'}
          </span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#1C0B36]">
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[#5B21B6] via-[#A855F7] to-[#F5F3FF] will-change-transform"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
};
