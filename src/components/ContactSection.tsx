import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { SideReveal } from './SideReveal';
import { MaskHeading } from './MaskHeading';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length > 1000) {
      setError('Please keep your message within 1000 characters.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  body: JSON.stringify({
    access_key: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY,
    name: trimmedName,
    email: trimmedEmail,
    message: trimmedMessage,
    subject: 'New Portfolio Contact',
    botcheck: '',
  }),
});
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !data?.success) {
        setError(
          data?.message || 'Unable to send your message right now. Please try emailing directly.'
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setError('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative border-t border-[#2D1457]/80 bg-[#05020C]/80 py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left editorial contact column (Languages & Interests removed) */}
          <SideReveal className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C4B5FD]">
                Contact
              </p>
              <MaskHeading
                as="h2"
                className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.02em] leading-[1.02]"
                lines={[
                  <span key="ct1" className="text-white">
                    Let&apos;s build something
                  </span>,
                  <span
                    key="ct2"
                    className="bg-gradient-to-r from-[#E9D5FF] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent"
                  >
                    practical together.
                  </span>,
                ]}
              />
              <p className="text-base text-[#B8AAD1] max-w-lg leading-relaxed">
                Open to software engineering internships, AI/NLP collaborations, and full-stack product roles.
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2.5 text-[#F5F3FF] hover:text-[#E9D5FF] transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#A855F7]" />
                  <span>{PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="btn-gradient-dark-center inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3 text-[#E9D5FF]" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5 text-[#DDD6FE]">
                <Phone className="h-4 w-4 text-[#A855F7]" />
                <span className="tabular-nums">{PROFILE.phone}</span>
              </div>

              <div className="flex items-center gap-2.5 text-[#DDD6FE]">
                <MapPin className="h-4 w-4 text-[#A855F7]" />
                <span>{PROFILE.location}</span>
              </div>
            </div>

            <div className="border-t border-[#2D1457]/80 pt-6 space-y-3 text-sm">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#B8AAD1]">
                Social Profiles
              </p>
              <div className="flex flex-wrap items-center gap-5">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F5F3FF] hover:text-[#C4B5FD] transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F5F3FF] hover:text-[#C4B5FD] transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.leetcodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F5F3FF] hover:text-[#C4B5FD] transition-colors"
                >
                  <span>LeetCode</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </SideReveal>

          {/* Right validated message form */}
          <SideReveal delay={0.1} className="lg:col-span-6">
            <div className="rounded-2xl border border-[#3B1A73]/80 bg-[#0B0518]/92 p-6 sm:p-8 shadow-[0_18px_48px_-24px_rgba(124,58,237,0.5)]">
              {submitted ? (
                <div className="space-y-4 py-8 text-center" role="status">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#A855F7]/50 bg-[#7C3AED]/20 text-[#E9D5FF]">
                    <Check className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-semibold text-[#F5F3FF]">Message sent</h3>
                    <p className="text-sm text-[#B8AAD1] max-w-sm mx-auto">
                      Thanks, {name}. Your message was delivered successfully. I&apos;ll get back to you within 24 hours.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`Portfolio Inquiry from ${name}`)}&body=${encodeURIComponent(`${message}\n\nReply to: ${email}`)}`}
                      className="btn-gradient-center inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Open in Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="btn-gradient-dark-center rounded-lg px-4 py-2.5 text-xs font-medium cursor-pointer"
                    >
                      Send Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <h3 className="text-xl font-semibold text-[#F5F3FF]">Send a Note</h3>
                    <p className="mt-1 text-xs text-[#B8AAD1]">
                      Direct message preview for internships, projects, or feedback.
                    </p>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-lg border border-[#A855F7]/50 bg-[#581C87]/35 px-3 py-2 text-xs text-[#F5F3FF]"
                    >
                      {error}
                    </p>
                  )}

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#DDD6FE]">Your Name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Verma"
                      className="w-full rounded-lg border border-[#3B1A73] bg-[#05020C] px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder-[#6D5894] focus:border-[#A855F7] focus:outline-none transition-colors"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#DDD6FE]">Email Address</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-lg border border-[#3B1A73] bg-[#05020C] px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder-[#6D5894] focus:border-[#A855F7] focus:outline-none transition-colors"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#DDD6FE]">Message</span>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4}
                      placeholder="Tell me about the opportunity or project..."
                      className="w-full rounded-lg border border-[#3B1A73] bg-[#05020C] px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder-[#6D5894] focus:border-[#A855F7] focus:outline-none transition-colors"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gradient-center inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </SideReveal>
        </div>

        <footer className="mt-20 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#2D1457]/80 pt-8 text-xs text-[#C4B5FD]/85">
          <p>© 2026 {PROFILE.fullName}. All rights reserved.</p>
          <p>Belgaum, Karnataka · Built with React, TypeScript &amp; Three.js</p>
        </footer>
      </div>
    </section>
  );
};
