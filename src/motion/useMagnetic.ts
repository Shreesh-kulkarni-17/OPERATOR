import { useEffect, useRef } from 'react';
import { MOTION_DISTANCE } from './tokens';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface UseMagneticOptions {
  /** Maximum micro-shift in pixels (capped for mechanical restraint). */
  strength?: number;
  disabled?: boolean;
}

/**
 * Subtle magnetic proximity micro-shift for interactive controls.
 * Automatically disabled on coarse pointers (touch) and reduced-motion.
 */
export function useMagnetic<T extends HTMLElement = HTMLElement>({
  strength = MOTION_DISTANCE.magneticMax,
  disabled = false,
}: UseMagneticOptions = {}) {
  const ref = useRef<T | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled || reducedMotion || typeof window === 'undefined') {
      return;
    }

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    const clamped = Math.min(Math.max(strength, 1), 6);

    function onMouseMove(e: MouseEvent) {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      const tx = (relX * 2 * clamped).toFixed(2);
      const ty = (relY * 2 * clamped).toFixed(2);
      el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }

    function onMouseLeave() {
      if (!el) return;
      el.style.transform = 'translate3d(0, 0, 0)';
    }

    el.addEventListener('mousemove', onMouseMove, { passive: true });
    el.addEventListener('mouseleave', onMouseLeave);

    return () => {
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('mouseleave', onMouseLeave);
      el.style.transform = '';
    };
  }, [strength, disabled, reducedMotion]);

  return ref;
}
