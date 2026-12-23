interface FigmaBoxProps {
  left: number;
  top: number;
  width: number;
  height: number;
  label?: string;
  wireframe?: boolean;
  scale?: number;
}

/**
 * Bright Figma-blue (#3B82F6) selection bounding box with 4 square corner
 * resize handles, matching the live wireframe/assembly aesthetic.
 */
export function FigmaBox({
  left,
  top,
  width,
  height,
  label,
  wireframe = true,
  scale = 1,
}: FigmaBoxProps) {
  if (width <= 0 || height <= 0) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed pointer-events-none border border-[#3B82F6] transition-transform duration-300 ease-out origin-top-left ${
        wireframe ? 'bg-[#3B82F6]/[0.08]' : 'bg-transparent'
      }`}
      style={{
        left,
        top,
        width,
        height,
        transform: `scale(${scale})`,
      }}
    >
      {/* 4 corner resize handles */}
      <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#3B82F6]" />
      <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#3B82F6]" />
      <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#3B82F6]" />
      <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-[#3B82F6]" />

      {label && (
        <span className="absolute -top-5 left-0 px-1.5 py-0.5 bg-[#3B82F6] text-white font-label text-[9px] leading-none tracking-wider uppercase whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
}
