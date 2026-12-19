import { useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { ensureGsapPlugins, gsap } from './gsap';

/**
 * Runs a GSAP context scoped to a container ref with automatic revert cleanup
 * to prevent duplicate animations and leaked ScrollTriggers.
 */
export function useGsapContext(
  setup: (context: gsap.Context) => void,
  scope: RefObject<HTMLElement | null>,
  deps: DependencyList = [],
): void {
  useLayoutEffect(() => {
    ensureGsapPlugins();
    const el = scope.current;
    if (!el) return;

    const ctx = gsap.context(setup, el);
    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
