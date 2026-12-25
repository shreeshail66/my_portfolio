import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, ExternalLink, Search, X, XCircle } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import {
  SAMPLE_JD_TEXT,
  SAMPLE_RESUME_TEXT,
  runResumeJdMatch,
} from '../utils/matcherEngine';
import {
  INITIAL_PROMPTMAP_ENTRIES,
  filterPromptEntries,
  type PromptEntry,
} from '../utils/promptMapEngine';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME_TEXT);
  const [jdText, setJdText] = useState(SAMPLE_JD_TEXT);

  const [entries, setEntries] = useState<PromptEntry[]>(INITIAL_PROMPTMAP_ENTRIES);
  const [promptQuery, setPromptQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'All' | 'ChatGPT' | 'Claude' | 'Gemini'>('All');
  const [jumpedId, setJumpedId] = useState<string>('p1');
  const [newQuestion, setNewQuestion] = useState('');

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  const matchResult = useMemo(
    () => runResumeJdMatch(resumeText, jdText),
    [resumeText, jdText]
  );

  const filteredPrompts = useMemo(
    () => filterPromptEntries(entries, promptQuery, platformFilter),
    [entries, promptQuery, platformFilter]
  );

  if (!project) return null;

  const handleAddPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (!trimmed) return;
    const next: PromptEntry = {
      id: `p-${Date.now()}`,
      platform: platformFilter === 'All' ? 'ChatGPT' : platformFilter,
      timestamp: 'Now',
      question: trimmed,
    };
    setEntries((prev) => [next, ...prev]);
    setJumpedId(next.id);
    setNewQuestion('');
  };

  const activePrompt = entries.find((item) => item.id === jumpedId) ?? entries[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#3B1A73] bg-[#0B0518] text-[#F5F3FF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2D1457] bg-[#0B0518]/98 px-6 py-4">
          <div className="text-xs text-[#C4B5FD]">
            <span>{project.index}. {project.category}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="tabular-nums">{project.date}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#3B1A73] bg-[#120826] text-[#C4B5FD] hover:text-[#F5F3FF] hover:border-[#7C3AED] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          <div className="space-y-4">
            <h2 id="project-modal-title" className="text-3xl sm:text-4xl font-semibold tracking-tight">
              {project.title}
            </h2>
            <p className="text-base text-[#DDD6FE] max-w-2xl leading-relaxed">
              {project.summary}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#B8AAD1]">
              <span>{project.stack.join(' · ')}</span>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#C4B5FD] hover:text-[#F5F3FF] transition-colors"
              >
                <span>View GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-[#3B1A73] bg-[#000000] h-48 sm:h-60 flex flex-col justify-end p-6">
            <img
              src={project.image}
              alt={`${project.title} violet atmosphere backdrop`}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05020C]/85 via-[#05020C]/35 to-transparent"
            />
            <div className="relative z-10 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#E9D5FF] tabular-nums">
                  {project.index} · {project.date}
                </p>
                <p className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3FF]">
                  {project.subtitle}
                </p>
              </div>
              <span className="font-mono text-4xl sm:text-6xl font-bold text-[#E9D5FF]/25 tabular-nums leading-none">
                {project.index}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[#2D1457] py-5">
            {project.metrics.map((m) => (
              <div key={m.label}>
                <p className="text-xs text-[#B8AAD1]">{m.label}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#F5F3FF] tabular-nums">
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Key Engineering Highlights</h3>
            <ul className="space-y-2.5 text-sm text-[#DDD6FE] leading-relaxed">
              {project.highlights.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#A855F7]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 text-xs text-[#B8AAD1]">
              Architecture: {project.architectureNote}
            </p>
          </div>

          {/* Interactive Live Sandbox */}
          {project.id === 'resume-matcher' ? (
            <div className="rounded-xl border border-[#3B1A73] bg-[#05020C] p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold text-[#F5F3FF]">
                    Interactive Formula Sandbox
                  </h3>
                  <p className="text-xs text-[#B8AAD1]">
                    Edit either pane to test the 70% skill-evidence + 30% TF-IDF cosine similarity formula live.
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#B8AAD1]">Weighted Match</p>
                  <p
                    data-testid="matcher-overall-score"
                    className="font-mono text-2xl font-semibold text-[#C4B5FD] tabular-nums"
                  >
                    {matchResult.overallScore}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#DDD6FE]">Sample Resume Excerpt</span>
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    rows={6}
                    className="w-full rounded-lg border border-[#3B1A73] bg-[#0B0518] px-3 py-2.5 font-mono text-xs text-[#F5F3FF] focus:border-[#A855F7] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#DDD6FE]">Target Job Description</span>
                  <textarea
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                    rows={6}
                    className="w-full rounded-lg border border-[#3B1A73] bg-[#0B0518] px-3 py-2.5 font-mono text-xs text-[#F5F3FF] focus:border-[#A855F7] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#2D1457] pt-4 text-sm">
                <div>
                  <p className="text-xs text-[#B8AAD1]">Skill Evidence (70%)</p>
                  <p className="font-mono text-lg font-semibold text-[#F5F3FF] tabular-nums">
                    {matchResult.skillScore}%
                  </p>
                  <p className="mt-1 text-xs text-[#B8AAD1]">
                    {matchResult.matchedSkills.length} matched / {matchResult.missingSkills.length} missing
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#B8AAD1]">TF-IDF Cosine (30%)</p>
                  <p className="font-mono text-lg font-semibold text-[#F5F3FF] tabular-nums">
                    {matchResult.tfidfScore}%
                  </p>
                  <p className="mt-1 text-xs text-[#B8AAD1]">
                    Lexical overlap across normalized tokens
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#B8AAD1]">ATS Readability Checks</p>
                  <p className="font-mono text-lg font-semibold text-[#F5F3FF] tabular-nums">
                    {matchResult.atsChecks.filter((c) => c.passed).length} / 9 passed
                  </p>
                  <p className="mt-1 text-xs text-[#B8AAD1]">
                    Rule-based PDF quality verification
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <p className="font-medium text-[#DDD6FE]">Matched Canonical Skills</p>
                  <p className="text-[#B8AAD1] leading-relaxed">
                    {matchResult.matchedSkills.length > 0
                      ? matchResult.matchedSkills.join(' · ')
                      : 'No matching canonical skills found yet.'}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-medium text-[#DDD6FE]">Missing / Suggested Keywords</p>
                  <p className="text-[#C4B5FD] leading-relaxed">
                    {matchResult.missingSkills.length > 0
                      ? matchResult.missingSkills.join(' · ')
                      : 'All detected job description skills are covered.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-[#2D1457]">
                {matchResult.atsChecks.map((check) => (
                  <div
                    key={check.id}
                    className="flex items-start gap-2 rounded-lg bg-[#0B0518] border border-[#2D1457]/70 px-3 py-2 text-xs"
                  >
                    {check.passed ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C4B5FD]" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6D5894]" />
                    )}
                    <span className={check.passed ? 'text-[#E9D5FF]' : 'text-[#B8AAD1]'}>
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#3B1A73] bg-[#05020C] p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="text-lg font-semibold text-[#F5F3FF]">
                  Interactive PromptMap Simulator
                </h3>
                <p className="text-xs text-[#B8AAD1]">
                  Filter long AI conversations across platforms, jump to any prompt, or index a new local question.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8AAD1]" />
                  <input
                    type="text"
                    value={promptQuery}
                    onChange={(e) => setPromptQuery(e.target.value)}
                    placeholder="Search indexed prompts..."
                    aria-label="Search indexed prompts"
                    className="w-full rounded-lg border border-[#3B1A73] bg-[#0B0518] py-2 pl-9 pr-3 text-xs text-[#F5F3FF] placeholder-[#6D5894] focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#0B0518] border border-[#2D1457] p-1">
                  {(['All', 'ChatGPT', 'Claude', 'Gemini'] as const).map((plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => setPlatformFilter(plat)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        platformFilter === plat
                          ? 'bg-[#7C3AED] text-[#F5F3FF]'
                          : 'text-[#B8AAD1] hover:text-[#F5F3FF]'
                      }`}
                    >
                      {plat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {filteredPrompts.length === 0 ? (
                    <p className="rounded-lg border border-[#2D1457] bg-[#0B0518] px-3 py-6 text-center text-xs text-[#B8AAD1]">
                      No prompts match your current filter.
                    </p>
                  ) : (
                    filteredPrompts.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setJumpedId(item.id)}
                        className={`w-full text-left rounded-lg border px-3 py-2.5 transition-colors cursor-pointer ${
                          jumpedId === item.id
                            ? 'border-[#A855F7] bg-[#7C3AED]/20'
                            : 'border-[#2D1457] bg-[#0B0518] hover:border-[#7C3AED]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#B8AAD1]">
                          <span>{item.platform}</span>
                          <span className="font-mono tabular-nums">{item.timestamp}</span>
                        </div>
                        <p className="mt-1 text-xs text-[#F5F3FF] leading-snug">
                          {item.question}
                        </p>
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-col justify-between rounded-lg border border-[#2D1457] bg-[#0B0518] p-4 space-y-4">
                  {activePrompt && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium text-[#C4B5FD]">
                        Active Jump Target · {activePrompt.platform} ({activePrompt.timestamp})
                      </p>
                      <p className="text-sm font-medium text-[#F5F3FF] leading-relaxed">
                        {activePrompt.question}
                      </p>
                      <p className="text-xs text-[#B8AAD1]">
                        Scroll position resolved instantly via config-driven DOM selectors with zero external storage requests.
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleAddPrompt} className="flex gap-2">
                    <input
                      type="text"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      placeholder="Index a test prompt locally..."
                      aria-label="Index a test prompt locally"
                      className="flex-1 rounded-lg border border-[#3B1A73] bg-[#05020C] px-3 py-2 text-xs text-[#F5F3FF] placeholder-[#6D5894] focus:border-[#A855F7] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="btn-gradient-center rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Add
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
