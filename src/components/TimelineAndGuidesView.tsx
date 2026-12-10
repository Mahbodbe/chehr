import { useState } from 'react';
import { BookOpen, Clock, ExternalLink, HelpCircle } from 'lucide-react';
import { CONCEPT_GUIDES, IRAN_TIMELINE } from '../data/guides';
import type { AtlasEntity } from '../types/atlas';

interface TimelineAndGuidesViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

export function TimelineAndGuidesView({
  allEntities,
  onSelectEntity,
}: TimelineAndGuidesViewProps) {
  const [subTab, setSubTab] = useState<'guides' | 'timeline'>('guides');
  const [openGuideId, setOpenGuideId] = useState<string>(CONCEPT_GUIDES[0].id);

  const entityMap = new Map(allEntities.map((e) => [e.id, e]));

  return (
    <section aria-label="خط زمان و راهنمای مفاهیم کلیدی">
      <div className="chip-row" style={{ marginBottom: 20 }}>
        <div className="view-tabs" role="group" aria-label="انتخاب زیربخش">
          <button
            type="button"
            className="view-tab"
            aria-pressed={subTab === 'guides'}
            onClick={() => setSubTab('guides')}
          >
            <HelpCircle size={15} />
            مفاهیم کلیدی و تفاوت‌ها ({CONCEPT_GUIDES.length})
          </button>
          <button
            type="button"
            className="view-tab"
            aria-pressed={subTab === 'timeline'}
            onClick={() => setSubTab('timeline')}
          >
            <Clock size={15} />
            خط زمان ایران باستان ({IRAN_TIMELINE.length} دوره)
          </button>
        </div>
      </div>

      {subTab === 'guides' ? (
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
        <ol className="timeline-list">
          {IRAN_TIMELINE.map((era) => (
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
      )}
    </section>
  );
}
