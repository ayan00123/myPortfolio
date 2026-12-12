import { useEffect, useState } from 'react';

const DEFAULT_SECTIONS = ['hero', 'about', 'experience', 'projects', 'skills', 'contact'] as const;

export function useScrollSpy(sectionIds: readonly string[] = DEFAULT_SECTIONS) {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? 'hero');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));

      // Choose the last section whose top has crossed the upper viewport threshold
      const threshold = window.innerHeight * 0.34;
      let current = sectionIds[0] ?? 'hero';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sectionIds]);

  return { activeId, progress };
}
