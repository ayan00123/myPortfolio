import { useState } from 'react';
import { Command, Menu, X } from 'lucide-react';
import { portfolioConfig } from '../config/portfolio';

interface NavbarProps {
  activeSection: string;
  scrollProgress: number;
  onOpenCommandPalette: () => void;
}

const navLinks = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'projects', label: 'Systems', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({ activeSection, scrollProgress, onOpenCommandPalette }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05070b]/80 backdrop-blur-xl">
      {/* Scroll progress hairline */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/5">
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-[width] duration-75"
          style={{ width: `${(scrollProgress * 100).toFixed(1)}%` }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#hero"
          className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-white transition-colors hover:text-sky-300"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-400/10 font-mono text-xs font-semibold text-sky-300">
            {portfolioConfig.profile.monogram}
          </span>
          <span className="hidden font-mono text-xs font-normal text-slate-400 sm:inline">
            {portfolioConfig.profile.name}
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-sky-400/15 font-medium text-sky-300'
                    : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:border-sky-400/40 hover:bg-sky-400/10 hover:text-white"
            aria-label="Open command palette"
          >
            <Command className="h-3 w-3 text-sky-400" />
            <span>K</span>
          </button>

          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1.5 font-mono text-xs text-emerald-300 transition-colors hover:border-emerald-400/50 hover:bg-emerald-400/15"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            {portfolioConfig.profile.availability}
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open command palette"
            className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-sky-300 hover:bg-white/5"
          >
            <Command className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/5"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#05070b] px-4 py-4 sm:px-6 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    isActive ? 'bg-sky-400/15 text-sky-300' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-2 font-mono text-xs text-emerald-300"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              {portfolioConfig.profile.availability}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
