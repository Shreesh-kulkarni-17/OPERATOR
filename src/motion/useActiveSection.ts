import { useEffect, useState } from 'react';

interface UseActiveSectionOptions {
  sectionIds: readonly string[];
  rootMargin?: string;
  threshold?: number;
  refreshKey?: number;
}

/**
 * Tracks which section ID is currently active in the viewport.
 * Re-binds cleanly when lazy sections mount (via refreshKey) and uses
 * viewport geometry so tall sections remain accurately highlighted.
 */
export function useActiveSection({
  sectionIds,
  refreshKey = 0,
}: UseActiveSectionOptions): string | null {
  const [activeId, setActiveId] = useState<string | null>(
    sectionIds[0] ?? null,
  );

  useEffect(() => {
    if (sectionIds.length === 0 || typeof window === 'undefined') {
      return;
    }

    let rafId: number | null = null;

    const computeActive = () => {
      rafId = null;
      const anchorY = Math.min(220, window.innerHeight * 0.28);
      let current: string | null = sectionIds[0] ?? null;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          current = id;
        }
      }

      if (current) {
        setActiveId(current);
      }
    };

    const onScrollOrResize = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(computeActive);
      }
    };

    computeActive();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [sectionIds, refreshKey]);

  return activeId;
}
