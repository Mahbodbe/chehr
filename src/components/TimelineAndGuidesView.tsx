import { useEffect, useState } from 'react';
import { BookOpen, Clock, ExternalLink, GitFork, HelpCircle, Route } from 'lucide-react';
import { CONCEPT_GUIDES, EGYPT_TIMELINE, GREECE_TIMELINE, IRAN_TIMELINE, NORSE_TIMELINE, READING_PATHS } from '../data/guides';
import { ENTITY_KINDS, TRADITIONS } from '../data/taxonomy';
import type { AtlasEntity } from '../types/atlas';
import { toFaDigits } from '../utils/formatText';

export type GuidesSubTab =
  | 'paths'
  | 'roadmap'
  | 'guides'
  | 'timeline-iran'
  | 'timeline-norse'
  | 'timeline-greece'
  | 'timeline-egypt';

type RoadmapWorld = 'iran' | 'elam' | 'egypt' | 'greece' | 'norse';

const ROADMAP_WORLDS: {
  id: RoadmapWorld;
  label: string;
  trunkTitle: string;
  trunkSubtitle: string;
  accent: string;
}[] = [
  {
    id: 'iran',
    label: 'ایران و شاهنامه',
    trunkTitle: 'تنه اصلی: جهانِ اساطیر ایران (از کجا شروع کنم؟)',
    trunkSubtitle: 'ایران باستان به سه شاخه‌ی پیوسته تقسیم می‌شود؛ روی هر شاخه و گره‌هایش کلیک کنید:',
    accent: '#c89b54',
  },
  {
    id: 'elam',
    label: 'ایلام باستان',
    trunkTitle: 'تنه اصلی: ایلام باستان و شوش (هَلتَمتی)',
    trunkSubtitle: 'کهن‌ترین تمدن فلات ایران در دو شاخه‌ی ایزدان و جغرافیای مقدس:',
    accent: '#8f6f4e',
  },
  {
    id: 'egypt',
    label: 'مصر باستان',
    trunkTitle: 'تنه اصلی: اساطیر مصر باستان و کرانه‌ی نیل',
    trunkSubtitle: 'از خورشید و نظم کیهانی تا افسانه‌ی اوزیریس و ترازوی قلب در سه شاخه:',
    accent: '#4e7264',
  },
  {
    id: 'greece',
    label: 'یونان و روم',
    trunkTitle: 'تنه اصلی: اساطیر یونان و روم باستان',
    trunkSubtitle: 'از خائوس و تیتان‌ها تا دوازده خدای المپ و جهان زیرین در سه شاخه:',
    accent: '#3a7d8c',
  },
  {
    id: 'norse',
    label: 'اساطیر نورس',
    trunkTitle: 'تنه اصلی: اساطیر نورس و نُه جهان شمال',
    trunkSubtitle: 'از درخت ایگدراسیل و خدایان آسگارد تا نبرد پایانی راگناروک در سه شاخه:',
    accent: '#5f6f8a',
  },
];

const NEWCOMER_ROADMAP_BRANCHES: {
  id: string;
  world: RoadmapWorld;
  title: string;
  subtitle: string;
  accent: string;
  groups: { label: string; ids: string[] }[];
}[] = [
  // Iran (3 branches)
  {
    id: 'zoroastrian',
    world: 'iran',
    title: '۱. دین زرتشتی و کیهان‌شناسی',
    subtitle: 'از اهورامزدا تا اَشَه، فروشی و پل چینوَد',
    accent: '#c89b54',
    groups: [
      { label: 'بنیاد آفرینش', ids: ['ahura-mazda', 'amesha-spentas', 'asha', 'druj'] },
      { label: 'روان و فرجام', ids: ['fravashi', 'chinvat-bridge', 'frashokereti'] },
    ],
  },
  {
    id: 'ancient-myths',
    world: 'iran',
    title: '۲. ایزدان و اساطیر کهن ایران',
    subtitle: 'از میترا و آناهیتا تا تیشتر، جمشید و آرش',
    accent: '#4e7264',
    groups: [
      { label: 'ایزدان بزرگ اوستا', ids: ['mithra', 'anahita', 'tishtrya', 'verethraghna'] },
      { label: 'نخستین شهریاران', ids: ['gayomart', 'jamshid', 'arash'] },
    ],
  },
  {
    id: 'shahnameh',
    world: 'iran',
    title: '۳. حماسه و پهلوانان شاهنامه',
    subtitle: 'از ضحاک و فریدون تا سیمرغ، رستم و اسفندیار',
    accent: '#b36b3f',
    groups: [
      { label: 'نبرد بیداد و داد', ids: ['zahhak', 'fereydun-kaveh', 'siyavash'] },
      { label: 'پهلوانان سیستان', ids: ['simurgh', 'rostam', 'sohrab', 'esfandiyar'] },
    ],
  },

  // Elam (2 branches)
  {
    id: 'elam-gods',
    world: 'elam',
    title: '۱. ایزدان بزرگ شوش و انشان',
    subtitle: 'سه‌گانه‌ی آسمانی و ایزدبانوان کهن ایلام',
    accent: '#8f6f4e',
    groups: [
      { label: 'شناخت تمدن و خدایان', ids: ['haltamti-elam', 'inshushinak', 'humban'] },
      { label: 'ایزدبانوان و فرمانروایان کیهان', ids: ['kiririsha-pinikir', 'napirisha', 'nahhunte'] },
    ],
  },
  {
    id: 'elam-sacred',
    world: 'elam',
    title: '۲. جغرافیای مقدس، آیین و خط',
    subtitle: 'از زیگورات چغازنبیل تا راز خط ایلامی',
    accent: '#b36b3f',
    groups: [
      { label: 'نیایشگاه‌ها و فرّ الهی', ids: ['chogha-zanbil-kurangun', 'kul-e-farah-shekaft-salman', 'kiten-elam'] },
      { label: 'دبیره‌ی کهن', ids: ['linear-elamite'] },
    ],
  },

  // Egypt (3 branches)
  {
    id: 'egypt-cosmos',
    world: 'egypt',
    title: '۱. خورشید، آفرینش و نظم کیهانی',
    subtitle: 'از رع و پتاح تا قانون ماعت و آسمان و زمین',
    accent: '#c89b54',
    groups: [
      { label: 'آفرینندگان و خورشید', ids: ['ra', 'ptah', 'amun'] },
      { label: 'نظم کیهان', ids: ['maat', 'nut-geb'] },
    ],
  },
  {
    id: 'egypt-osiris',
    world: 'egypt',
    title: '۲. چرخه‌ی اوزیریس و نبرد خدایان',
    subtitle: 'از اوزیریس و ایزیس تا حوروس و نبرد با سِت',
    accent: '#4e7264',
    groups: [
      { label: 'خاندان اوزیریس', ids: ['osiris', 'isis', 'horus'] },
      { label: 'آشوب و قدرت', ids: ['set-egypt', 'sekhmet'] },
    ],
  },
  {
    id: 'egypt-afterlife',
    world: 'egypt',
    title: '۳. جهان پس از مرگ و داوری روان',
    subtitle: 'از آنوبیس و تحوت تا ترازوی قلب و کتاب مردگان',
    accent: '#3a7d8c',
    groups: [
      { label: 'نگهبانان و کاتبان', ids: ['anubis', 'thoth', 'duat'] },
      { label: 'آیین داوری', ids: ['weighing-of-the-heart', 'book-of-the-dead'] },
    ],
  },

  // Greece & Rome (3 branches)
  {
    id: 'greece-origins',
    world: 'greece',
    title: '۱. آفرینش، تیتان‌ها و آتش تمدن',
    subtitle: 'از خائوس و گایا تا نبرد تیتان‌ها و پرومتئوس',
    accent: '#c89b54',
    groups: [
      { label: 'آغاز جهان', ids: ['chaos-gaia-uranus', 'titans-kronos'] },
      { label: 'سرنوشت انسان', ids: ['prometheus-pandora'] },
    ],
  },
  {
    id: 'greece-olympians',
    world: 'greece',
    title: '۲. خدایان بزرگ المپ',
    subtitle: 'از زئوس و آتنا تا پوزئیدون، آپولو و هرمس',
    accent: '#3a7d8c',
    groups: [
      { label: 'فرمانروایان آسمان و دریا', ids: ['zeus', 'hera', 'poseidon', 'athena'] },
      { label: 'هنر، عشق و پیام‌رسانی', ids: ['apollo', 'artemis', 'aphrodite', 'hermes'] },
    ],
  },
  {
    id: 'greece-underworld',
    world: 'greece',
    title: '۳. جهان زیرین و آیین‌های رازآمیز',
    subtitle: 'از هادس و پرسیفونه تا دیونیسوس و هفائستوس',
    accent: '#b36b3f',
    groups: [
      { label: 'جهان زیرین و فصل‌ها', ids: ['hades', 'demeter-persephone'] },
      { label: 'آیین، آتش و جنگ', ids: ['dionysus', 'hephaestus', 'ares'] },
    ],
  },

  // Norse (3 branches)
  {
    id: 'norse-cosmos',
    world: 'norse',
    title: '۱. آفرینش و درخت نُه جهان',
    subtitle: 'از گینونگاگاپ و ییمیر تا ایگدراسیل و چشمه‌ی خرد',
    accent: '#4e7264',
    groups: [
      { label: 'پیدایش جهان', ids: ['ymir-audhumla', 'yggdrasil'] },
      { label: 'چشمه‌ی خرد', ids: ['mimir'] },
    ],
  },
  {
    id: 'norse-aesir',
    world: 'norse',
    title: '۲. خدایان آسگارد و واناهیم',
    subtitle: 'از اودین و ثور تا لوکی، فریا و هایمدال',
    accent: '#5f6f8a',
    groups: [
      { label: 'آسگارد', ids: ['odin', 'thor', 'loki', 'frigg'] },
      { label: 'واناهیم و نگهبانان', ids: ['freya-freyr', 'tyr-heimdall'] },
    ],
  },
  {
    id: 'norse-ragnarok',
    world: 'norse',
    title: '۳. سرنوشت، والهالا و راگناروک',
    subtitle: 'از مرگ بالدر و فنریر تا پایان جهان نورس',
    accent: '#b36b3f',
    groups: [
      { label: 'نشانه‌های پایان', ids: ['baldr', 'fenrir', 'jormungandr'] },
      { label: 'نبرد پایانی', ids: ['hel-valhalla', 'ragnarok'] },
    ],
  },
];

interface TimelineAndGuidesViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  initialSubTab?: GuidesSubTab;
  initialGuideId?: string | null;
  onSubTabChange?: (tab: GuidesSubTab) => void;
}

export function TimelineAndGuidesView({
  allEntities,
  onSelectEntity,
  initialSubTab,
  initialGuideId,
  onSubTabChange,
}: TimelineAndGuidesViewProps) {
  const [subTab, setSubTab] = useState<GuidesSubTab>(initialSubTab ?? 'paths');
  const [openGuideId, setOpenGuideId] = useState<string>(initialGuideId ?? CONCEPT_GUIDES[0].id);
  const [openBranchId, setOpenBranchId] = useState<string>('zoroastrian');
  const [roadmapWorld, setRoadmapWorld] = useState<RoadmapWorld>('iran');

  useEffect(() => {
    if (initialSubTab && initialSubTab !== subTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (initialGuideId) {
      setOpenGuideId(initialGuideId);
    }
  }, [initialGuideId]);

  const handleSelectSubTab = (tab: GuidesSubTab) => {
    setSubTab(tab);
    onSubTabChange?.(tab);
  };

  const entityMap = new Map(allEntities.map((e) => [e.id, e]));
  const activeTimeline =
    subTab === 'timeline-norse'
      ? NORSE_TIMELINE
      : subTab === 'timeline-greece'
      ? GREECE_TIMELINE
      : subTab === 'timeline-egypt'
      ? EGYPT_TIMELINE
      : IRAN_TIMELINE;

  const isTimelineSection = subTab.startsWith('timeline-');

  return (
    <section aria-label="مسیرهای مطالعه، خط زمان و راهنمای مفاهیم کلیدی">
      <div className="guides-nav-shell">
        <div className="guides-primary-tabs" role="tablist" aria-label="بخش اصلی">
          <button
            type="button"
            role="tab"
            className="guides-primary-tab"
            aria-selected={!isTimelineSection}
            onClick={() => {
              if (isTimelineSection) handleSelectSubTab('paths');
            }}
          >
            <BookOpen size={18} className="guides-primary-icon" />
            <span className="guides-primary-copy">
              <strong>یادگیری و مفاهیم</strong>
              <span>مسیرهای قدم‌به‌قدم و مفاهیم پایه</span>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            className="guides-primary-tab"
            aria-selected={isTimelineSection}
            onClick={() => {
              if (!isTimelineSection) handleSelectSubTab('timeline-iran');
            }}
          >
            <Clock size={18} className="guides-primary-icon" />
            <span className="guides-primary-copy">
              <strong>خطوط زمان تمدن‌ها</strong>
              <span>سیر تاریخی ایران، مصر، یونان و نورس</span>
            </span>
          </button>
        </div>

        <div className="guides-subtabs-row" role="group" aria-label="انتخاب زیربخش">
          {!isTimelineSection ? (
            <>
              <button
                type="button"
                className="guides-sub-tab"
                aria-pressed={subTab === 'paths'}
                onClick={() => handleSelectSubTab('paths')}
              >
                <Route size={15} />
                مسیرهای مطالعه ({toFaDigits(READING_PATHS.length)})
              </button>
              <button
                type="button"
                className="guides-sub-tab"
                aria-pressed={subTab === 'roadmap'}
                onClick={() => handleSelectSubTab('roadmap')}
              >
                <GitFork size={15} />
                درخت تازه‌واردها (آزمایشی)
              </button>
              <button
                type="button"
                className="guides-sub-tab"
                aria-pressed={subTab === 'guides'}
                onClick={() => handleSelectSubTab('guides')}
              >
                <HelpCircle size={15} />
                مفاهیم کلیدی ({toFaDigits(CONCEPT_GUIDES.length)})
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="guides-sub-tab"
                aria-pressed={subTab === 'timeline-iran'}
                onClick={() => handleSelectSubTab('timeline-iran')}
              >
                <span className="trad-dot" style={{ backgroundColor: 'var(--trad-iran)' }} />
                ایران ({toFaDigits(IRAN_TIMELINE.length)})
              </button>
              <button
                type="button"
                className="guides-sub-tab"
                aria-pressed={subTab === 'timeline-egypt'}
                onClick={() => handleSelectSubTab('timeline-egypt')}
              >
                <span className="trad-dot" style={{ backgroundColor: 'var(--trad-egypt)' }} />
                مصر ({toFaDigits(EGYPT_TIMELINE.length)})
              </button>
              <button
                type="button"
                className="guides-sub-tab"
                aria-pressed={subTab === 'timeline-greece'}
                onClick={() => handleSelectSubTab('timeline-greece')}
              >
                <span className="trad-dot" style={{ backgroundColor: 'var(--trad-greece)' }} />
                یونان و روم ({toFaDigits(GREECE_TIMELINE.length)})
              </button>
              <button
                type="button"
                className="guides-sub-tab"
                aria-pressed={subTab === 'timeline-norse'}
                onClick={() => handleSelectSubTab('timeline-norse')}
              >
                <span className="trad-dot" style={{ backgroundColor: 'var(--trad-norse)' }} />
                نورس ({toFaDigits(NORSE_TIMELINE.length)})
              </button>
            </>
          )}
        </div>
      </div>

      {subTab === 'roadmap' ? (() => {
        const activeWorld = ROADMAP_WORLDS.find((w) => w.id === roadmapWorld) ?? ROADMAP_WORLDS[0];
        const visibleBranches = NEWCOMER_ROADMAP_BRANCHES.filter((b) => b.world === activeWorld.id);
        return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            padding: '18px 16px',
            borderRadius: 16,
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface)',
          }}
        >
          {/* Prominent civilization tabs */}
          <div
            role="tablist"
            aria-label="انتخاب تمدن در درخت تازه‌واردها"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 8,
              padding: 6,
              borderRadius: 14,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {ROADMAP_WORLDS.map((w) => {
              const isSelected = w.id === activeWorld.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setRoadmapWorld(w.id);
                    const first = NEWCOMER_ROADMAP_BRANCHES.find((b) => b.world === w.id);
                    if (first) setOpenBranchId(first.id);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '10px 14px',
                    borderRadius: 10,
                    border: `1.5px solid ${isSelected ? w.accent : 'transparent'}`,
                    background: isSelected ? 'var(--bg-elevated)' : 'transparent',
                    color: isSelected ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected ? `0 2px 10px -2px ${w.accent}44` : 'none',
                  }}
                >
                  <span
                    className="trad-dot"
                    style={{
                      backgroundColor: w.accent,
                      width: 9,
                      height: 9,
                      flexShrink: 0,
                    }}
                  />
                  <span>{w.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ textAlign: 'center' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '7px 18px',
                borderRadius: 999,
                border: `1.5px solid ${activeWorld.accent}`,
                background: 'var(--bg-elevated)',
                fontWeight: 700,
                fontSize: '0.96rem',
              }}
            >
              {activeWorld.trunkTitle}
            </span>
            <p style={{ margin: '8px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              {activeWorld.trunkSubtitle}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 14,
              alignItems: 'stretch',
            }}
          >
            {visibleBranches.map((branch) => {
              const isOpen = openBranchId === branch.id;
              return (
                <div
                  key={branch.id}
                  style={{
                    borderRadius: 14,
                    border: `1.5px solid ${isOpen ? branch.accent : 'var(--border-subtle)'}`,
                    background: 'var(--bg-elevated)',
                    padding: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    height: '100%',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenBranchId(branch.id)}
                    style={{
                      textAlign: 'right',
                      background: 'transparent',
                      border: 0,
                      padding: 0,
                      cursor: 'pointer',
                      color: 'inherit',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <strong style={{ color: branch.accent, fontSize: '0.95rem' }}>{branch.title}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{branch.subtitle}</span>
                  </button>

                  <div
                    style={{
                      borderRight: `2px dashed ${branch.accent}`,
                      paddingRight: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      flex: 1,
                    }}
                  >
                    {branch.groups.map((grp) => (
                      <div key={grp.label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                          {grp.label}
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {grp.ids.map((id) => {
                            const ent = entityMap.get(id);
                            if (!ent) return null;
                            return (
                              <button
                                key={id}
                                type="button"
                                className="chip"
                                onClick={() => onSelectEntity(id)}
                                style={{ fontSize: '0.8rem' }}
                              >
                                <span
                                  className="trad-dot"
                                  style={{ backgroundColor: branch.accent }}
                                />
                                {ent.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        );
      })() : subTab === 'paths' ? (
        <div className="paths-grid">
          {READING_PATHS.map((path) => (
            <article key={path.id} className="path-card">
              <div className="path-card-head">
                <div className="chip-row" style={{ gap: 6 }}>
                  <span className="entity-kind-badge">{path.traditionTag}</span>
                  <span className="entity-kind-badge">{path.level}</span>
                  <span className="entity-kind-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} />
                    {path.duration}
                  </span>
                </div>
                <h3>{path.title}</h3>
                <p className="path-subtitle">{path.subtitle}</p>
                <p className="path-summary">{path.summary}</p>
              </div>

              <ol className="path-steps">
                {path.steps.map((step, idx) => {
                  const ent = entityMap.get(step.entityId);
                  if (!ent) return null;
                  const trad = TRADITIONS[ent.traditions[0]];
                  return (
                    <li key={step.entityId} className="path-step">
                      <button
                        type="button"
                        className="path-step-btn"
                        onClick={() => onSelectEntity(step.entityId)}
                      >
                        <span className="chapter-num">{toFaDigits(idx + 1)}</span>
                        <span className="path-step-body">
                          <span className="path-step-head">
                            <strong>{ent.title}</strong>
                            <span className="path-step-meta">
                              <span
                                className="trad-dot"
                                style={{ backgroundColor: trad?.colorVar ?? 'var(--accent-bronze)' }}
                              />
                              {trad?.shortLabel} • {ENTITY_KINDS[ent.kind].label}
                            </span>
                          </span>
                          <span>{step.note}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </article>
          ))}
        </div>
      ) : subTab === 'guides' ? (
        <div className="guides-layout">
          <div className="guides-list">
            {CONCEPT_GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                className="guide-nav-card"
                aria-pressed={openGuideId === g.id}
                onClick={() => setOpenGuideId(g.id)}
              >
                <strong>{g.title}</strong>
                <span>{g.subtitle}</span>
              </button>
            ))}
          </div>

          {(() => {
            const active =
              CONCEPT_GUIDES.find((g) => g.id === openGuideId) ?? CONCEPT_GUIDES[0];
            return (
              <article className="guide-detail">
                <header className="story-reader-header">
                  <h2>{active.title}</h2>
                  <p>{active.summary}</p>
                </header>

                <div className="story-chapters">
                  {active.sections.map((sec) => (
                    <section key={sec.heading} className="story-chapter">
                      <h3>{sec.heading}</h3>
                      <p>{sec.body}</p>
                    </section>
                  ))}
                </div>

                {active.relatedEntityIds.length > 0 && (
                  <section className="section-card" style={{ marginTop: 20 }}>
                    <h3>جُستارهای مرتبط</h3>
                    <div className="chip-row" style={{ marginTop: 8 }}>
                      {active.relatedEntityIds.map((id) => {
                        const ent = entityMap.get(id);
                        if (!ent) return null;
                        return (
                          <button
                            key={id}
                            type="button"
                            className="btn"
                            onClick={() => onSelectEntity(id)}
                          >
                            {ent.title}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                <section className="section-card" style={{ marginTop: 14 }}>
                  <h3>
                    <BookOpen size={15} />
                    منابع مستند
                  </h3>
                  <ul className="sources-list">
                    {active.sources.map((src) => (
                      <li key={`${src.title}-${src.locator}`}>
                        <strong>{src.title}</strong>
                        <span>— {src.locator}</span>
                        {src.url && (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                          >
                            مشاهده مرجع
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              </article>
            );
          })()}
        </div>
      ) : (
        <div className="timeline-phases-stack">
          {(() => {
            const groups: { title: string; note?: string; accent: string; eras: typeof activeTimeline }[] = [];
            for (const era of activeTimeline) {
              const gTitle = era.phaseTitle ?? 'سیر زمانی';
              const last = groups[groups.length - 1];
              if (last && last.title === gTitle) {
                last.eras.push(era);
              } else {
                groups.push({
                  title: gTitle,
                  note: era.phaseNote,
                  accent: era.phaseAccent ?? '#C89B54',
                  eras: [era],
                });
              }
            }
            return groups.map((group) => (
              <section
                key={group.title}
                className="timeline-phase-group"
                style={{ ['--phase-accent' as string]: group.accent }}
              >
                <header className="timeline-phase-header">
                  <h2>{group.title}</h2>
                  {group.note && <p>{group.note}</p>}
                </header>
                <ol className="timeline-list">
                  {group.eras.map((era) => (
                    <li key={era.id} className="timeline-card">
                      <span className="timeline-dot" aria-hidden="true" />
                      <div className="timeline-period">{era.period}</div>
                      <h3>{era.title}</h3>
                      <p className="timeline-summary">{era.summary}</p>

                      <ul className="timeline-highlights">
                        {era.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>

                      <div className="chip-row" style={{ marginTop: 12 }}>
                        {era.entityIds.map((id) => {
                          const ent = entityMap.get(id);
                          if (!ent) return null;
                          return (
                            <button
                              key={id}
                              type="button"
                              className="chip"
                              onClick={() => onSelectEntity(id)}
                            >
                              {ent.title}
                            </button>
                          );
                        })}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ));
          })()}
        </div>
      )}
    </section>
  );
}
