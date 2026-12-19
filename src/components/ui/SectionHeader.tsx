import type { ReactNode } from 'react';
import { DecodeText, Reveal, TextReveal } from '@/motion';
import { Badge } from './Badge';

interface SectionHeaderProps {
  sectionCode: string;
  tagLabel?: string;
  title: string;
  subtitle?: string;
  headingId?: string;
  rightSlot?: ReactNode;
}

/** Shared editorial section intro with masked headline & metadata reveal. */
export function SectionHeader({
  sectionCode,
  tagLabel,
  title,
  subtitle,
  headingId,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-gutter-md border-b border-outline-variant pb-gutter-xl"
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
    </section>
  );
}
