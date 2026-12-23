import type { ReactNode } from 'react';
import { DecodeText, Reveal, TextReveal, useInViewReveal } from '@/motion';
import { Badge } from './Badge';

interface SectionHeaderProps {
  sectionCode: string;
  tagLabel?: string;
  title: string;
  subtitle?: string;
  headingId?: string;
  rightSlot?: ReactNode;
}

/**
 * Shared editorial section intro with masked headline, metadata decode,
 * and a brief self-building border trace on viewport entry.
 */
export function SectionHeader({
  sectionCode,
  tagLabel,
  title,
  subtitle,
  headingId,
  rightSlot,
}: SectionHeaderProps) {
  const { ref, isVisible, reducedMotion } = useInViewReveal<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      className="relative flex flex-col gap-gutter-md pb-gutter-xl"
    >
      <Reveal direction="down" distance={10}>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Badge variant="status" withDot>
              <DecodeText text={sectionCode} durationMs={380} />
            </Badge>
            {tagLabel && (
              <Badge variant="muted" chamfered>
                {tagLabel}
              </Badge>
            )}
          </div>
          {rightSlot}
        </div>
      </Reveal>

      <TextReveal delay={70}>
        <h1
          id={headingId}
          className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase text-balance"
        >
          {title}
        </h1>
      </TextReveal>

      {subtitle && (
        <Reveal direction="up" distance={12} delay={130}>
          <p className="font-body text-body-lg text-muted-text max-w-prose text-pretty">
            {subtitle}
          </p>
        </Reveal>
      )}

      {/* Self-drawing bottom border with traveling builder cursor */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[1px] bg-outline-variant/40 overflow-visible"
      >
        <div
          className="h-full bg-outline-variant origin-left transition-transform duration-700 ease-surface-enter"
          style={{
            transform:
              reducedMotion || isVisible ? 'scaleX(1)' : 'scaleX(0)',
          }}
        />
        {!reducedMotion && (
          <span
            className="absolute -top-[5px] left-0 pointer-events-none transition-all duration-700 ease-surface-enter"
            style={{
              left: isVisible ? '100%' : '0%',
              opacity: isVisible ? 0 : 1,
            }}
          >
            <svg width="11" height="11" viewBox="0 0 16 16" fill="#B7F36B">
              <path d="M1 1L6 14L8.4 8.4L14 6L1 1Z" />
            </svg>
          </span>
        )}
      </div>
    </section>
  );
}
