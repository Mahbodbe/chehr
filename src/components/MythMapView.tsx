import { useRef, useState } from 'react';
import { ArrowLeftRight, BookOpen, Compass, MapPin, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ATLAS_STORIES } from '../data/stories';
import { TRADITIONS } from '../data/taxonomy';
import { MAP_BOUNDS, projectGeo, WORLD_COUNTRIES, WORLD_LAKE_PATHS } from '../data/worldMapPaths';
import { ARCS, COUNTRY_TO_REGION, REGIONS, SEA_LABELS, type MapArc, type MapPlace } from '../data/mapRegions';

interface MythMapViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  onOpenStory: (storyId: string) => void;
  onComparePair?: (leftId: string, rightId: string) => void;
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
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const active = REGIONS.find((r) => r.id === activeId) ?? REGIONS[0];
  const activeArc: MapArc | null = selectedArcId
    ? ARCS.find((a) => a.id === selectedArcId) ?? null
    : null;
  const activePlace: MapPlace | null = selectedPlaceId
    ? active.places.find((p) => p.id === selectedPlaceId) ?? null
    : null;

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

  const selectRegion = (id: string) => {
    setActiveId(id);
    setSelectedArcId(null);
    setSelectedPlaceId(null);
    setPan({ x: 0, y: 0 });
  };

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const focusPt = projected[active.id];
  const vw = MAP_BOUNDS.width / zoom;
  const vh = MAP_BOUNDS.height / zoom;
  const baseVx = zoom === 1 ? 0 : Math.max(0, Math.min(MAP_BOUNDS.width - vw, focusPt.x - vw / 2));
  const baseVy = zoom === 1 ? 0 : Math.max(0, Math.min(MAP_BOUNDS.height - vh, focusPt.y - vh / 2));
  const vx = Math.max(0, Math.min(MAP_BOUNDS.width - vw, baseVx - pan.x));
  const vy = Math.max(0, Math.min(MAP_BOUNDS.height - vh, baseVy - pan.y));

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || zoom <= 1) return;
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
      const scaleX = vw / Math.max(rect.width, 1);
      const scaleY = vh / Math.max(rect.height, 1);
      setPan({
        x: dragRef.current.origPanX + dx * scaleX,
        y: dragRef.current.origPanY + dy * scaleY,
      });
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
            روی هر تمدن، مکانِ نامدار (نقطه‌های سفید) یا خط‌چینِ پیوند میان تمدن‌ها کلیک کنید؛ در حالت زوم می‌توانید نقشه را با موس بکشید.
          </div>
        </div>
        <div className="chip-row">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className="chip"
              aria-pressed={!activeArc && active.id === r.id}
              onClick={() => selectRegion(r.id)}
            >
              <span className="trad-dot" style={{ backgroundColor: r.color }} />
              {r.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="myth-map-layout">
        <div className="myth-map-stage">
          <div className="myth-map-zoom-controls" role="group" aria-label="کنترل بزرگ‌نمایی نقشه">
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.4).toFixed(2)))}
              aria-label="بزرگ‌نمایی نقشه"
              title="بزرگ‌نمایی"
            >
              <ZoomIn size={18} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => {
                setZoom((z) => {
                  const next = Math.max(1, +(z - 0.4).toFixed(2));
                  if (next === 1) setPan({ x: 0, y: 0 });
                  return next;
                });
              }}
              aria-label="کوچک‌نمایی نقشه"
              title="کوچک‌نمایی"
            >
              <ZoomOut size={18} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={resetViewport}
              aria-label="بازنشانی بزرگ‌نمایی نقشه"
              title="بازنشانی"
            >
              <RotateCcw size={17} />
            </button>
          </div>

          <svg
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
                  strokeDasharray="3 5"
                />
              );
            })}

            {/* Countries */}
            <g stroke="#1a2c3a" strokeWidth="0.8" strokeLinejoin="round">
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
                const fillOpacity = isActiveCountry || isArcCountry ? 0.82 : owner ? 0.34 : 0.92;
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
                      if (owner) selectRegion(owner.id);
                    }}
                  >
                    <title>{owner ? owner.name : c.name}</title>
                  </path>
                );
              })}
            </g>

            {/* Inland Lakes */}
            <g fill="#162a3a" stroke="#2c495e" strokeWidth="0.9">
              {WORLD_LAKE_PATHS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>

            {/* Sea Labels */}
            <g fill="#a9cce3" fontSize="11" opacity="0.84" textAnchor="middle" style={{ pointerEvents: 'none' }}>
              {SEA_LABELS.map((s) => {
                const p = projectGeo(s.lon, s.lat);
                return (
                  <text key={s.label} x={p.x} y={p.y}>
                    {s.label}
                  </text>
                );
              })}
            </g>

            {/* Clickable Cross-cultural connection arcs */}
            <g fill="none">
              {ARCS.map((arc) => {
                const a = projected[arc.from];
                const b = projected[arc.to];
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2 - 28;
                const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
                const isSelected = activeArc?.id === arc.id;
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
                    <path d={d} stroke="transparent" strokeWidth="14" />
                    <path
                      d={d}
                      stroke={isSelected ? '#fffaf3' : arc.color}
                      strokeWidth={isSelected ? '3' : '1.9'}
                      strokeDasharray={isSelected ? undefined : '5 4'}
                      opacity={isSelected ? 1 : 0.8}
                    />
                    <circle
                      cx={mx}
                      cy={my + 14}
                      r={isSelected ? 6 : 4.2}
                      fill={isSelected ? '#fffaf3' : arc.color}
                      stroke="#11161b"
                      strokeWidth="1.2"
                    />
                  </g>
                );
              })}
            </g>

            {/* Compass Rose */}
            <g transform="translate(52, 474)" opacity="0.75" stroke="#d1a45c" fill="none">
              <circle r="18" strokeWidth="1" />
              <path d="M 0 -22 L 4 -4 L 22 0 L 4 4 L 0 22 L -4 4 L -22 0 L -4 -4 Z" strokeWidth="1" />
              <polygon points="0,-20 3.5,-4 0,-7 -3.5,-4" fill="#d1a45c" />
              <text x="0" y="-26" textAnchor="middle" fontSize="10" fill="#d1a45c" stroke="none">
                N
              </text>
            </g>

            {/* Active Region Landmark Pins */}
            {!activeArc &&
              active.places.map((pl) => {
                const pt = projectGeo(pl.lon, pl.lat);
                const isPlaceActive = activePlace?.id === pl.id;
                return (
                  <g
                    key={pl.id}
                    style={{ cursor: 'pointer' }}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      if (dragRef.current.moved) return;
                      setSelectedPlaceId(isPlaceActive ? null : pl.id);
                    }}
                  >
                    <title>{pl.name}: {pl.note}</title>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isPlaceActive ? 7.5 : 5}
                      fill={isPlaceActive ? '#fffaf3' : '#f4efe6'}
                      stroke={active.color}
                      strokeWidth={isPlaceActive ? '2.5' : '1.8'}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 9}
                      textAnchor="middle"
                      fill="#fffaf3"
                      fontSize={zoom > 1.3 ? '8.5' : '9.5'}
                      fontWeight={isPlaceActive ? '700' : '600'}
                      stroke="#11161b"
                      strokeWidth="2.4"
                      paintOrder="stroke"
                      style={{ pointerEvents: 'none' }}
                    >
                      {pl.name}
                    </text>
                  </g>
                );
              })}

            {/* Interactive Region Pins */}
            {REGIONS.map((r) => {
              const p = projected[r.id];
              const isSelected = !activeArc && r.id === active.id;
              const dy = r.labelDy ?? -22;
              return (
                <g
                  key={r.id}
                  style={{ cursor: 'pointer' }}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    if (dragRef.current.moved) return;
                    selectRegion(r.id);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={r.name}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectRegion(r.id);
                    }
                  }}
                >
                  {isSelected && (
                    <>
                      <circle cx={p.x} cy={p.y} r={24} fill={r.color} fillOpacity="0.22" />
                      <circle cx={p.x} cy={p.y} r={15} fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.82" />
                    </>
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSelected ? 8.5 : 6.5}
                    fill={r.color}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <rect
                    x={p.x - 42}
                    y={p.y + dy - 13}
                    width="84"
                    height="20"
                    rx="6"
                    fill="#11161b"
                    fillOpacity="0.9"
                    stroke={isSelected ? r.color : 'rgba(255,255,255,0.22)'}
                    strokeWidth={isSelected ? '1.5' : '1'}
                  />
                  <text
                    x={p.x}
                    y={p.y + dy + 1}
                    textAnchor="middle"
                    fill="#f4efe6"
                    fontSize={isSelected ? '11.5' : '10.5'}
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
                  <strong className="map-dossier-label">مکان‌های نامدار روی نقشه:</strong>
                  <div className="chip-row" style={{ marginBottom: activePlace ? 10 : 0 }}>
                    {active.places.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        className="chip"
                        aria-pressed={activePlace?.id === pl.id}
                        onClick={() => setSelectedPlaceId(activePlace?.id === pl.id ? null : pl.id)}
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
