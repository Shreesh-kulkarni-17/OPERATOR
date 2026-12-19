import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { ensureGsapPlugins, gsap, ScrollTrigger } from './gsap';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/**
 * Integrates Lenis smooth scrolling with GSAP's ticker and ScrollTrigger.
 * Automatically bypassed when prefers-reduced-motion is enabled.
 */
export function useSmoothScroll() {
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    ensureGsapPlugins();

    if (reducedMotion || typeof window === 'undefined') {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    lenisRef.current = lenis;

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onLenisScroll);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', onLenisScroll);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollTo = useCallback(
    (target: string | HTMLElement | number, offset = 0) => {
      if (reducedMotion || !lenisRef.current) {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' });
        } else {
          const el =
            typeof target === 'string' ? document.querySelector(target) : target;
          if (el instanceof HTMLElement) {
            el.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
        }
        return;
      }

      lenisRef.current.scrollTo(target, { offset });
    },
    [reducedMotion],
  );

  return { scrollTo, lenisRef, reducedMotion };
}
