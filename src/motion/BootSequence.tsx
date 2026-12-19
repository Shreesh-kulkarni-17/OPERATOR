import { useCallback, useEffect, useState } from 'react';
import { AlgorithmicNameReveal } from './AlgorithmicNameReveal';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const BOOT_STORAGE_KEY = 'operator_boot_complete';

const BOOT_STAGES = [
  { code: '01', message: 'STAGE // MOUNTING WORKSPACE SHELL' },
  { code: '02', message: 'STAGE // INITIALIZING SCROLL & MOTION' },
  { code: '03', message: 'STAGE // CALIBRATING NETWORK FIELD' },
  { code: '04', message: 'STAGE // SESSION READY' },
] as const;

const TOTAL_DURATION_MS = 1720;

interface BootSequenceProps {
  onComplete?: () => void;
}

/**
 * Intentional OPERATOR-branded opening sequence (~1.72s on first session visit).
 * Features algorithmic character-resolution, real initialization stages,
 * smooth crossfade into the Hero, Escape skip, and reduced-motion bypass.
 */
export function BootSequence({ onComplete }: BootSequenceProps) {
  const reducedMotion = usePrefersReducedMotion();

  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(BOOT_STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const [stepIndex, setStepIndex] = useState(0);
  const [elapsedRatio, setElapsedRatio] = useState(0);
  const [exiting, setExiting] = useState(false);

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
      setElapsedRatio(ratio);
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const t1 = window.setTimeout(() => setStepIndex(1), 420);
    const t2 = window.setTimeout(() => setStepIndex(2), 880);
    const t3 = window.setTimeout(() => setStepIndex(3), 1340);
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

  const activeStage = BOOT_STAGES[stepIndex] ?? BOOT_STAGES[BOOT_STAGES.length - 1];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Initializing OPERATOR workspace"
      className={`fixed inset-0 z-50 bg-background soc-grid-bg soc-ambient-bg flex items-center justify-center px-page-margin-mobile md:px-page-margin transition-opacity duration-300 ease-surface-enter ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-lg bg-surface-container border border-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
          <div className="inline-flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs bg-background border border-outline font-label text-label-md text-acid-lime uppercase">
              SK
            </span>
            <span className="font-label text-label-md text-on-surface uppercase tracking-wider">
              OPERATOR // INIT
            </span>
          </div>

          <button
            type="button"
            onClick={finish}
            className="min-h-[36px] px-gutter-sm font-label text-label-sm text-secondary-text hover:text-acid-lime uppercase transition-colors duration-state-change ease-state-change"
          >
            [ESC] SKIP
          </button>
        </div>

        {/* Algorithmic Brand Title Resolution */}
        <div className="flex flex-col gap-gutter-xs py-gutter-xs">
          <span className="font-label text-label-sm text-secondary-text uppercase">
            WORKSPACE SEQUENCE
          </span>
          <div className="font-display text-display-md-mobile md:text-display-md text-on-surface uppercase">
            <AlgorithmicNameReveal text="OPERATOR WORKSPACE" durationMs={1150} />
          </div>
        </div>

        {/* Initialization Stages */}
        <div className="flex flex-col gap-gutter-xs font-label text-label-sm border-t border-outline-variant pt-gutter-md">
          {BOOT_STAGES.slice(0, stepIndex + 1).map((stage, idx) => {
            const isCurrent = idx === stepIndex;
            return (
              <div
                key={stage.code}
                className={`flex items-center justify-between ${
                  isCurrent ? 'text-acid-lime' : 'text-secondary-text'
                }`}
              >
                <span>&gt; {stage.message}</span>
                <span className="tabular-nums">[{stage.code}/04]</span>
              </div>
            );
          })}
        </div>

        {/* Time-Paced Sequence Bar (not fake asset percentage) */}
        <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
          <div className="w-full h-1 bg-background border border-outline-variant overflow-hidden">
            <div
              className="h-full bg-acid-lime origin-left"
              style={{ transform: `scaleX(${elapsedRatio.toFixed(4)})` }}
            />
          </div>
          <div className="flex items-center justify-between font-label text-label-sm text-muted-text uppercase tabular-nums">
            <span>INITIALIZATION</span>
            <span>STAGE {activeStage.code} OF 04</span>
          </div>
        </div>
      </div>
    </div>
  );
}
