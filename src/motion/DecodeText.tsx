import { useEffect, useState } from 'react';
import { useInViewReveal } from './useInViewReveal';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-.:';

interface DecodeTextProps {
  text: string;
  delay?: number;
  durationMs?: number;
  ready?: boolean;
  className?: string;
}

/**
 * Fast terminal character-decode reveal for technical labels and headings.
 * Falls back immediately to plain text under prefers-reduced-motion.
 */
export function DecodeText({
  text,
  delay = 0,
  durationMs = 420,
  ready = true,
  className = '',
}: DecodeTextProps) {
  const { ref, isVisible, reducedMotion } = useInViewReveal<HTMLSpanElement>();
  const [display, setDisplay] = useState(text);
  const active = ready && isVisible;

  useEffect(() => {
    if (reducedMotion || !active) {
      setDisplay(text);
      return;
    }

    let frameId: number | null = null;
    let startTimer: number | null = null;

    startTimer = window.setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const resolvedCount = Math.floor(progress * text.length);

        let next = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === ' ' || i < resolvedCount) {
            next += ch;
          } else {
            next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setDisplay(next);

        if (progress < 1) {
          frameId = requestAnimationFrame(step);
        } else {
          setDisplay(text);
        }
      };
      frameId = requestAnimationFrame(step);
    }, delay);

    return () => {
      if (startTimer !== null) window.clearTimeout(startTimer);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [text, delay, durationMs, active, reducedMotion]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
