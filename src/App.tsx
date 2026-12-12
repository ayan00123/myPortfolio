import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { ContactSection } from './components/ContactSection';
import { CommandPalette } from './components/CommandPalette';
import { useScrollSpy } from './hooks/useScrollSpy';

export function App() {
  const { activeId, progress } = useScrollSpy();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTogglePortrait = () => {
    window.dispatchEvent(new CustomEvent('portfolio:toggle-portrait'));
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#05070b] text-slate-100">
      <Navbar
        activeSection={activeId}
        scrollProgress={progress}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />
      <main>
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
      </main>
      <ContactSection />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onTogglePortrait={handleTogglePortrait}
      />
    </div>
  );
}

export default App;
