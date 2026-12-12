import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Command, Copy, ExternalLink, Hash, Search, Sparkles, X } from 'lucide-react';
import { portfolioConfig } from '../config/portfolio';
import { filterCommandItems, type CommandGroup, type CommandItem } from '../lib/commandPalette';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onTogglePortrait: () => void;
}

const GROUP_ORDER: CommandGroup[] = ['Navigate', 'Actions', 'Profiles'];

export function CommandPalette({ open, onClose, onTogglePortrait }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedToast, setCopiedToast] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      { id: 'nav-hero', label: 'Top / Hero', hint: '#hero', group: 'Navigate', keywords: ['home', '3d'] },
      { id: 'nav-about', label: 'About & Profile', hint: '#about', group: 'Navigate', keywords: ['summary', 'java'] },
      { id: 'nav-experience', label: 'Experience & Education', hint: '#experience', group: 'Navigate', keywords: ['rim', 'victorious', 'igmi', 'btech'] },
      { id: 'nav-projects', label: 'Key Backend Systems', hint: '#projects', group: 'Navigate', keywords: ['payroll', 'hrms', 'migration'] },
      { id: 'nav-skills', label: 'Skills & Tooling', hint: '#skills', group: 'Navigate', keywords: ['spring', 'mysql', 'postgresql'] },
      { id: 'nav-contact', label: 'Contact & Links', hint: '#contact', group: 'Navigate', keywords: ['email', 'hire'] },
    ];

    const actionItems: CommandItem[] = [
      {
        id: 'action-copy-email',
        label: 'Copy Email Address',
        hint: portfolioConfig.profile.email,
        group: 'Actions',
        keywords: ['mail', 'clipboard'],
      },
      {
        id: 'action-toggle-portrait',
        label: 'Toggle 3D Dot Sculpture / Real Photo',
        hint: 'Click-to-reveal trigger',
        group: 'Actions',
        keywords: ['portrait', '3d', 'dots', 'photo'],
      },
    ];

    const profileItems: CommandItem[] = portfolioConfig.socials
      .filter((s) => s.label !== 'Email')
      .map((s) => ({
        id: `social-${s.label.toLowerCase().replace(/\s+/g, '-')}`,
        label: `Open ${s.label}`,
        hint: s.handle,
        group: 'Profiles' as const,
        keywords: [s.label, s.handle],
      }));

    return [...navItems, ...actionItems, ...profileItems];
  }, []);

  const filtered = useMemo(() => filterCommandItems(allItems, query), [allItems, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const executeItem = async (item: CommandItem) => {
    if (item.id.startsWith('nav-')) {
      const target = document.querySelector(item.hint);
      target?.scrollIntoView({ behavior: 'smooth' });
      onClose();
      return;
    }

    if (item.id === 'action-copy-email') {
      try {
        await navigator.clipboard.writeText(portfolioConfig.profile.email);
        setCopiedToast(true);
        setTimeout(() => {
          setCopiedToast(false);
          onClose();
        }, 650);
      } catch {
        onClose();
      }
      return;
    }

    if (item.id === 'action-toggle-portrait') {
      onTogglePortrait();
      document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
      onClose();
      return;
    }

    const social = portfolioConfig.socials.find(
      (s) => `social-${s.label.toLowerCase().replace(/\s+/g, '-')}` === item.id,
    );
    if (social) {
      window.open(social.href, '_blank', 'noopener,noreferrer');
      onClose();
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((idx) => (filtered.length > 0 ? (idx + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((idx) =>
          filtered.length > 0 ? (idx - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        void executeItem(filtered[selectedIndex]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIndex]);

  if (!open) return null;

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    items: filtered.filter((item) => item.group === group),
  })).filter((section) => section.items.length > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Developer command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[8vh] backdrop-blur-sm sm:pt-[14vh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-sky-400/25 bg-[#090d16]/95 shadow-[0_24px_90px_-15px_rgba(56,189,248,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-sky-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, section, or link..."
            className="w-full bg-transparent font-mono text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-md border border-white/10 p-1 text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-2 sm:max-h-[340px]">
          {grouped.length === 0 ? (
            <p className="px-4 py-8 text-center font-mono text-xs text-slate-500">
              No matching commands for &ldquo;{query}&rdquo;
            </p>
          ) : (
            grouped.map((section) => (
              <div key={section.group} className="mb-2 last:mb-0">
                <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  {section.group}
                </div>
                {section.items.map((item) => {
                  const flatIndex = filtered.findIndex((f) => f.id === item.id);
                  const isActive = flatIndex === selectedIndex;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(flatIndex)}
                      onClick={() => void executeItem(item)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-sky-400/15 text-white'
                          : 'text-slate-300 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5 text-sm">
                        {item.group === 'Navigate' ? (
                          <Hash className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                        ) : item.id === 'action-copy-email' ? (
                          copiedToast ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )
                        ) : item.group === 'Actions' ? (
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                        ) : (
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                        )}
                        <span className="truncate">
                          {item.id === 'action-copy-email' && copiedToast
                            ? 'Copied email to clipboard!'
                            : item.label}
                        </span>
                      </span>
                      <span className="hidden shrink-0 font-mono text-[11px] text-slate-500 sm:inline">
                        {item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer legend */}
        <div className="hidden items-center justify-between border-t border-white/10 bg-black/30 px-4 py-2 font-mono text-[10px] text-slate-500 sm:flex">
          <span className="flex items-center gap-1.5">
            <Command className="h-3 w-3 text-sky-400" />
            <span>↑↓ navigate · ↵ select · esc close</span>
          </span>
          <span>ayan.pal010@gmail.com</span>
        </div>
      </div>
    </div>
  );
}
