import type { ReactNode } from 'react';
import { StatusDot } from './StatusDot';

export type BadgeVariant = 'status' | 'muted' | 'outline' | 'high';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  chamfered?: boolean;
  withDot?: boolean;
  pulseDot?: boolean;
  role?: string;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  status: 'bg-surface-container border border-outline-variant text-on-surface-container',
  muted: 'bg-acid-lime-muted border border-outline text-on-acid-lime-muted',
  outline: 'bg-background border border-outline-variant text-secondary-text',
  high: 'bg-surface-container-high border border-outline text-muted-text',
};

/** Sharp-edged status and metadata badge adhering to OPERATOR token geometry. */
export function Badge({
  children,
  variant = 'status',
  chamfered = variant === 'muted',
  withDot = false,
  pulseDot = true,
  role,
  className = '',
}: BadgeProps) {
  const radiusClass = chamfered ? 'rounded-xs' : 'rounded-none';
  const textSizeClass = variant === 'status' ? 'text-label-md px-gutter-md' : 'text-label-sm px-gutter-sm';

  return (
    <span
      role={role}
      className={`inline-flex items-center gap-gutter-sm py-gutter-xs font-label uppercase ${textSizeClass} ${radiusClass} ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {withDot && <StatusDot pulse={pulseDot} />}
      {children}
    </span>
  );
}
