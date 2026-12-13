import { useState } from 'react';
import { BookOpen, Compass, MapPin } from 'lucide-react';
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
  shortName: string;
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
    shortName: 'ایران باستان',
    subtitle: 'ایران باستان، اوستا و شاهنامه',
    x: 610,
    y: 268,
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
    shortName: 'عیلام',
    subtitle: 'ایرانِ پیشازرتشتی (خوزستان و فارس)',
    x: 545,
    y: 304,
    color: '#6B8E7E',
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
    x: 392,
    y: 356,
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
      'tutankhamun-curse',
    ],
    storyIds: ['story-osiris-myth', 'story-weighing-heart', 'story-ra-night-journey', 'story-isis-secret-name'],
  },
  {
    id: 'greece',
    name: 'یونان، کوه المپ و اژه',
    shortName: 'یونان باستان',
    subtitle: 'اساطیر یونان و مدیترانه',
    x: 336,
    y: 256,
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
    shortName: 'نورس',
    subtitle: 'اساطیر نورس (ادای منظوم و منثور)',
    x: 282,
    y: 86,
    color: '#7C94AD',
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
    x: 790,
    y: 342,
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
              {r.shortName}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.85fr)',
          gap: 18,
          alignItems: 'start',
        }}
        className="compare-grid"
      >
        {/* Antique Cartography Old-World Map */}
        <div
          style={{
            borderRadius: 12,
            border: '1px solid var(--border-strong)',
            background: 'linear-gradient(180deg, rgba(20, 32, 42, 0.14), rgba(20, 32, 42, 0.05))',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <svg
            viewBox="0 0 920 480"
            role="img"
            aria-label="نقشه‌ی تاریخی جهان باستان با کانون‌های اسطوره‌ای"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              <radialGradient id="seaVignette" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.02" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.09" />
              </radialGradient>
              <filter id="landGlow" x="-5%" y="-5%" width="110%" height="110%">
                <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodOpacity="0.18" />
              </filter>
            </defs>

            {/* Sea backdrop + cartographic frame */}
            <rect width="920" height="480" fill="url(#seaVignette)" />
            <rect x="8" y="8" width="904" height="464" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />

            {/* Curved Lat/Lon Graticules */}
            {[110, 200, 290, 380].map((y) => (
              <path
                key={y}
                d={`M 10 ${y} Q 460 ${y + 14} 910 ${y}`}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.07"
                strokeDasharray="3 5"
              />
            ))}
            {[160, 310, 460, 610, 760].map((x) => (
              <line
                key={x}
                x1={x}
                y1="10"
                x2={x}
                y2="470"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeDasharray="3 5"
              />
            ))}

            {/* ─── Recognizable Old-World Coastlines ─── */}
            <g
              fill="var(--bg-surface)"
              stroke="var(--border-strong)"
              strokeWidth="1.4"
              strokeLinejoin="round"
              filter="url(#landGlow)"
            >
              {/* Iceland */}
              <path d="M98,64 L126,56 L142,66 L134,82 L106,84 Z" />

              {/* British Isles */}
              <path d="M148,142 L166,136 L176,162 L182,184 L158,192 L144,176 Z" />

              {/* Scandinavia (Norway + Sweden + Finland) */}
              <path d="M236,120 L252,78 L286,44 L330,30 L360,42 L352,70 L328,84 L336,118 L314,142 L292,138 L284,104 L268,126 L246,134 Z" />

              {/* Continental Europe + Iberia + Italy + Greece + Balkans */}
              <path d="M108,242 L140,214 L188,200 L218,176 L266,158 L334,154 L415,152 L485,158 L540,175 L525,212 L470,214 L426,204 L394,218 L374,234 L362,258 L345,274 L330,272 L322,254 L308,240 L282,228 L272,248 L290,268 L278,278 L254,250 L240,224 L212,232 L184,244 L158,270 L118,272 Z" />
              {/* Crete */}
              <path d="M338,292 L374,290 L372,298 L336,299 Z" />

              {/* Anatolia + Levant + Arabia + Iran + Central Asia + India */}
              <path d="M388,236 L458,224 L518,226 L560,214 L635,204 L740,210 L860,228 L905,270 L890,348 L842,374 L810,430 L772,418 L746,356 L706,336 L656,334 L608,322 L566,306 L544,294 L556,318 L592,338 L616,374 L568,426 L496,434 L458,368 L434,316 L432,276 L392,268 Z" />

              {/* North Africa + Egypt + Nile Corridor */}
              <path d="M84,296 L176,284 L268,298 L346,312 L426,314 L444,354 L468,412 L456,466 L100,466 L76,372 Z" />
            </g>

            {/* ─── Inland Seas & Sacred Rivers ─── */}
            {/* Black Sea */}
            <path
              d="M398,214 Q444,194 494,210 Q502,226 476,232 Q428,234 398,224 Z"
              fill="var(--bg-canvas)"
              stroke="var(--border-strong)"
              strokeWidth="1.1"
            />
            {/* Caspian Sea */}
            <path
              d="M558,176 Q584,174 588,208 Q592,238 572,246 Q552,242 554,212 Z"
              fill="var(--bg-canvas)"
              stroke="var(--border-strong)"
              strokeWidth="1.1"
            />
            {/* Persian Gulf */}
            <path
              d="M552,306 Q586,320 622,332 Q610,348 578,342 Q550,328 546,312 Z"
              fill="var(--bg-canvas)"
              stroke="var(--border-strong)"
              strokeWidth="1.1"
            />
            {/* Red Sea */}
            <path
              d="M428,318 L472,412 L486,406 L442,314 Z"
              fill="var(--bg-canvas)"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            {/* Nile River */}
            <path
              d="M396,314 Q404,344 398,376 Q390,414 396,462"
              fill="none"
              stroke="#3A7D8C"
              strokeWidth="2.4"
              strokeOpacity="0.8"
            />
            {/* Tigris & Euphrates */}
            <path
              d="M484,254 Q518,278 548,304"
              fill="none"
              stroke="#6B8E7E"
              strokeWidth="1.8"
              strokeOpacity="0.7"
            />

            {/* Sea Labels */}
            <g fill="var(--ink-muted)" fontSize="11" opacity="0.78" textAnchor="middle">
              <text x="295" y="294">دریای مدیترانه</text>
              <text x="582" y="346">خلیج فارس</text>
              <text x="571" y="216">کاسپین</text>
              <text x="448" y="220">دریای سیاه</text>
              <text x="372" y="390">رود نیل</text>
              <text x="210" y="114">دریای شمال</text>
            </g>

            {/* Cross-Cultural Connection Arcs */}
            <g fill="none" strokeDasharray="4 4" strokeWidth="1.6" opacity="0.55">
              <path d="M 392 356 Q 498 286 610 268" stroke="#3A7D8C" />
              <path d="M 336 256 Q 470 210 610 268" stroke="#B0745D" />
              <path d="M 610 268 Q 704 282 790 342" stroke="#D48A3B" />
              <path d="M 282 86 Q 304 172 336 256" stroke="#7C94AD" />
              <path d="M 545 304 Q 578 286 610 268" stroke="#6B8E7E" />
            </g>

            {/* Compass Rose (Bottom Left) */}
            <g transform="translate(54, 424)" opacity="0.55" stroke="var(--accent-bronze)" fill="none">
              <circle r="20" strokeWidth="1" />
              <path d="M 0 -24 L 5 -5 L 24 0 L 5 5 L 0 24 L -5 5 L -24 0 L -5 -5 Z" strokeWidth="1" />
              <polygon points="0,-22 4,-4 0,-8 -4,-4" fill="var(--accent-bronze)" />
              <text x="0" y="-28" textAnchor="middle" fontSize="10" fill="var(--accent-bronze)" stroke="none">
                N
              </text>
            </g>

            {/* Interactive Region Pins */}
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
                    <>
                      <circle cx={r.x} cy={r.y} r={26} fill={r.color} fillOpacity="0.16" />
                      <circle cx={r.x} cy={r.y} r={17} fill="none" stroke={r.color} strokeWidth="1.6" />
                    </>
                  )}
                  <circle
                    cx={r.x}
                    cy={r.y}
                    r={isSelected ? 10 : 7.5}
                    fill={r.color}
                    stroke="#151311"
                    strokeWidth="2.4"
                  />
                  <rect
                    x={r.x - 46}
                    y={r.y - 34}
                    width="92"
                    height="20"
                    rx="6"
                    fill="var(--bg-canvas)"
                    fillOpacity="0.88"
                    stroke={isSelected ? r.color : 'var(--border-subtle)'}
                    strokeWidth={isSelected ? '1.4' : '1'}
                  />
                  <text
                    x={r.x}
                    y={r.y - 20}
                    textAnchor="middle"
                    fill="var(--ink-primary)"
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
