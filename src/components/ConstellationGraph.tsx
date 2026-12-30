import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

type GraphMode = 'focus' | 'bridges' | 'semantic';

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

const SEMANTIC_MACRO_DEFS = [
  { id: 'iran-zoroastrian', label: 'دین زرتشتی و اوستا', color: 'var(--trad-iran)', hex: '#c89b54', cx: 560, cy: 125 },
  { id: 'iran-epic', label: 'شاهنامه و پهلوانان', color: 'var(--trad-shahnameh)', hex: '#b36b3f', cx: 875, cy: 185 },
  { id: 'elam', label: 'ایلام و شوش', color: 'var(--trad-elam)', hex: '#8f6f4e', cx: 940, cy: 395 },
  { id: 'egypt', label: 'مصر باستان', color: 'var(--trad-egypt)', hex: '#4e7264', cx: 725, cy: 515 },
  { id: 'greece', label: 'یونان و روم', color: 'var(--trad-greece)', hex: '#3a7d8c', cx: 395, cy: 515 },
  { id: 'norse', label: 'اساطیر نورس', color: 'var(--trad-norse)', hex: '#5f6f8a', cx: 180, cy: 395 },
  { id: 'vedic-bridges', label: 'پیوندهای هندوایرانی', color: '#a86454', hex: '#a86454', cx: 245, cy: 185 },
] as const;

const VEDIC_BRIDGE_IDS = new Set([
  'mithra',
  'daeva-deva',
  'haoma-soma',
  'verethraghna',
  'apam-napat',
  'yama-yima',
]);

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
  const [hoveredMacroId, setHoveredMacroId] = useState<string | null>(null);
  const [activeMacroId, setActiveMacroId] = useState<string | null>(null);
  const [selectedEdgeKey, setSelectedEdgeKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const viewportRef = useRef({ zoom: 1, pan: { x: 0, y: 0 }, mode: 'focus' as GraphMode, activeMacroId: null as string | null });
  viewportRef.current = { zoom, pan, mode, activeMacroId };
  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    midWorldX: number;
    midWorldY: number;
    midRatioX: number;
    midRatioY: number;
  }>({
    active: false,
    startDist: 1,
    startZoom: 1,
    midWorldX: CX,
    midWorldY: CY,
    midRatioX: 0.5,
    midRatioY: 0.5,
  });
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

  const semanticLayout = useMemo(() => {
    const assignMacro = (e: AtlasEntity): string => {
      if (VEDIC_BRIDGE_IDS.has(e.id)) return 'vedic-bridges';
      const t = e.traditions[0];
      if (t === 'shahnameh') return 'iran-epic';
      if (t === 'elam') return 'elam';
      if (t === 'egypt') return 'egypt';
      if (t === 'greece-rome') return 'greece';
      if (t === 'norse') return 'norse';
      return 'iran-zoroastrian';
    };

    const macroById = new Map<string, (typeof SEMANTIC_MACRO_DEFS)[number]>(
      SEMANTIC_MACRO_DEFS.map((m) => [m.id, m])
    );

    const byMacro = new Map<string, AtlasEntity[]>();
    SEMANTIC_MACRO_DEFS.forEach((m) => byMacro.set(m.id, []));
    entities.forEach((e) => byMacro.get(assignMacro(e))?.push(e));

    const degCount = (e: AtlasEntity) => (adjacency.get(e.id) ?? []).length;

    const macroNodes = SEMANTIC_MACRO_DEFS.map((m) => ({
      ...m,
      count: byMacro.get(m.id)?.length ?? 0,
    }));

    const seenEntityPairs = new Set<string>();
    const macroEdgeMap = new Map<string, { a: string; b: string; count: number; sampleNote: string }>();
    for (const e of entities) {
      const ma = assignMacro(e);
      for (const r of adjacency.get(e.id) ?? []) {
        const target = entityMap.get(r.targetId);
        if (!target) continue;
        const pairKey = [e.id, target.id].sort().join('--');
        if (seenEntityPairs.has(pairKey)) continue;
        seenEntityPairs.add(pairKey);
        const mb = assignMacro(target);
        if (ma === mb) continue;
        const key = [ma, mb].sort().join('__');
        const existing = macroEdgeMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          macroEdgeMap.set(key, { a: ma, b: mb, count: 1, sampleNote: r.note });
        }
      }
    }

    // Full-canvas focused view for a single zoomed-in macro cluster + its preserved cross-tradition bridges
    const detailNodes: NodePos[] = [];
    const detailEdges: GraphEdge[] = [];
    const activeMacro = activeMacroId ? macroById.get(activeMacroId) ?? null : null;

    if (activeMacro) {
      const isLevel3 = zoom >= 1.95;
      const maxCore = isLevel3 ? 16 : 8;
      const maxExternal = isLevel3 ? 14 : 10;

      const ownEntities = byMacro.get(activeMacro.id) ?? [];

      // Collect cross-tradition bridges per partner cluster so NO partner bridge (e.g. Shahnameh <-> Greece) disappears
      const partnerBuckets = new Map<string, { core: AtlasEntity; ext: AtlasEntity; score: number }[]>();
      for (const e of ownEntities) {
        for (const r of adjacency.get(e.id) ?? []) {
          const other = entityMap.get(r.targetId);
          if (!other) continue;
          const otherMacro = assignMacro(other);
          if (otherMacro === activeMacro.id) continue;
          if (!partnerBuckets.has(otherMacro)) partnerBuckets.set(otherMacro, []);
          partnerBuckets.get(otherMacro)!.push({
            core: e,
            ext: other,
            score: degCount(e) + degCount(other),
          });
        }
      }
      partnerBuckets.forEach((list) => list.sort((a, b) => b.score - a.score));

      // Seed core entities with at least 1 bridge anchor per partner cluster, then fill by degree
      const coreSelectedIds = new Set<string>();
      const coreList: AtlasEntity[] = [];
      const addCore = (ent: AtlasEntity) => {
        if (coreSelectedIds.has(ent.id) || coreList.length >= maxCore) return;
        coreSelectedIds.add(ent.id);
        coreList.push(ent);
      };
      partnerBuckets.forEach((list) => {
        if (list[0]) addCore(list[0].core);
      });
      [...ownEntities].sort((a, b) => degCount(b) - degCount(a)).forEach(addCore);

      // Round-robin external bridge entities across every connected partner tradition
      const extSelectedIds = new Set<string>();
      const extList: { entity: AtlasEntity; macroId: string }[] = [];
      const partnerOrder = Array.from(partnerBuckets.keys());
      let round = 0;
      while (extList.length < maxExternal && round < 12) {
        let addedInRound = false;
        for (const pId of partnerOrder) {
          if (extList.length >= maxExternal) break;
          const candidates = (partnerBuckets.get(pId) ?? []).filter(
            (c) => coreSelectedIds.has(c.core.id) && !extSelectedIds.has(c.ext.id)
          );
          if (candidates[0]) {
            extSelectedIds.add(candidates[0].ext.id);
            extList.push({ entity: candidates[0].ext, macroId: pId });
            addedInRound = true;
          }
        }
        if (!addedInRound) break;
        round += 1;
      }

      // Position core entities across the full canvas center
      if (isLevel3 && coreList.length > 8) {
        const inner = coreList.slice(0, 6);
        const mid = coreList.slice(6);
        inner.forEach((entity, i) => {
          const ang = (i / Math.max(1, inner.length)) * Math.PI * 2 - Math.PI / 2;
          detailNodes.push({
            entity,
            x: CX + Math.cos(ang) * 135,
            y: CY + Math.sin(ang) * 92,
            color: activeMacro.hex,
            isMulti: entity.traditions.length > 1,
          });
        });
        mid.forEach((entity, i) => {
          const ang = (i / Math.max(1, mid.length)) * Math.PI * 2 - Math.PI / 2 + Math.PI / mid.length;
          detailNodes.push({
            entity,
            x: CX + Math.cos(ang) * 268,
            y: CY + Math.sin(ang) * 176,
            color: activeMacro.hex,
            isMulti: entity.traditions.length > 1,
          });
        });
      } else {
        coreList.forEach((entity, i) => {
          const ang = (i / Math.max(1, coreList.length)) * Math.PI * 2 - Math.PI / 2;
          detailNodes.push({
            entity,
            x: CX + Math.cos(ang) * 205,
            y: CY + Math.sin(ang) * 140,
            color: activeMacro.hex,
            isMulti: entity.traditions.length > 1,
          });
        });
      }

      // Group external bridges by partner tradition along the outer celestial ring
      extList.sort((a, b) => a.macroId.localeCompare(b.macroId));
      extList.forEach(({ entity, macroId }, i) => {
        const ang = (i / Math.max(1, extList.length)) * Math.PI * 2 - Math.PI / 2 + 0.14;
        const partnerColor = macroById.get(macroId)?.hex ?? TRADITIONS[entity.traditions[0]].hex;
        detailNodes.push({
          entity,
          x: CX + Math.cos(ang) * 445,
          y: CY + Math.sin(ang) * 262,
          color: partnerColor,
          isMulti: entity.traditions.length > 1,
        });
      });

      const detailPos = new Map(detailNodes.map((n) => [n.entity.id, n]));
      const detailSeen = new Set<string>();
      for (const n of detailNodes) {
        for (const r of adjacency.get(n.entity.id) ?? []) {
          const t = detailPos.get(r.targetId);
          if (!t) continue;
          const key = [n.entity.id, t.entity.id].sort().join('--');
          if (detailSeen.has(key)) continue;
          detailSeen.add(key);
          detailEdges.push({ key, from: n, to: t, type: r.type, note: r.note });
        }
      }
    }

    return {
      macroNodes,
      macroEdges: Array.from(macroEdgeMap.values()),
      activeMacro,
      detailNodes,
      detailEdges,
    };
  }, [entities, entityMap, adjacency, zoom, activeMacroId]);

  const activeNodes =
    mode === 'focus'
      ? focusLayout.nodes
      : mode === 'bridges'
        ? overviewLayout.nodes
        : activeMacroId
          ? semanticLayout.detailNodes
          : [];
  const activeEdges =
    mode === 'focus'
      ? focusLayout.edges
      : mode === 'bridges'
        ? overviewLayout.edges
        : activeMacroId
          ? semanticLayout.detailEdges
          : [];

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

  const MIN_ZOOM = 0.75;
  const MAX_ZOOM = 3.6;

  const viewW = W / zoom;
  const viewH = H / zoom;
  const viewX = (W - viewW) / 2 - pan.x;
  const viewY = (H - viewH) / 2 - pan.y;

  const enterMacroCluster = useCallback((macroId: string) => {
    setActiveMacroId(macroId);
    setHoveredMacroId(null);
    setSelectedEdgeKey(null);
    setZoom(1.35);
    setPan({ x: 0, y: 0 });
  }, []);

  const exitMacroCluster = useCallback(() => {
    setActiveMacroId(null);
    setHoveredMacroId(null);
    setSelectedEdgeKey(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomAroundRatio = useCallback(
    (nextZoomRaw: number, rx: number, ry: number) => {
      const cur = viewportRef.current;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +nextZoomRaw.toFixed(3)));
      const prevVw = W / cur.zoom;
      const prevVh = H / cur.zoom;
      const prevVx = (W - prevVw) / 2 - cur.pan.x;
      const prevVy = (H - prevVh) / 2 - cur.pan.y;
      const worldX = prevVx + rx * prevVw;
      const worldY = prevVy + ry * prevVh;

      // In semantic mode, zooming in past 1.32 isolates the nearest cluster onto the full canvas
      if (cur.mode === 'semantic' && !cur.activeMacroId && nextZoom >= 1.32) {
        let nearest: (typeof SEMANTIC_MACRO_DEFS)[number] = SEMANTIC_MACRO_DEFS[0];
        let bestDist = Infinity;
        for (const m of SEMANTIC_MACRO_DEFS) {
          const d = Math.hypot(m.cx - worldX, m.cy - worldY);
          if (d < bestDist) {
            bestDist = d;
            nearest = m;
          }
        }
        enterMacroCluster(nearest.id);
        return;
      }

      // Zooming back out below 1.12 returns seamlessly to the 7-cluster macro view
      if (cur.mode === 'semantic' && cur.activeMacroId && nextZoom < 1.12) {
        exitMacroCluster();
        return;
      }

      const nextVw = W / nextZoom;
      const nextVh = H / nextZoom;
      const nextVx = worldX - rx * nextVw;
      const nextVy = worldY - ry * nextVh;
      setZoom(nextZoom);
      setPan({
        x: (W - nextVw) / 2 - nextVx,
        y: (H - nextVh) / 2 - nextVy,
      });
    },
    [enterMacroCluster, exitMacroCluster]
  );

  // Non-passive wheel (mouse + touchpad pinch) and two-finger touch pinch on the SVG
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const factor = e.ctrlKey
        ? Math.exp(-e.deltaY * 0.012)
        : e.deltaY < 0
          ? 1.16
          : 1 / 1.16;
      zoomAroundRatio(viewportRef.current.zoom * factor, rx, ry);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        dragRef.current.active = false;
        const rect = svg.getBoundingClientRect();
        const [t1, t2] = [e.touches[0], e.touches[1]];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;
        const rx = Math.max(0, Math.min(1, (midX - rect.left) / Math.max(rect.width, 1)));
        const ry = Math.max(0, Math.min(1, (midY - rect.top) / Math.max(rect.height, 1)));
        const cur = viewportRef.current;
        const curVw = W / cur.zoom;
        const curVh = H / cur.zoom;
        const curVx = (W - curVw) / 2 - cur.pan.x;
        const curVy = (H - curVh) / 2 - cur.pan.y;
        pinchRef.current = {
          active: true,
          startDist: Math.max(dist, 1),
          startZoom: cur.zoom,
          midWorldX: curVx + rx * curVw,
          midWorldY: curVy + ry * curVh,
          midRatioX: rx,
          midRatioY: ry,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current.active) {
        e.preventDefault();
        const [t1, t2] = [e.touches[0], e.touches[1]];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const ratio = dist / pinchRef.current.startDist;
        const nextZoom = Math.max(
          MIN_ZOOM,
          Math.min(MAX_ZOOM, +(pinchRef.current.startZoom * ratio).toFixed(3))
        );
        const cur = viewportRef.current;
        if (cur.mode === 'semantic' && !cur.activeMacroId && nextZoom >= 1.32) {
          let nearest: (typeof SEMANTIC_MACRO_DEFS)[number] = SEMANTIC_MACRO_DEFS[0];
          let bestDist = Infinity;
          for (const m of SEMANTIC_MACRO_DEFS) {
            const d = Math.hypot(m.cx - pinchRef.current.midWorldX, m.cy - pinchRef.current.midWorldY);
            if (d < bestDist) {
              bestDist = d;
              nearest = m;
            }
          }
          pinchRef.current.active = false;
          enterMacroCluster(nearest.id);
          return;
        }
        if (cur.mode === 'semantic' && cur.activeMacroId && nextZoom < 1.12) {
          pinchRef.current.active = false;
          exitMacroCluster();
          return;
        }
        const nextVw = W / nextZoom;
        const nextVh = H / nextZoom;
        const nextVx = pinchRef.current.midWorldX - pinchRef.current.midRatioX * nextVw;
        const nextVy = pinchRef.current.midWorldY - pinchRef.current.midRatioY * nextVh;
        setZoom(nextZoom);
        setPan({
          x: (W - nextVw) / 2 - nextVx,
          y: (H - nextVh) / 2 - nextVy,
        });
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchRef.current.active = false;
      }
    };

    svg.addEventListener('wheel', onWheel, { passive: false });
    svg.addEventListener('touchstart', onTouchStart, { passive: false });
    svg.addEventListener('touchmove', onTouchMove, { passive: false });
    svg.addEventListener('touchend', onTouchEnd);
    return () => {
      svg.removeEventListener('wheel', onWheel);
      svg.removeEventListener('touchstart', onTouchStart);
      svg.removeEventListener('touchmove', onTouchMove);
      svg.removeEventListener('touchend', onTouchEnd);
    };
  }, [zoomAroundRatio]);

  // Scale-compensated sizing for semantic detail nodes/labels so zooming expands space cleanly
  const semScale =
    mode === 'semantic' && activeMacroId ? 1 / Math.pow(Math.max(1, zoom / 1.15), 0.72) : 1;

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setHoveredMacroId(null);
    setActiveMacroId(null);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || pinchRef.current.active) return;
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
    if (!dragRef.current.active || pinchRef.current.active) return;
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
            {mode === 'semantic' && !activeMacroId
              ? `شبکه‌ی کلان (${toFaDigits(semanticLayout.macroNodes.length)} حوزه | ${toFaDigits(semanticLayout.macroEdges.length)} پل)`
              : mode === 'semantic' && semanticLayout.activeMacro
                ? `${semanticLayout.activeMacro.label} (${toFaDigits(activeNodes.length)} گره | ${toFaDigits(activeEdges.length)} پیوند)`
                : `شبکه‌ی پیوندها (${toFaDigits(activeNodes.length)} گره | ${toFaDigits(activeEdges.length)} پیوند)`}
          </strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            {mode === 'focus'
              ? 'روی هر خط یا گره کلیک کنید تا دلیل پیوند را ببینید؛ برای جابه‌جایی گراف را بکشید.'
              : mode === 'semantic'
                ? !activeMacroId
                  ? 'نمای کلان: روی هر حوزه کلیک یا زوم کنید تا کل صفحه به همان حوزه اختصاص یابد.'
                  : zoom < 1.95
                    ? 'نمای حوزه + پل‌های میان‌تمدنی: زوم بیشتر = چهره‌های بیشتر | زوم به بیرون = بازگشت به ۷ حوزه.'
                    : 'نمای عمیق حوزه: همه‌ی چهره‌های کلیدی و پل‌های میان‌تمدنی با برچسب رابطه‌ها فعال است.'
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
            <button
              type="button"
              className="view-tab"
              aria-pressed={mode === 'semantic'}
              onClick={() => {
                setMode('semantic');
                setSelectedEdgeKey(null);
                resetViewport();
              }}
            >
              <Maximize2 size={14} />
              زوم مرحله‌ای (آزمایشی)
            </button>
          </div>

          <div style={{ display: 'inline-flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => zoomAroundRatio(zoom * 1.28, 0.5, 0.5)}
              aria-label="بزرگ‌نمایی گراف"
              title="بزرگ‌نمایی"
            >
              <ZoomIn size={16} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => zoomAroundRatio(zoom / 1.28, 0.5, 0.5)}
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

      {/* Unified secondary bar kept mounted in all 3 modes so switching tabs never causes layout jump */}
      <div className="graph-focus-bar" style={{ minHeight: 46 }}>
        {mode === 'focus' && (
          <>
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
          </>
        )}

        {mode === 'bridges' && (
          <div className="chip-row">
            <span className="chip-group-label">دامنه‌ی نمایش:</span>
            <button
              type="button"
              className="chip"
              aria-pressed={!showAllCluster}
              onClick={() => {
                if (showAllCluster) {
                  setShowAllCluster(false);
                  setSelectedEdgeKey(null);
                  resetViewport();
                }
              }}
            >
              فقط پل‌های میان‌تمدنی
            </button>
            <button
              type="button"
              className="chip"
              aria-pressed={showAllCluster}
              onClick={() => {
                if (!showAllCluster) {
                  setShowAllCluster(true);
                  setSelectedEdgeKey(null);
                  resetViewport();
                }
              }}
            >
              <Maximize2 size={13} />
              نمایش همه‌ی {toFaDigits(entities.length)} جُستار
            </button>
          </div>
        )}

        {mode === 'semantic' && (
          <div className="chip-row">
            <span className="chip-group-label">پرش سریع به حوزه:</span>
            <button
              type="button"
              className="chip"
              aria-pressed={activeMacroId === null}
              onClick={exitMacroCluster}
            >
              نمای کلان ({toFaDigits(SEMANTIC_MACRO_DEFS.length)})
            </button>
            {SEMANTIC_MACRO_DEFS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="chip"
                aria-pressed={activeMacroId === m.id}
                onClick={() => enterMacroCluster(m.id)}
              >
                <span className="trad-dot" style={{ backgroundColor: m.hex }} />
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {(activeRelation || mode === 'semantic') && (
        <div className="graph-relation-card" style={{ minHeight: 82 }} aria-live="polite">
          {mode === 'semantic' && !activeMacroId ? (
            (() => {
              const hoveredMacro = hoveredMacroId
                ? semanticLayout.macroNodes.find((m) => m.id === hoveredMacroId) ?? null
                : null;
              const hoveredBridgeCount = hoveredMacro
                ? semanticLayout.macroEdges
                    .filter((me) => me.a === hoveredMacro.id || me.b === hoveredMacro.id)
                    .reduce((sum, me) => sum + me.count, 0)
                : 0;
              return (
                <>
                  <div className="graph-relation-head" style={{ minHeight: 30 }}>
                    <span className="graph-relation-pair">
                      <strong>{hoveredMacro ? hoveredMacro.label : 'نمای کلان ۷ حوزه‌ی اساطیری'}</strong>
                      <span className="graph-relation-badge">
                        {hoveredMacro
                          ? `${toFaDigits(hoveredMacro.count)} جُستار | ${toFaDigits(hoveredBridgeCount)} پل`
                          : 'سطح ۱ — نمای کلان'}
                      </span>
                    </span>
                    <div className="graph-relation-actions">
                      {hoveredMacro && (
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: '4px 11px', fontSize: '0.78rem' }}
                          onClick={() => enterMacroCluster(hoveredMacro.id)}
                        >
                          ورود به این حوزه
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="graph-relation-note">
                    {hoveredMacro
                      ? `روی «${hoveredMacro.label}» کلیک یا زوم کنید تا بقیه‌ی حوزه‌ها کنار بروند و چهره‌های محوری آن همراه با پل‌هایش با تمدن‌های دیگر نمایش داده شوند.`
                      : 'روی هر حوزه هاور کنید تا پل‌هایش با بقیه‌ی تمدن‌ها روشن شود؛ با کلیک یا زوم روی آن، کل صفحه به همان حوزه اختصاص می‌یابد.'}
                  </p>
                </>
              );
            })()
          ) : activeRelation ? (
            <>
              <div className="graph-relation-head" style={{ minHeight: 30 }}>
                <span className="graph-relation-pair">
                  <strong>{activeRelation.from.entity.title}</strong>
                  <span className="graph-relation-badge">
                    {RELATION_LABELS[activeRelation.type]}
                  </span>
                  <strong>{activeRelation.to.entity.title}</strong>
                </span>
                <div className="graph-relation-actions">
                  {mode === 'semantic' && activeMacroId && (
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '4px 11px', fontSize: '0.78rem' }}
                      onClick={exitMacroCluster}
                    >
                      بازگشت به ۷ حوزه
                    </button>
                  )}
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
            </>
          ) : null}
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
          ref={svgRef}
          className="graph-svg is-pannable"
          style={{ touchAction: 'none' }}
          viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="گراف تعاملی پیوندهای میان جُستارهای چِهر"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {mode === 'semantic' && !activeMacroId && (
            <>
              {/* Subtle celestial reference ring in macro mode */}
              <ellipse
                cx={CX}
                cy={CY}
                rx={385}
                ry={200}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray="3 8"
                opacity={0.45}
              />

              {/* Curved macro chords when zoomed out */}
              {semanticLayout.macroEdges.map((me) => {
                const fromM = semanticLayout.macroNodes.find((m) => m.id === me.a);
                const toM = semanticLayout.macroNodes.find((m) => m.id === me.b);
                if (!fromM || !toM) return null;
                const isHighlighted =
                  hoveredMacroId !== null && (me.a === hoveredMacroId || me.b === hoveredMacroId);
                const mx = (fromM.cx + toM.cx) / 2;
                const my = (fromM.cy + toM.cy) / 2;
                const qx = mx + (CX - mx) * 0.36;
                const qy = my + (CY - my) * 0.36;
                const bx = 0.25 * fromM.cx + 0.5 * qx + 0.25 * toM.cx;
                const by = 0.25 * fromM.cy + 0.5 * qy + 0.25 * toM.cy;
                const baseOpacity = Math.min(0.52, 0.18 + me.count * 0.015);
                const strokeOpacity =
                  hoveredMacroId === null ? baseOpacity : isHighlighted ? 0.88 : 0.06;

                return (
                  <g key={`${me.a}-${me.b}`}>
                    <path
                      d={`M ${fromM.cx} ${fromM.cy} Q ${qx} ${qy} ${toM.cx} ${toM.cy}`}
                      fill="none"
                      stroke={isHighlighted ? 'var(--accent-ochre)' : 'var(--accent-bronze)'}
                      strokeWidth={
                        isHighlighted
                          ? Math.min(5.2, 2 + me.count * 0.14)
                          : Math.min(4.2, 1.1 + me.count * 0.11)
                      }
                      strokeOpacity={strokeOpacity}
                      strokeLinecap="round"
                    />
                    {isHighlighted && (
                      <g transform={`translate(${bx}, ${by})`} style={{ pointerEvents: 'none' }}>
                        <rect
                          x="-16"
                          y="-10"
                          width="32"
                          height="20"
                          rx="10"
                          fill="var(--bg-surface)"
                          stroke="var(--accent-ochre)"
                          strokeWidth="1.2"
                        />
                        <text
                          y="4"
                          textAnchor="middle"
                          fill="var(--ink-primary)"
                          fontSize="10.5"
                          fontWeight="700"
                        >
                          {toFaDigits(me.count)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Macro cluster bubbles (Level 1) */}
              {semanticLayout.macroNodes.map((m) => {
                const isMacroHovered = hoveredMacroId === m.id;
                const macroDimmed =
                  hoveredMacroId !== null &&
                  !isMacroHovered &&
                  !semanticLayout.macroEdges.some(
                    (me) =>
                      (me.a === hoveredMacroId && me.b === m.id) ||
                      (me.b === hoveredMacroId && me.a === m.id)
                  );

                return (
                  <g
                    key={m.id}
                    transform={`translate(${m.cx}, ${m.cy})`}
                    opacity={macroDimmed ? 0.32 : 1}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredMacroId(m.id)}
                    onMouseLeave={() => setHoveredMacroId(null)}
                    onClick={() => {
                      if (dragRef.current.moved) return;
                      enterMacroCluster(m.id);
                    }}
                  >
                    <circle
                      r={isMacroHovered ? 66 : 62}
                      fill="none"
                      stroke={m.hex}
                      strokeWidth={isMacroHovered ? 1.4 : 0.9}
                      strokeDasharray="3 5"
                      opacity={isMacroHovered ? 0.85 : 0.45}
                    />
                    <circle r={55} fill="var(--bg-surface)" />
                    <circle
                      r={55}
                      fill={m.hex}
                      fillOpacity={isMacroHovered ? 0.22 : 0.13}
                      stroke={m.hex}
                      strokeWidth={isMacroHovered ? 2.6 : 1.8}
                    />
                    <text
                      y="-4"
                      textAnchor="middle"
                      direction="rtl"
                      unicodeBidi="plaintext"
                      fill="var(--ink-primary)"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {m.label}
                    </text>
                    <text
                      y="16"
                      textAnchor="middle"
                      direction="rtl"
                      unicodeBidi="plaintext"
                      fill="var(--ink-muted)"
                      fontSize="10.8"
                    >
                      {`${toFaDigits(m.count)} جُستار`}
                    </text>
                  </g>
                );
              })}
            </>
          )}

          {mode === 'semantic' && semanticLayout.activeMacro && (
            <g style={{ pointerEvents: 'none' }}>
              <ellipse
                cx={CX}
                cy={CY}
                rx={zoom >= 1.95 ? 295 : 235}
                ry={zoom >= 1.95 ? 196 : 162}
                fill={semanticLayout.activeMacro.hex}
                fillOpacity={0.04}
                stroke={semanticLayout.activeMacro.hex}
                strokeWidth={1.2 * semScale}
                strokeDasharray="5 6"
                strokeOpacity={0.6}
              />
              <text
                x={CX}
                y={CY - (zoom >= 1.95 ? 203 : 169)}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill={semanticLayout.activeMacro.hex}
                fontSize={12.5 * semScale}
                fontWeight="700"
              >
                {semanticLayout.activeMacro.label}
              </text>
              <ellipse
                cx={CX}
                cy={CY}
                rx={445}
                ry={262}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth={1 * semScale}
                strokeDasharray="3 7"
                opacity={0.55}
              />
              <text
                x={CX}
                y={CY - 269}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="var(--ink-muted)"
                fontSize={10.5 * semScale}
              >
                پل‌های میان‌تمدنی با حوزه‌های دیگر
              </text>
            </g>
          )}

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
                  strokeWidth={
                    (isSelectedEdge ? 3.2 : isDirect ? 2.2 : 1.1) * semScale
                  }
                  strokeOpacity={opacity}
                  strokeDasharray={edge.type === 'antagonist' ? '5 4' : undefined}
                />
                {isDirect && (mode === 'focus' || isSelectedEdge || (mode === 'semantic' && zoom >= 1.95)) && zoom >= 0.9 && (
                  <text
                    x={mx}
                    y={my - 4 * semScale}
                    textAnchor="middle"
                    direction="rtl"
                    unicodeBidi="plaintext"
                    fill="var(--accent-ochre)"
                    fontSize={11 * semScale}
                    fontWeight="600"
                    style={{
                      pointerEvents: 'none',
                      paintOrder: 'stroke',
                      stroke: 'var(--bg-surface)',
                      strokeWidth: 3 * semScale,
                      strokeLinejoin: 'round',
                    }}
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
            const r = isCenter
              ? 24
              : mode === 'focus'
                ? 15
                : mode === 'semantic'
                  ? 9.5 * semScale
                  : showAllCluster
                    ? 9
                    : 12;
            const showLabel =
              mode === 'focus' ||
              mode === 'semantic' ||
              !showAllCluster ||
              isHovered ||
              (connectedIds?.has(node.entity.id) ?? false);
            const displayTitle =
              mode === 'semantic' && !isHovered && node.entity.title.length > 21
                ? `${node.entity.title.slice(0, 20)}…`
                : node.entity.title;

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
                    r={r + 4.5 * semScale}
                    fill="none"
                    stroke={node.color}
                    strokeWidth={1.2 * semScale}
                    strokeDasharray="3 3"
                    opacity={0.75}
                  />
                )}
                <circle
                  r={isHovered ? r + 3 * semScale : r}
                  fill="var(--bg-surface)"
                  stroke={node.color}
                  strokeWidth={(isCenter || isHovered ? 3 : 1.9) * semScale}
                />
                <circle r={(isCenter ? 7 : 3.8) * semScale} fill={node.color} />

                {showLabel && (
                  <text
                    y={r + 13 * semScale}
                    textAnchor="middle"
                    direction="rtl"
                    unicodeBidi="plaintext"
                    fill="var(--ink-primary)"
                    fontSize={
                      isCenter ? 14.5 : mode === 'focus' ? 12.5 : 11.2 * semScale
                    }
                    fontWeight={isCenter || isHovered ? '700' : '500'}
                    style={{
                      pointerEvents: 'none',
                      paintOrder: 'stroke',
                      stroke: 'var(--bg-surface)',
                      strokeWidth: mode === 'semantic' ? 3.2 * semScale : 0,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {displayTitle}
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
