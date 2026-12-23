import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BuilderCursor, type CursorColor } from './BuilderCursor';
import { FigmaBox } from './FigmaBox';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface SectionBuilderProps {
  label: string;
  replayTrigger?: number;
  isFinale?: boolean;
  children: ReactNode;
}

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

const SECTION_CURSORS: readonly {
  id: string;
  color: CursorColor;
  start: [number, number];
  mid: [number, number];
  end: [number, number];
}[] = [
  { id: 'header', color: '#3B82F6', start: [8, 8], mid: [36, 10], end: [68, 14] },
  { id: 'grid', color: '#22C55E', start: [88, 12], mid: [62, 22], end: [28, 34] },
  { id: 'data', color: '#B7F36B', start: [14, 72], mid: [44, 46], end: [76, 50] },
  { id: 'tokens', color: '#06B6D4', start: [84, 68], mid: [58, 56], end: [32, 64] },
  { id: 'bind', color: '#F97316', start: [50, 88], mid: [52, 42], end: [82, 26] },
  { id: 'ui', color: '#EC4899', start: [24, 18], mid: [48, 28], end: [42, 44] },
  { id: 'state', color: '#A855F7', start: [74, 24], mid: [70, 48], end: [62, 72] },
  { id: 'dom', color: '#EF4444', start: [30, 62], mid: [20, 48], end: [18, 22] },
  { id: 'css', color: '#3B82F6', start: [64, 82], mid: [78, 66], end: [52, 58] },
  { id: 'sync', color: '#B7F36B', start: [42, 12], mid: [26, 74], end: [86, 42] },
];

const FINALE_SWARM: readonly {
  id: string;
  color: CursorColor;
  x: number;
  y: number;
  dx: number;
  dy: number;
}[] = [
  { id: 'op-01', color: '#B7F36B', x: 14, y: 34, dx: 6, dy: -8 },
  { id: 'op-02', color: '#3B82F6', x: 22, y: 48, dx: -5, dy: -6 },
  { id: 'op-03', color: '#22C55E', x: 30, y: 28, dx: 7, dy: 5 },
  { id: 'op-04', color: '#06B6D4', x: 38, y: 54, dx: -4, dy: -9 },
  { id: 'op-05', color: '#F97316', x: 46, y: 36, dx: 5, dy: 6 },
  { id: 'op-06', color: '#EC4899', x: 54, y: 46, dx: -6, dy: -5 },
  { id: 'op-07', color: '#A855F7', x: 62, y: 30, dx: 4, dy: 8 },
  { id: 'op-08', color: '#EF4444', x: 70, y: 52, dx: -7, dy: -6 },
  { id: 'op-09', color: '#B7F36B', x: 78, y: 38, dx: 6, dy: 4 },
  { id: 'op-10', color: '#3B82F6', x: 86, y: 48, dx: -5, dy: -7 },
  { id: 'op-11', color: '#22C55E', x: 18, y: 66, dx: 8, dy: -4 },
  { id: 'op-12', color: '#06B6D4', x: 34, y: 70, dx: -6, dy: 5 },
  { id: 'op-13', color: '#F97316', x: 50, y: 64, dx: 5, dy: -7 },
  { id: 'op-14', color: '#EC4899', x: 66, y: 68, dx: -4, dy: 6 },
  { id: 'op-15', color: '#A855F7', x: 82, y: 62, dx: 4, dy: -5 },
  { id: 'op-16', color: '#B7F36B', x: 58, y: 24, dx: -8, dy: 7 },
];

const BUILD_MS = 900;
const SWARM_MS = 1200;

/**
 * Wraps a portfolio section so it enters in Figma wireframe state and
 * constructs itself live with #3B82F6 selection boxes and multiplayer cursors on scroll.
 */
export function SectionBuilder({
  label,
  replayTrigger = 0,
  isFinale = false,
  children,
}: SectionBuilderProps) {
  const reducedMotion = usePrefersReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swarmRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [built, setBuilt] = useState<boolean>(reducedMotion);
  const [building, setBuilding] = useState<boolean>(false);
  const [swarming, setSwarming] = useState<boolean>(false);
  const [boxes, setBoxes] = useState<{ header: RectBox | null; body: RectBox | null }>({
    header: null,
    body: null,
  });

  useEffect(() => {
    if (reducedMotion) {
      setBuilt(true);
      setBuilding(false);
      setSwarming(false);
      return;
    }
    if (replayTrigger > 0) {
      setBuilt(false);
      setBuilding(false);
      setSwarming(false);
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

    const measure = () => {
      const h2 = el.querySelector('h2');
      const panel = el.querySelector('.bg-surface-container');
      const hRect = h2?.getBoundingClientRect();
      const pRect = panel?.getBoundingClientRect();
      setBoxes({
        header:
          hRect && hRect.width > 0
            ? { left: hRect.left - 4, top: hRect.top - 4, width: hRect.width + 8, height: hRect.height + 8 }
            : null,
        body:
          pRect && pRect.width > 0
            ? { left: pRect.left, top: pRect.top, width: pRect.width, height: Math.min(pRect.height, 420) }
            : null,
      });
    };
    measure();

    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / BUILD_MS);
      const rect = el.getBoundingClientRect();
      const w = rect.width || window.innerWidth;
      const h = Math.min(rect.height || 520, window.innerHeight * 0.85);
      const baseTop = Math.max(72, rect.top);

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
        const y = baseTop + (py / 100) * h;
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setBuilt(true);
        setBuilding(false);
        if (isFinale) setSwarming(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    const fallbackTimer = window.setTimeout(() => {
      setBuilt(true);
      setBuilding(false);
      if (isFinale) setSwarming(true);
    }, BUILD_MS + 80);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
    };
  }, [building, reducedMotion, isFinale]);

  useEffect(() => {
    if (!swarming || reducedMotion) return;
    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / SWARM_MS);
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;

      for (let i = 0; i < FINALE_SWARM.length; i++) {
        const node = swarmRefs.current[i];
        if (!node) continue;
        const s = FINALE_SWARM[i];
        const x = ((s.x + s.dx * Math.sin(t * Math.PI)) / 100) * vw;
        const y = ((s.y + s.dy * Math.sin(t * Math.PI)) / 100) * vh;
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setSwarming(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [swarming, reducedMotion]);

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
          {boxes.header && (
            <FigmaBox
              left={boxes.header.left}
              top={boxes.header.top}
              width={boxes.header.width}
              height={boxes.header.height}
              label={label}
            />
          )}
          {boxes.body && (
            <FigmaBox
              left={boxes.body.left}
              top={boxes.body.top}
              width={boxes.body.width}
              height={boxes.body.height}
            />
          )}

          {SECTION_CURSORS.map((cursor, index) => (
            <BuilderCursor
              key={cursor.id}
              ref={(node) => {
                cursorRefs.current[index] = node;
              }}
              label={cursor.id}
              color={cursor.color}
            />
          ))}
        </div>
      )}

      {swarming && !reducedMotion && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
        >
          {FINALE_SWARM.map((cursor, index) => (
            <BuilderCursor
              key={cursor.id}
              ref={(node) => {
                swarmRefs.current[index] = node;
              }}
              label={cursor.id}
              color={cursor.color}
            />
          ))}
        </div>
      )}
    </div>
  );
}
