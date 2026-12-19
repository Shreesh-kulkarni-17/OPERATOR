interface StatusDotProps {
  pulse?: boolean;
  tone?: 'accent' | 'muted';
  size?: 'sm' | 'md';
  className?: string;
}

/** Live status indicator dot (only element permitted rounded-full per design system). */
export function StatusDot({
  pulse = true,
  tone = 'accent',
  size = 'md',
  className = '',
}: StatusDotProps) {
  const sizeClass = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';
  const toneClass = tone === 'accent' ? 'bg-acid-lime' : 'bg-secondary-text';
  const pulseClass = pulse ? 'animate-status-dot' : '';

  return (
    <span
      className={`${sizeClass} ${toneClass} ${pulseClass} inline-block rounded-full shrink-0 ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
