import { useEffect, useState } from 'react';
import { BookOpen, Clock, ExternalLink, HelpCircle, Route } from 'lucide-react';
import { CONCEPT_GUIDES, EGYPT_TIMELINE, GREECE_TIMELINE, IRAN_TIMELINE, NORSE_TIMELINE, READING_PATHS } from '../data/guides';
import { ENTITY_KINDS, TRADITIONS } from '../data/taxonomy';
import type { AtlasEntity } from '../types/atlas';
import { toFaDigits } from '../utils/formatText';

export type GuidesSubTab =
  | 'paths'
  | 'guides'
  | 'timeline-iran'
  | 'timeline-norse'
  | 'timeline-greece'
  | 'timeline-egypt';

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

      {subTab === 'paths' ? (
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
