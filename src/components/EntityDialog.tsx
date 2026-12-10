import { useEffect, useId, useRef, useState } from 'react';
import { Bookmark, BookOpen, Check, ExternalLink, GitBranch, Layers, Link2, ScrollText, Sparkles, X } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { ATLAS_STORIES } from '../data/stories';
import { ENTITY_KINDS, RELATION_LABELS, TRADITIONS } from '../data/taxonomy';
import { Emblem } from './Emblem';

interface EntityDialogProps {
  entity: AtlasEntity | null;
  allEntities: AtlasEntity[];
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onClose: () => void;
  onSelectEntity: (id: string) => void;
  onOpenStory: (storyId: string) => void;
}

export function EntityDialog({
  entity,
  allEntities,
  isBookmarked,
  onToggleBookmark,
  onClose,
  onSelectEntity,
  onOpenStory,
}: EntityDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [activeLensIndex, setActiveLensIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // Reset active tab whenever entity changes
  useEffect(() => {
    setActiveLensIndex(0);
    setCopied(false);
  }, [entity?.id]);

  const handleCopyLink = async () => {
    if (!entity) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#entity/${entity.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.hash = `entity/${entity.id}`;
    }
  };

  // Open/close native <dialog> via showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (entity && !dialog.open) {
      dialog.showModal();
    } else if (!entity && dialog.open) {
      dialog.close();
    }
  }, [entity]);

  // Sync React state when native dialog closes (Esc, backdrop, form submit)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  // Fallback for browsers without native closedby="any" support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const currentLens = entity?.lenses[activeLensIndex] ?? entity?.lenses[0];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {entity && currentLens && (
        <>
          <header className="dialog-header">
            <div className="dialog-title-group">
              <div className="entity-emblem">
                <Emblem kind={entity.emblem} size={28} />
              </div>
              <div>
                <h1 id={titleId}>{entity.title}</h1>
                <div className="dialog-meta-line">
                  <span className="entity-native" style={{ marginBottom: 0 }}>
                    {entity.nativeScript}
                  </span>
                  <span>•</span>
                  <span>{ENTITY_KINDS[entity.kind].label}</span>
                  <span>•</span>
                  <span>{entity.era}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="btn btn-icon"
                onClick={handleCopyLink}
                title={copied ? 'لینک کپی شد!' : 'کپی لینک مستقیم این جُستار'}
                aria-label="کپی لینک مستقیم این جُستار"
              >
                {copied ? <Check size={17} color="var(--accent-bronze)" /> : <Link2 size={17} />}
              </button>
              <button
                type="button"
                className="btn btn-icon"
                onClick={onToggleBookmark}
                aria-pressed={isBookmarked}
                title={isBookmarked ? 'حذف از نشانه‌گذاری‌ها' : 'افزودن به نشانه‌گذاری‌ها'}
              >
                <Bookmark
                  size={17}
                  color={isBookmarked ? 'var(--accent-bronze)' : 'currentColor'}
                  fill={isBookmarked ? 'var(--accent-bronze)' : 'none'}
                />
              </button>
              <form method="dialog">
                <button
                  type="submit"
                  className="btn btn-icon"
                  aria-label="بستن پنجره"
                  autoFocus
                >
                  <X size={18} />
                </button>
              </form>
            </div>
          </header>

          <div className="dialog-body">
            {entity.image && (
              <figure className="dialog-figure">
                <a
                  href={entity.image.sourceUrl ?? entity.image.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="مشاهده‌ی نگاره در اندازه‌ی کامل"
                  className="dialog-figure-frame"
                >
                  <img
                    src={entity.image.url}
                    alt={entity.image.caption}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                  />
                </a>
                <figcaption>
                  <span>{entity.image.caption}</span>
                  <span className="dialog-figure-credit">
                    منبع نگاره: {entity.image.credit}
                    {entity.image.sourceUrl && (
                      <>
                        {' — '}
                        <a
                          href={entity.image.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                        >
                          لینک منبع عکس
                          <ExternalLink size={11} />
                        </a>
                      </>
                    )}
                  </span>
                </figcaption>
              </figure>
            )}

            <div className="etymology-box">
              <strong>ریشه‌شناسی: </strong>
              {entity.etymology}
            </div>

            {/* Tradition Lens Tabs — ONE entity, multiple cultural lenses */}
            <section aria-label="روایت در سنت‌های مختلف">
              <div className="lens-tabs" role="tablist">
                {entity.lenses.map((lens, idx) => {
                  const trad = TRADITIONS[lens.traditionId];
                  const selected = idx === activeLensIndex;
                  return (
                    <button
                      key={`${lens.traditionId}-${lens.label}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className="lens-tab-btn"
                      onClick={() => setActiveLensIndex(idx)}
                    >
                      <span
                        className="trad-dot"
                        style={{
                          backgroundColor: selected ? '#fffaf3' : trad.colorVar,
                        }}
                      />
                      {lens.label}
                    </button>
                  );
                })}
              </div>

              <div className="lens-panel" role="tabpanel" style={{ marginTop: 12 }}>
                <div className="lens-role-bar">
                  <strong>نقش در این سنت:</strong>
                  <span>{currentLens.role}</span>
                </div>

                {currentLens.epithets.length > 0 && (
                  <div className="lens-role-bar">
                    {currentLens.epithets.map((ep) => (
                      <span key={ep} className="epithet-chip">
                        {ep}
                      </span>
                    ))}
                  </div>
                )}

                <p className="lens-narrative">{currentLens.narrative}</p>

                <div className="sources-box">
                  <h3>
                    <BookOpen size={15} />
                    منابع مستند این روایت
                  </h3>
                  <ul className="sources-list">
                    {currentLens.sources.map((src) => (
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
                </div>
              </div>
            </section>

            {/* Cross-tradition overlap note */}
            {entity.crossTraditionNote && (
              <section className="section-card">
                <h3>
                  <Layers size={16} />
                  تداخل و پیوند میان سنت‌ها
                </h3>
                <p>{entity.crossTraditionNote}</p>
              </section>
            )}

            {/* Multiple scholarly perspectives */}
            {entity.perspectives && entity.perspectives.length > 0 && (
              <section className="section-card">
                <h3>دیدگاه‌ها و خوانش‌های مختلف</h3>
                <div className="perspectives-list">
                  {entity.perspectives.map((p) => (
                    <div key={p.title} className="perspective-item">
                      <strong>{p.title}</strong>
                      <span>{p.view}</span>
                      {p.source && (
                        <div style={{ fontSize: '0.75rem', marginTop: 4, opacity: 0.75 }}>
                          مرجع: {p.source}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Clearly separated AI reflection note */}
            {entity.aiNote && (
              <section className="section-card ai-note-card">
                <h3>
                  <Sparkles size={16} />
                  یادداشت هوش مصنوعی
                  <span className="ai-note-badge">دیدگاه تحلیلی — جدا از منابع تاریخی</span>
                </h3>
                <p>{entity.aiNote}</p>
              </section>
            )}

            {/* Linked full stories */}
            {(() => {
              const relatedStories = ATLAS_STORIES.filter((s) =>
                s.heroIds.includes(entity.id)
              );
              if (relatedStories.length === 0) return null;
              return (
                <section className="section-card">
                  <h3>
                    <ScrollText size={16} />
                    داستان‌های کامل مرتبط
                  </h3>
                  <div className="relations-grid">
                    {relatedStories.map((story) => (
                      <button
                        key={story.id}
                        type="button"
                        className="relation-btn"
                        onClick={() => onOpenStory(story.id)}
                      >
                        <span className="relation-type">{story.category}</span>
                        <span className="relation-target">{story.title}</span>
                        <span className="relation-note">
                          خواندن داستان کامل ({story.chapters.length} بخش • حدود {story.readingMinutes} دقیقه)
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })()}

            {/* Related entities */}
            {entity.relations.length > 0 && (
              <section className="section-card">
                <h3>
                  <GitBranch size={16} />
                  پیوندها در شبکه‌ی چِهر
                </h3>
                <div className="relations-grid">
                  {entity.relations.map((rel) => {
                    const target = allEntities.find((e) => e.id === rel.targetId);
                    if (!target) return null;
                    return (
                      <button
                        key={`${rel.targetId}-${rel.type}`}
                        type="button"
                        className="relation-btn"
                        onClick={() => onSelectEntity(target.id)}
                      >
                        <span className="relation-type">{RELATION_LABELS[rel.type]}</span>
                        <span className="relation-target">{target.title}</span>
                        <span className="relation-note">{rel.note}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
