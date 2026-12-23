interface FigmaBoxProps {
  left: number;
  top: number;
  width: number;
  height: number;
  showSize?: boolean;
  wireframe?: boolean;
  delayMs?: number;
}

/**
 * Luminous Figma-blue (#60A5FA / #3B82F6) wireframe bounding box with 4 crisp
 * white corner resize handles and centered bottom W × H dimension badge.
 */
export function FigmaBox({
  left,
  top,
  width,
  height,
  showSize = false,
  wireframe = true,
  delayMs = 0,
}: FigmaBoxProps) {
  if (width <= 0 || height <= 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed pointer-events-none transition-all duration-300 ease-out"
      style={{
        left,
        top,
        width,
        height,
        border: wireframe ? '1px solid rgba(96, 165, 250, 0.95)' : '1px solid rgba(96, 165, 250, 0.45)',
        backgroundColor: wireframe ? 'rgba(59, 130, 246, 0.13)' : 'rgba(59, 130, 246, 0.02)',
        boxShadow: wireframe ? '0 0 14px rgba(59, 130, 246, 0.28)' : 'none',
        transitionDelay: `${delayMs}ms`,
      }}
    >
      {/* 4 sharp corner resize handles */}
      <span className="absolute -top-[3px] -left-[3px] w-[6px] h-[6px] bg-white border border-[#3B82F6]" />
      <span className="absolute -top-[3px] -right-[3px] w-[6px] h-[6px] bg-white border border-[#3B82F6]" />
      <span className="absolute -bottom-[3px] -left-[3px] w-[6px] h-[6px] bg-white border border-[#3B82F6]" />
      <span className="absolute -bottom-[3px] -right-[3px] w-[6px] h-[6px] bg-white border border-[#3B82F6]" />

      {/* Centered bottom dimension badge (Figma style) */}
      {showSize && (
        <span className="absolute -bottom-[15px] left-1/2 -translate-x-1/2 px-1 py-[1px] bg-[#3B82F6] text-white font-label text-[8px] leading-none tracking-wide whitespace-nowrap rounded-[2px]">
          {Math.round(width)} × {Math.round(height)}
        </span>
      )}
    </div>
  );
}
