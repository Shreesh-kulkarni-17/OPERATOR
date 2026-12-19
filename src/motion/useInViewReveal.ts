import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface UseInViewRevealOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  /** Safety timeout (ms) ensuring content is never stuck hidden if observer fails. */
  fallbackTimeoutMs?: number;
}

/**
 * Lightweight IntersectionObserver reveal hook.
 * Guarantees visibility under reduced-motion or observer fallback.
 */
export function useInViewReveal<T extends HTMLElement = HTMLDivElement>({
  threshold = 0.05,
  rootMargin = '0px 0px 0px 0px',
  once = true,
  fallbackTimeoutMs = 700,
}: UseInViewRevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState<boolean>(() => reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true);
      return;
    }

    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    let revealed = false;
    const reveal = () => {
      revealed = true;
      setIsVisible(true);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setIsVisible(false);
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);

    // Safety fallback: never leave content permanently hidden
    const fallbackTimer = window.setTimeout(() => {
      if (!revealed) {
        reveal();
        observer.disconnect();
      }
    }, fallbackTimeoutMs);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [threshold, rootMargin, once, fallbackTimeoutMs, reducedMotion]);

  return { ref, isVisible, reducedMotion };
}
