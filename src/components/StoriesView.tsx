import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, ExternalLink, Link2, ScrollText, Search } from 'lucide-react';
import { ATLAS_STORIES, type AtlasStory } from '../data/stories';
import type { AtlasEntity } from '../types/atlas';
import { renderRichText, toFaDigits } from '../utils/formatText';
import { resolveAssetUrl } from '../utils/hashRouter';
import { matchesSearchEntry, toSearchEntry } from '../utils/search';

interface StoriesViewProps {
  activeStoryId: string | null;
  onSelectStory: (id: string | null) => void;
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

type StoryFilter = 'all' | AtlasStory['category'];

const STORY_CATEGORY_LABELS: Record<AtlasStory['category'], string> = {
  'اساطیر کهن ایران (غیرشاهنامه‌ای)': 'ایران باستان',
  'شاهنامه': 'شاهنامه',
  'اساطیر مصر': 'مصر',
  'اساطیر یونان': 'یونان و روم',
  'اساطیر نورس': 'نورس',
};

const STORY_FILTER_ORDER: StoryFilter[] = [
  'all',
  'اساطیر کهن ایران (غیرشاهنامه‌ای)',
  'شاهنامه',
  'اساطیر مصر',
  'اساطیر یونان',
  'اساطیر نورس',
];

export function StoriesView({
  activeStoryId,
  onSelectStory,
  allEntities,
  onSelectEntity,
}: StoriesViewProps) {
  const [filter, setFilter] = useState<StoryFilter>('all');
  const [storyQuery, setStoryQuery] = useState('');
  const [copiedStory, setCopiedStory] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  const activeStory = ATLAS_STORIES.find((s) => s.id === activeStoryId) ?? null;

  useEffect(() => {
    if (activeStory) {
      document.title = `${activeStory.title} | داستان‌های چِهر`;
    }
    setReadProgress(0);
  }, [activeStory]);

  useEffect(() => {
    if (!activeStory) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const total = Math.max(doc.scrollHeight - window.innerHeight, 1);
      setReadProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeStory]);

  const suggestedNextStories = useMemo(() => {
    if (!activeStory) return [];
    const others = ATLAS_STORIES.filter((s) => s.id !== activeStory.id);
    const sameCat = others.filter((s) => s.category === activeStory.category);
    const diffCat = others.filter((s) => s.category !== activeStory.category);
    return [...sameCat, ...diffCat].slice(0, 3);
  }, [activeStory]);

  const handleCopyStoryLink = async (id: string) => {
    const base = window.location.pathname.endsWith('/') ? window.location.pathname : `${window.location.pathname}/`;
    const shareUrl = `${window.location.origin}${base}story/${id}/`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedStory(true);
      setTimeout(() => setCopiedStory(false), 1800);
    } catch {
      window.location.hash = `story/${id}`;
    }
  };

  if (activeStoryId && !activeStory) {
    return (
      <div className="empty-state">
        <p style={{ margin: '0 0 12px', fontSize: '1rem' }}>
          داستان مورد نظر با شناسه‌ی «{activeStoryId}» پیدا نشد.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => onSelectStory(null)}>
          بازگشت به فهرست داستان‌ها
        </button>
      </div>
    );
  }

  if (activeStory) {
    const linkedHeroes = activeStory.heroIds
      .map((id) => allEntities.find((e) => e.id === id))
      .filter((e): e is AtlasEntity => Boolean(e));

    return (
      <article className="story-reader">
        <div className="story-progress-track" aria-hidden="true">
          <div className="story-progress-fill" style={{ width: `${readProgress}%` }} />
        </div>
        <div className="story-reader-top">
          <button
            type="button"
            className="btn"
            onClick={() => onSelectStory(null)}
          >
            <ArrowRight size={16} />
            بازگشت به فهرست داستان‌ها
          </button>

          <div className="story-meta-badges">
            <button
              type="button"
              className="btn"
              style={{ padding: '5px 12px', fontSize: '0.78rem' }}
              onClick={() => handleCopyStoryLink(activeStory.id)}
            >
              {copiedStory ? <Check size={14} color="var(--accent-bronze)" /> : <Link2 size={14} />}
              {copiedStory ? 'لینک کپی شد' : 'کپی لینک داستان'}
            </button>
            <span className="entity-kind-badge">{STORY_CATEGORY_LABELS[activeStory.category]}</span>
            <span className="entity-kind-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={13} />
              حدود {toFaDigits(activeStory.readingMinutes)} دقیقه مطالعه
            </span>
          </div>
        </div>

        <header className="story-reader-header">
          <h2>{activeStory.title}</h2>
          <p>{activeStory.subtitle}</p>
        </header>

        {activeStory.image && (
          <div className="story-reader-banner">
            <img src={resolveAssetUrl(activeStory.image)} alt={activeStory.title} loading="eager" decoding="async" />
          </div>
        )}

        <div className="story-chapters">
          {activeStory.chapters.map((ch, idx) => (
            <section key={ch.heading} className="story-chapter">
              <h3>
                <span className="chapter-num">{toFaDigits(idx + 1)}</span>
                {ch.heading}
              </h3>
              <p>{renderRichText(ch.body)}</p>
            </section>
          ))}
        </div>

        {linkedHeroes.length > 0 && (
          <section className="section-card" style={{ marginTop: 20 }}>
            <h3>جُستارهای مرتبط در اطلس چِهر</h3>
            <div className="chip-row" style={{ marginTop: 8 }}>
              {linkedHeroes.map((hero) => (
                <button
                  key={hero.id}
                  type="button"
                  className="btn"
                  onClick={() => onSelectEntity(hero.id)}
                >
                  {hero.title}
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="section-card" style={{ marginTop: 14 }}>
          <h3>
            <BookOpen size={16} />
            منابع مستند این داستان
          </h3>
          <ul className="sources-list">
            {activeStory.sources.map((src) => (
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
                    مشاهده‌ی {src.title}
                    <ExternalLink size={12} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
        {suggestedNextStories.length > 0 && (
          <section className="story-next-box" aria-label="داستان‌های پیشنهادی بعدی">
            <h4 className="story-next-heading">داستان‌های پیشنهادی بعدی</h4>
            <div className="story-next-grid">
              {suggestedNextStories.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className="story-next-card"
                  onClick={() => onSelectStory(st.id)}
                >
                  <span className="story-next-cat">{STORY_CATEGORY_LABELS[st.category]}</span>
                  <strong>{st.title}</strong>
                  <span className="story-next-meta">{toFaDigits(st.readingMinutes)} دقیقه مطالعه ←</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    );
  }

  const qEntry = toSearchEntry(storyQuery);
  const visibleStories = ATLAS_STORIES.filter((s) => {
    if (filter !== 'all' && s.category !== filter) return false;
    if (!qEntry.key) return true;
    return matchesSearchEntry(
      toSearchEntry(`${s.title} ${s.subtitle} ${s.summary} ${STORY_CATEGORY_LABELS[s.category]}`),
      qEntry
    );
  });

  return (
    <section aria-label="بخش داستان‌های کامل">
      <div className="stories-toolbar">
        <div className="search-box" style={{ maxWidth: 380 }}>
          <Search size={16} />
          <input
            type="search"
            className="search-input"
            value={storyQuery}
            onChange={(e) => setStoryQuery(e.target.value)}
            placeholder="جست‌وجو در ۴۴ داستان (مثلاً: رستم، پرومتئوس، ضحاک...)"
            aria-label="جست‌وجو در داستان‌ها"
          />
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 18 }}>
        <span className="chip-group-label">تمدن و فرهنگ:</span>
        {STORY_FILTER_ORDER.map((cat) => (
          <button
            key={cat}
            type="button"
            className="chip"
            aria-pressed={filter === cat}
            onClick={() => setFilter(cat)}
          >
            {cat === 'all' ? `همه (${toFaDigits(ATLAS_STORIES.length)})` : STORY_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="stories-grid">
        {visibleStories.map((story) => (
          <article key={story.id} className="story-card story-card-article">
            {story.image && (
              <div className="card-media">
                <img src={resolveAssetUrl(story.image)} alt="" aria-hidden="true" width={400} height={240} loading="lazy" decoding="async" />
                <span className="card-media-badge">{STORY_CATEGORY_LABELS[story.category]}</span>
              </div>
            )}
            <div className="story-card-body">
              <div className="story-card-top">
                {!story.image && <span className="entity-kind-badge">{STORY_CATEGORY_LABELS[story.category]}</span>}
                <span className="story-time">
                  <Clock size={13} />
                  {toFaDigits(story.readingMinutes)} دقیقه
                </span>
              </div>
              <h3 className="entity-title">
                <button
                  type="button"
                  className="card-title-btn"
                  onClick={() => onSelectStory(story.id)}
                >
                  {story.title}
                </button>
              </h3>
              <p className="entity-subtitle">{story.subtitle}</p>
              <p className="entity-summary">{renderRichText(story.summary)}</p>
              <div className="story-read-cta">
                <ScrollText size={14} />
                <span>ادامه مطلب — خواندن داستان کامل ({toFaDigits(story.chapters.length)} بخش)</span>
                <ArrowLeft size={14} className="story-cta-arrow" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
