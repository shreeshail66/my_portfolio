import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { CERTIFICATIONS, PROFILE, PROJECTS, RESUME_PDF_URL } from '../data/portfolioData';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ open, onClose }) => {
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleDownloadPdf = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(RESUME_PDF_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'Shreeshail_S_Sangolge_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch {
      const fallback = document.createElement('a');
      fallback.href = RESUME_PDF_URL;
      fallback.download = 'Shreeshail_S_Sangolge_Resume.pdf';
      document.body.appendChild(fallback);
      fallback.click();
      fallback.remove();
    } finally {
      setDownloading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#3B1A73] bg-[#0B0518] text-[#F5F3FF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2D1457] bg-[#0B0518]/98 px-6 py-4">
          <h2 id="resume-modal-title" className="font-display text-base font-semibold">
            Resume — {PROFILE.fullName}
          </h2>
          <div className="flex items-center gap-2">
            <a
              href={RESUME_PDF_URL}
              download="Shreeshail_S_Sangolge_Resume.pdf"
              onClick={handleDownloadPdf}
              className="btn-gradient-center inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloading ? 'Downloading...' : 'Download PDF'}</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#3B1A73] bg-[#120826] text-[#C4B5FD] hover:text-[#F5F3FF] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <article id="printable-resume" className="p-6 sm:p-10 space-y-6 bg-[#070312] text-[#EDE9FE]">
          <header className="text-center space-y-1.5 border-b border-[#2D1457] pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {PROFILE.fullName.toUpperCase()}
            </h1>
            <p className="text-xs text-[#B8AAD1] flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <span className="tabular-nums">{PROFILE.phone}</span>
              <span aria-hidden="true">|</span>
              <span>{PROFILE.location}</span>
              <span aria-hidden="true">|</span>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="text-[#C4B5FD] hover:underline">
                LinkedIn
              </a>
              <span aria-hidden="true">|</span>
              <a href={`mailto:${PROFILE.email}`} className="text-[#C4B5FD] hover:underline">
                Email
              </a>
              <span aria-hidden="true">|</span>
              <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="text-[#C4B5FD] hover:underline">
                GitHub
              </a>
            </p>
          </header>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#C4B5FD] border-b border-[#2D1457] pb-1">
              Technical Skills
            </h3>
            <ul className="space-y-1 text-sm text-[#DDD6FE]">
              <li><strong className="text-[#F5F3FF]">Languages:</strong> Python, JavaScript</li>
              <li><strong className="text-[#F5F3FF]">Web &amp; Backend:</strong> HTML, CSS, Chrome Extensions (Manifest V3), Streamlit</li>
              <li><strong className="text-[#F5F3FF]">Developer Tools:</strong> Git, GitHub, VS Code</li>
              <li><strong className="text-[#F5F3FF]">Core Coursework:</strong> DBMS, Operating Systems, Computer Networks, Object Oriented Programming</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#C4B5FD] border-b border-[#2D1457] pb-1">
              Projects
            </h3>
            {PROJECTS.map((p) => (
              <div key={p.id} className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[#F5F3FF]">
                    {p.title} <span className="font-normal text-[#B8AAD1]">— {p.stack.join(', ')}</span>
                  </p>
                  <span className="text-xs font-mono text-[#B8AAD1] tabular-nums">{p.date}</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-sm text-[#DDD6FE]">
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#C4B5FD] border-b border-[#2D1457] pb-1">
              Education
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#F5F3FF]">Visvesvaraya Technological University</p>
                  <p className="text-[#DDD6FE]">B.E. in Computer Science and Engineering</p>
                </div>
                <div className="text-right text-xs text-[#B8AAD1] tabular-nums">
                  <p>Sept 2023 – Jun 2027 (Expected)</p>
                  <p className="text-[#F5F3FF]">CGPA: 7.9/10</p>
                </div>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[#DDD6FE]">
                  <strong className="text-[#F5F3FF]">Diamond PU College, Bidar</strong> — Pre-University (PUC)
                </p>
                <span className="text-xs text-[#B8AAD1] tabular-nums">2023 | 91.16%</span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[#DDD6FE]">
                  <strong className="text-[#F5F3FF]">Shantinikethan High School, Bidar</strong> — SSLC
                </p>
                <span className="text-xs text-[#B8AAD1] tabular-nums">2021 | 92%</span>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#C4B5FD] border-b border-[#2D1457] pb-1">
              Certifications &amp; Achievements
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-sm text-[#DDD6FE]">
              {CERTIFICATIONS.map((c) => (
                <li key={c.title}>
                  <span className="text-[#F5F3FF]">{c.title}</span> — {c.issuer} ({c.date})
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-1.5 text-sm text-[#DDD6FE]">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#C4B5FD] border-b border-[#2D1457] pb-1">
              Languages &amp; Interests
            </h3>
            <p>
              <strong className="text-[#F5F3FF]">Languages (spoken):</strong>{' '}
              {PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(', ')}
            </p>
            <p>
              <strong className="text-[#F5F3FF]">Hobbies and interests:</strong>{' '}
              {PROFILE.hobbies.join('; ')}.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};
