import { useCallback, useEffect, useRef, useState } from 'react';
import { BuilderCursor, type CursorColor } from './BuilderCursor';
import { FigmaBox } from './FigmaBox';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export const BOOT_STORAGE_KEY = 'operator_boot_v2_complete';
const TOTAL_DURATION_MS = 3200;

interface RectBox {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  showSize?: boolean;
}

interface CursorSpec {
  id: string;
  color: CursorColor;
  ringAngle: number;
}

const CURSORS: readonly CursorSpec[] = [
  { id: 'nav', color: '#3B82F6', ringAngle: (0 / 16) * Math.PI * 2 },
  { id: 'grid', color: '#22C55E', ringAngle: (1 / 16) * Math.PI * 2 },
  { id: 'type', color: '#B7F36B', ringAngle: (2 / 16) * Math.PI * 2 },
  { id: 'color', color: '#06B6D4', ringAngle: (3 / 16) * Math.PI * 2 },
  { id: 'hero', color: '#F97316', ringAngle: (4 / 16) * Math.PI * 2 },
  { id: 'cta', color: '#EC4899', ringAngle: (5 / 16) * Math.PI * 2 },
  { id: 'svg', color: '#A855F7', ringAngle: (6 / 16) * Math.PI * 2 },
  { id: 'node', color: '#B7F36B', ringAngle: (7 / 16) * Math.PI * 2 },
  { id: 'box', color: '#3B82F6', ringAngle: (8 / 16) * Math.PI * 2 },
  { id: 'dom', color: '#EF4444', ringAngle: (9 / 16) * Math.PI * 2 },
  { id: 'css', color: '#06B6D4', ringAngle: (10 / 16) * Math.PI * 2 },
  { id: 'ui', color: '#22C55E', ringAngle: (11 / 16) * Math.PI * 2 },
  { id: 'api', color: '#F97316', ringAngle: (12 / 16) * Math.PI * 2 },
  { id: 'mesh', color: '#A855F7', ringAngle: (13 / 16) * Math.PI * 2 },
  { id: 'core', color: '#EC4899', ringAngle: (14 / 16) * Math.PI * 2 },
  { id: 'sync', color: '#B7F36B', ringAngle: (15 / 16) * Math.PI * 2 },
] as const;

function scanHeroBoxes(): RectBox[] {
  const vh = window.innerHeight || 800;
  const selectors = [
    'header a',
    'header button',
    '#about h1',
    '#about h2',
    '#about p',
    '#about a',
    '#about button',
    '#about .hero-badge-row > *',
    '#about .bg-surface-container',
  ];

  const seen: RectBox[] = [];
  let idx = 0;

  for (const el of document.querySelectorAll(selectors.join(','))) {
    const r = el.getBoundingClientRect();
    // Skip hidden, off-screen, or tiny decorative elements (like 16x16 button icons)
    if (r.width < 32 || r.height < 18) continue;
    if (r.bottom < 0 || r.top > vh - 8) continue;
    if (r.width > window.innerWidth * 0.98 && r.height > vh * 0.9) continue;

    // Avoid exact duplicates
    const dup = seen.some(
      (b) =>
        Math.abs(b.left - r.left) < 6 &&
        Math.abs(b.top - r.top) < 6 &&
        Math.abs(b.width - r.width) < 8 &&
        Math.abs(b.height - r.height) < 8,
    );
    if (dup) continue;

    seen.push({
      id: `box-${idx++}`,
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      showSize: r.width >= 180 && r.height >= 36,
    });

    if (seen.length >= 20) break;
  }

  return seen;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface BootSequenceProps {
  replayTrigger?: number;
  onComplete?: () => void;
}

/**
 * Full-page Figma-style live assembly opener:
 * 0.00–0.65s (seed): Centered SK seed badge ringed by 16 sleek cursors on clean dark grid.
 * 0.65–1.95s (wireframe): Cursors fly to every visible Navbar & Hero element and draw
 *                         luminous #60A5FA Figma wireframe boxes with W × H badges.
 * 1.95–3.20s (resolve): Floating color-swatch picker clicks #B7F36B and real content
 *                       snaps crisply inside the boxes before releasing cleanly.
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
  const [boxes, setBoxes] = useState<RectBox[]>([]);
  const boxesRef = useRef<RectBox[]>([]);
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
    }, reducedMotion ? 0 : 260);
  }, [onComplete, reducedMotion]);

  useEffect(() => {
    if (!shouldRender) {
      document.documentElement.dataset.buildPhase = 'complete';
      onComplete?.();
      return;
    }

    if (reducedMotion) {
      finish();
      return;
    }

    document.documentElement.dataset.buildPhase = 'seed';

    const measureId = requestAnimationFrame(() => {
      const measured = scanHeroBoxes();
      boxesRef.current = measured;
      setBoxes(measured);
    });

    const start = performance.now();
    let rafId: number | null = null;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / TOTAL_DURATION_MS);
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const ringRadius = Math.max(110, Math.min(vw, vh) * 0.22);
      const liveBoxes = boxesRef.current;

      for (let i = 0; i < CURSORS.length; i++) {
        const el = cursorRefs.current[i];
        if (!el) continue;
        const spec = CURSORS[i];
        const targetBox = liveBoxes.length > 0 ? liveBoxes[i % liveBoxes.length] : null;
        const tx = targetBox ? targetBox.left + targetBox.width * ((i % 2 === 0) ? 0.92 : 0.12) : vw * (0.2 + (i % 4) * 0.2);
        const ty = targetBox ? targetBox.top + targetBox.height * ((i % 3 === 0) ? 0.85 : 0.2) : vh * (0.2 + Math.floor(i / 4) * 0.2);

        let x: number;
        let y: number;

        if (ratio < 0.2) {
          const t = ratio / 0.2;
          const angle = spec.ringAngle + t * 0.22;
          const r = ringRadius * (1.18 - 0.18 * t);
          x = cx + Math.cos(angle) * r;
          y = cy + Math.sin(angle) * r;
        } else if (ratio < 0.62) {
          const t = easeOutCubic((ratio - 0.2) / 0.42);
          const sx = cx + Math.cos(spec.ringAngle + 0.22) * ringRadius;
          const sy = cy + Math.sin(spec.ringAngle + 0.22) * ringRadius;
          x = sx + (tx - sx) * t;
          y = sy + (ty - sy) * t;
        } else {
          const t = (ratio - 0.62) / 0.38;
          x = tx + Math.sin(t * Math.PI + i) * 18;
          y = ty + Math.cos(t * Math.PI + i) * 12;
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
    }, 1950);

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
      if (e.key === 'Escape') finish();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shouldRender, finish]);

  if (!shouldRender) return null;

  const h1Box = boxes.find((b) => b.width > 240 && b.height >= 44 && b.top > 80);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Assembling OPERATOR live interface"
      className={`fixed inset-0 z-50 pointer-events-none overflow-hidden transition-opacity duration-200 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Stage 1: Centered SK seed badge */}
      {phase === 'seed' && (
        <div className="fixed inset-0 flex items-center justify-center">
          <div className="w-14 h-14 bg-surface-container border-2 border-acid-lime flex items-center justify-center shadow-[0_0_24px_rgba(183,243,107,0.28)]">
            <span className="font-display text-xl font-bold text-acid-lime tracking-wider">
              SK
            </span>
          </div>
        </div>
      )}

      {/* Stage 2 & 3: Luminous Figma wireframe boxes around EVERY visible element */}
      {phase !== 'seed' && (
        <>
          {boxes.map((box, i) => (
            <FigmaBox
              key={box.id}
              left={box.left - 2}
              top={box.top - 2}
              width={box.width + 4}
              height={box.height + 4}
              showSize={box.showSize}
              wireframe={phase === 'wireframe'}
              delayMs={i * 18}
            />
          ))}

          {/* Floating compact 3-color swatch bar next to hero title (like reference video) */}
          {phase === 'resolve' && h1Box && (
            <div
              className="fixed flex items-center gap-1.5 px-2 py-1.5 bg-[#111211]/95 border border-outline rounded-full shadow-lg"
              style={{
                left: Math.min(window.innerWidth - 110, h1Box.left + h1Box.width * 0.55),
                top: Math.max(76, h1Box.top + h1Box.height - 8),
              }}
            >
              <span className="w-3 h-3 rounded-full bg-acid-lime ring-2 ring-white inline-block" />
              <span className="w-3 h-3 rounded-full bg-[#EC4899] inline-block" />
              <span className="w-3 h-3 rounded-full bg-[#3B82F6] inline-block" />
            </div>
          )}
        </>
      )}

      {/* 16 Sleek Figma Multiplayer Cursors */}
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
