import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BuilderCursor } from './BuilderCursor';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface SectionBuilderProps {
  label: string;
  replayTrigger?: number;
  children: ReactNode;
}

const SECTION_CURSORS: readonly {
  id: string;
  accent?: boolean;
  start: [number, number];
  mid: [number, number];
  end: [number, number];
}[] = [
  { id: 'OP-01 // HEADER', accent: true, start: [8, 6], mid: [36, 8], end: [68, 12] },
  { id: 'OP-02 // LAYOUT', start: [88, 10], mid: [64, 24], end: [28, 36] },
  { id: 'OP-03 // DATA', accent: true, start: [14, 72], mid: [44, 48], end: [76, 52] },
  { id: 'OP-04 // TOKENS', start: [84, 68], mid: [58, 56], end: [32, 64] },
  { id: 'OP-05 // BIND', accent: true, start: [50, 88], mid: [52, 42], end: [82, 26] },
];

const BUILD_MS = 850;

/**
 * Wraps a portfolio section so it enters in raw wireframe state and
 * constructs itself live with 5 collaborative builder cursors on scroll.
 */
export function SectionBuilder({
  label,
  replayTrigger = 0,
  children,
}: SectionBuilderProps) {
  const reducedMotion = usePrefersReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [built, setBuilt] = useState<boolean>(reducedMotion);
  const [building, setBuilding] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setBuilt(true);
      setBuilding(false);
      return;
    }
    if (replayTrigger > 0) {
      setBuilt(false);
      setBuilding(false);
    }
  }, [replayTrigger, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || built || building) return;
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setBuilding(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, built, building]);

  useEffect(() => {
    if (!building || reducedMotion) return;
    const el = wrapperRef.current;
    if (!el) return;

    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / BUILD_MS);
      const rect = el.getBoundingClientRect();
      const w = rect.width || window.innerWidth;
      const h = Math.min(rect.height || 520, window.innerHeight * 0.85);

      for (let i = 0; i < SECTION_CURSORS.length; i++) {
        const node = cursorRefs.current[i];
        if (!node) continue;
        const spec = SECTION_CURSORS[i];
        const segT = t < 0.5 ? t * 2 : (t - 0.5) * 2;
        const eased = segT * segT * (3 - 2 * segT);
        const [from, to] = t < 0.5 ? [spec.start, spec.mid] : [spec.mid, spec.end];
        const px = from[0] + (to[0] - from[0]) * eased;
        const py = from[1] + (to[1] - from[1]) * eased;
        const x = rect.left + (px / 100) * w;
        const y = Math.max(64, rect.top) + (py / 100) * h;
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setBuilt(true);
        setBuilding(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    const fallbackTimer = window.setTimeout(() => {
      setBuilt(true);
      setBuilding(false);
    }, BUILD_MS + 80);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
    };
  }, [building, reducedMotion]);

  return (
    <div
      ref={wrapperRef}
      data-section-built={built ? 'true' : 'false'}
      className="relative"
    >
      {children}

      {building && !reducedMotion && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
        >
          <div className="fixed top-20 left-6 md:left-12 bg-surface-container border border-acid-lime px-2.5 py-1 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-acid-lime inline-block" />
            <span className="font-label text-[10px] text-acid-lime uppercase">
              CONSTRUCTING // {label}
            </span>
          </div>

          {SECTION_CURSORS.map((cursor, index) => (
            <BuilderCursor
              key={cursor.id}
              ref={(node) => {
                cursorRefs.current[index] = node;
              }}
              label={cursor.id}
              accent={cursor.accent}
            />
          ))}
        </div>
      )}
    </div>
  );
}
