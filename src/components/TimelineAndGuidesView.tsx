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

const IRAN_ROADMAP_BRANCHES = [
  {
    id: 'zoroastrian',
    title: '۱. دین زرتشتی و کیهان‌شناسی',
    subtitle: 'از اهورامزدا تا اَشَه، فروشی و پل چینوَد',
    accent: '#c89b54',
    groups: [
      { label: 'بنیاد آفرینش', ids: ['ahura-mazda', 'amesha-spentas', 'asha', 'druj'] },
      { label: 'روان و فرجام', ids: ['fravashi', 'chinvat-bridge'] },
    ],
  },
  {
    id: 'ancient-myths',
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
    title: '۳. حماسه و اساطیر شاهنامه',
    subtitle: 'از ضحاک و فریدون تا سیمرغ، رستم و اسفندیار',
    accent: '#b36b3f',
    groups: [
      { label: 'نبرد بیداد و داد', ids: ['zahhak', 'fereydun-kaveh'] },
      { label: 'پهلوانان سیستان', ids: ['simurgh', 'rostam', 'esfandiyar'] },
    ],
  },
];

interface TimelineAndGuidesViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
  initialSubTab?: GuidesSubTab;
  onSubTabChange?: (tab: GuidesSubTab) => void;
}

export function TimelineAndGuidesView({
  allEntities,
  onSelectEntity,
  initialSubTab,
  onSubTabChange,
}: TimelineAndGuidesViewProps) {
  const [subTab, setSubTab] = useState<GuidesSubTab>(initialSubTab ?? 'paths');
  const [openGuideId, setOpenGuideId] = useState<string>(CONCEPT_GUIDES[0].id);
  const [openBranchId, setOpenBranchId] = useState<string>('zoroastrian');

  useEffect(() => {
    if (initialSubTab && initialSubTab !== subTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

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

      {subTab === 'roadmap' ? (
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
          <div style={{ textAlign: 'center' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '7px 18px',
                borderRadius: 999,
                border: '1.5px solid var(--accent-bronze)',
                background: 'var(--bg-elevated)',
                fontWeight: 700,
                fontSize: '0.96rem',
              }}
            >
              تنه اصلی: جهانِ اساطیر ایران (از کجا شروع کنم؟)
            </span>
            <p style={{ margin: '8px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              ایران باستان به سه شاخه‌ی پیوسته تقسیم می‌شود؛ روی هر شاخه و گره‌هایش کلیک کنید:
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 14,
              alignItems: 'start',
            }}
          >
            {IRAN_ROADMAP_BRANCHES.map((branch) => {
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
      ) : subTab === 'paths' ? (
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
