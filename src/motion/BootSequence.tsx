import { useCallback, useEffect, useRef, useState } from 'react';
import { BuilderCursor } from './BuilderCursor';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const BOOT_STORAGE_KEY = 'operator_boot_complete';
const TOTAL_DURATION_MS = 2650;

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface CursorRole {
  id: string;
  accent?: boolean;
  /** Waypoints normalized [0..1] in viewport, or snapped to measured rects */
  waypoints: readonly [number, number][];
}

const DEFAULT_CURSORS: readonly CursorRole[] = [
  { id: 'OP-01 // SHELL', accent: true, waypoints: [[0.06, 0.08], [0.5, 0.06], [0.9, 0.08], [0.16, 0.36], [0.14, 0.24]] },
  { id: 'OP-02 // GRID', waypoints: [[0.92, 0.14], [0.82, 0.22], [0.5, 0.52], [0.84, 0.62], [0.74, 0.48]] },
  { id: 'OP-03 // PALETTE', accent: true, waypoints: [[0.82, 0.84], [0.72, 0.3], [0.68, 0.28], [0.56, 0.36], [0.48, 0.44]] },
  { id: 'OP-04 // TYPE', accent: true, waypoints: [[0.14, 0.82], [0.18, 0.34], [0.42, 0.34], [0.36, 0.42], [0.28, 0.4]] },
  { id: 'OP-05 // NODES', waypoints: [[0.78, 0.88], [0.68, 0.66], [0.54, 0.68], [0.62, 0.72], [0.58, 0.62]] },
  { id: 'OP-06 // NAV', waypoints: [[0.22, 0.18], [0.36, 0.05], [0.62, 0.05], [0.78, 0.05], [0.66, 0.09]] },
  { id: 'OP-07', waypoints: [[0.08, 0.52], [0.22, 0.48], [0.32, 0.58], [0.24, 0.66], [0.18, 0.54]] },
  { id: 'OP-08', accent: true, waypoints: [[0.94, 0.48], [0.76, 0.52], [0.66, 0.58], [0.74, 0.68], [0.82, 0.56]] },
  { id: 'OP-09', waypoints: [[0.32, 0.9], [0.38, 0.74], [0.46, 0.64], [0.42, 0.52], [0.34, 0.48]] },
  { id: 'OP-10', waypoints: [[0.64, 0.12], [0.58, 0.24], [0.48, 0.28], [0.54, 0.44], [0.62, 0.36]] },
  { id: 'OP-11', accent: true, waypoints: [[0.18, 0.68], [0.28, 0.62], [0.38, 0.72], [0.48, 0.7], [0.44, 0.58]] },
  { id: 'OP-12', waypoints: [[0.86, 0.3], [0.74, 0.38], [0.64, 0.44], [0.52, 0.5], [0.6, 0.46]] },
] as const;

function sampleWaypoints(waypoints: readonly [number, number][], t: number): [number, number] {
  const segments = waypoints.length - 1;
  const scaled = Math.min(0.9999, Math.max(0, t)) * segments;
  const idx = Math.floor(scaled);
  const localT = scaled - idx;
  const eased = localT * localT * (3 - 2 * localT);
  const [x0, y0] = waypoints[idx];
  const [x1, y1] = waypoints[idx + 1];
  return [x0 + (x1 - x0) * eased, y0 + (y1 - y0) * eased];
}

function measureBox(selector: string): RectBox | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

interface BootSequenceProps {
  replayTrigger?: number;
  onComplete?: () => void;
}

/**
 * Live self-building website opener.
 * Operates directly over the real Navbar & Hero DOM (no opaque modal):
 * cursors measure and draw selection frames around real elements,
 * pick the OPERATOR color palette to snap CSS from wireframe -> styled,
 * and hand off seamlessly to the live interactive site.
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

  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [exiting, setExiting] = useState(false);
  const [boxes, setBoxes] = useState<{
    nav: RectBox | null;
    heroTitle: RectBox | null;
    workbench: RectBox | null;
  }>({ nav: null, heroTitle: null, workbench: null });

  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (replayTrigger > 0) {
      setExiting(false);
      setStage(0);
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
    }, reducedMotion ? 0 : 260);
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

    document.documentElement.dataset.buildPhase = 'wireframe';

    // Measure actual DOM targets on next frame so selection boxes align with real elements
    const measureId = requestAnimationFrame(() => {
      setBoxes({
        nav: measureBox('header'),
        heroTitle: measureBox('#about h1'),
        workbench: measureBox('#about .bg-surface-container'),
      });
    });

    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / TOTAL_DURATION_MS);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;

      for (let i = 0; i < DEFAULT_CURSORS.length; i++) {
        const el = cursorRefs.current[i];
        if (!el) continue;
        const [nx, ny] = sampleWaypoints(DEFAULT_CURSORS[i].waypoints, ratio);
        el.style.transform = `translate3d(${(nx * vw).toFixed(1)}px, ${(ny * vh).toFixed(1)}px, 0)`;
      }

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const t1 = window.setTimeout(() => {
      setStage(1);
      document.documentElement.dataset.buildPhase = 'palette';
    }, 1050);

    const t2 = window.setTimeout(() => {
      setStage(2);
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

  const stageLabel =
    stage === 0
      ? '01 // DRAWING LIVE WIREFRAME'
      : stage === 1
        ? '02 // APPLYING #B7F36B PALETTE'
        : '03 // SNAPPING OPERATOR UI';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Building OPERATOR interface"
      className={`fixed inset-0 z-50 pointer-events-none overflow-hidden transition-opacity duration-200 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top 2px live build progress hairline */}
      <div
        ref={progressRef}
        className="fixed top-0 left-0 right-0 h-[2px] bg-acid-lime origin-left z-50"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Real-DOM selection bounding boxes */}
      {boxes.nav && (
        <div
          className="fixed border border-acid-lime/70 transition-opacity duration-200"
          style={{
            left: boxes.nav.left,
            top: boxes.nav.top,
            width: boxes.nav.width,
            height: boxes.nav.height,
          }}
        >
          <span className="absolute -bottom-4 left-2 px-1 bg-acid-lime text-on-acid-lime font-label text-[9px] uppercase">
            NAVBAR · {Math.round(boxes.nav.width)}×{Math.round(boxes.nav.height)}
          </span>
        </div>
      )}

      {boxes.heroTitle && (
        <div
          className={`fixed border transition-all duration-200 ${
            stage >= 1 ? 'border-acid-lime' : 'border-primary-text/50 border-dashed'
          }`}
          style={{
            left: boxes.heroTitle.left - 6,
            top: boxes.heroTitle.top - 4,
            width: boxes.heroTitle.width + 12,
            height: boxes.heroTitle.height + 8,
          }}
        >
          <span className="absolute -top-4 left-0 px-1 bg-surface-container border border-acid-lime text-acid-lime font-label text-[9px] uppercase">
            H1 // DISPLAY · {Math.round(boxes.heroTitle.width)}×{Math.round(boxes.heroTitle.height)}
          </span>
        </div>
      )}

      {boxes.workbench && (
        <div
          className={`fixed border transition-all duration-200 ${
            stage >= 2 ? 'border-acid-lime/80' : 'border-outline/70 border-dashed'
          }`}
          style={{
            left: boxes.workbench.left,
            top: boxes.workbench.top,
            width: boxes.workbench.width,
            height: boxes.workbench.height,
          }}
        >
          <span className="absolute -top-4 right-0 px-1 bg-surface-container border border-outline-variant text-secondary-text font-label text-[9px] uppercase">
            TOPOLOGY · {Math.round(boxes.workbench.width)}×{Math.round(boxes.workbench.height)}
          </span>
        </div>
      )}

      {/* Floating Palette Picker triggered by OP-03 */}
      <div
        className={`fixed top-20 right-6 md:right-12 bg-surface-container border px-3 py-2 flex items-center gap-2 transition-all duration-200 ${
          stage >= 1 ? 'border-acid-lime scale-100 opacity-100' : 'border-outline-variant scale-95 opacity-85'
        }`}
      >
        <span className="font-label text-[10px] text-secondary-text uppercase">THEME</span>
        <span className="w-3.5 h-3.5 bg-background border border-outline inline-block" />
        <span className="w-3.5 h-3.5 bg-surface-container-high border border-outline inline-block" />
        <span
          className={`w-3.5 h-3.5 bg-acid-lime inline-block transition-transform duration-150 ${
            stage >= 1 ? 'scale-125 ring-1 ring-primary-text' : 'scale-100'
          }`}
        />
        <span className="w-3.5 h-3.5 bg-primary-text inline-block" />
      </div>

      {/* Live 12 collaborative builder cursors */}
      {DEFAULT_CURSORS.map((cursor, index) => (
        <BuilderCursor
          key={cursor.id}
          ref={(el) => {
            cursorRefs.current[index] = el;
          }}
          label={cursor.id}
          accent={cursor.accent}
        />
      ))}

      {/* Compact bottom-right status & skip pill */}
      <div className="fixed bottom-5 right-5 pointer-events-auto bg-surface-container/95 border border-outline-variant px-3 py-1.5 flex items-center gap-3">
        <span className="w-2 h-2 bg-acid-lime inline-block" />
        <span className="font-label text-label-sm text-acid-lime uppercase">{stageLabel}</span>
        <button
          type="button"
          onClick={finish}
          className="px-2 py-0.5 border border-outline-variant font-label text-label-sm text-secondary-text hover:text-acid-lime hover:border-acid-lime uppercase transition-colors"
        >
          [ESC] SKIP
        </button>
      </div>
    </div>
  );
}
