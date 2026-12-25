import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type TimelineEntry } from '../data/portfolioData';
import { SideReveal } from './SideReveal';

gsap.registerPlugin(ScrollTrigger);

interface SparkTimelineProps {
  entries: TimelineEntry[];
}

export const SparkTimeline: React.FC<SparkTimelineProps> = ({ entries }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0.06);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 72%',
      end: 'bottom 68%',
      scrub: 0.45,
      onUpdate: (self) => {
        setProgress(Math.max(0.02, Math.min(1, self.progress)));
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  const pct = Math.round(progress * 100);

  return (
    <div ref={containerRef} className="relative mx-auto max-w-5xl pt-4">
      {/* Subtle unlit background track */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-[#2A1250]/80 rounded-full"
      />
      {/* Mobile left track */}
      <div
        aria-hidden="true"
        className="md:hidden absolute left-4 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-[#2A1250]/80 rounded-full"
      />

      {/* Glowing active violet->lavender spine growing downward on scroll */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute left-1/2 top-0 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#6D28D9] via-[#A855F7] to-[#F5F3FF] shadow-[0_0_16px_rgba(168,85,247,0.85)] transition-[height] duration-75"
        style={{ height: `${pct}%` }}
      />
      <div
        aria-hidden="true"
        className="md:hidden absolute left-4 top-0 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#6D28D9] via-[#A855F7] to-[#F5F3FF] shadow-[0_0_16px_rgba(168,85,247,0.85)] transition-[height] duration-75"
        style={{ height: `${pct}%` }}
      />

      {/* Leading glowing spark / flare orb sliding along the spine */}
      <div
        aria-hidden="true"
        className="spark-orb-pulse pointer-events-none hidden md:flex items-center justify-center absolute left-1/2 z-20"
        style={{ top: `${pct}%` }}
      >
        <div className="h-5 w-5 rounded-full bg-[#F5F3FF] shadow-[0_0_18px_5px_rgba(216,180,254,0.95),0_0_44px_14px_rgba(124,58,237,0.85)]" />
        <div className="absolute h-10 w-[2px] bg-gradient-to-b from-transparent via-[#F5F3FF] to-transparent opacity-80" />
        <div className="absolute w-10 h-[2px] bg-gradient-to-r from-transparent via-[#E9D5FF] to-transparent opacity-80" />
      </div>

      <div
        aria-hidden="true"
        className="spark-orb-pulse pointer-events-none md:hidden flex items-center justify-center absolute left-4 z-20"
        style={{ top: `${pct}%` }}
      >
        <div className="h-4 w-4 rounded-full bg-[#F5F3FF] shadow-[0_0_14px_4px_rgba(216,180,254,0.95),0_0_28px_8px_rgba(124,58,237,0.8)]" />
      </div>

      <div className="space-y-12 md:space-y-14">
        {entries.map((entry, idx) => {
          const threshold = (idx + 0.3) / entries.length;
          const lit = progress >= threshold * 0.92;
          return (
            <div
              key={`${entry.year}-${entry.title}`}
              className="relative grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center pl-11 md:pl-0"
            >
              {/* Left side: Large Title & Organization */}
              <SideReveal
                delay={0.04}
                className="md:col-span-5 md:text-right space-y-1.5"
              >
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3FF] leading-tight">
                  {entry.title}
                </h3>
                <p className="text-sm font-medium text-[#C4B5FD]">
                  {entry.organization}
                </p>
              </SideReveal>

              {/* Center node + year badge */}
              <div className="md:col-span-2 flex md:flex-col items-center justify-start md:justify-center gap-2 z-10">
                <div
                  className={`hidden md:block h-3.5 w-3.5 rounded-full border-2 transition-all duration-300 ${
                    lit
                      ? 'border-[#F5F3FF] bg-[#A855F7] shadow-[0_0_18px_rgba(216,180,254,0.95)] scale-110'
                      : 'border-[#5B21B6] bg-[#070212]'
                  }`}
                />
                <span
                  className={`inline-flex rounded-full border px-3 py-1 font-mono text-xs font-semibold tabular-nums transition-all duration-300 ${
                    lit
                      ? 'border-[#C084FC]/80 bg-[#1B0938] text-[#F5F3FF] shadow-[0_0_18px_rgba(124,58,237,0.45)]'
                      : 'border-[#3B1A73] bg-[#0B0518] text-[#B8AAD1]'
                  }`}
                >
                  {entry.year}
                </span>
              </div>

              {/* Right side: Clear large detail card */}
              <SideReveal delay={0.08} className="md:col-span-5">
                <article
                  className={`rounded-2xl border p-5 sm:p-6 space-y-2.5 transition-all duration-300 ${
                    lit
                      ? 'border-[#7C3AED]/70 bg-[#0D061F]/92 shadow-[0_12px_36px_-18px_rgba(124,58,237,0.65)]'
                      : 'border-[#2D1457]/80 bg-[#090416]/88'
                  }`}
                >
                  <p className="text-sm sm:text-[15px] text-[#EDE9FE] leading-relaxed">
                    {entry.description}
                  </p>
                  <p className="font-mono text-xs text-[#C4B5FD]/90 pt-1">
                    {entry.detail}
                  </p>
                </article>
              </SideReveal>
            </div>
          );
        })}
      </div>
    </div>
  );
};
