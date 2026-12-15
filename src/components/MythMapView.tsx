import { useState } from 'react';
import { BookOpen, Compass, MapPin, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ATLAS_STORIES } from '../data/stories';
import { TRADITIONS } from '../data/taxonomy';
import { MAP_BOUNDS, projectGeo, WORLD_COUNTRIES, WORLD_LAKE_PATHS } from '../data/worldMapPaths';

interface MythMapViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  onOpenStory: (storyId: string) => void;
}

import { ARCS, COUNTRY_TO_REGION, REGIONS, SEA_LABELS } from '../data/mapRegions';

export function MythMapView({ allEntities, onSelectEntity, onOpenStory }: MythMapViewProps) {
  const [activeId, setActiveId] = useState<string>('iran');
  const [zoom, setZoom] = useState<number>(1);
  const active = REGIONS.find((r) => r.id === activeId) ?? REGIONS[0];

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

  return (
    <section className="tree-panel" aria-label="نقشه‌ی جغرافیایی اساطیر روی نقشه‌ی واقعی زمین">
      <div className="tree-header section-header-row">
        <div>
          <strong className="section-title-inline">
            <MapPin size={17} color="var(--accent-bronze)" />
            نقشه‌ی سیاسی-تاریخی اساطیر (با مرز کشورها، دریاها و اقیانوس‌ها)
          </strong>
          <div className="section-sub-muted">
            مستقیماً روی هر کشورِ رنگی یا پینِ منطقه‌ی اسطوره‌ای کلیک کنید تا جُستارها و داستان‌های آن باز شود.
          </div>
        </div>
        <div className="chip-row">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className="chip"
              aria-pressed={active.id === r.id}
              onClick={() => setActiveId(r.id)}
            >
              <span className="trad-dot" style={{ backgroundColor: r.color }} />
              {r.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="myth-map-layout">
        {/* Real Natural Earth 110m Country-Border Map */}
        <div className="myth-map-stage">
          <div className="myth-map-zoom-controls" role="group" aria-label="کنترل بزرگ‌نمایی نقشه">
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.35).toFixed(2)))}
              aria-label="بزرگ‌نمایی نقشه"
              title="بزرگ‌نمایی"
            >
              <ZoomIn size={18} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2)))}
              aria-label="کوچک‌نمایی نقشه"
              title="کوچک‌نمایی"
            >
              <ZoomOut size={18} />
            </button>
            <button
              type="button"
              className="btn btn-icon map-zoom-btn"
              onClick={() => setZoom(1)}
              aria-label="بازنشانی بزرگ‌نمایی نقشه"
              title="بازنشانی"
            >
              <RotateCcw size={17} />
            </button>
          </div>
          {(() => {
            const focusPt = projected[active.id];
            const vw = MAP_BOUNDS.width / zoom;
            const vh = MAP_BOUNDS.height / zoom;
            const vx = zoom === 1 ? 0 : Math.max(0, Math.min(MAP_BOUNDS.width - vw, focusPt.x - vw / 2));
            const vy = zoom === 1 ? 0 : Math.max(0, Math.min(MAP_BOUNDS.height - vh, focusPt.y - vh / 2));
            return (
          <svg
            viewBox={`${vx} ${vy} ${vw} ${vh}`}
            className="myth-map-svg"
            role="img"
            aria-label="نقشه‌ی واقعی جهان با مرز کشورها، دریاها و کانون‌های اسطوره‌ای"
          >
            {/* Graticule grid (every 15 deg lat/lon) */}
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

            {/* All 123 Real Countries with Borders */}
            <g stroke="#1a2c3a" strokeWidth="0.8" strokeLinejoin="round">
              {WORLD_COUNTRIES.map((c) => {
                const isActiveCountry = active.countryIsos.includes(c.iso);
                const owner = COUNTRY_TO_REGION[c.iso];
                const fill = isActiveCountry
                  ? active.color
                  : owner
                  ? owner.color
                  : '#2d373d';
                const fillOpacity = isActiveCountry ? 0.85 : owner ? 0.34 : 0.92;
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
                      if (owner) setActiveId(owner.id);
                    }}
                  >
                    <title>{owner ? owner.name : c.name}</title>
                  </path>
                );
              })}
            </g>

            {/* Real Inland Lakes (Caspian Sea, etc.) in Ocean Blue */}
            <g fill="#162a3a" stroke="#2c495e" strokeWidth="0.9">
              {WORLD_LAKE_PATHS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>

            {/* Sea & Ocean Labels */}
            <g fill="#a9cce3" fontSize="11" opacity="0.86" textAnchor="middle" style={{ pointerEvents: 'none' }}>
              {SEA_LABELS.map((s) => {
                const p = projectGeo(s.lon, s.lat);
                return (
                  <text key={s.label} x={p.x} y={p.y}>
                    {s.label}
                  </text>
                );
              })}
            </g>

            {/* Cross-cultural connection arcs */}
            <g fill="none" strokeDasharray="4 4" strokeWidth="1.6" opacity="0.72" style={{ pointerEvents: 'none' }}>
              {ARCS.map((arc) => {
                const a = projected[arc.from];
                const b = projected[arc.to];
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2 - 28;
                return <path key={`${arc.from}-${arc.to}`} d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`} stroke={arc.color} />;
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

            {/* Interactive GPS Region Pins */}
            {REGIONS.map((r) => {
              const p = projected[r.id];
              const isSelected = r.id === active.id;
              const dy = r.labelDy ?? -22;
              return (
                <g
                  key={r.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setActiveId(r.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={r.name}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(r.id);
                    }
                  }}
                >
                  {isSelected && (
                    <>
                      <circle cx={p.x} cy={p.y} r={24} fill={r.color} fillOpacity="0.24" />
                      <circle cx={p.x} cy={p.y} r={15} fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.85" />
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
            );
          })()}
        </div>

        {/* Selected Region Dossier */}
        <div className="compare-col cal-card-plain">
          <div className="map-dossier-head">
            <Compass size={17} color={active.color} />
            <h3 className="map-dossier-title">{active.name}</h3>
          </div>
          <div className="map-dossier-sub">{active.subtitle}</div>
          <p className="map-dossier-desc">{active.description}</p>
          <div className="compare-meta-block map-dossier-landmarks">
            <strong>کانون‌ها و مکان‌های نامدار:</strong> {active.landmarks}
          </div>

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
        </div>
      </div>
    </section>
  );
}
