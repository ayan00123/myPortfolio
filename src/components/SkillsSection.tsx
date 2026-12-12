import { Cpu, Database, Terminal, Wrench } from 'lucide-react';
import { portfolioConfig } from '../config/portfolio';
import { Reveal } from './Reveal';

const groupIcons = [Terminal, Database, Wrench, Cpu];

export function SkillsSection() {
  return (
    <section id="skills" className="border-b border-white/10 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-10 sm:mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
              04 / Capabilities
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Tools &amp; Technologies
            </h2>
          </div>
        </Reveal>

        <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
          {portfolioConfig.skills.map((group, idx) => {
            const Icon = groupIcons[idx % groupIcons.length];
            return (
              <Reveal key={group.label} delayMs={idx * 70}>
                <div className="tech-surface relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/45 to-transparent"
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-widest text-slate-500">
                      0{idx + 1} // STACK
                    </span>
                    <Icon className="h-4 w-4 text-sky-400" />
                  </div>
                  <h3 className="mt-3 font-mono text-xs uppercase tracking-wider text-slate-200">
                    {group.label}
                  </h3>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-xl border border-white/10 bg-[#05070b]/80 px-3 py-1.5 text-sm text-slate-200 transition-colors hover:border-sky-400/40 hover:text-white"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
