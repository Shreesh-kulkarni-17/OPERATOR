import { useCallback, useEffect, useRef, useState } from 'react';
import { AlgorithmicNameReveal } from './AlgorithmicNameReveal';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const BOOT_STORAGE_KEY = 'operator_boot_complete';
const TOTAL_DURATION_MS = 2850;

interface CursorSpec {
  id: string;
  accent?: boolean;
  /** Waypoints in viewport percentages [x%, y%] across normalized time 0 -> 1 */
  waypoints: readonly [number, number][];
}

const CURSORS: readonly CursorSpec[] = [
  { id: 'OP-01', accent: true, waypoints: [[8, 12], [32, 8], [50, 7], [50, 31], [48, 42]] },
  { id: 'OP-02', waypoints: [[92, 10], [68, 8], [52, 9], [66, 31], [54, 42]] },
  { id: 'OP-03', accent: true, waypoints: [[12, 88], [22, 62], [34, 62], [44, 72], [46, 46]] },
  { id: 'OP-04', waypoints: [[88, 85], [78, 62], [66, 62], [72, 74], [58, 46]] },
  { id: 'OP-05', waypoints: [[18, 22], [38, 22], [45, 34], [38, 48], [43, 40]] },
  { id: 'OP-06', accent: true, waypoints: [[82, 24], [62, 24], [56, 34], [62, 48], [60, 40]] },
  { id: 'OP-07', waypoints: [[5, 50], [20, 50], [28, 74], [36, 78], [41, 44]] },
  { id: 'OP-08', waypoints: [[95, 52], [80, 52], [74, 70], [80, 74], [63, 44]] },
  { id: 'OP-09', accent: true, waypoints: [[28, 92], [35, 82], [46, 48], [48, 48], [50, 38]] },
  { id: 'OP-10', waypoints: [[72, 94], [66, 82], [70, 68], [76, 68], [52, 38]] },
  { id: 'OP-11', waypoints: [[15, 70], [24, 68], [26, 78], [34, 78], [44, 49]] },
  { id: 'OP-12', accent: true, waypoints: [[85, 68], [76, 68], [72, 78], [68, 72], [58, 49]] },
  { id: 'OP-13', waypoints: [[42, 6], [46, 10], [42, 28], [50, 38], [47, 36]] },
  { id: 'OP-14', waypoints: [[58, 6], [54, 10], [58, 28], [52, 38], [55, 36]] },
  { id: 'OP-15', accent: true, waypoints: [[24, 40], [32, 40], [44, 48], [64, 66], [51, 50]] },
  { id: 'OP-16', waypoints: [[76, 40], [68, 40], [56, 48], [78, 76], [55, 50]] },
] as const;

function sampleWaypoints(waypoints: readonly [number, number][], t: number): [number, number] {
  const segments = waypoints.length - 1;
  const scaled = Math.min(0.9999, Math.max(0, t)) * segments;
  const idx = Math.floor(scaled);
  const localT = scaled - idx;
  // Smoothstep easing per segment
  const eased = localT * localT * (3 - 2 * localT);
  const [x0, y0] = waypoints[idx];
  const [x1, y1] = waypoints[idx + 1];
  return [x0 + (x1 - x0) * eased, y0 + (y1 - y0) * eased];
}

interface BootSequenceProps {
  replayTrigger?: number;
  onComplete?: () => void;
}

/**
 * Self-building multi-cursor OPERATOR opening sequence.
 * 16 autonomous operator cursors draw the wireframe, apply acid-lime tokens,
 * trigger algorithmic typography resolution, and assemble the topology
 * before dissolving cleanly into the live Hero.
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

  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  const [exiting, setExiting] = useState(false);

  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLDivElement | null>(null);

  // Allow explicit replay from Hero [REPLAY BUILD]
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
      // Ignore storage failures in restricted contexts
    }
    setExiting(true);
    window.setTimeout(() => {
      setShouldRender(false);
      onComplete?.();
    }, reducedMotion ? 0 : 320);
  }, [onComplete, reducedMotion]);

  useEffect(() => {
    if (!shouldRender) return;
    if (reducedMotion) {
      finish();
      return;
    }

    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / TOTAL_DURATION_MS);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;

      for (let i = 0; i < CURSORS.length; i++) {
        const el = cursorRefs.current[i];
        if (!el) continue;
        const [px, py] = sampleWaypoints(CURSORS[i].waypoints, ratio);
        const x = (px / 100) * vw;
        const y = (py / 100) * vh;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const t1 = window.setTimeout(() => setStage(1), 650);
    const t2 = window.setTimeout(() => setStage(2), 1450);
    const t3 = window.setTimeout(() => setStage(3), 2200);
    const t4 = window.setTimeout(() => finish(), TOTAL_DURATION_MS);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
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

  const stageLabels = [
    '01 // DRAWING WIREFRAME SHELL',
    '02 // INJECTING TOKENS & TYPOGRAPHY',
    '03 // WIRING 5-NODE TOPOLOGY',
    '04 // COMPILING OPERATOR INTERFACE',
  ] as const;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Building OPERATOR workspace"
      className={`fixed inset-0 z-50 bg-background soc-grid-bg soc-ambient-bg overflow-hidden transition-opacity duration-300 ease-surface-enter ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top Control & Progress Strip */}
      <div className="relative z-20 max-w-6xl mx-auto pt-gutter-md md:pt-gutter-lg px-page-margin-mobile md:px-page-margin">
        <div className="bg-surface-container border border-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md relative overflow-hidden">
          <div
            ref={progressRef}
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-acid-lime origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span className="w-2 h-2 bg-acid-lime inline-block shrink-0" />
            <span className="font-label text-label-sm text-acid-lime uppercase truncate">
              {stageLabels[stage]}
            </span>
          </div>
          <button
            type="button"
            onClick={finish}
            className="min-h-[32px] px-gutter-sm font-label text-label-sm text-secondary-text hover:text-acid-lime uppercase shrink-0 transition-colors duration-state-change"
          >
            [ESC] SKIP
          </button>
        </div>
      </div>

      {/* Self-Constructing Wireframe Stage */}
      <div className="max-w-6xl mx-auto px-page-margin-mobile md:px-page-margin pt-gutter-xl md:pt-gutter-2xl flex flex-col gap-gutter-xl">
        {/* Wireframe Navbar Ghost */}
        <div
          className={`mx-auto w-full md:w-[460px] h-11 border transition-all duration-500 flex items-center justify-between px-gutter-md ${
            stage >= 1
              ? 'border-outline bg-surface-container opacity-100 scale-x-100'
              : 'border-outline-variant/60 opacity-40 scale-x-50'
          }`}
        >
          <span
            className={`px-gutter-sm py-0.5 border font-label text-label-sm transition-colors duration-300 ${
              stage >= 1
                ? 'border-acid-lime text-acid-lime bg-background'
                : 'border-outline-variant text-secondary-text'
            }`}
          >
            SK
          </span>
          <div className="flex gap-gutter-md">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`h-2 w-8 transition-colors duration-300 ${
                  stage >= 1 ? 'bg-outline' : 'bg-surface-container-high'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Hero Wireframe + Color Picker + Algorithmic Name */}
        <div className="max-w-3xl w-full mx-auto border border-dashed border-outline-variant/70 p-gutter-lg md:p-gutter-xl flex flex-col items-center text-center gap-gutter-md relative">
          {/* Floating Palette Swatch Picker */}
          <div
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs border border-outline-variant bg-surface-container transition-all duration-300 ${
              stage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
            }`}
          >
            <span className="font-label text-label-sm text-secondary-text uppercase">
              PALETTE:
            </span>
            <span className="w-3 h-3 bg-background border border-outline inline-block" />
            <span className="w-3 h-3 bg-surface-container border border-outline inline-block" />
            <span
              className={`w-3 h-3 inline-block transition-transform duration-300 ${
                stage >= 1 ? 'bg-acid-lime scale-110' : 'bg-outline'
              }`}
            />
          </div>

          {/* Algorithmic Name Resolution */}
          <div className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
            {stage >= 1 ? (
              <AlgorithmicNameReveal text="SHREESH KULKARNI." durationMs={1100} />
            ) : (
              <span className="font-label text-secondary-text tracking-widest">
                [ALLOCATING_HERO]
              </span>
            )}
          </div>

          <div
            className={`font-headline text-display-md-mobile md:text-headline-md transition-all duration-500 ${
              stage >= 2
                ? 'text-secondary-text opacity-100 translate-y-0'
                : 'text-outline opacity-30 translate-y-2'
            }`}
          >
            Exploring. Building. Securing.
          </div>

          {/* CTA Wireframe -> Acid Lime Fill */}
          <div className="flex flex-wrap justify-center gap-gutter-sm pt-gutter-xs">
            <span
              className={`px-gutter-lg py-gutter-sm border font-label text-label-sm uppercase transition-all duration-500 ${
                stage >= 2
                  ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
                  : 'bg-transparent text-secondary-text border-outline-variant'
              }`}
            >
              EXPLORE MY WORK
            </span>
            <span className="px-gutter-md py-gutter-sm border border-outline-variant font-label text-label-sm text-secondary-text uppercase">
              TRACE ARCHITECTURE
            </span>
          </div>
        </div>

        {/* 12-Col Workbench Wireframe */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
          <div
            className={`md:col-span-7 border p-gutter-md transition-all duration-500 flex flex-col gap-gutter-sm ${
              stage >= 2
                ? 'border-outline bg-surface-container opacity-100'
                : 'border-outline-variant/40 opacity-30'
            }`}
          >
            <span className="font-label text-label-sm text-acid-lime uppercase">
              SYSTEM TELEMETRY // WORKBENCH
            </span>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {[0, 1, 2].map((cell) => (
                <div
                  key={cell}
                  className={`h-10 border-l pl-gutter-sm transition-colors duration-500 ${
                    stage >= 2 ? 'border-acid-lime/60' : 'border-outline-variant'
                  }`}
                />
              ))}
            </div>
          </div>

          <div
            className={`md:col-span-5 border p-gutter-md transition-all duration-500 flex items-center justify-center ${
              stage >= 2
                ? 'border-outline bg-surface-container opacity-100'
                : 'border-outline-variant/40 opacity-30'
            }`}
          >
            <svg viewBox="0 0 220 54" className="w-full h-14 overflow-visible">
              <line
                x1="24"
                y1="38"
                x2="82"
                y2="14"
                stroke={stage >= 2 ? '#B7F36B' : '#30312F'}
                strokeWidth="1.2"
              />
              <line
                x1="82"
                y1="14"
                x2="136"
                y2="40"
                stroke={stage >= 2 ? '#B7F36B' : '#30312F'}
                strokeWidth="1.2"
              />
              <line
                x1="136"
                y1="40"
                x2="194"
                y2="18"
                stroke={stage >= 3 ? '#B7F36B' : '#30312F'}
                strokeWidth="1.2"
              />
              {[
                [24, 38],
                [82, 14],
                [136, 40],
                [194, 18],
              ].map(([nx, ny], i) => (
                <rect
                  key={i}
                  x={nx - 4}
                  y={ny - 4}
                  width="8"
                  height="8"
                  fill={stage >= 3 ? '#B7F36B' : '#101110'}
                  stroke="#B7F36B"
                  strokeWidth="1.5"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* 16 Autonomous Builder Cursors */}
      {CURSORS.map((cursor, idx) => (
        <div
          key={cursor.id}
          ref={(el) => {
            cursorRefs.current[idx] = el;
          }}
          aria-hidden="true"
          className="fixed top-0 left-0 z-30 pointer-events-none will-change-transform flex items-start gap-1"
          style={{
            transform: `translate3d(${cursor.waypoints[0][0]}vw, ${cursor.waypoints[0][1]}vh, 0)`,
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill={cursor.accent ? '#B7F36B' : '#E8E9E3'}
          >
            <path d="M1 1L6 14L8.4 8.4L14 6L1 1Z" />
          </svg>
          <span
            className={`px-1 py-0.5 font-label text-[10px] leading-none uppercase border ${
              cursor.accent
                ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
                : 'bg-surface-container text-on-surface border-outline'
            }`}
          >
            {cursor.id}
          </span>
        </div>
      ))}
    </div>
  );
}
