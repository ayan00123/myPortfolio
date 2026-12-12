import { portfolioConfig } from '../config/portfolio';
import { Reveal } from './Reveal';

export function AboutSection() {
  const { profile } = portfolioConfig;

  return (
    <section id="about" className="relative border-b border-white/10 bg-dot-matrix py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="grid gap-10 sm:gap-12 lg:grid-cols-[0.92fr_1.08fr]">
            {/* Left column: Summary heading + IDE Profile snippet */}
            <div className="min-w-0 space-y-6">
              <div className="space-y-4">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
                  01 / About
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Backend engineering built for reliability.
                </h2>
                <p className="font-mono text-xs text-slate-400">
                  Based in {profile.location}
                </p>
              </div>

              {/* IDE-themed code card */}
              <div className="tech-surface overflow-hidden rounded-2xl border border-white/10">
                <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    EngineerProfile.java
                  </span>
                </div>
                <pre className="overflow-x-auto p-3.5 font-mono text-[11px] leading-6 text-slate-300 sm:p-4 sm:text-xs">
                  <code>
                    <span className="text-sky-400">public record</span>{' '}
                    <span className="text-emerald-300">AyanPal</span>(
                    {'\n'}  <span className="text-indigo-300">String</span> role,{' '}
                    <span className="text-slate-500">// &quot;Backend Engineer&quot;</span>
                    {'\n'}  <span className="text-indigo-300">int</span> experienceYears,{' '}
                    <span className="text-slate-500">// 2</span>
                    {'\n'}  <span className="text-indigo-300">List&lt;String&gt;</span> coreStack{' '}
                    <span className="text-slate-500">// Java 17, Spring Boot 3.2, SQL</span>
                    {'\n'}) {'{'}
                    {'\n'}  <span className="text-sky-400">public boolean</span>{' '}
                    <span className="text-amber-200">preservesApiContracts</span>() {'{'}
                    {'\n'}    <span className="text-sky-400">return true</span>;
                    {'\n'}  {'}'}
                    {'\n'}
                    {'}'}
                  </code>
                </pre>
              </div>
            </div>

            {/* Right column: Bio paragraphs + Telemetry metric cards */}
            <div className="min-w-0 flex flex-col justify-between space-y-8">
              <div className="space-y-4 text-base leading-relaxed text-slate-300">
                {profile.aboutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {profile.highlights.map((item, index) => (
                  <div
                    key={item.label}
                    className="tech-surface relative overflow-hidden rounded-2xl border border-white/10 p-5"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent"
                    />
                    <div className="font-mono text-[10px] text-slate-500">
                      0{index + 1}_METRIC
                    </div>
                    <div className="mt-2 font-display text-xl font-semibold text-white">
                      {item.value}
                    </div>
                    <div className="mt-1 font-mono text-xs text-slate-400">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
