import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const HEX_GLYPHS = '0123456789ABCDEF';
const TECH_GLYPHS = '/_:#*+=<>|[]';

interface CharCell {
  char: string;
  state: 'locked' | 'active' | 'scrambled';
}

interface AlgorithmicNameRevealProps {
  text: string;
  ready?: boolean;
  replayTrigger?: number;
  durationMs?: number;
  className?: string;
}

function randomGlyph(index: number): string {
  const pool = index % 3 === 0 ? TECH_GLYPHS : HEX_GLYPHS;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Progressive algorithmic character-resolution reveal.
 * Cycles monospace/hex fragments before locking each character into place,
 * with an active acid-lime decryption front and instant reduced-motion fallback.
 */
export function AlgorithmicNameReveal({
  text,
  ready = true,
  replayTrigger = 0,
  durationMs = 950,
  className = '',
}: AlgorithmicNameRevealProps) {
  const reducedMotion = usePrefersReducedMotion();

  const [cells, setCells] = useState<CharCell[]>(() =>
    text.split('').map((char) => ({ char, state: 'locked' })),
  );

  useEffect(() => {
    if (reducedMotion || !ready) {
      setCells(text.split('').map((char) => ({ char, state: 'locked' })));
      return;
    }

    let rafId: number | null = null;
    const startTime = performance.now();
    let lastGlyphTick = 0;

    // Seed initial scrambled state
    setCells(
      text.split('').map((ch, idx) => ({
        char: ch === ' ' ? ' ' : randomGlyph(idx),
        state: ch === ' ' ? 'locked' : 'scrambled',
      })),
    );

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out curve so early characters resolve briskly and final lock feels crisp
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const lockedCount = Math.floor(eased * text.length);

      // Throttle scramble glyph mutation (~28fps) for intentional readability
      const shouldUpdateGlyphs = now - lastGlyphTick >= 34;
      if (shouldUpdateGlyphs) {
        lastGlyphTick = now;
      }

      setCells((prev) =>
        text.split('').map((targetChar, idx) => {
          if (targetChar === ' ' || idx < lockedCount) {
            return { char: targetChar, state: 'locked' };
          }
          const isFront = idx === lockedCount || idx === lockedCount + 1;
          const prevChar = prev[idx]?.char ?? randomGlyph(idx);
          const nextChar = shouldUpdateGlyphs ? randomGlyph(idx) : prevChar;
          return {
            char: nextChar,
            state: isFront ? 'active' : 'scrambled',
          };
        }),
      );

      if (progress < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setCells(text.split('').map((char) => ({ char, state: 'locked' })));
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [text, ready, replayTrigger, durationMs, reducedMotion]);

  return (
    <span aria-label={text} className={className}>
      <span aria-hidden="true" className="inline-block">
        {cells.map((cell, idx) => {
          if (cell.state === 'locked') {
            return <span key={idx}>{cell.char}</span>;
          }
          if (cell.state === 'active') {
            return (
              <span
                key={idx}
                className="text-acid-lime"
              >
                {cell.char}
              </span>
            );
          }
          return (
            <span
              key={idx}
              className="text-secondary-text"
            >
              {cell.char}
            </span>
          );
        })}
      </span>
    </span>
  );
}
