import { forwardRef } from 'react';

export type CursorColor =
  | '#3B82F6'
  | '#22C55E'
  | '#B7F36B'
  | '#06B6D4'
  | '#F97316'
  | '#EC4899'
  | '#A855F7'
  | '#EF4444';

interface BuilderCursorProps {
  label: string;
  color?: CursorColor;
  className?: string;
}

/**
 * Figma-style multiplayer cursor: crisp white pointer with dark outline
 * and a bright colored rounded pill badge attached below-right.
 */
export const BuilderCursor = forwardRef<HTMLDivElement, BuilderCursorProps>(
  function BuilderCursor({ label, color = '#3B82F6', className = '' }, ref) {
    const darkText = color === '#B7F36B' || color === '#22C55E' || color === '#06B6D4';

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={`fixed top-0 left-0 pointer-events-none will-change-transform ${className}`}
        style={{ transform: 'translate3d(-160px, -160px, 0)' }}
      >
        <svg width="16" height="19" viewBox="0 0 16 19" fill="none">
          <path
            d="M1.2 1.2L6.2 17L8.9 10.4L15 8.1L1.2 1.2Z"
            fill="#FFFFFF"
            stroke="#0A0A0A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
        <span
          className="ml-3 -mt-1 inline-block rounded-full px-2 py-0.5 font-label text-[9px] font-medium leading-none tracking-wide whitespace-nowrap shadow-sm"
          style={{
            backgroundColor: color,
            color: darkText ? '#0B0C0B' : '#FFFFFF',
          }}
        >
          {label}
        </span>
      </div>
    );
  },
);
