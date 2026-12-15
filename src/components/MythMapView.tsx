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

interface MapRegion {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  lon: number;
  lat: number;
  labelDy?: number;
  color: string;
  countryIsos: string[];
  landmarks: string;
  description: string;
  entityIds: string[];
  storyIds: string[];
}

const REGIONS: MapRegion[] = [
  {
    id: 'iran',
    name: 'فلات ایران و البرز',
    shortName: 'ایران باستان',
    subtitle: 'ایران باستان، اوستا و شاهنامه',
    lon: 54.5,
    lat: 35.2,
    labelDy: -22,
    color: '#C89B54',
    countryIsos: ['IRN', 'AFG', 'TJK'],
    landmarks: 'کوه هرا (البرز) · طاق‌بستان · سیستان · دماوند · تخت‌جمشید',
    description:
      'قلب کیهان‌شناسی اوستا و حماسه شاهنامه: از پل چینوَد بر فراز البرز و آشیانه‌ی سیمرغ تا نبرد فریدون در دماوند و هفت‌خوان رستم.',
    entityIds: [
      'ahura-mazda',
      'mithra',
      'anahita',
      'simurgh',
      'rostam',
      'chinvat-bridge',
      'event-tirgan-arrow',
      'zoroastrian-calendar',
    ],
    storyIds: ['haft-khan-rostam', 'arash-the-archer'],
  },
  {
    id: 'elam',
    name: 'شوش و عیلام باستان',
    shortName: 'عیلام',
    subtitle: 'ایرانِ پیشازرتشتی (خوزستان و فارس)',
    lon: 48.25,
    lat: 31.8,
    labelDy: 24,
    color: '#6B8E7E',
    countryIsos: ['IRN'],
    landmarks: 'شوش · زیگورات چغازنبیل · کورانگون · کول‌فرح ایذه · انشان',
    description:
      'کهن‌ترین لایه‌ی تمدنی و اسطوره‌ای فلات ایران پیش از ورود آریایی‌ها: زیگورات چغازنبیل، ایزد خورشید ناهونته، داوری ترازودار اینشوشیناک و پیوند زنده با تخت‌جمشید.',
    entityIds: [
      'inshushinak',
      'humban',
      'kiririsha-pinikir',
      'napirisha',
      'nahhunte',
      'narundi',
      'ishmekarab-lagamal',
      'simut',
      'chogha-zanbil-kurangun',
      'kiten-elam',
      'kul-e-farah-shekaft-salman',
      'manzat-hutran',
      'linear-elamite',
    ],
    storyIds: [],
  },
  {
    id: 'egypt',
    name: 'دره‌ی نیل و مصر باستان',
    shortName: 'مصر باستان',
    subtitle: 'هلیوپولیس، ممفیس، تبس و جیزه',
    lon: 31.2,
    lat: 29.8,
    labelDy: 24,
    color: '#3A7D8C',
    countryIsos: ['EGY'],
    landmarks: 'فلات جیزه · کارناک · دره‌ی پادشاهان · ابیدوس · اسوان',
    description:
      'تمدنِ خورشید و جاودانگی در کرانه‌ی نیل: از آفرینش بر تپه‌ی بن‌بن و سفر شبانه‌ی رع تا تالار ترازوی قلب و کتاب مردگان.',
    entityIds: [
      'ra',
      'osiris',
      'isis',
      'horus',
      'anubis',
      'maat',
      'weighing-of-the-heart',
      'sphinx-egypt',
      'akhenaten-aten',
      'tutankhamun-curse',
    ],
    storyIds: ['story-osiris-myth', 'story-weighing-heart', 'story-ra-night-journey', 'story-isis-secret-name'],
  },
  {
    id: 'greece',
    name: 'یونان، کوه المپ و روم باستان',
    shortName: 'یونان و روم',
    subtitle: 'اساطیر یونان و مدیترانه',
    lon: 23.7,
    lat: 38.2,
    labelDy: -22,
    color: '#B0745D',
    countryIsos: ['GRC', 'ITA'],
    landmarks: 'کوه المپ · آتن · دلفی · تبس · تروا · جزیره‌ی کرت · رم',
    description:
      'سرزمین المپ‌نشینان، حماسه‌های ایلیاد و اودیسه و تراژدی‌های آتنی که زبانِ مشترک هنر، ادبیات و فلسفه‌ی مدیترانه شد.',
    entityIds: [
      'zeus',
      'athena',
      'apollo',
      'aphrodite',
      'hades',
      'heracles',
      'odysseus',
      'prometheus-pandora',
    ],
    storyIds: ['oedipus-tragedy-story'],
  },
  {
    id: 'norse',
    name: 'اسکاندیناوی و شمال اروپا',
    shortName: 'نورس',
    subtitle: 'اساطیر نورس (ادای منظوم و منثور)',
    lon: 15.0,
    lat: 61.5,
    labelDy: -22,
    color: '#7C94AD',
    countryIsos: ['NOR', 'SWE', 'DNK', 'ISL'],
    landmarks: 'نروژ · ایسلند · سوئد · اوپسالا · دانمارک',
    description:
      'جهانِ درخت ایگدراسیل، آسگارد و یوتون‌هایم: داستان‌های اودین، ثور، لوکی، والکیری‌ها و سرنوشت نهایی خدایان در رگناروک.',
    entityIds: ['odin', 'thor', 'loki', 'fenrir', 'yggdrasil', 'jormungandr', 'baldr', 'ragnarok'],
    storyIds: [],
  },
  {
    id: 'india',
    name: 'هند ودایی و پیوند هندوایرانی',
    shortName: 'هند ودایی',
    subtitle: 'ریگ‌ودا و ریشه‌های مشترک اوستایی',
    lon: 75.5,
    lat: 28.5,
    labelDy: 24,
    color: '#D48A3B',
    countryIsos: ['IND', 'PAK'],
    landmarks: 'دره‌ی سند · سرسوتی · پنجاب باستان',
    description:
      'هم‌ریشگی ژرف زبانی و اسطوره‌ای با ایران باستان: از میترا/میتره و هوم/سُومه تا وارونگی تاریخی اهورا/اسورا و دیو/دِوا.',
    entityIds: ['daeva-deva', 'haoma-soma', 'mithra', 'asha', 'jamshid'],
    storyIds: [],
  },
];

const SEA_LABELS = [
  { label: 'اقیانوس اطلس', lon: -16.5, lat: 36.0 },
  { label: 'دریای شمال', lon: 3.5, lat: 56.5 },
  { label: 'دریای مدیترانه', lon: 17.5, lat: 34.8 },
  { label: 'دریای سیاه', lon: 34.5, lat: 43.3 },
  { label: 'کاسپین', lon: 50.8, lat: 41.8 },
  { label: 'خلیج فارس', lon: 51.6, lat: 26.6 },
  { label: 'دریای سرخ', lon: 38.2, lat: 21.5 },
  { label: 'دریای عرب', lon: 64.5, lat: 16.5 },
  { label: 'اقیانوس هند', lon: 76.0, lat: 4.5 },
];

const ARCS: { from: string; to: string; color: string }[] = [
  { from: 'egypt', to: 'iran', color: '#3A7D8C' },
  { from: 'greece', to: 'iran', color: '#B0745D' },
  { from: 'iran', to: 'india', color: '#D48A3B' },
  { from: 'norse', to: 'greece', color: '#7C94AD' },
  { from: 'elam', to: 'iran', color: '#6B8E7E' },
];

// Map country ISO -> owning region for direct country clicks & subtle tinting
const COUNTRY_TO_REGION: Record<string, MapRegion> = {};
for (const r of REGIONS) {
  if (r.id === 'elam') continue; // IRN defaults to iran when clicked, elam has its own Susa pin
  for (const iso of r.countryIsos) {
    COUNTRY_TO_REGION[iso] = r;
  }
}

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
      <div
        className="tree-header"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <strong style={{ fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <MapPin size={17} color="var(--accent-bronze)" />
            نقشه‌ی سیاسی-تاریخی اساطیر (با مرز کشورها، دریاها و اقیانوس‌ها)
          </strong>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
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
        <div className="compare-col" style={{ margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Compass size={17} color={active.color} />
            <h3 style={{ margin: 0, fontSize: '1.16rem' }}>{active.name}</h3>
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--accent-bronze)', marginBottom: 10 }}>
            {active.subtitle}
          </div>
          <p style={{ margin: '0 0 12px', fontSize: '0.91rem', lineHeight: 1.85 }}>{active.description}</p>
          <div className="compare-meta-block" style={{ marginBottom: 14 }}>
            <strong>کانون‌ها و مکان‌های نامدار:</strong> {active.landmarks}
          </div>

          <strong style={{ display: 'block', marginBottom: 8, fontSize: '0.88rem' }}>
            جُستارهای شاخص این منطقه ({regionEntities.length.toLocaleString('fa-IR')}):
          </strong>
          <div className="chip-row" style={{ marginBottom: 14 }}>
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
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: '0.88rem' }}>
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
