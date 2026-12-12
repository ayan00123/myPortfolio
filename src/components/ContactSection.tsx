import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { portfolioConfig } from '../config/portfolio';
import { Reveal } from './Reveal';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const { profile, socials } = portfolioConfig;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer id="contact" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="tech-surface relative overflow-hidden rounded-3xl border border-white/12 p-6 sm:p-12">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent"
            />

            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-xs">
              <span className="text-sky-300">POST /api/v1/contact</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-0.5 text-[11px] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                200 OK · Ready to connect
              </span>
            </div>

            <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <div className="min-w-0 space-y-4">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
                  05 / Contact
                </p>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                  Let&apos;s build reliable systems together.
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
                  Open to backend engineering roles and technical collaborations in Java, Spring Boot, and distributed APIs. Reach out by email or connect below.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex max-w-full items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-100 sm:px-5 sm:text-sm"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span className="truncate">{profile.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono text-xs text-slate-200 transition-colors hover:border-sky-400/40 hover:bg-sky-400/10"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-400" />
                        <span>Copy email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={social.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                    className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#05070b]/70 px-4 py-3.5 transition-colors hover:border-sky-400/40 hover:bg-sky-400/10"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-sm font-medium text-white">{social.label}</div>
                      <div className="truncate font-mono text-[11px] text-slate-400">
                        {social.handle}
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
