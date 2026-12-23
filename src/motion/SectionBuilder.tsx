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
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  showSize?: boolean;
}

const SECTION_CURSORS: readonly {
  id: string;
  color: CursorColor;
}[] = [
  { id: 'header', color: '#3B82F6' },
  { id: 'grid', color: '#22C55E' },
  { id: 'data', color: '#B7F36B' },
  { id: 'tokens', color: '#06B6D4' },
  { id: 'bind', color: '#F97316' },
  { id: 'ui', color: '#EC4899' },
  { id: 'state', color: '#A855F7' },
  { id: 'dom', color: '#EF4444' },
  { id: 'css', color: '#3B82F6' },
  { id: 'sync', color: '#B7F36B' },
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

const BUILD_MS = 950;
const SWARM_MS = 1250;

function scanSectionBoxes(root: HTMLElement): RectBox[] {
  const vh = window.innerHeight || 800;
  const results: RectBox[] = [];
  let idx = 0;

  for (const el of root.querySelectorAll('h2, .bg-surface-container, button, a')) {
    const r = el.getBoundingClientRect();
    if (r.width < 60 || r.height < 26) continue;
    if (r.bottom < 0 || r.top > vh) continue;

    const dup = results.some(
      (b) => Math.abs(b.left - r.left) < 10 && Math.abs(b.top - r.top) < 10,
    );
    if (dup) continue;

    results.push({
      id: `sec-box-${idx++}`,
      left: r.left,
      top: r.top,
      width: r.width,
      height: Math.min(r.height, 340),
      showSize: r.width >= 200 && r.height >= 40,
    });
    if (results.length >= 10) break;
  }
  return results;
}

/**
 * Wraps a portfolio section so scrolling into view triggers luminous
 * #60A5FA Figma wireframe boxes + 10 colorful cursors assembling the section.
 */
export function SectionBuilder({
  replayTrigger = 0,
  isFinale = false,
  children,
}: SectionBuilderProps) {
  const reducedMotion = usePrefersReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swarmRefs = useRef<(HTMLDivElement | null)[]>([]);
  const boxesRef = useRef<RectBox[]>([]);

  const [built, setBuilt] = useState<boolean>(reducedMotion);
  const [building, setBuilding] = useState<boolean>(false);
  const [swarming, setSwarming] = useState<boolean>(false);
  const [boxes, setBoxes] = useState<RectBox[]>([]);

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

    const measured = scanSectionBoxes(el);
    boxesRef.current = measured;
    setBoxes(measured);

    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / BUILD_MS);
      const liveBoxes = boxesRef.current;

      for (let i = 0; i < SECTION_CURSORS.length; i++) {
        const node = cursorRefs.current[i];
        if (!node) continue;
        const b = liveBoxes.length > 0 ? liveBoxes[i % liveBoxes.length] : null;
        const baseX = b ? b.left + b.width * (i % 2 === 0 ? 0.15 : 0.85) : 160 + i * 70;
        const baseY = b ? b.top + b.height * (i % 3 === 0 ? 0.2 : 0.8) : 240 + (i % 4) * 80;
        const x = baseX + Math.sin(t * Math.PI + i) * 32;
        const y = baseY + Math.cos(t * Math.PI + i) * 18;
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
          {boxes.map((b, i) => (
            <FigmaBox
              key={b.id}
              left={b.left}
              top={b.top}
              width={b.width}
              height={b.height}
              showSize={b.showSize}
              delayMs={i * 20}
            />
          ))}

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
