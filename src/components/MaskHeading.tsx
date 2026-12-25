import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MaskHeadingProps {
  lines: React.ReactNode[];
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
}

/**
 * Top-down masked line reveal inspired by "MAGIC FROM THE TOP":
 * each line sits inside an overflow-hidden mask and slides downward from
 * above its top clip edge into resting position on scroll.
 */
export const MaskHeading: React.FC<MaskHeadingProps> = ({
  lines,
  as = 'h2',
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.09,
}) => {
  const containerRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const lineNodes = el.querySelectorAll<HTMLElement>('[data-mask-line]');
    if (!lineNodes.length) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      gsap.set(lineNodes, { yPercent: 0, clearProps: 'transform' });
      return;
    }

    gsap.set(lineNodes, { yPercent: -115 });

    const tween = gsap.to(lineNodes, {
      yPercent: 0,
      duration: 0.86,
      delay,
      stagger,
      ease: 'power4.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, stagger, lines.length]);

  const Tag = as;

  return (
    <Tag ref={containerRef} className={className} data-mask-heading="true">
      {lines.map((line, index) => (
        <span
          key={index}
          className="block overflow-hidden py-[0.06em] -my-[0.06em]"
        >
          <span
            data-mask-line
            className={`block will-change-transform ${lineClassName}`}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
};
