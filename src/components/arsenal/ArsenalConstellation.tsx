import { useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { ARSENAL_MODULES } from '@/data/arsenal';
import { usePrefersReducedMotion } from '@/motion';
import type { ArsenalGroupId, ArsenalTool } from '@/types/portfolio';

interface ArsenalConstellationProps {
  activeDomain: ArsenalGroupId;
  isolatedDomain: ArsenalGroupId | null;
  selectedToolId: string;
  onSelectTool: (tool: ArsenalTool) => void;
  onIsolateDomain: (domain: ArsenalGroupId | null) => void;
}

interface PositionedNode {
  tool: ArsenalTool;
  x: number;
  y: number;
}

const HUB_COORDS: Record<ArsenalGroupId, { x: number; y: number }> = {
  languages: { x: 165, y: 110 },
  security: { x: 495, y: 110 },
  environment: { x: 165, y: 330 },
  technologies: { x: 495, y: 330 },
};

const SLOT_OFFSETS_4: readonly [number, number][] = [
  [-86, -48],
  [84, -48],
  [-86, 52],
  [84, 52],
];

const SLOT_OFFSETS_5: readonly [number, number][] = [
  [-90, -50],
  [86, -50],
  [-94, 48],
  [90, 48],
  [0, 68],
];

function computeNodeOffset(index: number, total: number): [number, number] {
  if (total <= 4 && index < SLOT_OFFSETS_4.length) {
    return SLOT_OFFSETS_4[index];
  }
  if (total === 5 && index < SLOT_OFFSETS_5.length) {
    return SLOT_OFFSETS_5[index];
  }
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return [Math.round(Math.cos(angle) * 86), Math.round(Math.sin(angle) * 56)];
}

/**
 * Interactive data-driven SVG constellation mapping all 4 technical domains
 * and cross-domain tool relationships.
 */
export function ArsenalConstellation({
  activeDomain,
  isolatedDomain,
  selectedToolId,
  onSelectTool,
  onIsolateDomain,
}: ArsenalConstellationProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [hoveredToolId, setHoveredToolId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: 330,
    y: 220,
    active: false,
  });

  const { nodes, nodeMap, crossEdges } = useMemo(() => {
    const list: PositionedNode[] = [];
    const map = new Map<string, PositionedNode>();

    for (const mod of ARSENAL_MODULES) {
      const hub = HUB_COORDS[mod.id];
      mod.tools.forEach((tool, idx) => {
        const [dx, dy] = computeNodeOffset(idx, mod.tools.length);
        const positioned = { tool, x: hub.x + dx, y: hub.y + dy };
        list.push(positioned);
        map.set(tool.id, positioned);
      });
    }

    const edgeSet = new Set<string>();
    const edges: [PositionedNode, PositionedNode][] = [];
    for (const pos of list) {
      for (const targetId of pos.tool.relatedIds) {
        const target = map.get(targetId);
        if (!target) continue;
        const key = [pos.tool.id, targetId].sort().join('::');
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([pos, target]);
        }
      }
    }

    return { nodes: list, nodeMap: map, crossEdges: edges };
  }, []);

  const focusToolId = hoveredToolId ?? selectedToolId;
  const focusNode = nodeMap.get(focusToolId);
  const highlightedDomain = isolatedDomain ?? activeDomain;

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    setPointer({
      x: ((e.clientX - rect.left) / rect.width) * 660,
      y: ((e.clientY - rect.top) / rect.height) * 440,
      active: true,
    });
  }

  function handlePointerLeave() {
    setPointer((prev) => ({ ...prev, active: false }));
  }

  return (
    <Card
      as="div"
      variant="outlined"
      padding="md"
      className="flex flex-col gap-gutter-sm scroll-mt-24"
    >
      {/* Top Bar: Domain Isolation Controls */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
        <div className="flex items-center gap-gutter-xs">
          <span className="w-2 h-2 bg-acid-lime inline-block" aria-hidden="true" />
          <span className="font-label text-label-sm text-on-surface-container uppercase">
            CONSTELLATION // {isolatedDomain ? `ISOLATED: ${isolatedDomain.toUpperCase()}` : 'FULL MAP'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Isolate constellation domain">
          {isolatedDomain && (
            <button
              type="button"
              onClick={() => onIsolateDomain(null)}
              className="min-h-[32px] px-gutter-sm py-gutter-xs bg-acid-lime text-on-acid-lime border border-acid-lime font-label text-label-sm uppercase transition-colors duration-state-change"
            >
              Restore full
            </button>
          )}
          {ARSENAL_MODULES.map((mod) => {
            const isIso = isolatedDomain === mod.id;
            const isAct = !isolatedDomain && activeDomain === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                aria-pressed={isIso}
                onClick={() => onIsolateDomain(isIso ? null : mod.id)}
                className={`min-h-[32px] px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase transition-colors duration-state-change ${
                  isIso
                    ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
                    : isAct
                      ? 'bg-background text-acid-lime border-acid-lime'
                      : 'bg-background text-secondary-text border-outline-variant hover:border-acid-lime hover:text-on-surface'
                }`}
              >
                {mod.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive SVG Constellation */}
      <div className="bg-background border border-outline-variant p-gutter-xs">
        <svg
          ref={svgRef}
          viewBox="0 0 660 440"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="w-full h-auto overflow-visible touch-manipulation select-none"
          role="group"
          aria-label="Interactive four-domain technical constellation"
        >
          {/* Subtle quadrant dividers */}
          <line x1="330" y1="16" x2="330" y2="424" stroke="#1B1C1B" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="16" y1="220" x2="644" y2="220" stroke="#1B1C1B" strokeWidth="1" strokeDasharray="4 4" />

          {/* Intra-domain spokes (hub -> tool) */}
          {nodes.map(({ tool, x, y }) => {
            const hub = HUB_COORDS[tool.groupId];
            const domainVisible = !isolatedDomain || isolatedDomain === tool.groupId;
            const isHighlighted =
              domainVisible &&
              (highlightedDomain === tool.groupId ||
                focusToolId === tool.id ||
                focusNode?.tool.relatedIds.includes(tool.id));

            return (
              <line
                key={`spoke-${tool.id}`}
                x1={hub.x}
                y1={hub.y}
                x2={x}
                y2={y}
                stroke={isHighlighted ? '#B7F36B' : '#30312F'}
                strokeOpacity={!domainVisible ? 0.14 : isHighlighted ? 0.55 : 0.45}
                strokeWidth={isHighlighted ? 1.2 : 0.9}
              />
            );
          })}

          {/* Cross-domain relationship edges */}
          {crossEdges.map(([a, b]) => {
            const connectsToFocus =
              a.tool.id === focusToolId || b.tool.id === focusToolId;
            const touchesIsolated =
              !isolatedDomain ||
              a.tool.groupId === isolatedDomain ||
              b.tool.groupId === isolatedDomain;

            const active = connectsToFocus && touchesIsolated;

            return (
              <line
                key={`cross-${a.tool.id}-${b.tool.id}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={active ? '#B7F36B' : '#464745'}
                strokeOpacity={active ? 0.92 : touchesIsolated ? 0.22 : 0.06}
                strokeWidth={active ? 1.6 : 0.8}
                strokeDasharray={active ? undefined : '3 3'}
              />
            );
          })}

          {/* Domain Hub Nodes */}
          {ARSENAL_MODULES.map((mod) => {
            const hub = HUB_COORDS[mod.id];
            const isIsolated = isolatedDomain === mod.id;
            const isActive = !isolatedDomain && activeDomain === mod.id;
            const dimmed = isolatedDomain !== null && !isIsolated;

            return (
              <g
                key={`hub-${mod.id}`}
                role="button"
                tabIndex={0}
                aria-label={`${mod.shortLabel} domain hub (${isIsolated ? 'restore full constellation' : 'isolate domain'})`}
                aria-pressed={isIsolated}
                onClick={() => onIsolateDomain(isIsolated ? null : mod.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onIsolateDomain(isIsolated ? null : mod.id);
                  }
                }}
                style={{ opacity: dimmed ? 0.28 : 1 }}
                className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-acid-lime transition-opacity duration-state-change"
              >
                <rect
                  x={hub.x - 42}
                  y={hub.y - 12}
                  width="84"
                  height="24"
                  fill={isIsolated || isActive ? '#1F3700' : '#1B1C1B'}
                  stroke={isIsolated || isActive ? '#B7F36B' : '#464745'}
                  strokeWidth={isIsolated || isActive ? 1.5 : 1}
                />
                <text
                  x={hub.x}
                  y={hub.y + 4}
                  textAnchor="middle"
                  fill={isIsolated || isActive ? '#D3FF99' : '#E8E9E3'}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="Spline Sans Mono, monospace"
                >
                  {mod.shortLabel}
                </text>
              </g>
            );
          })}

          {/* Tool Nodes */}
          {nodes.map(({ tool, x, y }) => {
            const isSelected = tool.id === selectedToolId;
            const isHovered = tool.id === hoveredToolId;
            const isRelated = focusNode?.tool.relatedIds.includes(tool.id) ?? false;
            const inActiveDomain =
              highlightedDomain === tool.groupId ||
              isSelected ||
              isHovered ||
              isRelated;
            const dimmed =
              isolatedDomain !== null &&
              isolatedDomain !== tool.groupId &&
              !isRelated &&
              !isSelected;

            let shiftX = 0;
            let shiftY = 0;
            if (pointer.active && !reducedMotion && !dimmed) {
              const dx = pointer.x - x;
              const dy = pointer.y - y;
              const dist = Math.hypot(dx, dy);
              if (dist < 90 && dist > 0.1) {
                const factor = ((1 - dist / 90) * 3) / dist;
                shiftX = dx * factor;
                shiftY = dy * factor;
              }
            }

            const shortName =
              tool.name.length > 16 ? 'Linux sec.' : tool.name;

            return (
              <g
                key={tool.id}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${tool.name} (${tool.group})`}
                aria-pressed={isSelected}
                onMouseEnter={() => setHoveredToolId(tool.id)}
                onMouseLeave={() => setHoveredToolId(null)}
                onFocus={() => setHoveredToolId(tool.id)}
                onBlur={() => setHoveredToolId(null)}
                onClick={() => onSelectTool(tool)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTool(tool);
                  }
                }}
                style={{
                  opacity: dimmed ? 0.2 : 1,
                  transform: `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0)`,
                }}
                className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-acid-lime transition-opacity duration-state-change"
              >
                <circle cx={x} cy={y} r={20} fill="transparent" />
                {(isSelected || isHovered) && (
                  <rect
                    x={x - 9}
                    y={y - 9}
                    width="18"
                    height="18"
                    fill="none"
                    stroke="#B7F36B"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                )}
                <rect
                  x={x - (isSelected ? 5 : 4)}
                  y={y - (isSelected ? 5 : 4)}
                  width={isSelected ? 10 : 8}
                  height={isSelected ? 10 : 8}
                  fill={isSelected ? '#B7F36B' : '#101110'}
                  stroke={
                    isSelected || isHovered || isRelated || inActiveDomain
                      ? '#B7F36B'
                      : '#858A82'
                  }
                  strokeWidth={isSelected ? 2 : 1.3}
                />
                <text
                  x={x}
                  y={y + 17}
                  textAnchor="middle"
                  fill={
                    isSelected || isHovered
                      ? '#B7F36B'
                      : isRelated || inActiveDomain
                        ? '#E8E9E3'
                        : '#858A82'
                  }
                  fontSize="9"
                  fontFamily="Spline Sans Mono, monospace"
                >
                  {shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-xs font-label text-label-sm text-secondary-text uppercase">
        <span>CLICK TOOL NODE TO INSPECT · CLICK DOMAIN HUB TO ISOLATE</span>
        <span>4 CLUSTERS · 17 NODES</span>
      </div>
    </Card>
  );
}
