import { useCallback, useEffect, useRef, useState } from 'react';
import { BuilderCursor, type CursorColor } from './BuilderCursor';
import { FigmaBox } from './FigmaBox';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const BOOT_STORAGE_KEY = 'operator_boot_complete';
const TOTAL_DURATION_MS = 3000;

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface CursorSpec {
  id: string;
  color: CursorColor;
  /** Angle (radians) around the central SK seed at t = 0 */
  ringAngle: number;
  /** Target viewport normalized [x, y] during wireframe & resolve */
  target: [number, number];
  /** Final scatter normalized [x, y] */
  end: [number, number];
}

const CURSORS: readonly CursorSpec[] = [
  { id: 'layout', color: '#3B82F6', ringAngle: 0.0, target: [0.18, 0.06], end: [0.12, 0.14] },
  { id: 'grid', color: '#22C55E', ringAngle: 0.4, target: [0.82, 0.06], end: [0.88, 0.16] },
  { id: 'type', color: '#B7F36B', ringAngle: 0.8, target: [0.38, 0.34], end: [0.28, 0.36] },
  { id: 'tokens', color: '#06B6D4', ringAngle: 1.2, target: [0.62, 0.32], end: [0.68, 0.34] },
  { id: 'hero', color: '#F97316', ringAngle: 1.6, target: [0.22, 0.52], end: [0.16, 0.56] },
  { id: 'cta', color: '#EC4899', ringAngle: 2.0, target: [0.34, 0.72], end: [0.24, 0.76] },
  { id: 'svg', color: '#A855F7', ringAngle: 2.4, target: [0.76, 0.62], end: [0.84, 0.68] },
  { id: 'nodes', color: '#B7F36B', ringAngle: 2.8, target: [0.64, 0.76], end: [0.72, 0.82] },
  { id: 'nav', color: '#3B82F6', ringAngle: 3.2, target: [0.52, 0.06], end: [0.54, 0.1] },
  { id: 'dom', color: '#EF4444', ringAngle: 3.6, target: [0.14, 0.28], end: [0.08, 0.26] },
  { id: 'css', color: '#06B6D4', ringAngle: 4.0, target: [0.46, 0.54], end: [0.42, 0.58] },
  { id: 'frame', color: '#22C55E', ringAngle: 4.4, target: [0.86, 0.44], end: [0.9, 0.42] },
  { id: 'api', color: '#F97316', ringAngle: 4.8, target: [0.56, 0.64], end: [0.58, 0.7] },
  { id: 'mesh', color: '#A855F7', ringAngle: 5.2, target: [0.26, 0.84], end: [0.18, 0.88] },
  { id: 'core', color: '#EC4899', ringAngle: 5.6, target: [0.7, 0.26], end: [0.76, 0.22] },
  { id: 'sync', color: '#B7F36B', ringAngle: 6.0, target: [0.48, 0.84], end: [0.5, 0.9] },
] as const;

function measureBox(selector: string): RectBox | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface BootSequenceProps {
  replayTrigger?: number;
  onComplete?: () => void;
}

/**
 * 16-cursor live self-building opener modeled after "Website That Builds Itself":
 * 0.0–0.65s: Centered SK seed badge ringed by 16 colorful Figma cursors on empty grid.
 * 0.65–1.85s: Cursors burst outward and drag #3B82F6 Figma bounding boxes around real DOM rects.
 * 1.85–3.0s: Real Hero & Navbar content snaps in inside active blue selection frames.
 */
export function BootSequence({ replayTrigger = 0, onComplete }: BootSequenceProps) {
  const reducedMotion = usePrefersReducedMotion();

  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(BOOT_STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const [phase, setPhase] = useState<'seed' | 'wireframe' | 'resolve'>('seed');
  const [exiting, setExiting] = useState(false);
  const [boxes, setBoxes] = useState<{
    nav: RectBox | null;
    heroTitle: RectBox | null;
    heroBody: RectBox | null;
    topology: RectBox | null;
  }>({ nav: null, heroTitle: null, heroBody: null, topology: null });

  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (replayTrigger > 0) {
      setExiting(false);
      setPhase('seed');
      setShouldRender(true);
    }
  }, [replayTrigger]);

  const finish = useCallback(() => {
    try {
      window.sessionStorage.setItem(BOOT_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    document.documentElement.dataset.buildPhase = 'complete';
    setExiting(true);
    window.setTimeout(() => {
      setShouldRender(false);
      onComplete?.();
    }, reducedMotion ? 0 : 240);
  }, [onComplete, reducedMotion]);

  useEffect(() => {
    if (!shouldRender) {
      document.documentElement.dataset.buildPhase = 'complete';
      return;
    }

    if (reducedMotion) {
      finish();
      return;
    }

    document.documentElement.dataset.buildPhase = 'seed';

    // Measure actual DOM rects while invisible (seed phase keeps layout intact via opacity:0)
    const measureId = requestAnimationFrame(() => {
      setBoxes({
        nav: measureBox('header'),
        heroTitle: measureBox('#about h1'),
        heroBody: measureBox('#about p'),
        topology: measureBox('#about svg'),
      });
    });

    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / TOTAL_DURATION_MS);

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const ringRadius = Math.min(vw, vh) * 0.14;

      for (let i = 0; i < CURSORS.length; i++) {
        const el = cursorRefs.current[i];
        if (!el) continue;
        const spec = CURSORS[i];

        let x: number;
        let y: number;

        if (ratio < 0.22) {
          // Stage 1: Tight ring orbiting/converging around centered SK seed
          const t = ratio / 0.22;
          const angle = spec.ringAngle + t * 0.35;
          const r = ringRadius * (1.25 - 0.25 * t);
          x = cx + Math.cos(angle) * r;
          y = cy + Math.sin(angle) * r;
        } else if (ratio < 0.62) {
          // Stage 2: Burst outward to drag Figma bounding boxes
          const t = easeOutCubic((ratio - 0.22) / 0.4);
          const startX = cx + Math.cos(spec.ringAngle + 0.35) * ringRadius;
          const startY = cy + Math.sin(spec.ringAngle + 0.35) * ringRadius;
          x = startX + (spec.target[0] * vw - startX) * t;
          y = startY + (spec.target[1] * vh - startY) * t;
        } else {
          // Stage 3: Adjust & settle across resolved Hero
          const t = easeOutCubic((ratio - 0.62) / 0.38);
          x = (spec.target[0] + (spec.end[0] - spec.target[0]) * t) * vw;
          y = (spec.target[1] + (spec.end[1] - spec.target[1]) * t) * vh;
        }

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const t1 = window.setTimeout(() => {
      setPhase('wireframe');
      document.documentElement.dataset.buildPhase = 'wireframe';
    }, 650);

    const t2 = window.setTimeout(() => {
      setPhase('resolve');
      document.documentElement.dataset.buildPhase = 'resolve';
    }, 1850);

    const t3 = window.setTimeout(() => finish(), TOTAL_DURATION_MS);

    return () => {
      cancelAnimationFrame(measureId);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [shouldRender, reducedMotion, finish]);

  useEffect(() => {
    if (!shouldRender) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        finish();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shouldRender, finish]);

  if (!shouldRender) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Assembling OPERATOR live interface"
      className={`fixed inset-0 z-50 pointer-events-none overflow-hidden transition-opacity duration-200 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Stage 1: Centered SK seed logo badge */}
      {phase === 'seed' && (
        <div className="fixed inset-0 flex items-center justify-center">
          <div className="w-12 h-12 bg-surface-container border-2 border-acid-lime flex items-center justify-center shadow-lg">
            <span className="font-display text-lg font-bold text-acid-lime tracking-wider">
              SK
            </span>
          </div>
        </div>
      )}

      {/* Stage 2 & 3: Bright #3B82F6 Figma bounding boxes with 4 corner handles */}
      {phase !== 'seed' && (
        <>
          {boxes.nav && (
            <FigmaBox
              left={boxes.nav.left}
              top={boxes.nav.top}
              width={boxes.nav.width}
              height={boxes.nav.height}
              label="header.navbar"
              wireframe={phase === 'wireframe'}
            />
          )}
          {boxes.heroTitle && (
            <FigmaBox
              left={boxes.heroTitle.left - 6}
              top={boxes.heroTitle.top - 4}
              width={boxes.heroTitle.width + 12}
              height={boxes.heroTitle.height + 8}
              label="h1.operator-title"
              wireframe={phase === 'wireframe'}
            />
          )}
          {boxes.heroBody && (
            <FigmaBox
              left={boxes.heroBody.left - 4}
              top={boxes.heroBody.top - 4}
              width={boxes.heroBody.width + 8}
              height={boxes.heroBody.height + 8}
              label="p.profile-bio"
              wireframe={phase === 'wireframe'}
            />
          )}
          {boxes.topology && (
            <FigmaBox
              left={boxes.topology.left}
              top={boxes.topology.top}
              width={boxes.topology.width}
              height={boxes.topology.height}
              label="svg.topology-5node"
              wireframe={phase === 'wireframe'}
            />
          )}
        </>
      )}

      {/* 16 Colorful Figma Multiplayer Cursors */}
      {CURSORS.map((cursor, index) => (
        <BuilderCursor
          key={cursor.id}
          ref={(el) => {
            cursorRefs.current[index] = el;
          }}
          label={cursor.id}
          color={cursor.color}
        />
      ))}

      {/* Subtle bottom-right skip control */}
      <button
        type="button"
        onClick={finish}
        className="fixed bottom-4 right-4 pointer-events-auto px-2.5 py-1 bg-surface-container/90 border border-outline-variant font-label text-[10px] text-secondary-text hover:text-acid-lime hover:border-acid-lime uppercase transition-colors"
      >
        [ESC] SKIP
      </button>
    </div>
  );
}
