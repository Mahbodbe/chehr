import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  BookOpenText,
  Clock,
  Compass,
  Dices,
  GitFork,
  LayoutGrid,
  Network,
  Search,
} from 'lucide-react';
import { ATLAS_ENTITIES } from './data/entities';
import { ATLAS_STORIES } from './data/stories';
import { ENTITY_KINDS, TRADITIONS } from './data/taxonomy';
import type { EntityKind, TraditionId } from './types/atlas';
import { Emblem } from './components/Emblem';
import { ThemeToggle } from './components/ThemeToggle';
import { EntityDialog } from './components/EntityDialog';
import { ConstellationGraph } from './components/ConstellationGraph';
import { StoriesView } from './components/StoriesView';
import { TreeView } from './components/TreeView';
import { TimelineAndGuidesView } from './components/TimelineAndGuidesView';
import { CompareView } from './components/CompareView';

type ViewMode = 'atlas' | 'tree' | 'stories' | 'guides' | 'compare' | 'graph';

const BOOKMARKS_KEY = 'chehr-bookmarks';

function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('atlas');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTradition, setSelectedTradition] = useState<TraditionId | 'all'>('all');
  const [selectedKind, setSelectedKind] = useState<EntityKind | 'all'>('all');
  const [onlyMultiTradition, setOnlyMultiTradition] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [activeEntityId, setActiveEntityId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredEntities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ATLAS_ENTITIES.filter((entity) => {
      if (selectedTradition !== 'all' && !entity.traditions.includes(selectedTradition)) {
        return false;
      }
      if (selectedKind !== 'all' && entity.kind !== selectedKind) {
        return false;
      }
      if (onlyMultiTradition && entity.traditions.length < 2) {
        return false;
      }
      if (onlyBookmarked && !bookmarks.includes(entity.id)) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        entity.title,
        entity.subtitle,
        entity.nativeScript,
        entity.summary,
        entity.etymology,
        ...entity.lenses.map((l) => `${l.label} ${l.role} ${l.epithets.join(' ')} ${l.narrative}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [searchQuery, selectedTradition, selectedKind, onlyMultiTradition, onlyBookmarked, bookmarks]);

  const activeEntity = useMemo(
    () => ATLAS_ENTITIES.find((e) => e.id === activeEntityId) ?? null,
    [activeEntityId]
  );

  const totalLenses = useMemo(
    () => ATLAS_ENTITIES.reduce((sum, e) => sum + e.lenses.length, 0),
    []
  );

  const totalRelations = useMemo(
    () => ATLAS_ENTITIES.reduce((sum, e) => sum + e.relations.length, 0),
    []
  );

  const handleRandomExplore = () => {
    const pool = filteredEntities.length > 0 ? filteredEntities : ATLAS_ENTITIES;
    const candidates = pool.length > 1 ? pool.filter((e) => e.id !== activeEntityId) : pool;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (pick) setActiveEntityId(pick.id);
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Compass size={22} color="var(--accent-bronze)" />
          </div>
          <div>
            <h1 className="brand-title">چِهر</h1>
            <p className="brand-sub">اطلس مستند اساطیر، فلسفه و پیوند سنت‌ها</p>
          </div>
        </div>

        <div className="header-actions">
          <div className="view-tabs" role="group" aria-label="نحوه نمایش">
            <button
              type="button"
              className="view-tab"
              aria-pressed={viewMode === 'atlas'}
              onClick={() => setViewMode('atlas')}
            >
              <LayoutGrid size={15} />
              اطلس
            </button>
            <button
              type="button"
              className="view-tab"
              aria-pressed={viewMode === 'tree'}
              onClick={() => setViewMode('tree')}
            >
              <GitFork size={15} />
              نمودار درختی
            </button>
            <button
              type="button"
              className="view-tab"
              aria-pressed={viewMode === 'stories'}
              onClick={() => setViewMode('stories')}
            >
              <BookOpenText size={15} />
              داستان‌ها
            </button>
            <button
              type="button"
              className="view-tab"
              aria-pressed={viewMode === 'guides'}
              onClick={() => setViewMode('guides')}
            >
              <Clock size={15} />
              خط زمان و مفاهیم
            </button>
            <button
              type="button"
              className="view-tab"
              aria-pressed={viewMode === 'compare'}
              onClick={() => setViewMode('compare')}
            >
              <ArrowLeftRight size={15} />
              مقایسه
            </button>
            <button
              type="button"
              className="view-tab"
              aria-pressed={viewMode === 'graph'}
              onClick={() => setViewMode('graph')}
            >
              <Network size={15} />
              شبکه‌ی پیوندها
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRandomExplore}
          >
            <Dices size={16} />
            کاوش تصادفی
          </button>

          <ThemeToggle />
        </div>
      </header>

      <section className="hero-intro">
        <div className="hero-copy">
          <h2>یک جُستار، چندین لنزِ فرهنگی و تاریخی</h2>
          <p>
            در <strong>چِهر</strong>، اسطوره‌ها و مفاهیم مشترک میان ایران باستان، شاهنامه، هندِ ودایی،
            یونان و فلسفه در رکوردهای تکراری گم نمی‌شوند؛ هر جُستار با تب‌های روایتیِ مستقل، نگاره‌های
            موزه‌ای و منابع قابلِ صحت‌سنجی در کنار هم قرار می‌گیرد.
          </p>
        </div>

        <div className="hero-stats" aria-label="آمار اطلس">
          <div className="stat-pill">
            <strong>{ATLAS_ENTITIES.length}</strong>
            <span>جُستار مستند</span>
          </div>
          <div className="stat-pill">
            <strong>{ATLAS_STORIES.length}</strong>
            <span>داستان کامل</span>
          </div>
          <div className="stat-pill">
            <strong>{totalLenses}</strong>
            <span>لنز و روایت</span>
          </div>
          <div className="stat-pill">
            <strong>{totalRelations}</strong>
            <span>پیوند مفهومی</span>
          </div>
        </div>
      </section>

      {(viewMode === 'atlas' || viewMode === 'graph') && (
        <section className="filter-bar" aria-label="جست‌وجو و فیلتر">
          <div className="search-row">
            <div className="search-box">
              <Search size={17} />
              <input
                type="search"
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جست‌وجو در نام، ریشه، متن یا منبع (مثلاً: میترا، بندهش، آناهیتا، فرّه، ساپولسکی...)"
                aria-label="جست‌وجو در جُستارها"
              />
            </div>

            <button
              type="button"
              className="chip"
              aria-pressed={onlyMultiTradition}
              onClick={() => setOnlyMultiTradition((v) => !v)}
            >
              فقط جُستارهای چندسنتی
            </button>

            <button
              type="button"
              className="chip"
              aria-pressed={onlyBookmarked}
              onClick={() => setOnlyBookmarked((v) => !v)}
            >
              <Bookmark size={14} fill={onlyBookmarked ? 'currentColor' : 'none'} />
              نشانه‌گذاری‌شده‌ها ({bookmarks.length})
            </button>
          </div>

        <div className="chip-row">
          <span className="chip-group-label">سنت و حوزه:</span>
          <button
            type="button"
            className="chip"
            aria-pressed={selectedTradition === 'all'}
            onClick={() => setSelectedTradition('all')}
          >
            همه
          </button>
          {Object.values(TRADITIONS).map((trad) => (
            <button
              key={trad.id}
              type="button"
              className="chip"
              aria-pressed={selectedTradition === trad.id}
              onClick={() => setSelectedTradition(trad.id)}
            >
              <span className="trad-dot" style={{ backgroundColor: trad.colorVar }} />
              {trad.shortLabel}
            </button>
          ))}
        </div>

        <div className="chip-row">
          <span className="chip-group-label">گونه:</span>
          <button
            type="button"
            className="chip"
            aria-pressed={selectedKind === 'all'}
            onClick={() => setSelectedKind('all')}
          >
            همه
          </button>
          {(Object.keys(ENTITY_KINDS) as EntityKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              className="chip"
              aria-pressed={selectedKind === kind}
              onClick={() => setSelectedKind(kind)}
            >
              {ENTITY_KINDS[kind].label}
            </button>
          ))}
        </div>
      </section>
      )}

      <main>
        {viewMode === 'tree' ? (
          <TreeView
            entities={ATLAS_ENTITIES}
            onSelectEntity={(id) => setActiveEntityId(id)}
          />
        ) : viewMode === 'guides' ? (
          <TimelineAndGuidesView
            allEntities={ATLAS_ENTITIES}
            onSelectEntity={(id) => setActiveEntityId(id)}
          />
        ) : viewMode === 'compare' ? (
          <CompareView
            allEntities={ATLAS_ENTITIES}
            onSelectEntity={(id) => setActiveEntityId(id)}
          />
        ) : viewMode === 'stories' ? (
          <StoriesView
            activeStoryId={activeStoryId}
            onSelectStory={(id) => {
              setActiveStoryId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            allEntities={ATLAS_ENTITIES}
            onSelectEntity={(id) => setActiveEntityId(id)}
          />
        ) : filteredEntities.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: '0 0 12px', fontSize: '1rem' }}>
              جُستاری با این فیلترها پیدا نشد.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSearchQuery('');
                setSelectedTradition('all');
                setSelectedKind('all');
                setOnlyMultiTradition(false);
                setOnlyBookmarked(false);
              }}
            >
              پاک کردن فیلترها
            </button>
          </div>
        ) : viewMode === 'atlas' ? (
          <div className="atlas-grid">
            {filteredEntities.map((entity) => (
              <button
                key={entity.id}
                type="button"
                className="entity-card"
                onClick={() => setActiveEntityId(entity.id)}
              >
                {entity.image ? (
                  <div className="card-media">
                    <img
                      src={entity.image.url}
                      alt={entity.title}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="card-media-badge">
                      {ENTITY_KINDS[entity.kind].label}
                    </span>
                  </div>
                ) : (
                  <div className="entity-card-top">
                    <div className="entity-emblem">
                      <Emblem kind={entity.emblem} size={26} />
                    </div>
                    <span className="entity-kind-badge">
                      {ENTITY_KINDS[entity.kind].label}
                    </span>
                  </div>
                )}

                <h3 className="entity-title">{entity.title}</h3>
                <span className="entity-native">{entity.nativeScript}</span>
                <p className="entity-subtitle">{entity.subtitle}</p>
                <p className="entity-summary">{entity.summary}</p>

                <div className="entity-card-footer">
                  <div className="lens-pills">
                    {entity.traditions.map((tId) => {
                      const t = TRADITIONS[tId];
                      return (
                        <span key={tId} className="lens-mini-pill">
                          <span
                            className="trad-dot"
                            style={{ backgroundColor: t.colorVar }}
                          />
                          {t.shortLabel}
                        </span>
                      );
                    })}
                  </div>

                  {entity.lenses.length > 1 && (
                    <span className="multi-lens-tag">
                      {entity.lenses.length} روایت
                    </span>
                  )}
                  {bookmarks.includes(entity.id) && (
                    <Bookmark
                      size={14}
                      color="var(--accent-bronze)"
                      fill="var(--accent-bronze)"
                      aria-label="نشانه‌گذاری‌شده"
                    />
                  )}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <ConstellationGraph
            entities={filteredEntities}
            onSelectEntity={(id) => setActiveEntityId(id)}
          />
        )}
      </main>

      <EntityDialog
        entity={activeEntity}
        allEntities={ATLAS_ENTITIES}
        isBookmarked={activeEntity ? bookmarks.includes(activeEntity.id) : false}
        onToggleBookmark={() => {
          if (activeEntity) toggleBookmark(activeEntity.id);
        }}
        onClose={() => setActiveEntityId(null)}
        onSelectEntity={(id) => setActiveEntityId(id)}
        onOpenStory={(storyId) => {
          setActiveEntityId(null);
          setActiveStoryId(storyId);
          setViewMode('stories');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <footer className="site-footer">
        <span>
          چِهر (Chehr) — پروژه‌ی متن‌باز و پژوهشی • داده‌ها مبتنی بر منابع نخستین و دانشنامه‌های معتبر
        </span>
        <span>ایرانِ پیشازرتشتی و عیلام، اساطیر اوستایی و پهلوی، شاهنامه و مفاهیم پایه‌ی فلسفه</span>
      </footer>
    </div>
  );
}
