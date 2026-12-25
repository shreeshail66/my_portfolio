import React from 'react';
import { PROFILE } from '../data/portfolioData';

interface NavbarProps {
  onOpenResume: () => void;
  entered?: boolean;
  instant?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenResume,
  entered = true,
  instant = false,
}) => {
  return (
    <header
      className={`hero-nav-enter ${entered ? 'hero-nav-enter--entered' : ''} ${
        instant ? 'hero-instant' : ''
      } fixed top-0 left-0 right-0 z-30 border-b border-[#2D1457]/70 bg-[#05020C]/92`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 sm:px-10">
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#top-hero"
          className="font-display text-lg font-semibold tracking-tight text-[#F5F3FF] whitespace-nowrap shrink-0 hover:text-[#C4B5FD] transition-colors"
        >
          {PROFILE.firstName}
        </a>

        {/* Zone 2: Concise single-line navigation links in exact section order */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B8AAD1]"
        >
          <a href="#about" className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0">
            About
          </a>
          <a href="#what-i-do" className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0">
            What I Do
          </a>
          <a href="#journey" className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0">
            Journey
          </a>
          <a href="#work" className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0">
            Work
          </a>
          <a href="#skills" className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0">
            Skills
          </a>
          <a href="#contact" className="hover:text-[#F5F3FF] transition-colors whitespace-nowrap shrink-0">
            Contact
          </a>
        </nav>

        {/* Zone 3: Single primary gradient action with center-out hover inversion */}
        <button
          type="button"
          onClick={onOpenResume}
          className="btn-gradient-center rounded-lg px-5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          Resume
        </button>
      </div>
    </header>
  );
};
