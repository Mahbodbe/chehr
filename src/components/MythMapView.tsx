import { useState } from 'react';
import { BookOpen, MapPin } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ATLAS_STORIES } from '../data/stories';
import { TRADITIONS } from '../data/taxonomy';

interface MythMapViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  onOpenStory: (storyId: string) => void;
}

interface MapRegion {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  color: string;
  landmarks: string;
  description: string;
  entityIds: string[];
  storyIds: string[];
}

const REGIONS: MapRegion[] = [
  {
    id: 'iran',
    name: 'فلات ایران و البرز',
    subtitle: 'ایران باستان، اوستا و شاهنامه',
    x: 615,
    y: 255,
    color: '#C89B54',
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
    storyIds: ['haft-khan-rostam', 'arash-kamangir-story'],
  },
  {
    id: 'elam',
    name: 'شوش و عیلام باستان',
    subtitle: 'ایرانِ پیشازرتشتی (خوزستان و فارس)',
    x: 565,
    y: 295,
    color: '#6B8E7E',
    landmarks: 'شوش · زیگورات چغازنبیل · انشان · کورانگون',
    description:
      'کهن‌ترین لایه‌ی تمدنی و اسطوره‌ای فلات ایران پیش از ورود آریایی‌ها: نیایشگاه‌های شوش، چغازنبیل و ایزدان بزرگ عیلام.',
    entityIds: ['inshushinak', 'kiririsha-pinikir', 'humban', 'napirisha'],
    storyIds: [],
  },
  {
    id: 'egypt',
    name: 'دره‌ی نیل و مصر باستان',
    subtitle: 'هلیوپولیس، ممفیس، تبس و جیزه',
    x: 420,
    y: 320,
    color: '#3A7D8C',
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
    ],
    storyIds: ['story-osiris-myth', 'story-weighing-heart', 'story-ra-night-journey'],
  },
  {
    id: 'greece',
    name: 'یونان، کوه المپ و دریای اژه',
    subtitle: 'اساطیر یونان و مدیترانه',
    x: 375,
    y: 220,
    color: '#B0745D',
    landmarks: 'کوه المپ · آتن · دلفی · تبس · تروا · جزیره‌ی کرت',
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
    subtitle: 'اساطیر نورس (ادای منظوم و منثور)',
    x: 340,
    y: 88,
    color: '#7C94AD',
    landmarks: 'نروژ · ایسلند · سوئد · دانمارک',
    description:
      'جهانِ درخت ایگدراسیل، آسگارد و یوتون‌هایم: داستان‌های اودین، ثور، لوکی، والکیری‌ها و سرنوشت نهایی خدایان در رگناروک.',
    entityIds: ['odin', 'thor', 'loki', 'fenrir', 'yggdrasil', 'jormungandr', 'baldr', 'ragnarok'],
    storyIds: [],
  },
  {
    id: 'india',
    name: 'هند ودایی و پیوند هندوایرانی',
    subtitle: 'ریگ‌ودا و ریشه‌های مشترک اوستایی',
    x: 755,
    y: 315,
    color: '#D48A3B',
    landmarks: 'دره‌ی سند · سرسوتی · پنجاب باستان',
    description:
      'هم‌ریشگی ژرف زبانی و اسطوره‌ای با ایران باستان: از میترا/میتره و هوم/سُومه تا وارونگی تاریخی اهورا/اسورا و دیو/دِوا.',
    entityIds: ['daeva-deva', 'haoma-soma', 'mithra', 'asha', 'jamshid'],
    storyIds: [],
  },
];

export function MythMapView({ allEntities, onSelectEntity, onOpenStory }: MythMapViewProps) {
  const [activeId, setActiveId] = useState<string>('iran');
  const active = REGIONS.find((r) => r.id === activeId) ?? REGIONS[0];

  const entityMap = new Map(allEntities.map((e) => [e.id, e]));
  const regionEntities = active.entityIds
    .map((id) => entityMap.get(id))
    .filter((e): e is AtlasEntity => Boolean(e));

  const regionStories = active.storyIds
    .map((id) => ATLAS_STORIES.find((s) => s.id === id))
    .filter((s) => Boolean(s));

  return (
    <section className="tree-panel" aria-label="نقشه‌ی جغرافیایی اساطیر جهان باستان">
      <div
        className="tree-header"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <strong style={{ fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <MapPin size={17} color="var(--accent-bronze)" />
            نقشه‌ی جغرافیایی اساطیر جهان باستان
          </strong>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            روی هر کانون تمدنی کلیک کنید تا جُستارها، مکان‌های اسطوره‌ای و داستان‌های آن سرزمین نمایش داده شود.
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
              {r.name}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 0.95fr)',
          gap: 18,
          alignItems: 'start',
        }}
        className="compare-grid"
      >
        {/* Stylized Cartography SVG */}
        <div
          style={{
            borderRadius: 12,
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface)',
            overflow: 'hidden',
            padding: 10,
          }}
        >
          <svg
            viewBox="0 0 900 450"
            role="img"
            aria-label="نقشه‌ی تعاملی مناطق اسطوره‌ای"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              <pattern id="mapGrid" width="45" height="45" patternUnits="userSpaceOnUse">
                <path
                  d="M 45 0 L 0 0 0 45"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.06"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect width="900" height="450" fill="url(#mapGrid)" />

            {/* Stylized Old-World Landmass Silhouettes */}
            {/* Scandinavia */}
            <path
              d="M285,55 Q335,28 385,62 Q408,95 380,130 Q345,148 310,122 Q278,95 285,55 Z"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1.2"
            />
            {/* Europe + Greece */}
            <path
              d="M170,155 Q270,135 370,155 Q430,175 425,220 Q395,248 355,235 Q300,222 225,230 Q165,215 170,155 Z"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1.2"
            />
            {/* North Africa + Egypt */}
            <path
              d="M165,275 Q310,260 455,285 Q482,325 462,400 Q340,420 180,390 Z"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1.2"
            />
            {/* Anatolia + Mesopotamia + Iranian Plateau + India */}
            <path
              d="M440,210 Q545,180 675,205 Q785,225 835,290 Q810,365 745,385 Q690,335 645,315 Q560,330 490,290 Q450,260 440,210 Z"
              fill="currentColor"
              fillOpacity="0.1"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="1.2"
            />

            {/* Cultural Connection Arcs */}
            <path
              d="M 420 320 Q 515 245 615 255"
              fill="none"
              stroke="#3A7D8C"
              strokeOpacity="0.45"
              strokeDasharray="5 5"
              strokeWidth="1.5"
            />
            <path
              d="M 375 220 Q 495 175 615 255"
              fill="none"
              stroke="#B0745D"
              strokeOpacity="0.45"
              strokeDasharray="5 5"
              strokeWidth="1.5"
            />
            <path
              d="M 615 255 Q 685 265 755 315"
              fill="none"
              stroke="#D48A3B"
              strokeOpacity="0.45"
              strokeDasharray="5 5"
              strokeWidth="1.5"
            />
            <path
              d="M 340 88 Q 355 155 375 220"
              fill="none"
              stroke="#7C94AD"
              strokeOpacity="0.4"
              strokeDasharray="5 5"
              strokeWidth="1.5"
            />

            {/* Region Pins */}
            {REGIONS.map((r) => {
              const isSelected = r.id === active.id;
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
                    <circle
                      cx={r.x}
                      cy={r.y}
                      r={24}
                      fill={r.color}
                      fillOpacity="0.22"
                      stroke={r.color}
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={r.x}
                    cy={r.y}
                    r={isSelected ? 11 : 8}
                    fill={r.color}
                    stroke="#151311"
                    strokeWidth="2.5"
                  />
                  <text
                    x={r.x}
                    y={r.y - 16}
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize={isSelected ? '14' : '12'}
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {r.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Region Dossier */}
        <div className="compare-col" style={{ margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span className="trad-dot" style={{ backgroundColor: active.color, width: 11, height: 11 }} />
            <h3 style={{ margin: 0, fontSize: '1.18rem' }}>{active.name}</h3>
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--accent-bronze)', marginBottom: 10 }}>
            {active.subtitle}
          </div>
          <p style={{ margin: '0 0 12px', fontSize: '0.92rem', lineHeight: 1.85 }}>{active.description}</p>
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
