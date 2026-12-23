import { forwardRef } from 'react';

interface BuilderCursorProps {
  label: string;
  accent?: boolean;
  className?: string;
}

/**
 * Figma/IDE-style collaborative builder cursor used during live DOM construction.
 */
export const BuilderCursor = forwardRef<HTMLDivElement, BuilderCursorProps>(
  function BuilderCursor({ label, accent = false, className = '' }, ref) {
    const fill = accent ? '#B7F36B' : '#E8E9E3';
    const tagBg = accent ? 'bg-acid-lime text-on-acid-lime' : 'bg-surface-container-high text-primary-text border border-outline-variant';

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={`fixed top-0 left-0 pointer-events-none will-change-transform ${className}`}
        style={{ transform: 'translate3d(-120px, -120px, 0)' }}
      >
        <svg width="16" height="18" viewBox="0 0 16 18" fill="none">
          <path
            d="M1 1L6.2 16L8.7 9.8L14.8 7.5L1 1Z"
            fill={fill}
            stroke="#101110"
            strokeWidth="1.25"
            strokeLinejoin="miter"
          />
        </svg>
        <span
          className={`ml-3 -mt-1 inline-block px-1.5 py-0.5 font-label text-[10px] leading-none tracking-wider uppercase whitespace-nowrap ${tagBg}`}
        >
          {label}
        </span>
      </div>
    );
  },
);
