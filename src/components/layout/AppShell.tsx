import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  BootSequence,
  ScrollTrigger,
  useActiveSection,
  useSmoothScroll,
} from '@/motion';
import {
  SECTION_IDS,
  resolveNavMetaById,
  type SectionId,
} from '@/types/navigation';
import { Footer } from './Footer';
import { LivingBackground } from './LivingBackground';
import { Navbar } from './Navbar';

export interface AppShellContext {
  scrollToSection: (id: SectionId) => void;
  notifyLayoutSettled: () => void;
  replayBuild: () => void;
  bootDone: boolean;
}

function parseHashSection(hash: string): SectionId | null {
  const clean = hash.replace(/^#/, '') as SectionId;
  return SECTION_IDS.includes(clean) ? clean : null;
}

/**
 * Shared application shell mounting the session boot sequence,
 * persistent WebGL2 living background, Lenis + GSAP smooth scroll,
 * history-aware hash navigation, and editorial footer.
 */
export function AppShell() {
  const { hash } = useLocation();
  const { scrollTo } = useSmoothScroll();
  const [bootDone, setBootDone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.sessionStorage.getItem('operator_boot_complete') === '1';
    } catch {
      return true;
    }
  });
  const [replayTrigger, setReplayTrigger] = useState(0);

  const replayBuild = useCallback(() => {
    setBootDone(false);
    setReplayTrigger((c) => c + 1);
  }, []);

  const [layoutVersion, setLayoutVersion] = useState(0);
  const activeSection = useActiveSection({
    sectionIds: SECTION_IDS,
    refreshKey: layoutVersion,
  });
  const activeSectionId = (activeSection as SectionId | null) ?? 'about';
  const activeMeta = resolveNavMetaById(activeSectionId);

  // Tracks an initial hash target on page load so async layout changes can re-align it
  const pendingInitialHashRef = useRef<SectionId | null>(
    typeof window !== 'undefined' ? parseHashSection(window.location.hash) : null,
  );

  const alignToSection = useCallback(
    (id: SectionId) => {
      if (id === 'about') {
        scrollTo(0);
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        scrollTo(el, -16);
      }
    },
    [scrollTo],
  );

  /** Deliberate user navigation: pushes browser history entry and scrolls. */
  const scrollToSection = useCallback(
    (id: SectionId) => {
      pendingInitialHashRef.current = null;
      const targetHash = `#${id}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState({ sectionId: id }, '', targetHash);
      }
      alignToSection(id);
    },
    [alignToSection],
  );

  /** Called when lazy sections mount or async GitHub data updates document height. */
  const notifyLayoutSettled = useCallback(() => {
    setLayoutVersion((v) => v + 1);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const pending = pendingInitialHashRef.current;
      if (pending) {
        alignToSection(pending);
      }
    });
  }, [alignToSection]);

  // Cancel pending initial-hash auto-realignment if user manually scrolls
  useEffect(() => {
    const cancelPending = () => {
      pendingInitialHashRef.current = null;
    };
    window.addEventListener('wheel', cancelPending, { passive: true, once: true });
    window.addEventListener('touchstart', cancelPending, { passive: true, once: true });
    return () => {
      window.removeEventListener('wheel', cancelPending);
      window.removeEventListener('touchstart', cancelPending);
    };
  }, []);

  // Align initial hash once boot completes and DOM/ScrollTrigger settle
  useEffect(() => {
    if (!bootDone) return;
    const target = parseHashSection(hash || window.location.hash);
    if (!target) return;

    pendingInitialHashRef.current = target;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        alignToSection(target);
      });
    });

    const settleTimer = window.setTimeout(() => {
      pendingInitialHashRef.current = null;
    }, 2500);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(settleTimer);
    };
  }, [bootDone, hash, alignToSection]);

  // Handle browser Back / Forward without pushing duplicate entries
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const onHistoryChange = () => {
      pendingInitialHashRef.current = null;
      const target = parseHashSection(window.location.hash) ?? 'about';
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        alignToSection(target);
      });
    };

    window.addEventListener('popstate', onHistoryChange);
    window.addEventListener('hashchange', onHistoryChange);
    return () => {
      window.removeEventListener('popstate', onHistoryChange);
      window.removeEventListener('hashchange', onHistoryChange);
    };
  }, [alignToSection]);

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-background text-on-background">
      <BootSequence
        replayTrigger={replayTrigger}
        onComplete={() => setBootDone(true)}
      />
      <LivingBackground />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-gutter-md focus:py-gutter-sm focus:bg-acid-lime focus:text-on-acid-lime focus:font-label focus:text-label-md focus:uppercase"
      >
        Skip to content
      </a>

      <div
        aria-hidden={!bootDone}
        className={`relative z-10 min-h-screen flex flex-col justify-between transition-opacity duration-300 ease-surface-enter ${
          bootDone ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <Navbar
          activeSectionId={activeSectionId}
          onNavigateSection={scrollToSection}
        />

        <main
          id="main-content"
          className="flex-1 flex flex-col px-page-margin-mobile md:px-page-margin"
        >
          <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col">
            <Outlet
              context={
                {
                  scrollToSection,
                  notifyLayoutSettled,
                  replayBuild,
                  bootDone,
                } satisfies AppShellContext
              }
            />
          </div>
        </main>

        <Footer sectionLabel={activeMeta.sectionLabel} />
      </div>
    </div>
  );
}
