import type { ReactNode } from 'react';
import { Briefcase, GraduationCap } from 'lucide-react';
import { portfolioConfig } from '../config/portfolio';
import { Reveal } from './Reveal';

const TECH_TOKENS = [
  'ASP.NET MVC 4.8',
  'Java 17',
  'Spring Boot 3.2',
  'Spring Boot',
  'PayrollCalculationEngine',
  'ConcurrentHashMap',
  'SubcontractorService',
  'SecurityGateService',
  'RESTful APIs',
  'Angular',
  '5-minute TTL',
];

const TOKEN_PATTERN = new RegExp(
  `(${TECH_TOKENS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'g',
);

function renderHighlightedText(text: string): ReactNode[] {
  return text.split(TOKEN_PATTERN).map((part, index) => {
    if (TECH_TOKENS.includes(part)) {
      return (
        <code
          key={index}
          className="break-words rounded border border-sky-400/20 bg-sky-400/10 px-1.5 py-0.5 font-mono text-[11px] text-sky-200 sm:text-[12px]"
        >
          {part}
        </code>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function ExperienceSection() {
  return (
    <section id="experience" className="border-b border-white/10 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-16 px-4 sm:space-y-20 sm:px-6">
        {/* Work Experience */}
        <div>
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
                  02 / Experience
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Career Timeline
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-400">
                Backend engineering roles focused on enterprise Java migrations, business engines, and production reliability.
              </p>
            </div>
          </Reveal>

          <div className="relative pl-6 sm:pl-9">
            {/* Illuminated vertical timeline spine */}
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-[7px] top-3 w-[1px] bg-gradient-to-b from-sky-400/70 via-indigo-400/35 to-transparent sm:left-[11px]"
            />

            <div className="space-y-7">
              {portfolioConfig.experience.map((job, idx) => {
                const isCurrent = idx === 0;
                return (
                  <Reveal key={`${job.company}-${job.period}`} delayMs={idx * 90}>
                    <article className="tech-surface relative rounded-3xl border border-white/10 p-5 sm:p-8">
                      {/* Timeline node indicator */}
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[23px] top-7 flex h-3.5 w-3.5 items-center justify-center rounded-full border sm:-left-[31px] sm:top-8 ${
                          isCurrent
                            ? 'border-emerald-300 bg-emerald-400/25 shadow-[0_0_14px_rgba(52,211,153,0.75)]'
                            : 'border-sky-400/50 bg-[#05070b]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isCurrent ? 'animate-pulse bg-emerald-300' : 'bg-sky-400/70'
                          }`}
                        />
                      </span>

                      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3.5">
                          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                            <Briefcase className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-lg font-semibold text-white sm:text-xl">
                              {job.role}
                            </h3>
                            <p className="mt-0.5 text-sm text-sky-300">{job.company}</p>
                          </div>
                        </div>
                        <span
                          className={`self-start rounded-full border px-3.5 py-1 font-mono text-xs sm:self-center ${
                            isCurrent
                              ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                              : 'border-white/10 bg-white/[0.04] text-slate-300'
                          }`}
                        >
                          {job.period}
                        </span>
                      </div>

                      <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-300">
                        {job.highlights.map((point, hIdx) => (
                          <li key={hIdx} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400/80" />
                            <span className="min-w-0 break-words">{renderHighlightedText(point)}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>

        {/* Education */}
        <Reveal>
          <div>
            <div className="mb-8 flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-sky-400" />
              <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
                Education
              </h3>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {portfolioConfig.education.map((edu, idx) => (
                <div
                  key={`${edu.institution}-${edu.period}`}
                  className="tech-surface relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-6"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/40 to-transparent"
                  />
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-sky-300">{edu.period}</span>
                      <span className="text-slate-600">0{idx + 1}</span>
                    </div>
                    <h4 className="mt-2.5 font-display text-base font-semibold text-white">
                      {edu.degree}
                    </h4>
                  </div>
                  <p className="mt-3 text-sm text-slate-400">{edu.institution}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
