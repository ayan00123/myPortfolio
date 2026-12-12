import { ArrowRight, ArrowUpRight, Github, Layers } from 'lucide-react';
import { portfolioConfig } from '../config/portfolio';
import { Reveal } from './Reveal';

export function ProjectsSection() {
  return (
    <section id="projects" className="relative border-b border-white/10 bg-dot-matrix py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
                03 / Key Systems
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Backend Systems &amp; Deliverables
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-400">
              Production engines, legacy migrations, and enterprise services engineered with Java 17 and Spring Boot.
            </p>
          </div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2">
          {portfolioConfig.projects.map((project, index) => (
            <Reveal key={project.title} delayMs={index * 80}>
              <article className="tech-surface group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:shadow-[0_24px_60px_-24px_rgba(56,189,248,0.32)] sm:p-7">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/50 to-transparent opacity-60 transition-opacity group-hover:opacity-100"
                />

                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 text-sky-300">
                      <Layers className="h-3.5 w-3.5" />
                      <span>{project.category}</span>
                    </span>
                    <span>{project.year}</span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold text-white transition-colors group-hover:text-sky-200">
                    {project.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {project.description}
                  </p>

                  {/* Architecture Pipeline Strip */}
                  {project.pipeline.length > 0 && (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-black/35 p-3">
                      <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                        Architecture Flow
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {project.pipeline.map((step, stepIdx) => (
                          <div key={step} className="flex items-center gap-1.5">
                            <span className="rounded-md border border-sky-400/20 bg-sky-400/10 px-2 py-0.5 font-mono text-[11px] text-sky-200">
                              {step}
                            </span>
                            {stepIdx < project.pipeline.length - 1 && (
                              <ArrowRight className="h-3 w-3 shrink-0 text-slate-500" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {(project.liveUrl || project.repoUrl) && (
                    <div className="flex items-center gap-4 border-t border-white/10 pt-4 text-xs font-medium">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target={project.liveUrl.startsWith('#') ? undefined : '_blank'}
                          rel={project.liveUrl.startsWith('#') ? undefined : 'noreferrer'}
                          className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-sky-300"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-white"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Source</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
