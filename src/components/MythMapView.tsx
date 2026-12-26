import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, BookOpen, Compass, MapPin, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ATLAS_STORIES } from '../data/stories';
import { TRADITIONS } from '../data/taxonomy';
import { MAP_BOUNDS, projectGeo, WORLD_COUNTRIES, WORLD_LAKE_PATHS } from '../data/worldMapPaths';
import {
  ARCS,
  COUNTRY_TO_REGION,
  LOCAL_MAP_LINKS,
  REGIONS,
  SEA_LABELS,
  type MapArc,
  type MapPlace,
} from '../data/mapRegions';
import { toFaDigits } from '../utils/formatText';

interface MythMapViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  onOpenStory: (storyId: string) => void;
  onComparePair?: (leftId: string, rightId: string) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 10;

function clampViewport(zoom: number, vx: number, vy: number) {
  const vw = MAP_BOUNDS.width / zoom;
  const vh = MAP_BOUNDS.height / zoom;
  return {
    vx: Math.max(0, Math.min(MAP_BOUNDS.width - vw, vx)),
    vy: Math.max(0, Math.min(MAP_BOUNDS.height - vh, vy)),
  };
}

export function MythMapView({
  allEntities,
  onSelectEntity,
  onOpenStory,
  onComparePair,
}: MythMapViewProps) {
  const [activeId, setActiveId] = useState<string>('iran');
  const [selectedArcId, setSelectedArcId] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [view, setView] = useState({ zoom: 1, vx: 0, vy: 0 });

  const svgRef = useRef<SVGSVGElement>(null);
  const viewRef = useRef(view);
  viewRef.current = view;

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origVx: number;
    origVy: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origVx: 0, origVy: 0 });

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
    startDist: 0,
    startZoom: 1,
    midWorldX: 0,
    midWorldY: 0,
    midRatioX: 0.5,
    midRatioY: 0.5,
  });

  const active = REGIONS.find((r) => r.id === activeId) ?? REGIONS[0];
  const activeArc: MapArc | null = selectedArcId
    ? ARCS.find((a) => a.id === selectedArcId) ?? null
    : null;

  const allPlaces = REGIONS.flatMap((r) => r.places.map((p) => ({ ...p, region: r })));
  const activePlaceEntry = selectedPlaceId
    ? allPlaces.find((p) => p.id === selectedPlaceId) ?? null
    : null;
  const activePlace: MapPlace | null = activePlaceEntry ?? null;

  const projected = Object.fromEntries(
    REGIONS.map((r) => [r.id, projectGeo(r.lon, r.lat)])
  );

  const entityMap = new Map(allEntities.map((e) => [e.id, e]));
  const regionEntities = active.entityIds
    .map((id) => entityMap.get(id))
    .filter((e): e is AtlasEntity => Boolean(e));

  const regionStories = active.storyIds
    .map((id) => ATLAS_STORIES.find((s) => s.id === id))
    .filter((s) => Boolean(s));

  const arcEntities = activeArc
    ? activeArc.entityIds
        .map((id) => entityMap.get(id))
        .filter((e): e is AtlasEntity => Boolean(e))
    : [];

  const zoomAroundRatio = useCallback((nextZoomRaw: number, rx: number, ry: number) => {
    setView((prev) => {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +nextZoomRaw.toFixed(3)));
      if (nextZoom === MIN_ZOOM) {
        return { zoom: 1, vx: 0, vy: 0 };
      }
      const prevVw = MAP_BOUNDS.width / prev.zoom;
      const prevVh = MAP_BOUNDS.height / prev.zoom;
      const worldX = prev.vx + rx * prevVw;
      const worldY = prev.vy + ry * prevVh;
      const nextVw = MAP_BOUNDS.width / nextZoom;
      const nextVh = MAP_BOUNDS.height / nextZoom;
      const clamped = clampViewport(nextZoom, worldX - rx * nextVw, worldY - ry * nextVh);
      return { zoom: nextZoom, vx: clamped.vx, vy: clamped.vy };
    });
  }, []);

  const focusOnRegion = useCallback(
    (regionId: string, targetZoom?: number) => {
      setActiveId(regionId);
      setSelectedArcId(null);
      setSelectedPlaceId(null);
      const pt = projected[regionId];
      if (!pt) return;
      setView((prev) => {
        const nextZoom = targetZoom ?? prev.zoom;
        if (nextZoom <= 1) return { zoom: 1, vx: 0, vy: 0 };
        const vw = MAP_BOUNDS.width / nextZoom;
        const vh = MAP_BOUNDS.height / nextZoom;
        const clamped = clampViewport(nextZoom, pt.x - vw / 2, pt.y - vh / 2);
        return { zoom: nextZoom, vx: clamped.vx, vy: clamped.vy };
      });
    },
    [projected]
  );

  // Non-passive wheel & two-finger touch pinch zoom on the map SVG
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      zoomAroundRatio(viewRef.current.zoom * factor, rx, ry);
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
        const cur = viewRef.current;
        const curVw = MAP_BOUNDS.width / cur.zoom;
        const curVh = MAP_BOUNDS.height / cur.zoom;
        pinchRef.current = {
          active: true,
          startDist: Math.max(dist, 1),
          startZoom: cur.zoom,
          midWorldX: cur.vx + rx * curVw,
          midWorldY: cur.vy + ry * curVh,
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
        if (nextZoom <= 1) {
          setView({ zoom: 1, vx: 0, vy: 0 });
          return;
        }
        const nextVw = MAP_BOUNDS.width / nextZoom;
        const nextVh = MAP_BOUNDS.height / nextZoom;
        const clamped = clampViewport(
          nextZoom,
          pinchRef.current.midWorldX - pinchRef.current.midRatioX * nextVw,
          pinchRef.current.midWorldY - pinchRef.current.midRatioY * nextVh
        );
        setView({ zoom: nextZoom, vx: clamped.vx, vy: clamped.vy });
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

  const { zoom, vx, vy } = view;
  const vw = MAP_BOUNDS.width / zoom;
  const vh = MAP_BOUNDS.height / zoom;

  // Semantic Level-of-Detail (Google Maps style, 4 progressive tiers up to 10x!)
  const lodLevel: 1 | 2 | 3 | 4 =
    zoom >= 4.8 ? 4 : zoom >= 2.8 ? 3 : zoom >= 1.6 ? 2 : 1;
  const lodLabel =
    lodLevel === 4
      ? 'جزئیات کامل (همه‌ی مکان‌ها و مسیرها)'
      : lodLevel === 3
        ? 'مکان‌های فرعی و مسیرهای محلی'
        : lodLevel === 2
          ? 'مکان‌های نامدار و پیوندها'
          : 'نمای کلی جهان';

  // Scale-compensated icon/font factor so labels stay crisp and spread apart as you zoom in
  const invScale = 1 / Math.pow(zoom, 0.86);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || zoom <= 1 || pinchRef.current.active) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origVx: vx,
      origVy: vy,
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
      const scaleX = vw / Math.max(rect.width, 1);
      const scaleY = vh / Math.max(rect.height, 1);
      const clamped = clampViewport(
        zoom,
        dragRef.current.origVx - dx * scaleX,
        dragRef.current.origVy - dy * scaleY
      );
      setView((prev) => ({ ...prev, vx: clamped.vx, vy: clamped.vy }));
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <section className="tree-panel" aria-label="نقشه‌ی جغرافیایی اساطیر روی نقشه‌ی واقعی زمین">
      <div className="tree-header section-header-row">
        <div>
          <strong className="section-title-inline">
            <MapPin size={17} color="var(--accent-bronze)" />
            نقشه‌ی تاریخی-جغرافیایی اساطیر
          </strong>
          <div className="section-sub-muted">
            با اسکرول موس یا دو انگشت زوم کنید: هرچه نزدیک‌تر شوید مکان‌های اسطوره‌ای بیشتر و خط‌های ارتباطی با شرحشان نمایان می‌شوند.
          </div>
        </div>
        <div className="chip-row">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className="chip"
              aria-pressed={!activeArc && active.id === r.id}
              onClick={() => focusOnRegion(r.id, Math.max(zoom, 1.85))}
            >
              <span className="trad-dot" style={{ backgroundColor: r.color }} />
              {r.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="myth-map-layout">
        <div className="myth-map-stage">
          <div className="myth-map-lod-badge" aria-live="polite">
            <strong>{toFaDigits(zoom.toFixed(1))}×</strong>
            <span>•</span>
            <span>{lodLabel}</span>
          </div>

          <div className="myth-map-zoom-controls" role="group" aria-label="کنترل بزرگ‌نمایی نقشه">
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => zoomAroundRatio(zoom * 1.35, 0.5, 0.5)}
              aria-label="بزرگ‌نمایی نقشه"
              title="بزرگ‌نمایی"
            >
              <ZoomIn size={18} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => zoomAroundRatio(zoom / 1.35, 0.5, 0.5)}
              aria-label="کوچک‌نمایی نقشه"
              title="کوچک‌نمایی"
            >
              <ZoomOut size={18} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setView({ zoom: 1, vx: 0, vy: 0 })}
              aria-label="بازنشانی بزرگ‌نمایی نقشه"
              title="بازنشانی"
            >
              <RotateCcw size={17} />
            </button>
          </div>

          <svg
            ref={svgRef}
            viewBox={`${vx} ${vy} ${vw} ${vh}`}
            className={`myth-map-svg${zoom > 1 ? ' is-pannable' : ''}`}
            role="img"
            aria-label="نقشه‌ی واقعی جهان با مرز کشورها، مکان‌های اسطوره‌ای و کمان‌های پیوند تمدن‌ها"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            {/* Graticule grid */}
            {[15, 30, 45, 60].map((lat) => {
              const p = projectGeo(0, lat);
              return (
                <line
                  key={`lat-${lat}`}
                  x1="0"
                  y1={p.y}
                  x2={MAP_BOUNDS.width}
                  y2={p.y}
                  stroke="#9bc0d9"
                  strokeOpacity="0.14"
                  strokeWidth={0.8 * invScale}
                  strokeDasharray="3 5"
                />
              );
            })}
            {[-15, 0, 15, 30, 45, 60, 75, 90, 105].map((lon) => {
              const p = projectGeo(lon, 30);
              return (
                <line
                  key={`lon-${lon}`}
                  x1={p.x}
                  y1="0"
                  x2={p.x}
                  y2={MAP_BOUNDS.height}
                  stroke="#9bc0d9"
                  strokeOpacity="0.14"
                  strokeWidth={0.8 * invScale}
                  strokeDasharray="3 5"
                />
              );
            })}

            {/* Countries */}
            <g stroke="#1a2c3a" strokeWidth={0.8 * invScale} strokeLinejoin="round">
              {WORLD_COUNTRIES.map((c) => {
                const isActiveCountry = !activeArc && active.countryIsos.includes(c.iso);
                const isArcCountry =
                  activeArc &&
                  (REGIONS.find((r) => r.id === activeArc.from)?.countryIsos.includes(c.iso) ||
                    REGIONS.find((r) => r.id === activeArc.to)?.countryIsos.includes(c.iso));
                const owner = COUNTRY_TO_REGION[c.iso];
                const fill = isActiveCountry
                  ? active.color
                  : isArcCountry
                    ? activeArc.color
                    : owner
                      ? owner.color
                      : '#2d373d';
                const fillOpacity = isActiveCountry || isArcCountry ? 0.8 : owner ? 0.34 : 0.92;
                return (
                  <path
                    key={c.iso + c.name}
                    d={c.d}
                    fill={fill}
                    fillOpacity={fillOpacity}
                    style={{
                      cursor: owner ? 'pointer' : 'default',
                      transition: 'fill-opacity 0.2s ease',
                    }}
                    onClick={() => {
                      if (dragRef.current.moved) return;
                      if (owner) focusOnRegion(owner.id);
                    }}
                  >
                    <title>{owner ? owner.name : c.name}</title>
                  </path>
                );
              })}
            </g>

            {/* Inland Lakes */}
            <g fill="#162a3a" stroke="#2c495e" strokeWidth={0.9 * invScale}>
              {WORLD_LAKE_PATHS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>

            {/* Sea Labels */}
            <g
              fill="#a9cce3"
              fontSize={10.5 * invScale}
              opacity={lodLevel === 3 ? 0.55 : 0.82}
              textAnchor="middle"
              style={{ pointerEvents: 'none' }}
            >
              {SEA_LABELS.map((s) => {
                const p = projectGeo(s.lon, s.lat);
                return (
                  <text key={s.label} x={p.x} y={p.y}>
                    {s.label}
                  </text>
                );
              })}
            </g>

            {/* Clickable Cross-cultural connection arcs (with on-line labels when zoomed or selected!) */}
            <g fill="none">
              {ARCS.map((arc) => {
                const a = projected[arc.from];
                const b = projected[arc.to];
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2 - 28;
                const labelY = (a.y + 2 * my + b.y) / 4; // exact quadratic Bezier midpoint t=0.5
                const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
                const isSelected = activeArc?.id === arc.id;
                const showArcLabel = isSelected || lodLevel >= 2;
                return (
                  <g
                    key={arc.id}
                    style={{ cursor: 'pointer' }}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      if (dragRef.current.moved) return;
                      setSelectedArcId(isSelected ? null : arc.id);
                      setSelectedPlaceId(null);
                    }}
                  >
                    <title>{arc.title} (برای مشاهده‌ی پیوند کلیک کنید)</title>
                    <path d={d} stroke="transparent" strokeWidth={14 * invScale} />
                    <path
                      d={d}
                      stroke={isSelected ? '#fffaf3' : arc.color}
                      strokeWidth={(isSelected ? 3 : 1.9) * invScale}
                      strokeDasharray={isSelected ? undefined : `${5 * invScale} ${4 * invScale}`}
                      opacity={isSelected ? 1 : 0.84}
                    />
                    <circle
                      cx={mx}
                      cy={labelY}
                      r={(isSelected ? 5.5 : 3.8) * invScale}
                      fill={isSelected ? '#fffaf3' : arc.color}
                      stroke="#11161b"
                      strokeWidth={1.1 * invScale}
                    />
                    {showArcLabel && (
                      <text
                        x={mx}
                        y={labelY - 7 * invScale}
                        textAnchor="middle"
                        fill={isSelected ? '#fffaf3' : '#f4efe6'}
                        fontSize={9.2 * invScale}
                        fontWeight={isSelected ? '700' : '600'}
                        stroke="#11161b"
                        strokeWidth={2.8 * invScale}
                        paintOrder="stroke"
                        style={{ pointerEvents: 'none' }}
                      >
                        {arc.shortLabel}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>

            {/* LOD 3+ (>= 2.1x) OR when a place is selected: Outgoing Local Mythic Connection Lines */}
            {(lodLevel >= 3 || activePlace) && (
              <g fill="none">
                {LOCAL_MAP_LINKS.map((lnk) => {
                  const isConnectedToPlace =
                    activePlace !== null &&
                    (lnk.fromPlaceId === activePlace.id || lnk.toPlaceId === activePlace.id);
                  if (lodLevel < 3 && !isConnectedToPlace) return null;
                  const dimmed = activePlace !== null && !isConnectedToPlace;
                  const a = projectGeo(lnk.fromLon, lnk.fromLat);
                  const b = projectGeo(lnk.toLon, lnk.toLat);
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2 - 14 * invScale;
                  const midY = (a.y + 2 * my + b.y) / 4;
                  const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
                  return (
                    <g
                      key={lnk.id}
                      opacity={dimmed ? 0.16 : 1}
                      style={{ cursor: lnk.entityId ? 'pointer' : 'default' }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (dragRef.current.moved) return;
                        if (lnk.entityId) onSelectEntity(lnk.entityId);
                      }}
                    >
                      <path d={d} stroke="transparent" strokeWidth={10 * invScale} />
                      <path
                        d={d}
                        stroke={isConnectedToPlace ? '#fffaf3' : lnk.color}
                        strokeWidth={(isConnectedToPlace ? 2.3 : 1.5) * invScale}
                        strokeDasharray={
                          isConnectedToPlace
                            ? undefined
                            : `${3.5 * invScale} ${2.5 * invScale}`
                        }
                        opacity={0.94}
                      />
                      {(!dimmed || isConnectedToPlace) && (
                        <text
                          x={mx}
                          y={midY - 4 * invScale}
                          textAnchor="middle"
                          fill="#fffaf3"
                          fontSize={(isConnectedToPlace ? 8.8 : 8.0) * invScale}
                          fontWeight={isConnectedToPlace ? '700' : '600'}
                          stroke="#11161b"
                          strokeWidth={2.4 * invScale}
                          paintOrder="stroke"
                          style={{ pointerEvents: 'none' }}
                        >
                          {lnk.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            )}

            {/* LOD 2/3/4: Landmark Pins (Tier 1 at >=1.45x, Tier 2 at >=2.1x, Tier 3 at >=2.9x) */}
            {lodLevel >= 2 &&
              !activeArc &&
              allPlaces
                .filter(
                  (pl) =>
                    pl.tier === 1 ||
                    (pl.tier === 2 && lodLevel >= 3) ||
                    (pl.tier === 3 && lodLevel >= 4) ||
                    pl.id === activePlace?.id
                )
                .map((pl) => {
                  const pt = projectGeo(pl.lon, pl.lat);
                  const isPlaceActive = activePlace?.id === pl.id;
                  const rColor = pl.region.color;
                  return (
                    <g
                      key={pl.id}
                      style={{ cursor: 'pointer' }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (dragRef.current.moved) return;
                        setActiveId(pl.region.id);
                        setSelectedArcId(null);
                        setSelectedPlaceId(isPlaceActive ? null : pl.id);
                      }}
                    >
                      <title>{pl.name}: {pl.note}</title>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={(isPlaceActive ? 6.5 : pl.tier === 1 ? 4.4 : pl.tier === 2 ? 3.5 : 3.0) * invScale}
                        fill={isPlaceActive ? '#fffaf3' : pl.tier === 1 ? '#f4efe6' : rColor}
                        stroke={isPlaceActive ? rColor : '#11161b'}
                        strokeWidth={1.6 * invScale}
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 7.5 * invScale}
                        textAnchor="middle"
                        fill="#fffaf3"
                        fontSize={(pl.tier === 1 ? 9.2 : pl.tier === 2 ? 8.3 : 7.6) * invScale}
                        fontWeight={isPlaceActive || pl.tier === 1 ? '700' : '500'}
                        stroke="#11161b"
                        strokeWidth={2.5 * invScale}
                        paintOrder="stroke"
                        style={{ pointerEvents: 'none' }}
                      >
                        {pl.name}
                      </text>
                    </g>
                  );
                })}

            {/* Interactive Region Pins — auto-hide large country boxes at deep zoom (>= 2.8x) like Google Maps */}
            {lodLevel < 3 && REGIONS.map((r) => {
              const p = projected[r.id];
              const isSelected = !activeArc && r.id === active.id;
              const dy = (r.labelDy ?? -22) * invScale;
              const boxW = 84 * invScale;
              const boxH = 20 * invScale;
              return (
                <g
                  key={r.id}
                  style={{ cursor: 'pointer' }}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    if (dragRef.current.moved) return;
                    focusOnRegion(r.id, zoom < 1.7 ? 1.85 : zoom);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={r.name}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      focusOnRegion(r.id, zoom < 1.7 ? 1.85 : zoom);
                    }
                  }}
                >
                  {isSelected && (
                    <>
                      <circle cx={p.x} cy={p.y} r={22 * invScale} fill={r.color} fillOpacity="0.22" />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={14 * invScale}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={1.4 * invScale}
                        strokeOpacity="0.82"
                      />
                    </>
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={(isSelected ? 8 : 6) * invScale}
                    fill={r.color}
                    stroke="#ffffff"
                    strokeWidth={1.8 * invScale}
                  />
                  <rect
                    x={p.x - boxW / 2}
                    y={p.y + dy - 13 * invScale}
                    width={boxW}
                    height={boxH}
                    rx={6 * invScale}
                    fill="#11161b"
                    fillOpacity="0.9"
                    stroke={isSelected ? r.color : 'rgba(255,255,255,0.22)'}
                    strokeWidth={(isSelected ? 1.5 : 1) * invScale}
                  />
                  <text
                    x={p.x}
                    y={p.y + dy + 1 * invScale}
                    textAnchor="middle"
                    fill="#f4efe6"
                    fontSize={(isSelected ? 11.2 : 10.2) * invScale}
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {r.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Dossier Panel: Cultural Arc OR Region + Selected Place */}
        <div className="compare-col cal-card-plain">
          {activeArc ? (
            <>
              <div className="map-dossier-head">
                <Sparkles size={17} color={activeArc.color} />
                <h3 className="map-dossier-title">{activeArc.title}</h3>
              </div>
              <div className="map-dossier-sub">مسیر تبادل فرهنگی و اسطوره‌ای میان دو تمدن</div>
              <p className="map-dossier-desc">{activeArc.summary}</p>

              <strong className="map-dossier-label">جُستارهای این مسیر:</strong>
              <div className="chip-row map-dossier-chips">
                {arcEntities.map((ent) => (
                  <button
                    key={ent.id}
                    type="button"
                    className="chip"
                    onClick={() => onSelectEntity(ent.id)}
                  >
                    <span
                      className="trad-dot"
                      style={{ backgroundColor: TRADITIONS[ent.traditions[0]].colorVar }}
                    />
                    {ent.title}
                  </button>
                ))}
              </div>

              <div className="chip-row" style={{ marginTop: 10 }}>
                {onComparePair && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onComparePair(activeArc.comparePair[0], activeArc.comparePair[1])}
                  >
                    <ArrowLeftRight size={15} />
                    مقایسه‌ی کلیدی این مسیر
                  </button>
                )}
                <button
                  type="button"
                  className="btn"
                  onClick={() => setSelectedArcId(null)}
                >
                  بازگشت به {active.shortName}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="map-dossier-head">
                <Compass size={17} color={active.color} />
                <h3 className="map-dossier-title">{active.name}</h3>
              </div>
              <div className="map-dossier-sub">{active.subtitle}</div>
              <p className="map-dossier-desc">{active.description}</p>

              {active.places.length > 0 && (
                <div className="map-places-box">
                  <strong className="map-dossier-label">
                    مکان‌های نامدار ({toFaDigits(active.places.length)} مکان — برای دیدن جزئیات زوم یا کلیک کنید):
                  </strong>
                  <div className="chip-row" style={{ marginBottom: activePlace ? 10 : 0 }}>
                    {active.places.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        className="chip"
                        aria-pressed={activePlace?.id === pl.id}
                        onClick={() => {
                          const next = activePlace?.id === pl.id ? null : pl.id;
                          setSelectedPlaceId(next);
                          if (next) {
                            const pt = projectGeo(pl.lon, pl.lat);
                            const z = Math.max(zoom, pl.tier === 3 ? 5.4 : pl.tier === 2 ? 3.2 : 2.1);
                            const nextVw = MAP_BOUNDS.width / z;
                            const nextVh = MAP_BOUNDS.height / z;
                            const clamped = clampViewport(z, pt.x - nextVw / 2, pt.y - nextVh / 2);
                            setView({ zoom: z, vx: clamped.vx, vy: clamped.vy });
                          }
                        }}
                      >
                        <MapPin size={12} />
                        {pl.name}
                      </button>
                    ))}
                  </div>
                  {activePlace && (
                    <div className="map-place-detail">
                      <p>{activePlace.note}</p>
                      <div className="chip-row">
                        {activePlace.entityId && (
                          <button
                            type="button"
                            className="btn"
                            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                            onClick={() => onSelectEntity(activePlace.entityId!)}
                          >
                            مشاهده‌ی جُستار مرتبط ←
                          </button>
                        )}
                        {activePlace.storyId && (
                          <button
                            type="button"
                            className="btn"
                            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                            onClick={() => onOpenStory(activePlace.storyId!)}
                          >
                            خواندن داستان ←
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <strong className="map-dossier-label">
                جُستارهای شاخص این منطقه ({regionEntities.length.toLocaleString('fa-IR')}):
              </strong>
              <div className="chip-row map-dossier-chips">
                {regionEntities.map((ent) => (
                  <button
                    key={ent.id}
                    type="button"
                    className="chip"
                    onClick={() => onSelectEntity(ent.id)}
                  >
                    <span
                      className="trad-dot"
                      style={{ backgroundColor: TRADITIONS[ent.traditions[0]].colorVar }}
                    />
                    {ent.title}
                  </button>
                ))}
              </div>

              {regionStories.length > 0 && (
                <>
                  <strong className="map-dossier-stories-label">
                    <BookOpen size={15} color="var(--accent-bronze)" />
                    داستان‌های مرتبط:
                  </strong>
                  <div className="chip-row">
                    {regionStories.map((st) =>
                      st ? (
                        <button
                          key={st.id}
                          type="button"
                          className="btn"
                          onClick={() => onOpenStory(st.id)}
                        >
                          {st.title} ←
                        </button>
                      ) : null
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
