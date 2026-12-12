import { ArrowDownRight, Terminal } from 'lucide-react';
import { portfolioConfig } from '../config/portfolio';
import { PortraitSculpture } from './PortraitSculpture';

export function HeroSection() {
  const { profile, portrait } = portfolioConfig;

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-white/10 bg-editorial-grid"
    >
      {/* Ambient radial aurora */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-0 h-[540px] w-[820px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 h-[380px] w-[520px] rounded-full bg-emerald-500/8 blur-[120px]"
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-10 px-4 py-12 sm:gap-12 sm:px-6 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
        {/* Left: Editorial Copy, CTAs & Terminal Stack Spec */}
        <div className="min-w-0 space-y-6 sm:space-y-8">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/25 bg-sky-400/10 px-3.5 py-1.5 font-mono text-[11px] text-sky-300 sm:text-xs">
            <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-sky-400" />
            <span>{profile.role}</span>
          </div>

          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400 sm:text-sm">
              Hi, I&apos;m {profile.name}
            </p>
            <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Building resilient{' '}
              <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-emerald-300 bg-clip-text text-transparent">
                Java &amp; Spring Boot
              </span>{' '}
              backend systems.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-400 sm:text-lg">
              {profile.subheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-100 sm:px-6 sm:py-3"
            >
              <span>Explore Systems</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:bg-sky-400/10 sm:px-6 sm:py-3"
            >
              Get in Touch
            </a>
          </div>

          {/* Techie Runtime Telemetry Card */}
          <div className="tech-surface max-w-xl rounded-2xl border border-white/10 p-4 font-mono text-xs">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-2 text-sky-300">
                <Terminal className="h-3.5 w-3.5 shrink-0" />
                <span>ayan@bengaluru:~$ sys --stack</span>
              </span>
              <span className="rounded bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-300">
                200 OK
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 text-[11px] sm:grid-cols-2">
              <div className="text-slate-400">
                <span className="text-slate-500">runtime:</span>{' '}
                <span className="text-slate-200">Java 17 · Spring Boot 3.2</span>
              </div>
              <div className="text-slate-400">
                <span className="text-slate-500">storage:</span>{' '}
                <span className="text-slate-200">MySQL · PostgreSQL</span>
              </div>
              <div className="text-slate-400">
                <span className="text-slate-500">cache:</span>{' '}
                <span className="text-slate-200">ConcurrentHashMap (5m TTL)</span>
              </div>
              <div className="text-slate-400">
                <span className="text-slate-500">focus:</span>{' '}
                <span className="text-slate-200">APIs · Migrations · Perf</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Interactive 3D Dot Sculpture & Real Portrait Reveal */}
        <div className="min-w-0 flex justify-center lg:justify-end">
          <PortraitSculpture config={portrait} />
        </div>
      </div>
    </section>
  );
}
