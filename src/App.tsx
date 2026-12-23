import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bookmark,
  BookOpenText,
  CalendarDays,
  ChevronDown,
  Clock,
  Compass,
  Dices,
  GitFork,
  LayoutGrid,
  MapPin,
  MessagesSquare,
  Network,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { ATLAS_ENTITIES } from './data/entities';
import { ENTITY_KINDS, TRADITIONS } from './data/taxonomy';
import type { EntityKind, TraditionId } from './types/atlas';
import type { GuidesSubTab } from './components/TimelineAndGuidesView';
import { Emblem } from './components/Emblem';
import { ThemeToggle } from './components/ThemeToggle';
import { matchesSearchEntry, toSearchEntry, type SearchEntry } from './utils/search';
import { renderRichText, toFaDigits } from './utils/formatText';

const EntityDialog = lazy(() =>
  import('./components/EntityDialog').then((m) => ({ default: m.EntityDialog }))
);
const ConstellationGraph = lazy(() =>
  import('./components/ConstellationGraph').then((m) => ({ default: m.ConstellationGraph }))
);
const StoriesView = lazy(() =>
  import('./components/StoriesView').then((m) => ({ default: m.StoriesView }))
);
const TreeView = lazy(() =>
  import('./components/TreeView').then((m) => ({ default: m.TreeView }))
);
const TimelineAndGuidesView = lazy(() =>
  import('./components/TimelineAndGuidesView').then((m) => ({
    default: m.TimelineAndGuidesView,
  }))
);
const CompareView = lazy(() =>
  import('./components/CompareView').then((m) => ({ default: m.CompareView }))
);
const QuestionsView = lazy(() =>
  import('./components/QuestionsView').then((m) => ({ default: m.QuestionsView }))
);
const QuizView = lazy(() =>
  import('./components/QuizView').then((m) => ({ default: m.QuizView }))
);
const MythMapView = lazy(() =>
  import('./components/MythMapView').then((m) => ({ default: m.MythMapView }))
);
const CalendarView = lazy(() =>
  import('./components/CalendarView').then((m) => ({ default: m.CalendarView }))
);

type ViewMode =
  | 'atlas'
  | 'tree'
  | 'stories'
  | 'guides'
  | 'compare'
  | 'graph'
  | 'map'
  | 'quiz'
  | 'calendar'
  | 'questions';

const VIEW_TABS: {
  id: ViewMode;
  label: string;
  pageTitle: string;
  icon: typeof LayoutGrid;
  prefetch?: () => void;
}[] = [
  { id: 'atlas', label: 'اطلس', pageTitle: 'چِهر | اطلس تعاملی اساطیر ایران، مصر، یونان، نورس و گاه‌شمار زرتشتی', icon: LayoutGrid },
  { id: 'tree', label: 'نمودار درختی', pageTitle: 'نمودار درختی اساطیر | چِهر', icon: GitFork, prefetch: () => void import('./components/TreeView') },
  { id: 'stories', label: 'داستان‌ها', pageTitle: 'داستان‌های کامل اساطیری | چِهر', icon: BookOpenText, prefetch: () => void import('./components/StoriesView') },
  { id: 'guides', label: 'خط زمان و مفاهیم', pageTitle: 'خط زمان و مفاهیم کلیدی | چِهر', icon: Clock, prefetch: () => void import('./components/TimelineAndGuidesView') },
  { id: 'compare', label: 'مقایسه', pageTitle: 'مقایسه‌ی جُستارها | چِهر', icon: ArrowLeftRight, prefetch: () => void import('./components/CompareView') },
  { id: 'graph', label: 'شبکه‌ی پیوندها', pageTitle: 'شبکه‌ی پیوندهای اساطیری | چِهر', icon: Network, prefetch: () => void import('./components/ConstellationGraph') },
  { id: 'map', label: 'نقشه', pageTitle: 'نقشه‌ی جغرافیایی اساطیر | چِهر', icon: MapPin, prefetch: () => void import('./components/MythMapView') },
  { id: 'quiz', label: 'آزمون', pageTitle: 'آزمون اسطوره‌شناسی | چِهر', icon: Sparkles, prefetch: () => void import('./components/QuizView') },
  { id: 'calendar', label: 'گاه‌شمار', pageTitle: 'گاه‌شمار زرتشتی و تبدیل تاریخ | چِهر', icon: CalendarDays, prefetch: () => void import('./components/CalendarView') },
  { id: 'questions', label: 'پرسش‌ها', pageTitle: 'پرسش‌های خوانندگان | چِهر', icon: MessagesSquare, prefetch: () => void import('./components/QuestionsView') },
];

const GUIDES_SUBTABS: GuidesSubTab[] = [
  'paths',
  'guides',
  'timeline-iran',
  'timeline-norse',
  'timeline-greece',
  'timeline-egypt',
];

const STORY_COUNT = 44;
const PAGE_SIZE = 12;
const BOOKMARKS_KEY = 'chehr-bookmarks';
const VALID_ENTITY_IDS = new Set(ATLAS_ENTITIES.map((e) => e.id));

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
}

function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && VALID_ENTITY_IDS.has(item));
  } catch {
    return [];
  }
}

interface ParsedHash {
  view?: ViewMode;
  entityId?: string | null;
  storyId?: string | null;
  comparePair?: [string, string];
  guidesSubTab?: GuidesSubTab;
  notFound?: string | null;
}

function parseHash(): ParsedHash {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { view: 'atlas', entityId: null, storyId: null, notFound: null };

  if (raw.startsWith('entity/')) {
    const id = safeDecode(raw.slice('entity/'.length));
    if (id && VALID_ENTITY_IDS.has(id)) return { entityId: id, notFound: null };
    return { view: 'atlas', entityId: null, notFound: raw };
  }

  if (raw.startsWith('story/')) {
    const id = safeDecode(raw.slice('story/'.length));
    if (id) return { view: 'stories', storyId: id, entityId: null, notFound: null };
    return { view: 'atlas', entityId: null, notFound: raw };
  }

  if (raw.startsWith('compare/')) {
    const parts = raw.slice('compare/'.length).split('/').map(safeDecode);
    if (parts.length === 2 && VALID_ENTITY_IDS.has(parts[0]) && VALID_ENTITY_IDS.has(parts[1])) {
      return {
        view: 'compare',
        comparePair: [parts[0], parts[1]],
        entityId: null,
        storyId: null,
        notFound: null,
      };
    }
    return { view: 'compare', entityId: null, storyId: null, notFound: null };
  }

  if (raw.startsWith('guides/')) {
    const sub = safeDecode(raw.slice('guides/'.length)) as GuidesSubTab;
    if (GUIDES_SUBTABS.includes(sub)) {
      return { view: 'guides', guidesSubTab: sub, entityId: null, storyId: null, notFound: null };
    }
    return { view: 'guides', entityId: null, storyId: null, notFound: null };
  }

  const tabs = VIEW_TABS.map((t) => t.id);
  if (tabs.includes(raw as ViewMode)) {
    return { view: raw as ViewMode, storyId: null, entityId: null, notFound: null };
  }

  const decodedRaw = safeDecode(raw);
  if (decodedRaw && VALID_ENTITY_IDS.has(decodedRaw)) {
    return { entityId: decodedRaw, notFound: null };
  }

  return { view: 'atlas', entityId: null, storyId: null, notFound: raw };
}

interface EntitySearchDoc {
  title: SearchEntry;
  subtitle: SearchEntry;
  summary: SearchEntry;
  full: SearchEntry;
}

export function App() {
  const initialHash = useMemo(() => parseHash(), []);
  const [viewMode, setViewMode] = useState<ViewMode>(initialHash.view ?? 'atlas');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(initialHash.storyId ?? null);
  const [comparePair, setComparePair] = useState<[string, string]>(
    initialHash.comparePair ?? ['maat', 'asha']
  );
  const [guidesSubTab, setGuidesSubTab] = useState<GuidesSubTab>(initialHash.guidesSubTab ?? 'paths');
  const [notFoundHash, setNotFoundHash] = useState<string | null>(initialHash.notFound ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTradition, setSelectedTradition] = useState<TraditionId | 'all'>('all');
  const [selectedKind, setSelectedKind] = useState<EntityKind | 'all'>('all');
  const [onlyMultiTradition, setOnlyMultiTradition] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showAboutChehr, setShowAboutChehr] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [activeEntityId, setActiveEntityId] = useState<string | null>(initialHash.entityId ?? null);
  const mainRef = useRef<HTMLElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMoreMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMoreMenu(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showMoreMenu]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedTradition, selectedKind, onlyMultiTradition, onlyBookmarked]);

  // Keep URL hash in sync for shareable deep links
  useEffect(() => {
    if (notFoundHash) return;
    let nextHash = '';
    if (activeEntityId) {
      nextHash = `#entity/${activeEntityId}`;
    } else if (viewMode === 'stories' && activeStoryId) {
      nextHash = `#story/${activeStoryId}`;
    } else if (viewMode === 'compare') {
      nextHash = `#compare/${comparePair[0]}/${comparePair[1]}`;
    } else if (viewMode === 'guides' && guidesSubTab !== 'paths') {
      nextHash = `#guides/${guidesSubTab}`;
    } else if (viewMode !== 'atlas') {
      nextHash = `#${viewMode}`;
    }
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash || window.location.pathname + window.location.search);
    }
  }, [activeEntityId, viewMode, activeStoryId, comparePair, guidesSubTab, notFoundHash]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      if (parsed.view) setViewMode(parsed.view);
      if (parsed.storyId !== undefined) setActiveStoryId(parsed.storyId);
      if (parsed.comparePair) setComparePair(parsed.comparePair);
      if (parsed.guidesSubTab) setGuidesSubTab(parsed.guidesSubTab);
      setActiveEntityId(parsed.entityId ?? null);
      setNotFoundHash(parsed.notFound ?? null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  const activeEntity = useMemo(
    () => ATLAS_ENTITIES.find((e) => e.id === activeEntityId) ?? null,
    [activeEntityId]
  );

  const didMountTrackRef = useRef(false);

  // Dynamic document.title, meta description & GoatCounter SPA virtual pageviews
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    let trackPath = `/#${viewMode}`;
    let trackTitle = document.title;

    if (activeEntity) {
      trackTitle = `${activeEntity.title} | چِهر`;
      trackPath = `/entity/${activeEntity.id}`;
      document.title = trackTitle;
      if (metaDesc) metaDesc.setAttribute('content', `${activeEntity.title} — ${activeEntity.summary}`);
    } else {
      const tabMeta = VIEW_TABS.find((t) => t.id === viewMode);
      if (tabMeta) {
        trackTitle = tabMeta.pageTitle;
        document.title = trackTitle;
      }
      if (viewMode === 'stories' && activeStoryId) {
        trackPath = `/story/${activeStoryId}`;
      }
    }

    if (!didMountTrackRef.current) {
      didMountTrackRef.current = true;
      return;
    }
    const gc = (window as unknown as { goatcounter?: { count?: (opts: { path: string; title?: string }) => void } }).goatcounter;
    gc?.count?.({ path: trackPath, title: trackTitle });
  }, [activeEntity, viewMode, activeStoryId]);

  const switchView = (next: ViewMode) => {
    setNotFoundHash(null);
    setViewMode(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }));
  };

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const searchIndex = useMemo(() => {
    const map = new Map<string, EntitySearchDoc>();
    for (const entity of ATLAS_ENTITIES) {
      const lensText = entity.lenses
        .map((l) => {
          const srcs = l.sources.map((s) => `${s.title} ${s.locator}`).join(' ');
          return `${l.label} ${l.role} ${l.epithets.join(' ')} ${l.narrative} ${srcs}`;
        })
        .join(' ');
      const fullHaystack = [
        entity.title,
        entity.subtitle,
        entity.nativeScript,
        entity.era,
        entity.summary,
        entity.etymology,
        entity.crossTraditionNote ?? '',
        lensText,
      ].join(' ');
      map.set(entity.id, {
        title: toSearchEntry(`${entity.title} ${entity.nativeScript}`),
        subtitle: toSearchEntry(entity.subtitle),
        summary: toSearchEntry(`${entity.summary} ${entity.etymology} ${entity.era}`),
        full: toSearchEntry(fullHaystack),
      });
    }
    return map;
  }, []);

  const deferredSearch = useDeferredValue(searchQuery);
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const filteredEntities = useMemo(() => {
    const q = toSearchEntry(deferredSearch);
    const matched: { entity: (typeof ATLAS_ENTITIES)[number]; score: number }[] = [];

    for (const entity of ATLAS_ENTITIES) {
      if (selectedTradition !== 'all' && !entity.traditions.includes(selectedTradition)) continue;
      if (selectedKind !== 'all' && entity.kind !== selectedKind) continue;
      if (onlyMultiTradition && entity.traditions.length < 2) continue;
      if (onlyBookmarked && !bookmarkSet.has(entity.id)) continue;

      if (!q.key) {
        matched.push({ entity, score: 0 });
        continue;
      }

      const doc = searchIndex.get(entity.id);
      if (!doc || !matchesSearchEntry(doc.full, q)) continue;

      let score = 20;
      if (doc.title.key === q.key || doc.title.compactKey === q.compactKey) score = 100;
      else if (doc.title.key.startsWith(q.key)) score = 85;
      else if (matchesSearchEntry(doc.title, q)) score = 70;
      else if (matchesSearchEntry(doc.subtitle, q)) score = 55;
      else if (matchesSearchEntry(doc.summary, q)) score = 40;

      matched.push({ entity, score });
    }

    if (q.key) {
      matched.sort((a, b) => b.score - a.score);
    }
    return matched.map((m) => m.entity);
  }, [deferredSearch, searchIndex, selectedTradition, selectedKind, onlyMultiTradition, onlyBookmarked, bookmarkSet]);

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

  const totalPages = Math.max(1, Math.ceil(filteredEntities.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pagedEntities = filteredEntities.slice(pageStart, pageStart + PAGE_SIZE);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        پرش به محتوای اصلی
      </a>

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
          <nav className="view-tabs" aria-label="بخش‌های اطلس">
            {VIEW_TABS.filter((t) =>
              ['atlas', 'stories', 'guides', 'tree', 'map'].includes(t.id)
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className="view-tab"
                  aria-pressed={viewMode === tab.id}
                  onClick={() => {
                    setShowMoreMenu(false);
                    switchView(tab.id);
                  }}
                  onMouseEnter={tab.prefetch}
                  onFocus={tab.prefetch}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="more-tabs-wrap" ref={moreMenuRef}>
            <button
              type="button"
              className="btn"
              aria-expanded={showMoreMenu}
              aria-pressed={
                showMoreMenu ||
                ['compare', 'graph', 'quiz', 'calendar', 'questions'].includes(viewMode)
              }
              onClick={() => setShowMoreMenu((v) => !v)}
            >
              بیشتر
              <ChevronDown size={14} />
            </button>
            {showMoreMenu && (
              <div className="more-tabs-menu" role="menu">
                {VIEW_TABS.filter((t) =>
                  ['compare', 'graph', 'quiz', 'calendar', 'questions'].includes(t.id)
                ).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="menuitem"
                      className="more-tab-item"
                      aria-pressed={viewMode === tab.id}
                      onClick={() => {
                        setShowMoreMenu(false);
                        switchView(tab.id);
                      }}
                      onMouseEnter={tab.prefetch}
                      onFocus={tab.prefetch}
                    >
                      <Icon size={15} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}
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

      {notFoundHash && (
        <div className="not-found-banner" role="alert">
          <span>
            نشانی <code>#{notFoundHash}</code> در اطلس چِهر پیدا نشد.
          </span>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setNotFoundHash(null);
              switchView('atlas');
            }}
          >
            بازگشت به خانه‌ی اطلس
          </button>
        </div>
      )}

      {viewMode === 'atlas' && (
        <>
          <section className="hero-intro">
            <div className="hero-copy">
              <h2>اطلس تعاملی اساطیر ایران، مصر، یونان و نورس</h2>
              <p>
                روی هر کارت کلیک کنید تا <strong>خلاصه‌ی ساده</strong>، <strong>ریشه‌شناسی</strong>، روایت‌های
                متفاوت در سنت‌های تاریخی و <strong>پیوندهای مفهومی</strong> آن را ببینید.
              </p>
              <div className="quick-paths-bar">
                <button
                  type="button"
                  className="chip"
                  aria-expanded={showAboutChehr}
                  aria-pressed={showAboutChehr}
                  onClick={() => setShowAboutChehr((v) => !v)}
                >
                  چِهر چیست و چرا ساخته شد؟
                </button>
                <button
                  type="button"
                  className="chip"
                  onClick={() => switchView('guides')}
                >
                  تازه‌واردید؟ از کجا شروع کنم؟
                </button>
              </div>
            </div>

            <div className="hero-stats" aria-label="آمار اطلس">
              <div className="stat-pill">
                <strong>{toFaDigits(ATLAS_ENTITIES.length)}</strong>
                <span>جُستار مستند</span>
              </div>
              <div className="stat-pill">
                <strong>{toFaDigits(STORY_COUNT)}</strong>
                <span>داستان کامل</span>
              </div>
              <div className="stat-pill">
                <strong>{toFaDigits(totalLenses)}</strong>
                <span>لنز و روایت</span>
              </div>
              <div className="stat-pill">
                <strong>{toFaDigits(totalRelations)}</strong>
                <span>پیوند مفهومی</span>
              </div>
            </div>
          </section>

          {showAboutChehr && (
            <section className="about-chehr-panel" aria-label="درباره‌ی چِهر">
              <div className="about-chehr-grid">
                <div>
                  <h3>چِهر (čiθra) چیست؟</h3>
                  <p>
                    واژه‌ی اوستایی-پهلوی <strong>«چِهر»</strong> به معنای <em>خاستگاه، گوهر و تبار</em> است.
                    چِهر یک اطلس باز و مستند برای شناخت اساطیر و اندیشه‌ی چهار سنت بزرگ جهان باستان (ایران و شاهنامه،
                    مصر، یونان و نورس) است — بدون افسانه‌سراییِ بی‌پشتوانه و با ارجاع مستقیم به متون اصیل.
                  </p>
                </div>
                <div>
                  <h3>چرا ساخته شد؟</h3>
                  <p>
                    محتوای فارسی درباره اساطیر معمولاً یا بیش‌ازحد پراکنده و بی‌منبع است، یا آن‌قدر تخصصی که
                    خواننده‌ی تازه را خسته می‌کند. هدف چِهر این است که هر جُستار را هم با <strong>خلاصه‌ی ساده</strong>
                    و هم با <strong>لایهٔ پژوهشی و پیوندهای میان‌فرهنگی</strong> در یک جا کنار هم بگذارد.
                  </p>
                </div>
              </div>
            </section>
          )}
        </>
      )}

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
                placeholder="جست‌وجو در نام، ریشه، دوره، متن یا منبع (مثلاً: میترا، بندهش، آناهیتا، فرّه...)"
                aria-label="جست‌وجو در جُستارها"
              />
            </div>

            <button
              type="button"
              className="chip"
              aria-expanded={showAdvancedFilters}
              aria-pressed={showAdvancedFilters || selectedKind !== 'all' || onlyMultiTradition || onlyBookmarked}
              onClick={() => setShowAdvancedFilters((v) => !v)}
            >
              <SlidersHorizontal size={14} />
              فیلترهای بیشتر
              {(selectedKind !== 'all' || onlyMultiTradition || onlyBookmarked) && ' •'}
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

          {showAdvancedFilters && (
            <div className="advanced-filters-panel">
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
              <div className="chip-row">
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
                  نشانه‌گذاری‌شده‌ها ({toFaDigits(bookmarks.length)})
                </button>
              </div>
            </div>
          )}

          <div className="results-status" aria-live="polite">
            صفحه {toFaDigits(safePage)} از {toFaDigits(totalPages)} ({toFaDigits(filteredEntities.length)} جُستار)
            {searchQuery.trim() ? ` برای «${searchQuery.trim()}»` : ''}
          </div>
        </section>
      )}

      <main id="main-content" ref={mainRef} tabIndex={-1}>
        <Suspense
          fallback={
            <div className="view-skeleton" role="status" aria-live="polite">
              <div className="skeleton-bar" />
              <div className="skeleton-grid">
                <div className="skeleton-card" />
                <div className="skeleton-card" />
                <div className="skeleton-card" />
              </div>
            </div>
          }
        >
          {viewMode === 'tree' ? (
            <TreeView
              entities={ATLAS_ENTITIES}
              onSelectEntity={(id) => setActiveEntityId(id)}
            />
          ) : viewMode === 'guides' ? (
            <TimelineAndGuidesView
              allEntities={ATLAS_ENTITIES}
              onSelectEntity={(id) => setActiveEntityId(id)}
              initialSubTab={guidesSubTab}
              onSubTabChange={(tab) => setGuidesSubTab(tab)}
            />
          ) : viewMode === 'compare' ? (
            <CompareView
              allEntities={ATLAS_ENTITIES}
              onSelectEntity={(id) => setActiveEntityId(id)}
              initialLeftId={comparePair[0]}
              initialRightId={comparePair[1]}
              onPairChange={(left, right) => setComparePair([left, right])}
            />
          ) : viewMode === 'map' ? (
            <MythMapView
              allEntities={ATLAS_ENTITIES}
              onSelectEntity={(id) => setActiveEntityId(id)}
              onOpenStory={(storyId) => {
                setActiveStoryId(storyId);
                switchView('stories');
              }}
            />
          ) : viewMode === 'quiz' ? (
            <QuizView
              allEntities={ATLAS_ENTITIES}
              onSelectEntity={(id) => setActiveEntityId(id)}
            />
          ) : viewMode === 'calendar' ? (
            <CalendarView
              allEntities={ATLAS_ENTITIES}
              onSelectEntity={(id) => setActiveEntityId(id)}
            />
          ) : viewMode === 'questions' ? (
            <QuestionsView />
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
            <>
              <div className="atlas-grid">
                {pagedEntities.map((entity) => {
                  const primaryTrad = TRADITIONS[entity.traditions[0]];
                  return (
                    <article key={entity.id} className="entity-card entity-card-article">
                      {entity.image ? (
                        <div className="card-media">
                          <img
                            src={entity.image.url}
                            alt=""
                            aria-hidden="true"
                            width={400}
                            height={240}
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="card-media-badge">
                            {ENTITY_KINDS[entity.kind].label}
                          </span>
                        </div>
                      ) : (
                        <div
                          className="card-typo-cover"
                          style={{ ['--card-accent' as string]: primaryTrad.hex }}
                          aria-hidden="true"
                        >
                          <div className="card-typo-emblem">
                            <Emblem kind={entity.emblem} size={38} />
                          </div>
                          <span className="card-media-badge">
                            {ENTITY_KINDS[entity.kind].label}
                          </span>
                        </div>
                      )}

                      <h3 className="entity-title">
                        <button
                          type="button"
                          className="card-title-btn"
                          onClick={() => setActiveEntityId(entity.id)}
                        >
                          {renderRichText(entity.title, searchQuery)}
                        </button>
                      </h3>
                      <span className="entity-native">{entity.nativeScript}</span>
                      <p className="entity-subtitle">
                        {renderRichText(entity.subtitle, searchQuery)}
                      </p>
                      <p className="entity-summary">
                        {renderRichText(entity.summary, searchQuery)}
                      </p>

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
                            {toFaDigits(entity.lenses.length)} روایت
                          </span>
                        )}
                        {bookmarkSet.has(entity.id) && (
                          <Bookmark
                            size={14}
                            color="var(--accent-bronze)"
                            fill="var(--accent-bronze)"
                            aria-label="نشانه‌گذاری‌شده"
                          />
                        )}
                        <span className="card-read-more" aria-hidden="true">
                          ادامه مطلب
                          <ArrowLeft size={13} />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <nav className="pagination-bar" aria-label="صفحه‌بندی جُستارها">
                  <button
                    type="button"
                    className="btn"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    صفحه قبل
                  </button>
                  <span className="pagination-info">
                    صفحه <strong>{toFaDigits(safePage)}</strong> از{' '}
                    <strong>{toFaDigits(totalPages)}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    صفحه بعد
                  </button>
                </nav>
              )}
            </>
          ) : (
            <ConstellationGraph
              entities={filteredEntities}
              onSelectEntity={(id) => setActiveEntityId(id)}
            />
          )}
        </Suspense>
      </main>

      {activeEntity && (
        <Suspense fallback={null}>
          <EntityDialog
            entity={activeEntity}
            allEntities={ATLAS_ENTITIES}
            isBookmarked={bookmarks.includes(activeEntity.id)}
            onToggleBookmark={() => toggleBookmark(activeEntity.id)}
            onClose={() => setActiveEntityId(null)}
            onSelectEntity={(id) => setActiveEntityId(id)}
            onOpenStory={(storyId) => {
              setActiveEntityId(null);
              setActiveStoryId(storyId);
              switchView('stories');
            }}
          />
        </Suspense>
      )}

      <footer className="site-footer">
        <span>
          چِهر (Chehr) — پروژه‌ی متن‌باز و پژوهشی • داده‌ها مبتنی بر منابع نخستین و دانشنامه‌های معتبر
        </span>
        <div className="footer-links">
          <a
            href="https://github.com/Mahbodbe/chehr/issues/new?labels=correction"
            target="_blank"
            rel="noopener noreferrer"
          >
            گزارش خطا / اصلاح منبع
          </a>
          <span>•</span>
          <a
            href="https://github.com/Mahbodbe/chehr/issues/new?labels=new-entry"
            target="_blank"
            rel="noopener noreferrer"
          >
            پیشنهاد جُستار جدید
          </a>
          <span>•</span>
          <a
            href="https://github.com/Mahbodbe/chehr"
            target="_blank"
            rel="noopener noreferrer"
          >
            مخزن گیتهاب
          </a>
        </div>
      </footer>
    </div>
  );
}
