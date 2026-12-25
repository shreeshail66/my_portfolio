import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import {
  CAPABILITIES,
  CERTIFICATIONS,
  PROFILE,
  PROJECTS,
  TECH_STACK,
  THEME_BACKDROP_IMAGE,
  TIMELINE,
} from './data/portfolioData';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { Scene } from './components/Character/Scene';
import { SideReveal } from './components/SideReveal';
import { MaskHeading } from './components/MaskHeading';
import { SparkTimeline } from './components/SparkTimeline';
import { SkillKeyboard3D } from './components/SkillKeyboard3D';
import { ResumeModal } from './components/ResumeModal';
import { ContactSection } from './components/ContactSection';

export default function App() {
  const skipIntroInitial =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [showPreloader, setShowPreloader] = useState(!skipIntroInitial);
  const [sceneReady, setSceneReady] = useState(skipIntroInitial);
  const [portfolioVisible, setPortfolioVisible] = useState(skipIntroInitial);
  const [portfolioSettled, setPortfolioSettled] = useState(skipIntroInitial);
  const [roleIndex, setRoleIndex] = useState(0);
  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    if (!portfolioVisible) return;
    let id = 0;
    const startTimer = window.setTimeout(() => {
      id = window.setInterval(() => {
        setRoleIndex((prev) => (prev + 1) % PROFILE.rolesRotatingStacked.length);
      }, 3800);
    }, skipIntroInitial ? 2000 : 6200);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(id);
    };
  }, [portfolioVisible, skipIntroInitial]);

  const currentRoleLines = PROFILE.rolesRotatingStacked[roleIndex];
  const heroTextClass = `hero-text-enter ${portfolioVisible ? 'hero-text-enter--entered' : ''} ${
    skipIntroInitial ? 'hero-instant' : ''
  }`;

  return (
    <div id="top" className="relative min-h-screen bg-[#000000] text-[#F5F3FF]">
      {showPreloader && (
        <Preloader
          readyToExit={sceneReady}
          onExitStart={() => setPortfolioVisible(true)}
          onComplete={() => {
            setPortfolioVisible(true);
            setPortfolioSettled(true);
            setShowPreloader(false);
          }}
        />
      )}

      {/* Fixed global color template backdrop from uploaded image */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#000000]">
        <img
          src={THEME_BACKDROP_IMAGE}
          alt=""
          className={`hero-backdrop-bloom ${portfolioVisible ? 'hero-backdrop-bloom--entered' : ''} ${
            skipIntroInitial ? 'hero-instant' : ''
          } h-full w-full object-cover`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/35" />
      </div>

      <div
        className={`portfolio-stage-reveal ${
          skipIntroInitial
            ? 'portfolio-stage-reveal--settled hero-instant'
            : portfolioSettled
              ? 'portfolio-stage-reveal--settled'
              : portfolioVisible
                ? 'portfolio-stage-reveal--visible'
                : ''
        }`}
        data-portfolio-visible={portfolioVisible ? 'true' : 'false'}
      >
        {/* Exact GLTF 3D human character with shiny purple no-logo cap (Hero -> About -> What I Do) */}
        <Scene
          onLoaded={() => setSceneReady(true)}
          entered={portfolioVisible}
          instant={skipIntroInitial}
        />

        <Navbar
          onOpenResume={() => setResumeOpen(true)}
          entered={portfolioVisible}
          instant={skipIntroInitial}
        />

        <main className="relative z-10 pointer-events-none">
        {/* === 1. HERO: Gradient uppercase display typography flanking the 3D character === */}
        <section
          id="top-hero"
          aria-label="Hero showcase"
          className="relative flex h-[100svh] min-h-[680px] w-full items-center pt-16"
        >
          <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-6 sm:px-10 pt-8 pb-16 lg:py-12 lg:flex-row lg:items-center">
            {/* Left identity anchor — white top line + lavender gradient second line */}
            <div className="pointer-events-auto max-w-md space-y-4 lg:space-y-6">
              <div className="space-y-1.5">
                <p
                  className={`${heroTextClass} font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-[#C4B5FD]`}
                  style={{ '--hero-delay': '2300ms' } as React.CSSProperties}
                >
                  Hello! I&apos;m
                </p>
                <h1 className="font-display text-4xl sm:text-6xl xl:text-[4.25rem] font-extrabold uppercase leading-[0.94] tracking-[-0.03em]">
                  <span
                    className={`${heroTextClass} block text-white`}
                    style={{ '--hero-delay': '2650ms' } as React.CSSProperties}
                  >
                    {PROFILE.firstNameLine}
                  </span>
                  <span
                    className={`${heroTextClass} block bg-gradient-to-r from-[#F3E8FF] via-[#D8B4FE] to-[#A78BFA] bg-clip-text text-transparent`}
                    style={{ '--hero-delay': '3000ms' } as React.CSSProperties}
                  >
                    {PROFILE.lastNameLine}
                  </span>
                </h1>
              </div>

              <p
                className={`${heroTextClass} text-xs sm:text-sm text-[#DDD6FE] max-w-xs leading-relaxed`}
                style={{ '--hero-delay': '4050ms' } as React.CSSProperties}
              >
                {PROFILE.rolePrimary} · {PROFILE.location}
              </p>

              <div
                className={`${heroTextClass} flex items-center gap-3 pt-1`}
                style={{ '--hero-delay': '4350ms' } as React.CSSProperties}
              >
                <a
                  href="#work"
                  className="btn-gradient-center inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-xs font-semibold whitespace-nowrap"
                >
                  <span>Explore Work</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <div className="flex items-center gap-2">
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub profile"
                    className="btn-gradient-dark-center inline-flex h-9 w-9 items-center justify-center rounded-lg"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn profile"
                    className="btn-gradient-dark-center inline-flex h-9 w-9 items-center justify-center rounded-lg"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    aria-label="Email Shreeshail"
                    className="btn-gradient-dark-center inline-flex h-9 w-9 items-center justify-center rounded-lg"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right stacked purple-to-lavender gradient role typography */}
            <div className="hidden lg:flex pointer-events-auto flex-col items-end text-right space-y-3">
              <p
                className={`${heroTextClass} font-mono text-xs uppercase tracking-[0.28em] text-[#DDD6FE]/85`}
                style={{ '--hero-delay': '3350ms' } as React.CSSProperties}
              >
                A Creative
              </p>
              <div
                className={heroTextClass}
                style={{ '--hero-delay': '3700ms' } as React.CSSProperties}
              >
                <div
                  key={roleIndex}
                  className="font-display text-5xl xl:text-[3.9rem] font-extrabold uppercase leading-[0.95] tracking-[-0.025em] bg-gradient-to-br from-[#EDE9FE] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent transition-opacity duration-500"
                >
                  {currentRoleLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </div>
              </div>
              <a
                href="#about"
                className={`${heroTextClass} inline-flex items-center gap-1.5 pt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#C4B5FD] hover:text-[#FFFFFF] transition-colors`}
                style={{ '--hero-delay': '4600ms' } as React.CSSProperties}
              >
                <span>Scroll to explore</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* === 2. ABOUT ME (3D character shifts left on desktop scroll) === */}
        <section id="about" className="relative flex min-h-[92vh] items-center py-24 sm:py-32">
          <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />

              <SideReveal className="pointer-events-auto lg:col-span-7 space-y-8 rounded-2xl border border-[#3B1A73]/65 bg-[#05020C]/80 p-7 sm:p-10 shadow-[0_18px_48px_-24px_rgba(124,58,237,0.55)]">
                <div className="space-y-3">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C4B5FD]">
                    About Me
                  </p>
                  <MaskHeading
                    as="h2"
                    className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em] leading-[1.02]"
                    lines={[
                      <span key="ab1" className="text-white">
                        Engineering software
                      </span>,
                      <span
                        key="ab2"
                        className="bg-gradient-to-r from-[#E9D5FF] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent"
                      >
                        fast, local &amp; explainable.
                      </span>,
                    ]}
                  />
                </div>

                <div className="space-y-4 text-base text-[#DDD6FE] leading-relaxed">
                  {PROFILE.aboutParagraphs.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 border-t border-[#2D1457]/80 pt-6">
                  {PROFILE.keyStats.map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <p className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F5F3FF] tabular-nums">
                        {stat.value}
                      </p>
                      <p className="text-[11px] text-[#B8AAD1]">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </SideReveal>
            </div>
          </div>
        </section>

        {/* === 3. WHAT I DO (3D character sits at glowing purple desk on left) === */}
        <section id="what-i-do" className="relative flex min-h-[92vh] items-center py-24 sm:py-32">
          <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />

              <div className="pointer-events-auto lg:col-span-7 space-y-5">
                <SideReveal className="space-y-2 rounded-2xl border border-[#3B1A73]/60 bg-[#05020C]/78 p-6 sm:p-8">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C4B5FD]">
                    What I Do
                  </p>
                  <MaskHeading
                    as="h2"
                    className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em] leading-[1.02]"
                    lines={[
                      <span key="wd1" className="text-white">
                        Core engineering
                      </span>,
                      <span
                        key="wd2"
                        className="bg-gradient-to-r from-[#E9D5FF] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent"
                      >
                        disciplines
                      </span>,
                    ]}
                  />
                </SideReveal>

                <div className="space-y-4">
                  {CAPABILITIES.map((cap, idx) => (
                    <SideReveal key={cap.index} delay={idx * 0.08}>
                      <article className="rounded-2xl border border-[#3B1A73]/70 bg-[#0B0518]/88 p-6 space-y-3 hover:border-[#A855F7]/70 transition-colors">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3 className="text-xl sm:text-2xl font-semibold text-[#F5F3FF]">
                            {cap.title}
                          </h3>
                          <span className="font-mono text-xs text-[#C4B5FD] tabular-nums">
                            {cap.index}
                          </span>
                        </div>
                        <p className="text-sm sm:text-[15px] text-[#DDD6FE] leading-relaxed">
                          {cap.description}
                        </p>
                        <p className="font-mono text-xs text-[#C4B5FD]/85 border-t border-[#2D1457]/80 pt-3">
                          {cap.skills}
                        </p>
                      </article>
                    </SideReveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* === 4. MY JOURNEY & EDUCATION (Sparking glowing scroll spine + larger text) === */}
        <section
          id="journey"
          className="pointer-events-auto relative border-t border-[#2D1457]/80 bg-[#05020C]/82 py-24 sm:py-32"
        >
          <div className="mx-auto max-w-[1240px] px-6 sm:px-10 space-y-16">
            <div className="text-center space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#C4B5FD]">
                Milestones
              </p>
              <MaskHeading
                as="h2"
                className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-[-0.025em] leading-[1.0]"
                lines={[
                  <span key="j1" className="text-white">
                    My journey &amp;
                  </span>,
                  <span
                    key="j2"
                    className="bg-gradient-to-r from-[#E9D5FF] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent"
                  >
                    education
                  </span>,
                ]}
              />
            </div>

            <SparkTimeline entries={TIMELINE} />
          </div>
        </section>

        {/* === 5. MY WORK / PROJECTS === */}
        <section
          id="work"
          className="pointer-events-auto relative border-t border-[#2D1457]/80 bg-[#05020C]/74 py-24 sm:py-32"
        >
          <div className="mx-auto max-w-[1200px] px-6 sm:px-10 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#C4B5FD]">
                  Featured Builds
                </p>
                <MaskHeading
                  as="h2"
                  className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-[-0.025em] leading-[0.98]"
                  lines={[
                    <span key="w1" className="text-white">
                      My{' '}
                      <span className="bg-gradient-to-r from-[#E9D5FF] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent">
                        Work
                      </span>
                    </span>,
                  ]}
                />
              </div>
              <SideReveal delay={0.1}>
                <p className="text-sm text-[#B8AAD1] max-w-sm leading-relaxed">
                  Explore the source repositories on GitHub to inspect the full architecture, implementation, and tests.
                </p>
              </SideReveal>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              {PROJECTS.map((project, idx) => (
                <SideReveal key={project.id} delay={idx * 0.1} className="flex">
                  <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-[#3B1A73]/80 bg-[#0B0518]/92 shadow-[0_18px_48px_-24px_rgba(124,58,237,0.5)] hover:border-[#A855F7]/70 transition-colors">
                    <div className="relative h-56 sm:h-64 overflow-hidden bg-[#000000] flex flex-col justify-end p-6">
                      <img
                        src={project.image}
                        alt={`${project.title} showcase backdrop`}
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0518] via-[#0B0518]/35 to-transparent"
                      />
                      <div className="relative z-10 flex items-end justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-mono text-xs text-[#E9D5FF] tabular-nums">
                            {project.index} · {project.date}
                          </p>
                          <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3FF]">
                            {project.title}
                          </p>
                          <p className="text-xs text-[#DDD6FE]">{project.subtitle}</p>
                        </div>
                        <span className="font-mono text-5xl font-bold text-[#E9D5FF]/20 tabular-nums leading-none">
                          {project.index}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 space-y-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-[#B8AAD1]">
                          <span>{project.category}</span>
                          <span className="font-mono tabular-nums">{project.date}</span>
                        </div>
                        <p className="text-sm sm:text-[15px] text-[#DDD6FE] leading-relaxed">
                          {project.summary}
                        </p>
                      </div>

                      <div className="space-y-4 border-t border-[#2D1457]/80 pt-4">
                        <p className="font-mono text-xs text-[#C4B5FD]/85">
                          {project.stack.join(' · ')}
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-gradient-center inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap"
                          >
                            <Github className="h-3.5 w-3.5" />
                            <span>View on GitHub</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                </SideReveal>
              ))}
            </div>
          </div>
        </section>

        {/* === 6. 3D MECHANICAL SKILL KEYBOARD (keycaps.glb, Shreeshail's 16 skills only) === */}
        <section
          id="skills"
          className="pointer-events-auto relative border-t border-[#2D1457]/80 bg-[#05020C]/84 py-24 sm:py-32"
        >
          <div className="mx-auto max-w-[1260px] px-6 sm:px-10">
            <SkillKeyboard3D items={TECH_STACK} onOpenResume={() => setResumeOpen(true)} />
          </div>
        </section>

        {/* === 7. SYSTEMATIC CERTIFICATIONS & SIMULATIONS === */}
        <section
          id="certifications"
          className="pointer-events-auto relative border-t border-[#2D1457]/80 bg-[#05020C]/76 py-24 sm:py-28"
        >
          <div className="mx-auto max-w-[1200px] px-6 sm:px-10 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C4B5FD]">
                  Credentials
                </p>
                <MaskHeading
                  as="h2"
                  className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em] leading-[1.0]"
                  lines={[
                    <span key="c1" className="text-white">
                      Certifications &amp;
                    </span>,
                    <span
                      key="c2"
                      className="bg-gradient-to-r from-[#E9D5FF] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent"
                    >
                      simulations
                    </span>,
                  ]}
                />
              </div>
              <SideReveal delay={0.1}>
                <p className="text-sm text-[#B8AAD1] max-w-sm leading-relaxed">
                  Verified credentials across cloud AI, agentic workflows, Python development, and industry job simulations.
                </p>
              </SideReveal>
            </div>

            {/* Clear systematic structured grid (numbered 01 - 07) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {CERTIFICATIONS.map((cert, idx) => (
                <SideReveal key={cert.title} delay={(idx % 2) * 0.06} className="h-full">
                  <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#3B1A73]/75 bg-[#0B0518]/90 p-6 space-y-4 transition-all duration-200 hover:border-[#A855F7]/80 hover:shadow-[0_12px_34px_-16px_rgba(124,58,237,0.58)]">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#7C3AED]/45 bg-[#120728] font-mono text-xs font-bold text-[#E9D5FF]">
                          {cert.issuerCode}
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4B5FD]">
                            {cert.issuer} · {cert.category}
                          </p>
                          <p className="font-mono text-xs text-[#B8AAD1] tabular-nums">
                            {cert.date}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#7C3AED] group-hover:text-[#E9D5FF] transition-colors tabular-nums">
                        {cert.index}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-[#F5F3FF] leading-snug">
                        {cert.title}
                      </h3>
                      <p className="text-sm text-[#DDD6FE]/90 leading-relaxed">
                        {cert.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 border-t border-[#2D1457]/80 pt-3 text-xs font-medium text-[#C4B5FD]">
                      <Award className="h-3.5 w-3.5 text-[#A855F7]" />
                      <span>Completed Credential</span>
                    </div>
                  </article>
                </SideReveal>
              ))}
            </div>
          </div>
        </section>

        {/* === 8. CONTACT & FOOTER === */}
        <div className="pointer-events-auto">
          <ContactSection />
        </div>
        </main>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
