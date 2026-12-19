import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PanelTransition } from '@/motion';
import { NAV_ITEMS, type SectionId } from '@/types/navigation';

interface NavbarProps {
  activeSectionId: SectionId;
  onNavigateSection: (id: SectionId) => void;
}

/**
 * Floating minimal navigation bar with scroll-aware active section state,
 * scroll progress telemetry bar, and non-shifting absolute mobile drawer.
 */
export function Navbar({ activeSectionId, onNavigateSection }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;
    const updateProgress = () => {
      rafId = null;
      const el = progressBarRef.current;
      if (!el) return;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const ratio =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      el.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }

    function onPointerDown(e: PointerEvent) {
      if (
        headerRef.current &&
        e.target instanceof Node &&
        !headerRef.current.contains(e.target)
      ) {
        setDrawerOpen(false);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [drawerOpen]);

  function handleNavClick(id: SectionId) {
    setDrawerOpen(false);
    onNavigateSection(id);
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 pt-gutter-md md:pt-gutter-lg px-page-margin-mobile md:px-page-margin"
    >
      <div className="max-w-6xl mx-auto flex justify-center">
        <nav
          aria-label="Primary navigation"
          className="relative w-full md:w-auto bg-surface-container border border-outline-variant rounded-none px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-xl overflow-hidden"
        >
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-acid-lime origin-left"
            style={{ transform: 'scaleX(0)' }}
          />

          {/* Monogram / Wordmark */}
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('about');
            }}
            className="inline-flex items-center gap-gutter-sm text-on-surface hover:text-acid-lime transition-colors duration-state-change ease-state-change"
          >
            <span className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs bg-background border border-outline rounded-none font-label text-label-md text-acid-lime uppercase">
              SK
            </span>
            <span className="font-label text-label-md text-on-surface uppercase tracking-wider">
              OPERATOR
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <ul className="hidden md:flex items-center gap-gutter-lg" role="list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`inline-block relative py-gutter-xs font-label text-label-md uppercase transition-colors duration-state-change ease-state-change ${
                      isActive
                        ? 'text-on-surface hover:text-acid-lime'
                        : 'text-secondary-text hover:text-on-surface'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`block h-0.5 w-full bg-acid-lime mt-gutter-xs transition-opacity duration-surface-enter ease-surface-enter ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Mobile Drawer Toggle */}
          <Button
            variant="icon"
            className="md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <Icon name={drawerOpen ? 'close' : 'menu'} size={20} />
          </Button>
        </nav>
      </div>

      {/* Absolute Mobile Navigation Drawer Overlay (zero header height shift) */}
      <PanelTransition
        open={drawerOpen}
        className="md:hidden absolute left-0 right-0 top-full z-40 px-page-margin-mobile pt-gutter-xs"
      >
        <div
          id="mobile-nav-drawer"
          className="max-w-6xl mx-auto bg-surface-container border border-outline-variant rounded-none p-gutter-md"
        >
          <ul className="flex flex-col gap-gutter-sm" role="list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`block w-full text-left px-gutter-sm py-gutter-sm font-label text-label-lg uppercase border-l-2 transition-colors duration-state-change ease-state-change ${
                      isActive
                        ? 'text-acid-lime border-acid-lime bg-background'
                        : 'text-secondary-text border-transparent hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </PanelTransition>
    </header>
  );
}
