import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import {
  ARCHITECTURE_LENSES,
  TOPOLOGY_NODES,
  type ArchitectureLens,
  type TopologyNode,
} from '@/data/profile';
import { usePrefersReducedMotion } from '@/motion';

export const TOPOLOGY_EDGES: readonly [string, string][] = [
  ['sys', 'sec'],
  ['sys', 'dev'],
  ['sec', 'dev'],
  ['sec', 'net'],
  ['dev', 'ops'],
  ['net', 'ops'],
];

interface InteractiveTopologyProps {
  selectedNodeId: string;
  activeLens: ArchitectureLens;
  tracing: boolean;
  onSelectNode: (id: string) => void;
  onSelectLens: (lens: ArchitectureLens) => void;
  onToggleTrace: () => void;
}

/**
 * Interactive five-node architecture topology with lens filtering,
 * pointer-reactive nodes/edges, animated edge signal pulses,
 * and keyboard/touch node selection.
 */
export function InteractiveTopology({
  selectedNodeId,
  activeLens,
  tracing,
  onSelectNode,
  onSelectLens,
  onToggleTrace,
}: InteractiveTopologyProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [pulseProgress, setPulseProgress] = useState(0);
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  const nodeMap = useMemo(() => {
    const map = new Map<string, TopologyNode>();
    for (const node of TOPOLOGY_NODES) map.set(node.id, node);
    return map;
  }, []);

  const focusNodeId = hoveredNodeId ?? selectedNodeId;
  const focusNode = nodeMap.get(focusNodeId) ?? TOPOLOGY_NODES[0];

  const isNodeInLens = (node: TopologyNode) =>
    activeLens === 'ALL' || node.lenses.includes(activeLens);

  // Lightweight edge signal pulse animation along active node's connected edges
  useEffect(() => {
    if (reducedMotion) {
      setPulseProgress(0);
      return;
    }

    let rafId: number | null = null;
    const speed = tracing ? 0.024 : 0.012;
    let progress = 0;

    const step = () => {
      progress = (progress + speed) % 1;
      setPulseProgress(progress);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, tracing, focusNodeId]);

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 304;
    const y = ((e.clientY - rect.top) / rect.height) * 108;
    setPointer({ x, y, active: true });
  }

  function handlePointerLeave() {
    setPointer((prev) => ({ ...prev, active: false }));
  }

  return (
    <Card
      as="article"
      variant="outlined"
      padding="lg"
      className="order-1 lg:order-2 lg:col-span-5 flex flex-col justify-between gap-gutter-md"
    >
      {/* Header + Trace Control */}
      <header className="flex flex-wrap items-center justify-between gap-gutter-xs pb-gutter-sm border-b border-outline-variant">
        <span className="font-label text-label-md text-on-surface-container uppercase">
          TOPOLOGY // {activeLens === 'ALL' ? '5 NODES' : `LENS: ${activeLens}`}
        </span>

        <button
          type="button"
          onClick={onToggleTrace}
          aria-pressed={tracing}
          className={`min-h-[36px] px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase transition-colors duration-state-change ${
            tracing
              ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
              : 'bg-background text-acid-lime border-outline hover:border-acid-lime'
          }`}
        >
          {tracing ? 'STOP TRACE' : 'TRACE SIGNAL'}
        </button>
      </header>

      {/* Architecture Lens Bar */}
      <div
        className="flex flex-wrap items-center gap-gutter-xs"
        role="group"
        aria-label="Architecture lenses"
      >
        {ARCHITECTURE_LENSES.map((lens) => {
          const isActive = activeLens === lens;
          return (
            <button
              key={lens}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectLens(isActive && lens !== 'ALL' ? 'ALL' : lens)}
              className={`min-h-[36px] px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase transition-colors duration-state-change ${
                isActive
                  ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
                  : 'bg-background text-secondary-text border-outline-variant hover:border-acid-lime hover:text-on-surface'
              }`}
            >
              {lens}
            </button>
          );
        })}
        {activeLens !== 'ALL' && (
          <button
            type="button"
            onClick={() => onSelectLens('ALL')}
            className="min-h-[36px] px-gutter-sm py-gutter-xs font-label text-label-sm text-acid-lime hover:underline uppercase"
          >
            RESTORE ALL
          </button>
        )}
      </div>

      {/* Interactive SVG Topology */}
      <div className="flex items-center justify-center py-gutter-xs">
        <svg
          ref={svgRef}
          viewBox="0 0 304 108"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="w-full h-32 overflow-visible touch-manipulation"
          role="group"
          aria-label="Interactive five-node systems architecture topology"
        >
          {TOPOLOGY_EDGES.map(([fromId, toId]) => {
            const a = nodeMap.get(fromId);
            const b = nodeMap.get(toId);
            if (!a || !b) return null;

            const bothInLens = isNodeInLens(a) && isNodeInLens(b);
            const midX = (a.x + b.x) * 0.5;
            const midY = (a.y + b.y) * 0.5;
            const pointerDist = pointer.active
              ? Math.hypot(midX - pointer.x, midY - pointer.y)
              : 999;
            const pointerNear = pointerDist < 55 && bothInLens;
            const isConnectedToFocus =
              (focusNodeId === fromId || focusNodeId === toId) && bothInLens;

            const activeEdge = isConnectedToFocus || pointerNear;

            // Signal pulse coordinates along active edges
            const origin = focusNodeId === toId ? b : a;
            const target = focusNodeId === toId ? a : b;
            const px = origin.x + (target.x - origin.x) * pulseProgress;
            const py = origin.y + (target.y - origin.y) * pulseProgress;

            return (
              <g key={`${fromId}-${toId}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={activeEdge ? '#B7F36B' : '#30312F'}
                  strokeOpacity={!bothInLens ? 0.18 : activeEdge ? 0.85 : 0.9}
                  strokeWidth={activeEdge ? 1.5 : 1}
                  strokeDasharray={isConnectedToFocus ? '4 3' : undefined}
                  className="transition-all duration-state-change"
                />
                {!reducedMotion && isConnectedToFocus && (
                  <circle
                    cx={px}
                    cy={py}
                    r={2.2}
                    fill="#B7F36B"
                    opacity={Math.sin(pulseProgress * Math.PI) * 0.95}
                  />
                )}
              </g>
            );
          })}

          {TOPOLOGY_NODES.map((node) => {
            const inLens = isNodeInLens(node);
            const isSelected = node.id === selectedNodeId;
            const isHovered = node.id === hoveredNodeId;
            const isNeighbor = focusNode.connections.includes(node.id);

            let offsetX = 0;
            let offsetY = 0;
            if (pointer.active && !reducedMotion && inLens) {
              const dx = pointer.x - node.x;
              const dy = pointer.y - node.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 58 && dist > 0.1) {
                const factor = ((1 - dist / 58) * 3.5) / dist;
                offsetX = dx * factor;
                offsetY = dy * factor;
              }
            }

            const strokeColor = !inLens
              ? '#464745'
              : isSelected || isHovered || isNeighbor
                ? '#B7F36B'
                : '#858A82';

            const fillColor = isSelected ? '#B7F36B' : '#101110';

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.label} node (${node.domain})`}
                aria-pressed={isSelected}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onFocus={() => setHoveredNodeId(node.id)}
                onBlur={() => setHoveredNodeId(null)}
                onClick={() => onSelectNode(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(node.id);
                  }
                }}
                style={{
                  opacity: inLens ? 1 : 0.25,
                  transform: `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`,
                }}
                className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-acid-lime transition-transform duration-state-change"
              >
                <circle cx={node.x} cy={node.y} r={18} fill="transparent" />
                {(isSelected || isHovered) && (
                  <rect
                    x={node.x - 10}
                    y={node.y - 10}
                    width={20}
                    height={20}
                    fill="none"
                    stroke="#B7F36B"
                    strokeOpacity={isSelected ? 0.55 : 0.35}
                    strokeWidth="1"
                  />
                )}
                <rect
                  x={node.x - (isSelected ? 6 : 5)}
                  y={node.y - (isSelected ? 6 : 5)}
                  width={isSelected ? 12 : 10}
                  height={isSelected ? 12 : 10}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2 : 1.5}
                />
                <text
                  x={node.x}
                  y={node.y + 18}
                  textAnchor="middle"
                  fill={
                    !inLens
                      ? '#464745'
                      : isSelected || isHovered
                        ? '#B7F36B'
                        : '#858A82'
                  }
                  fontSize="8"
                  fontFamily="Spline Sans Mono, monospace"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Touch & Keyboard Node Selector Pills (44px min mobile touch target) */}
      <div
        className="grid grid-cols-5 gap-gutter-xs pt-gutter-xs border-t border-outline-variant"
        role="group"
        aria-label="Topology node selector"
      >
        {TOPOLOGY_NODES.map((node) => {
          const active = node.id === selectedNodeId;
          const inLens = isNodeInLens(node);
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelectNode(node.id)}
              aria-pressed={active}
              className={`min-h-[44px] md:min-h-[36px] py-gutter-xs px-gutter-xs border font-label text-label-sm uppercase transition-colors duration-state-change ${
                active
                  ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
                  : inLens
                    ? 'bg-background text-secondary-text border-outline-variant hover:border-acid-lime hover:text-on-surface'
                    : 'bg-background text-secondary-text/40 border-outline-variant/50 hover:border-outline hover:text-secondary-text'
              }`}
            >
              {node.code}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
