import { useMemo, useState } from 'react';
import { Focus, Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { AtlasEntity, TraditionId } from '../types/atlas';
import { RELATION_LABELS, TRADITIONS } from '../data/taxonomy';

interface ConstellationGraphProps {
  entities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

type GraphMode = 'focus' | 'cluster';

interface NodePos {
  entity: AtlasEntity;
  x: number;
  y: number;
  color: string;
  isMulti: boolean;
}

const W = 1120;
const H = 660;
const CX = W / 2;
const CY = H / 2;

export function ConstellationGraph({
  entities,
  onSelectEntity,
}: ConstellationGraphProps) {
  const [mode, setMode] = useState<GraphMode>('focus');
  const [focusId, setFocusId] = useState<string>(() =>
    entities.find((e) => e.id === 'ahura-mazda')?.id ?? entities[0]?.id ?? ''
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const entityMap = useMemo(() => {
    const m = new Map<string, AtlasEntity>();
    for (const e of entities) m.set(e.id, e);
    return m;
  }, [entities]);

  // Build bidirectional adjacency for clean Focus / Ego network
  const adjacency = useMemo(() => {
    const adj = new Map<
      string,
      { targetId: string; type: AtlasEntity['relations'][number]['type']; note: string }[]
    >();
    for (const e of entities) {
      if (!adj.has(e.id)) adj.set(e.id, []);
      for (const rel of e.relations) {
        if (!entityMap.has(rel.targetId)) continue;
        adj.get(e.id)!.push(rel);
        if (!adj.has(rel.targetId)) adj.set(rel.targetId, []);
        if (!adj.get(rel.targetId)!.some((r) => r.targetId === e.id)) {
          adj.get(rel.targetId)!.push({
            targetId: e.id,
            type: rel.type,
            note: rel.note,
          });
        }
      }
    }
    return adj;
  }, [entities, entityMap]);

  const effectiveFocusId = entityMap.has(focusId) ? focusId : (entities[0]?.id ?? '');

  // Layout for Focus Mode (center node + 1-hop neighbors + 2-hop outer arc — ALWAYS crisp & readable!)
  const focusLayout = useMemo(() => {
    const center = entityMap.get(effectiveFocusId);
    if (!center) return { nodes: [] as NodePos[], edges: [] as { key: string; from: NodePos; to: NodePos; type: AtlasEntity['relations'][number]['type'] }[] };

    const directRels = adjacency.get(center.id) ?? [];
    const hop1Ids = Array.from(new Set(directRels.map((r) => r.targetId))).slice(0, 14);

    // Gather up to 16 second-hop nodes
    const hop2Set = new Set<string>();
    for (const h1 of hop1Ids) {
      for (const r of adjacency.get(h1) ?? []) {
        if (r.targetId !== center.id && !hop1Ids.includes(r.targetId)) {
          hop2Set.add(r.targetId);
          if (hop2Set.size >= 16) break;
        }
      }
      if (hop2Set.size >= 16) break;
    }
    const hop2Ids = Array.from(hop2Set);

    const nodes: NodePos[] = [
      {
        entity: center,
        x: CX,
        y: CY,
        color: TRADITIONS[center.traditions[0]].hex,
        isMulti: center.traditions.length > 1,
      },
    ];

    hop1Ids.forEach((id, i) => {
      const e = entityMap.get(id)!;
      const angle = -Math.PI / 2 + (i / Math.max(hop1Ids.length, 1)) * Math.PI * 2;
      nodes.push({
        entity: e,
        x: CX + Math.cos(angle) * 225,
        y: CY + Math.sin(angle) * 165,
        color: TRADITIONS[e.traditions[0]].hex,
        isMulti: e.traditions.length > 1,
      });
    });

    hop2Ids.forEach((id, i) => {
      const e = entityMap.get(id)!;
      const angle = -Math.PI / 2 + 0.18 + (i / Math.max(hop2Ids.length, 1)) * Math.PI * 2;
      nodes.push({
        entity: e,
        x: CX + Math.cos(angle) * 440,
        y: CY + Math.sin(angle) * 275,
        color: TRADITIONS[e.traditions[0]].hex,
        isMulti: e.traditions.length > 1,
      });
    });

    const posMap = new Map(nodes.map((n) => [n.entity.id, n]));
    const seen = new Set<string>();
    const edges: { key: string; from: NodePos; to: NodePos; type: AtlasEntity['relations'][number]['type'] }[] = [];

    for (const n of nodes) {
      for (const r of adjacency.get(n.entity.id) ?? []) {
        const t = posMap.get(r.targetId);
        if (!t) continue;
        const key = [n.entity.id, t.entity.id].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ key, from: n, to: t, type: r.type });
      }
    }

    return { nodes, edges };
  }, [effectiveFocusId, entityMap, adjacency]);

  // Layout for Clustered Mode (grouped cleanly by primary tradition into non-overlapping columns/clusters)
  const clusterLayout = useMemo(() => {
    const groups = new Map<TraditionId, AtlasEntity[]>();
    for (const t of Object.keys(TRADITIONS) as TraditionId[]) groups.set(t, []);
    for (const e of entities) {
      groups.get(e.traditions[0])?.push(e);
    }

    const activeGroups = Array.from(groups.entries()).filter(([, list]) => list.length > 0);
    const nodes: NodePos[] = [];
    const clusterHeaders: { label: string; x: number; y: number; color: string; count: number }[] = [];

    const cols = Math.min(3, Math.max(1, activeGroups.length));
    const cellW = W / cols;
    const rows = Math.ceil(activeGroups.length / cols);
    const cellH = H / rows;

    activeGroups.forEach(([tradId, list], gIdx) => {
      const col = gIdx % cols;
      const row = Math.floor(gIdx / cols);
      const gx = col * cellW + cellW / 2;
      const gy = row * cellH + cellH / 2 + 12;
      const trad = TRADITIONS[tradId];

      clusterHeaders.push({
        label: trad.shortLabel,
        x: gx,
        y: row * cellH + 26,
        color: trad.hex,
        count: list.length,
      });

      const subCols = Math.ceil(Math.sqrt(list.length * 1.4));
      const subRows = Math.ceil(list.length / subCols);
      const padX = Math.min(68, (cellW - 44) / Math.max(subCols, 1));
      const padY = Math.min(44, (cellH - 64) / Math.max(subRows, 1));

      list.forEach((entity, idx) => {
        const sc = idx % subCols;
        const sr = Math.floor(idx / subCols);
        const x = gx + (sc - (subCols - 1) / 2) * padX;
        const y = gy + (sr - (subRows - 1) / 2) * padY;
        nodes.push({
          entity,
          x,
          y,
          color: trad.hex,
          isMulti: entity.traditions.length > 1,
        });
      });
    });

    const posMap = new Map(nodes.map((n) => [n.entity.id, n]));
    const seen = new Set<string>();
    const edges: { key: string; from: NodePos; to: NodePos; type: AtlasEntity['relations'][number]['type'] }[] = [];

    for (const n of nodes) {
      for (const r of adjacency.get(n.entity.id) ?? []) {
        const t = posMap.get(r.targetId);
        if (!t) continue;
        const key = [n.entity.id, t.entity.id].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ key, from: n, to: t, type: r.type });
      }
    }

    return { nodes, edges, clusterHeaders };
  }, [entities, adjacency]);

  const activeNodes = mode === 'focus' ? focusLayout.nodes : clusterLayout.nodes;
  const activeEdges = mode === 'focus' ? focusLayout.edges : clusterLayout.edges;

  const connectedIds = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set<string>([hoveredId]);
    for (const e of activeEdges) {
      if (e.from.entity.id === hoveredId) set.add(e.to.entity.id);
      if (e.to.entity.id === hoveredId) set.add(e.from.entity.id);
    }
    return set;
  }, [hoveredId, activeEdges]);

  const viewW = W / zoom;
  const viewH = H / zoom;
  const viewX = (W - viewW) / 2;
  const viewY = (H - viewH) / 2;

  return (
    <section className="graph-panel" aria-label="شبکه‌ی پیوندهای اساطیر و فلسفه">
      <div className="graph-toolbar">
        <div>
          <strong style={{ fontSize: '0.96rem' }}>
            شبکه‌ی هوشمند پیوندها ({entities.length} جُستار)
          </strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            {mode === 'focus'
              ? 'روی هر گره کلیک کنید تا به مرکز شبکه بیاید؛ روی دکمه‌ی «باز کردن پرونده» یا گره‌ی مرکزی بزنید تا جُستارش باز شود.'
              : 'نمای خوشه‌ایِ همه‌ی سنت‌ها: موس را روی هر گره ببرید تا پیوندهایش روشن شود؛ با کلیک روی گره وارد حالت تمرکز شوید.'}
          </div>
        </div>

        <div className="graph-controls">
          <div className="view-tabs" role="group" aria-label="حالت گراف">
            <button
              type="button"
              className="view-tab"
              aria-pressed={mode === 'focus'}
              onClick={() => {
                setMode('focus');
                setZoom(1);
              }}
            >
              <Focus size={14} />
              حالت تمرکز (خلوت)
            </button>
            <button
              type="button"
              className="view-tab"
              aria-pressed={mode === 'cluster'}
              onClick={() => setMode('cluster')}
            >
              <Maximize2 size={14} />
              نمای خوشه‌ای کل شبکه
            </button>
          </div>

          {mode === 'focus' && (
            <select
              className="graph-select"
              value={effectiveFocusId}
              onChange={(e) => setFocusId(e.target.value)}
              aria-label="انتخاب جُستار مرکزی"
            >
              {entities.map((e) => (
                <option key={e.id} value={e.id}>
                  مرکز: {e.title}
                </option>
              ))}
            </select>
          )}

          <div style={{ display: 'inline-flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
              aria-label="بزرگ‌نمایی گراف"
              title="بزرگ‌نمایی"
            >
              <ZoomIn size={16} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
              aria-label="کوچک‌نمایی گراف"
              title="کوچک‌نمایی"
            >
              <ZoomOut size={16} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom(1)}
              aria-label="بازنشانی بزرگ‌نمایی گراف"
              title="بازنشانی زوم"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="graph-legend" style={{ marginBottom: 12 }}>
        {Object.values(TRADITIONS).map((t) => (
          <span key={t.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span className="trad-dot" style={{ backgroundColor: t.hex }} />
            {t.shortLabel}
          </span>
        ))}
        {mode === 'focus' && effectiveFocusId && (
          <button
            type="button"
            className="btn"
            style={{ padding: '4px 12px', fontSize: '0.78rem', marginInlineStart: 'auto' }}
            onClick={() => onSelectEntity(effectiveFocusId)}
          >
            باز کردن پرونده‌ی «{entityMap.get(effectiveFocusId)?.title}»
          </button>
        )}
      </div>

      <div className="graph-visual-guide" aria-label="راهنمای علائم گراف">
        <span className="graph-guide-item">
          <svg width="26" height="10" aria-hidden="true">
            <line x1="0" y1="5" x2="26" y2="5" stroke="var(--accent-bronze)" strokeWidth="2.2" />
          </svg>
          پیوند مفهومی / هم‌ریشگی / همراهی
        </span>
        <span className="graph-guide-item">
          <svg width="26" height="10" aria-hidden="true">
            <line x1="0" y1="5" x2="26" y2="5" stroke="#c2523e" strokeWidth="2.2" strokeDasharray="5 3" />
          </svg>
          در تقابل و دشمنی
        </span>
        <span className="graph-guide-item">
          <svg width="18" height="18" aria-hidden="true">
            <circle cx="9" cy="9" r="7" fill="none" stroke="var(--accent-bronze)" strokeWidth="1.2" strokeDasharray="3 2" />
            <circle cx="9" cy="9" r="4" fill="var(--accent-bronze)" />
          </svg>
          جُستار چندسنتی
        </span>
        {mode === 'focus' && (
          <span className="graph-guide-item">
            <span className="graph-guide-pill">مدار داخلی: پیوند مستقیم • مدار بیرونی: با یک واسطه</span>
          </span>
        )}
      </div>

      <div className="graph-svg-wrap" dir="ltr">
        <svg
          className="graph-svg"
          viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="گراف تعاملی پیوندهای میان جُستارهای چِهر"
        >
          {mode === 'focus' && (
            <>
              <ellipse
                cx={CX}
                cy={CY}
                rx={225}
                ry={165}
                fill="none"
                stroke="var(--border-subtle)"
                strokeDasharray="4 6"
              />
              <text
                x={CX}
                y={CY - 171}
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontSize="10.5"
              >
                پیوند مستقیم
              </text>
              <ellipse
                cx={CX}
                cy={CY}
                rx={440}
                ry={275}
                fill="none"
                stroke="var(--border-subtle)"
                strokeDasharray="4 6"
              />
              <text
                x={CX}
                y={CY - 281}
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontSize="10.5"
              >
                پیوند با یک واسطه
              </text>
            </>
          )}

          {mode === 'cluster' &&
            clusterLayout.clusterHeaders.map((h) => (
              <text
                key={h.label}
                x={h.x}
                y={h.y}
                textAnchor="middle"
                fill={h.color}
                fontSize="13"
                fontWeight="700"
              >
                {h.label} ({h.count})
              </text>
            ))}

          {/* Edges */}
          {activeEdges.map((edge) => {
            const isDirect =
              (hoveredId !== null &&
                (edge.from.entity.id === hoveredId || edge.to.entity.id === hoveredId)) ||
              (mode === 'focus' &&
                hoveredId === null &&
                (edge.from.entity.id === effectiveFocusId ||
                  edge.to.entity.id === effectiveFocusId));

            const opacity =
              mode === 'cluster'
                ? isDirect
                  ? 0.9
                  : hoveredId
                    ? 0.04
                    : 0.14
                : isDirect
                  ? 0.85
                  : hoveredId
                    ? 0.08
                    : 0.22;

            const mx = (edge.from.x + edge.to.x) / 2;
            const my = (edge.from.y + edge.to.y) / 2;

            return (
              <g key={edge.key}>
                <line
                  x1={edge.from.x}
                  y1={edge.from.y}
                  x2={edge.to.x}
                  y2={edge.to.y}
                  stroke={
                    edge.type === 'antagonist'
                      ? '#c2523e'
                      : isDirect
                        ? 'var(--accent-bronze)'
                        : 'var(--border-strong)'
                  }
                  strokeWidth={isDirect ? 2.2 : 1}
                  strokeOpacity={opacity}
                  strokeDasharray={edge.type === 'antagonist' ? '5 4' : undefined}
                />
                {isDirect && mode === 'focus' && zoom >= 0.95 && (
                  <text
                    x={mx}
                    y={my - 4}
                    textAnchor="middle"
                    fill="var(--accent-ochre)"
                    fontSize="11"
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
          {activeNodes.map((node) => {
            const isCenter = mode === 'focus' && node.entity.id === effectiveFocusId;
            const isHovered = hoveredId === node.entity.id;
            const dimmed = connectedIds !== null && !connectedIds.has(node.entity.id);
            const r = isCenter ? 24 : mode === 'focus' ? 15 : 9;
            const showLabel =
              mode === 'focus' || isHovered || (connectedIds?.has(node.entity.id) ?? false);

            return (
              <g
                key={node.entity.id}
                className="graph-node"
                transform={`translate(${node.x}, ${node.y})`}
                opacity={dimmed ? 0.18 : 1}
                onMouseEnter={() => setHoveredId(node.entity.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => {
                  if (mode === 'focus' && isCenter) {
                    onSelectEntity(node.entity.id);
                  } else {
                    setFocusId(node.entity.id);
                    setMode('focus');
                    setZoom(1);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`جُستار ${node.entity.title}`}
              >
                {node.isMulti && (
                  <circle
                    r={r + 5}
                    fill="none"
                    stroke={node.color}
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    opacity={0.75}
                  />
                )}
                <circle
                  r={isHovered ? r + 3 : r}
                  fill="var(--bg-surface)"
                  stroke={node.color}
                  strokeWidth={isCenter || isHovered ? 3.2 : 2}
                />
                <circle r={isCenter ? 7 : 4} fill={node.color} />

                {showLabel && (
                  <text
                    y={r + 17}
                    textAnchor="middle"
                    fill="var(--ink-primary)"
                    fontSize={isCenter ? '14.5' : '12.5'}
                    fontWeight={isCenter || isHovered ? '700' : '500'}
                    style={{ pointerEvents: 'none' }}
                  >
                    {node.entity.title}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
