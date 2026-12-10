import { useMemo, useState } from 'react';
import type { AtlasEntity } from '../types/atlas';
import { RELATION_LABELS, TRADITIONS } from '../data/taxonomy';

interface ConstellationGraphProps {
  entities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

interface PositionedNode {
  entity: AtlasEntity;
  x: number;
  y: number;
  primaryColor: string;
  isMultiTradition: boolean;
}

const WIDTH = 1120;
const HEIGHT = 720;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;

export function ConstellationGraph({
  entities,
  onSelectEntity,
}: ConstellationGraphProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const nodes = useMemo<PositionedNode[]>(() => {
    // Place high-connectivity or multi-tradition hubs on the inner ring
    const sorted = [...entities].sort(
      (a, b) => b.relations.length + b.traditions.length - (a.relations.length + a.traditions.length)
    );
    const innerCount = Math.min(7, sorted.length);
    const midCount = Math.min(13, Math.max(0, sorted.length - innerCount));
    const inner = sorted.slice(0, innerCount);
    const mid = sorted.slice(innerCount, innerCount + midCount);
    const outer = sorted.slice(innerCount + midCount);

    const placeRing = (list: AtlasEntity[], rx: number, ry: number, offsetAngle: number) =>
      list.map((entity, idx) => {
        const angle = offsetAngle + (idx / Math.max(list.length, 1)) * Math.PI * 2;
        const primaryTrad = TRADITIONS[entity.traditions[0]];
        return {
          entity,
          x: CX + Math.cos(angle) * rx,
          y: CY + Math.sin(angle) * ry,
          primaryColor: primaryTrad.hex,
          isMultiTradition: entity.traditions.length > 1,
        };
      });

    return [
      ...placeRing(inner, 155, 110, -Math.PI / 2),
      ...placeRing(mid, 325, 220, -Math.PI / 2 + 0.22),
      ...placeRing(outer, 485, 315, -Math.PI / 2 + 0.12),
    ];
  }, [entities]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, PositionedNode>();
    for (const n of nodes) m.set(n.entity.id, n);
    return m;
  }, [nodes]);

  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: {
      key: string;
      from: PositionedNode;
      to: PositionedNode;
      type: AtlasEntity['relations'][number]['type'];
      note: string;
    }[] = [];

    for (const node of nodes) {
      for (const rel of node.entity.relations) {
        const target = nodeMap.get(rel.targetId);
        if (!target) continue;
        const pairKey = [node.entity.id, target.entity.id].sort().join('--');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        list.push({
          key: pairKey,
          from: node,
          to: target,
          type: rel.type,
          note: rel.note,
        });
      }
    }
    return list;
  }, [nodes, nodeMap]);

  const connectedIds = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set<string>([hoveredId]);
    for (const e of edges) {
      if (e.from.entity.id === hoveredId) set.add(e.to.entity.id);
      if (e.to.entity.id === hoveredId) set.add(e.from.entity.id);
    }
    return set;
  }, [hoveredId, edges]);

  return (
    <section className="graph-panel" aria-label="شبکه‌ی پیوندهای اساطیر و فلسفه">
      <div className="graph-toolbar">
        <div>
          <strong style={{ fontSize: '0.95rem' }}>
            نقشه‌ی پیوندها و تداخل سنت‌ها
          </strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            موس را روی هر گره ببرید تا پیوندهایش روشن شود؛ با کلیک روی هر گره، پرونده‌ی کاملش باز می‌شود.
          </div>
        </div>
        <div className="graph-legend">
          {Object.values(TRADITIONS).map((t) => (
            <span key={t.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="trad-dot" style={{ backgroundColor: t.hex }} />
              {t.shortLabel}
            </span>
          ))}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                border: '1.5px dashed var(--accent-bronze)',
                display: 'inline-block',
              }}
            />
            چندسنتی (تداخل فرهنگی)
          </span>
        </div>
      </div>

      <div className="graph-svg-wrap">
        <svg
          className="graph-svg"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="گراف تعاملی پیوندهای میان جُستارهای چِهر"
        >
          {/* Decorative subtle orbital guides */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={155}
            ry={110}
            fill="none"
            stroke="var(--border-subtle)"
            strokeDasharray="4 6"
          />
          <ellipse
            cx={CX}
            cy={CY}
            rx={325}
            ry={220}
            fill="none"
            stroke="var(--border-subtle)"
            strokeDasharray="4 6"
          />
          <ellipse
            cx={CX}
            cy={CY}
            rx={485}
            ry={315}
            fill="none"
            stroke="var(--border-subtle)"
            strokeDasharray="4 6"
          />

          {/* Edges */}
          {edges.map((edge) => {
            const isHighlighted =
              !hoveredId ||
              edge.from.entity.id === hoveredId ||
              edge.to.entity.id === hoveredId;
            const isDirect =
              hoveredId !== null &&
              (edge.from.entity.id === hoveredId || edge.to.entity.id === hoveredId);
            const mx = (edge.from.x + edge.to.x) / 2;
            const my = (edge.from.y + edge.to.y) / 2;

            return (
              <g key={edge.key}>
                <line
                  x1={edge.from.x}
                  y1={edge.from.y}
                  x2={edge.to.x}
                  y2={edge.to.y}
                  stroke={isDirect ? 'var(--accent-bronze)' : 'var(--border-strong)'}
                  strokeWidth={isDirect ? 2.2 : 1.1}
                  strokeOpacity={isHighlighted ? (isDirect ? 0.92 : 0.45) : 0.12}
                  strokeDasharray={edge.type === 'antagonist' ? '5 4' : undefined}
                />
                {isDirect && (
                  <text
                    x={mx}
                    y={my - 5}
                    textAnchor="middle"
                    fill="var(--accent-ochre)"
                    fontSize="10.5"
                    fontWeight="600"
                    style={{ pointerEvents: 'none' }}
                  >
                    {RELATION_LABELS[edge.type]}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const dimmed = connectedIds !== null && !connectedIds.has(node.entity.id);
            const isHovered = hoveredId === node.entity.id;
            const radius = node.isMultiTradition ? 20 : 16;

            return (
              <g
                key={node.entity.id}
                className="graph-node"
                transform={`translate(${node.x}, ${node.y})`}
                opacity={dimmed ? 0.22 : 1}
                onMouseEnter={() => setHoveredId(node.entity.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectEntity(node.entity.id)}
                role="button"
                tabIndex={0}
                aria-label={`باز کردن جُستار ${node.entity.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectEntity(node.entity.id);
                  }
                }}
              >
                {node.isMultiTradition && (
                  <circle
                    r={radius + 6}
                    fill="none"
                    stroke={node.primaryColor}
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                    opacity={0.75}
                  />
                )}
                <circle
                  r={isHovered ? radius + 3 : radius}
                  fill="var(--bg-surface)"
                  stroke={node.primaryColor}
                  strokeWidth={isHovered ? 3.5 : 2.2}
                />
                <circle r={5} fill={node.primaryColor} />
                <text
                  y={radius + 18}
                  textAnchor="middle"
                  fill="var(--ink-primary)"
                  fontSize="12"
                  fontWeight={isHovered ? '700' : '600'}
                >
                  {node.entity.title}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
