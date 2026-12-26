import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Focus, Maximize2, RotateCcw, Search, Share2, ZoomIn, ZoomOut } from 'lucide-react';
import type { AtlasEntity, TraditionId } from '../types/atlas';
import { RELATION_LABELS, TRADITIONS } from '../data/taxonomy';
import { toFaDigits } from '../utils/formatText';

interface ConstellationGraphProps {
  entities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  onComparePair?: (leftId: string, rightId: string) => void;
  initialFocusId?: string | null;
}

type GraphMode = 'focus' | 'bridges';

interface NodePos {
  entity: AtlasEntity;
  x: number;
  y: number;
  color: string;
  isMulti: boolean;
}

interface GraphEdge {
  key: string;
  from: NodePos;
  to: NodePos;
  type: AtlasEntity['relations'][number]['type'];
  note: string;
}

const W = 1120;
const H = 660;
const CX = W / 2;
const CY = H / 2;

const STARTER_FOCUS_IDS = ['ahura-mazda', 'rostam', 'zeus', 'odin', 'osiris'];

function majorCivilization(t: TraditionId): string {
  if (t === 'iran-ancient' || t === 'shahnameh' || t === 'elam') return 'iran';
  return t;
}

export function ConstellationGraph({
  entities,
  onSelectEntity,
  onComparePair,
  initialFocusId,
}: ConstellationGraphProps) {
  const [mode, setMode] = useState<GraphMode>('focus');
  const [showAllCluster, setShowAllCluster] = useState(false);
  const [focusId, setFocusId] = useState<string>(() =>
    initialFocusId ?? entities.find((e) => e.id === 'ahura-mazda')?.id ?? entities[0]?.id ?? ''
  );

  useEffect(() => {
    if (initialFocusId) {
      setFocusId(initialFocusId);
      setMode('focus');
      setSelectedEdgeKey(null);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  }, [initialFocusId]);
  const [focusSearch, setFocusSearch] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedEdgeKey, setSelectedEdgeKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const entityMap = useMemo(() => {
    const m = new Map<string, AtlasEntity>();
    for (const e of entities) m.set(e.id, e);
    return m;
  }, [entities]);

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

  // Search suggestions for focus picker
  const focusMatches = useMemo(() => {
    const q = focusSearch.trim().toLowerCase();
    if (!q) return [];
    return entities
      .filter((e) => e.title.toLowerCase().includes(q) || e.id.toLowerCase().includes(q))
      .slice(0, 8);
  }, [entities, focusSearch]);

  // Layout 1: Focus Mode (center + 1-hop + 2-hop)
  const focusLayout = useMemo(() => {
    const center = entityMap.get(effectiveFocusId);
    if (!center) return { nodes: [] as NodePos[], edges: [] as GraphEdge[] };

    const directRels = adjacency.get(center.id) ?? [];
    const hop1Ids = Array.from(new Set(directRels.map((r) => r.targetId))).slice(0, 14);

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
    const edges: GraphEdge[] = [];

    for (const n of nodes) {
      for (const r of adjacency.get(n.entity.id) ?? []) {
        const t = posMap.get(r.targetId);
        if (!t) continue;
        const key = [n.entity.id, t.entity.id].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ key, from: n, to: t, type: r.type, note: r.note });
      }
    }

    return { nodes, edges };
  }, [effectiveFocusId, entityMap, adjacency]);

  // Layout 2: Cross-Civilization Bridges (default readable overview) OR Full Cluster
  const overviewLayout = useMemo(() => {
    let subset = entities;
    if (!showAllCluster) {
      // Score entities by how many cross-civilization links they have
      const crossScore = new Map<string, number>();
      for (const e of entities) {
        const myCiv = majorCivilization(e.traditions[0]);
        let score = 0;
        for (const r of adjacency.get(e.id) ?? []) {
          const other = entityMap.get(r.targetId);
          if (other && majorCivilization(other.traditions[0]) !== myCiv) {
            score += 1;
          }
        }
        if (score > 0) crossScore.set(e.id, score);
      }
      const ranked = Array.from(crossScore.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 38)
        .map(([id]) => entityMap.get(id)!)
        .filter(Boolean);
      if (ranked.length >= 6) {
        subset = ranked;
      }
    }

    const groups = new Map<TraditionId, AtlasEntity[]>();
    for (const t of Object.keys(TRADITIONS) as TraditionId[]) groups.set(t, []);
    for (const e of subset) {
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
      const padX = Math.min(showAllCluster ? 68 : 96, (cellW - 44) / Math.max(subCols, 1));
      const padY = Math.min(showAllCluster ? 44 : 62, (cellH - 64) / Math.max(subRows, 1));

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
    const edges: GraphEdge[] = [];

    for (const n of nodes) {
      for (const r of adjacency.get(n.entity.id) ?? []) {
        const t = posMap.get(r.targetId);
        if (!t) continue;
        if (
          !showAllCluster &&
          majorCivilization(n.entity.traditions[0]) === majorCivilization(t.entity.traditions[0])
        ) {
          continue;
        }
        const key = [n.entity.id, t.entity.id].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({ key, from: n, to: t, type: r.type, note: r.note });
      }
    }

    return { nodes, edges, clusterHeaders };
  }, [entities, entityMap, adjacency, showAllCluster]);

  const activeNodes = mode === 'focus' ? focusLayout.nodes : overviewLayout.nodes;
  const activeEdges = mode === 'focus' ? focusLayout.edges : overviewLayout.edges;

  const activeRelation: GraphEdge | null = useMemo(() => {
    if (selectedEdgeKey) {
      const exact = activeEdges.find((e) => e.key === selectedEdgeKey);
      if (exact) return exact;
    }
    if (hoveredId) {
      const byHover = activeEdges.find(
        (e) =>
          (mode === 'focus' &&
            ((e.from.entity.id === effectiveFocusId && e.to.entity.id === hoveredId) ||
              (e.to.entity.id === effectiveFocusId && e.from.entity.id === hoveredId))) ||
          e.from.entity.id === hoveredId ||
          e.to.entity.id === hoveredId
      );
      if (byHover) return byHover;
    }
    if (mode === 'focus') {
      return (
        activeEdges.find(
          (e) => e.from.entity.id === effectiveFocusId || e.to.entity.id === effectiveFocusId
        ) ?? activeEdges[0] ?? null
      );
    }
    return activeEdges[0] ?? null;
  }, [activeEdges, selectedEdgeKey, hoveredId, mode, effectiveFocusId]);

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
  const viewX = (W - viewW) / 2 - pan.x;
  const viewY = (H - viewH) / 2 - pan.y;

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved && Math.hypot(dx, dy) > 5) {
      dragRef.current.moved = true;
    }
    if (dragRef.current.moved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const scaleX = viewW / Math.max(rect.width, 1);
      const scaleY = viewH / Math.max(rect.height, 1);
      setPan({
        x: dragRef.current.origPanX + dx * scaleX,
        y: dragRef.current.origPanY + dy * scaleY,
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const starterEntities = useMemo(
    () => STARTER_FOCUS_IDS.map((id) => entityMap.get(id)).filter((e): e is AtlasEntity => Boolean(e)),
    [entityMap]
  );

  return (
    <section className="graph-panel" aria-label="شبکه‌ی پیوندهای اساطیر و فلسفه">
      <div className="graph-toolbar">
        <div>
          <strong style={{ fontSize: '0.96rem' }}>
            شبکه‌ی پیوندها ({toFaDigits(activeNodes.length)} گره • {toFaDigits(activeEdges.length)} پیوند)
          </strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            {mode === 'focus'
              ? 'روی هر خط یا گره کلیک کنید تا دلیل پیوند را ببینید؛ برای جابه‌جایی صفحه، گراف را با موس بکشید.'
              : showAllCluster
                ? 'نمای خوشه‌ای کل شبکه: موس را روی هر گره ببرید یا روی خط‌ها کلیک کنید.'
                : 'پل‌های میان‌تمدنی: فقط پیوندهایی که دو تمدن مختلف را به هم وصل می‌کنند.'}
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
                setSelectedEdgeKey(null);
                resetViewport();
              }}
            >
              <Focus size={14} />
              حالت تمرکز
            </button>
            <button
              type="button"
              className="view-tab"
              aria-pressed={mode === 'bridges'}
              onClick={() => {
                setMode('bridges');
                setSelectedEdgeKey(null);
                resetViewport();
              }}
            >
              <Share2 size={14} />
              پل‌های میان‌تمدنی
            </button>
          </div>

          {mode === 'bridges' && (
            <button
              type="button"
              className="chip"
              aria-pressed={showAllCluster}
              onClick={() => {
                setShowAllCluster((v) => !v);
                setSelectedEdgeKey(null);
                resetViewport();
              }}
            >
              <Maximize2 size={13} />
              نمایش همه‌ی {toFaDigits(entities.length)} جُستار
            </button>
          )}

          <div style={{ display: 'inline-flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.3).toFixed(2)))}
              aria-label="بزرگ‌نمایی گراف"
              title="بزرگ‌نمایی"
            >
              <ZoomIn size={16} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.3).toFixed(2)))}
              aria-label="کوچک‌نمایی گراف"
              title="کوچک‌نمایی"
            >
              <ZoomOut size={16} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={resetViewport}
              aria-label="بازنشانی نمای گراف"
              title="بازنشانی زوم و موقعیت"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      {mode === 'focus' && (
        <div className="graph-focus-bar">
          <div className="graph-search-wrap">
            <Search size={14} className="graph-search-icon" />
            <input
              type="search"
              className="graph-search-input"
              value={focusSearch}
              onChange={(e) => setFocusSearch(e.target.value)}
              placeholder={`تغییر مرکز (فعلی: ${entityMap.get(effectiveFocusId)?.title ?? ''})`}
              aria-label="جست‌وجوی جُستار مرکزی"
            />
            {focusMatches.length > 0 && (
              <div className="graph-search-dropdown" role="listbox">
                {focusMatches.map((ent) => (
                  <button
                    key={ent.id}
                    type="button"
                    className="graph-search-option"
                    onClick={() => {
                      setFocusId(ent.id);
                      setFocusSearch('');
                      setSelectedEdgeKey(null);
                      resetViewport();
                    }}
                  >
                    <span
                      className="trad-dot"
                      style={{ backgroundColor: TRADITIONS[ent.traditions[0]].colorVar }}
                    />
                    <span>{ent.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="chip-row">
            <span className="chip-group-label">شروع پیشنهادی:</span>
            {starterEntities.map((ent) => (
              <button
                key={ent.id}
                type="button"
                className="chip"
                aria-pressed={effectiveFocusId === ent.id}
                onClick={() => {
                  setFocusId(ent.id);
                  setSelectedEdgeKey(null);
                  resetViewport();
                }}
              >
                <span
                  className="trad-dot"
                  style={{ backgroundColor: TRADITIONS[ent.traditions[0]].colorVar }}
                />
                {ent.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeRelation && (
        <div className="graph-relation-card" aria-live="polite">
          <div className="graph-relation-head">
            <span className="graph-relation-pair">
              <strong>{activeRelation.from.entity.title}</strong>
              <span className="graph-relation-badge">
                {RELATION_LABELS[activeRelation.type]}
              </span>
              <strong>{activeRelation.to.entity.title}</strong>
            </span>
            <div className="graph-relation-actions">
              {onComparePair && (
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '4px 11px', fontSize: '0.78rem' }}
                  onClick={() =>
                    onComparePair(activeRelation.from.entity.id, activeRelation.to.entity.id)
                  }
                >
                  <ArrowLeftRight size={13} />
                  مقایسه‌ی این دو
                </button>
              )}
              <button
                type="button"
                className="btn"
                style={{ padding: '4px 11px', fontSize: '0.78rem' }}
                onClick={() =>
                  onSelectEntity(
                    mode === 'focus' ? effectiveFocusId : activeRelation.from.entity.id
                  )
                }
              >
                باز کردن پرونده
              </button>
            </div>
          </div>
          <p className="graph-relation-note">{activeRelation.note}</p>
        </div>
      )}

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
          className="graph-svg is-pannable"
          viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="گراف تعاملی پیوندهای میان جُستارهای چِهر"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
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
              <text x={CX} y={CY - 171} textAnchor="middle" fill="var(--ink-muted)" fontSize="10.5">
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
              <text x={CX} y={CY - 281} textAnchor="middle" fill="var(--ink-muted)" fontSize="10.5">
                پیوند با یک واسطه
              </text>
            </>
          )}

          {mode === 'bridges' &&
            overviewLayout.clusterHeaders.map((h) => (
              <text
                key={h.label}
                x={h.x}
                y={h.y}
                textAnchor="middle"
                fill={h.color}
                fontSize="13"
                fontWeight="700"
              >
                {h.label} ({toFaDigits(h.count)})
              </text>
            ))}

          {/* Edges */}
          {activeEdges.map((edge) => {
            const isSelectedEdge = activeRelation?.key === edge.key;
            const isDirect =
              isSelectedEdge ||
              (hoveredId !== null &&
                (edge.from.entity.id === hoveredId || edge.to.entity.id === hoveredId)) ||
              (mode === 'focus' &&
                hoveredId === null &&
                (edge.from.entity.id === effectiveFocusId ||
                  edge.to.entity.id === effectiveFocusId));

            const opacity =
              mode === 'bridges'
                ? isSelectedEdge
                  ? 1
                  : isDirect
                    ? 0.9
                    : hoveredId
                      ? 0.06
                      : showAllCluster
                        ? 0.14
                        : 0.42
                : isSelectedEdge
                  ? 1
                  : isDirect
                    ? 0.85
                    : hoveredId
                      ? 0.08
                      : 0.22;

            const mx = (edge.from.x + edge.to.x) / 2;
            const my = (edge.from.y + edge.to.y) / 2;

            return (
              <g
                key={edge.key}
                style={{ cursor: 'pointer' }}
                onClick={(ev) => {
                  ev.stopPropagation();
                  if (dragRef.current.moved) return;
                  setSelectedEdgeKey(edge.key);
                }}
              >
                {/* Invisible wider hit target for easy clicking */}
                <line
                  x1={edge.from.x}
                  y1={edge.from.y}
                  x2={edge.to.x}
                  y2={edge.to.y}
                  stroke="transparent"
                  strokeWidth="12"
                />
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
                  strokeWidth={isSelectedEdge ? 3.2 : isDirect ? 2.2 : 1.1}
                  strokeOpacity={opacity}
                  strokeDasharray={edge.type === 'antagonist' ? '5 4' : undefined}
                />
                {isDirect && (mode === 'focus' || isSelectedEdge) && zoom >= 0.9 && (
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
            const r = isCenter ? 24 : mode === 'focus' ? 15 : showAllCluster ? 9 : 12;
            const showLabel =
              mode === 'focus' ||
              !showAllCluster ||
              isHovered ||
              (connectedIds?.has(node.entity.id) ?? false);

            return (
              <g
                key={node.entity.id}
                className="graph-node"
                transform={`translate(${node.x}, ${node.y})`}
                opacity={dimmed ? 0.18 : 1}
                onMouseEnter={() => setHoveredId(node.entity.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={(ev) => {
                  ev.stopPropagation();
                  if (dragRef.current.moved) return;
                  if (mode === 'focus' && isCenter) {
                    onSelectEntity(node.entity.id);
                  } else {
                    setFocusId(node.entity.id);
                    setMode('focus');
                    setSelectedEdgeKey(null);
                    resetViewport();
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
                    y={r + 16}
                    textAnchor="middle"
                    fill="var(--ink-primary)"
                    fontSize={isCenter ? '14.5' : mode === 'focus' ? '12.5' : '11.2'}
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
