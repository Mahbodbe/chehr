import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bookmark,
  BookOpenText,
  CalendarDays,
  Clock,
  Compass,
  Dices,
  GitFork,
  LayoutGrid,
  MapPin,
  Menu,
  MessagesSquare,
  Network,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { ATLAS_ENTITY_INDEX } from './data/entityIndex.generated';
import { ENTITY_KINDS, TRADITIONS } from './data/taxonomy';
import type { AtlasEntity, EntityKind, TraditionId } from './types/atlas';
import type { GuidesSubTab } from './components/TimelineAndGuidesView';
import { Emblem } from './components/Emblem';
import { ThemeToggle } from './components/ThemeToggle';
import { matchesSearchEntry, toSearchEntry, type SearchEntry } from './utils/search';
import { renderRichText, toFaDigits } from './utils/formatText';
import { getBasePath, parseAppLocation, resolveAssetUrl, type ViewMode } from './utils/hashRouter';
import { useBookmarks } from './hooks/useBookmarks';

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
const GlobalSearchModal = lazy(() =>
  import('./components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }))
);

const VIEW_TABS: {
  id: ViewMode;
  label: string;
  desc?: string;
  pageTitle: string;
  icon: typeof LayoutGrid;
  prefetch?: () => void;
}[] = [
  { id: 'atlas', label: 'اطلس', desc: '۲۸۹ جُستار مستند و چندسنتی', pageTitle: 'چِهر | اطلس تعاملی اساطیر ایران، مصر، یونان، نورس و گاه‌شمار زرتشتی', icon: LayoutGrid },
  { id: 'tree', label: 'نمودار درختی', desc: 'شجره‌نامه‌ی خدایان و خاندان‌ها', pageTitle: 'نمودار درختی اساطیر | چِهر', icon: GitFork, prefetch: () => void import('./components/TreeView') },
  { id: 'stories', label: 'داستان‌ها', desc: '۴۴ روایت کامل و فصل‌بندی‌شده', pageTitle: 'داستان‌های کامل اساطیری | چِهر', icon: BookOpenText, prefetch: () => void import('./components/StoriesView') },
  { id: 'guides', label: 'خط زمان و مفاهیم', desc: 'درخت تازه‌واردها، خط زمان و راهنماها', pageTitle: 'خط زمان و مفاهیم کلیدی | چِهر', icon: Clock, prefetch: () => void import('./components/TimelineAndGuidesView') },
  { id: 'compare', label: 'مقایسه', desc: 'دو شخصیت یا مفهوم رو کنار هم بذار', pageTitle: 'مقایسه‌ی جُستارها | چِهر', icon: ArrowLeftRight, prefetch: () => void import('./components/CompareView') },
  { id: 'graph', label: 'شبکه‌ی پیوندها', desc: 'ببین کی به کی ربط داره', pageTitle: 'شبکه‌ی پیوندهای اساطیری | چِهر', icon: Network, prefetch: () => void import('./components/ConstellationGraph') },
  { id: 'map', label: 'نقشه', desc: '۶ کانون جغرافیایی جهان باستان', pageTitle: 'نقشه‌ی جغرافیایی اساطیر | چِهر', icon: MapPin, prefetch: () => void import('./components/MythMapView') },
  { id: 'quiz', label: 'آزمون', desc: 'دانش اسطوره‌ایت رو محک بزن', pageTitle: 'آزمون اسطوره‌شناسی | چِهر', icon: Sparkles, prefetch: () => void import('./components/QuizView') },
  { id: 'calendar', label: 'گاه‌شمار', desc: 'تبدیل تاریخ و جشن‌های ایرانی', pageTitle: 'گاه‌شمار زرتشتی و تبدیل تاریخ | چِهر', icon: CalendarDays, prefetch: () => void import('./components/CalendarView') },
  { id: 'questions', label: 'پرسش‌ها', desc: 'سؤال‌های رایج و پاسخ‌های مستند', pageTitle: 'پرسش‌های خوانندگان | چِهر', icon: MessagesSquare, prefetch: () => void import('./components/QuestionsView') },
];

type TraditionFilter = TraditionId | 'all' | 'iran';
const IRAN_TRADITIONS: TraditionId[] = ['iran-ancient', 'shahnameh', 'elam'];

const QUICK_WORLDS: { id: TraditionFilter; name: string; colorVar: string; vibe: string }[] = [
  { id: 'iran', name: 'ایران', colorVar: 'var(--trad-iran)', vibe: 'اوستا، شاهنامه و ایلام — نبرد نور و تاریکی و فرّه' },
  { id: 'egypt', name: 'مصر', colorVar: 'var(--trad-egypt)', vibe: 'ترازوی قلب، دنیای پس از مرگ و خدایان نیل' },
  { id: 'greece-rome', name: 'یونان و روم', colorVar: 'var(--trad-greece)', vibe: 'خدایان المپ، قهرمانان و تراژدی سرنوشت' },
  { id: 'norse', name: 'نورس', colorVar: 'var(--trad-norse)', vibe: 'درخت نُه جهان، اودین، ثور و پایان جهان' },
];

const QUICK_STORIES: { id: string; title: string; world: string }[] = [
  { id: 'arash-the-archer', title: 'آرش کمانگیر و تیرِ مرزگشا', world: 'ایران' },
  { id: 'pandora-box-story', title: 'آتشِ پرومتئوس و کوزه‌ی پاندورا', world: 'یونان' },
  { id: 'story-osiris-myth', title: 'اسطوره‌ی اوزیریس و ایزیس', world: 'مصر' },
  { id: 'ragnarok-full-story', title: 'راگناروک: پایان جهانِ نورس', world: 'نورس' },
];

const QUICK_COMPARISONS: { pair: [string, string]; title: string }[] = [
  { pair: ['rostam', 'heracles'], title: 'رستم و هرکول چه فرقی دارند؟' },
  { pair: ['osiris', 'hades'], title: 'دنیای مردگان در مصر و یونان' },
  { pair: ['asha', 'maat'], title: 'نظمِ جهان در ایران و مصر (اَشَه و ماعت)' },
  { pair: ['zeus', 'odin'], title: 'زئوس و اودین: دو پادشاهِ متفاوت' },
];

const QUICK_TOPICS: { label: string; query?: string; kind?: EntityKind }[] = [
  { label: 'آفرینش جهان', query: 'آفرینش' },
  { label: 'قهرمانان', kind: 'hero' },
  { label: 'اژدها و هیولاها', kind: 'creature' },
  { label: 'دنیای پس از مرگ', query: 'مرگ' },
  { label: 'خیر و شر', query: 'اهریمن' },
];

const STORY_COUNT = 44;
const PAGE_SIZE = 12;
const ATLAS_ENTITIES = ATLAS_ENTITY_INDEX;
const VALID_ENTITY_IDS = new Set(ATLAS_ENTITIES.map((e) => e.id));

const parseHash = () =>
  parseAppLocation(window.location.pathname, window.location.hash, VALID_ENTITY_IDS);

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
  const [selectedTradition, setSelectedTradition] = useState<TraditionFilter>('all');
  const [selectedKind, setSelectedKind] = useState<EntityKind | 'all'>('all');
  const [onlyMultiTradition, setOnlyMultiTradition] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showAboutChehr, setShowAboutChehr] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const { bookmarks, toggleBookmark } = useBookmarks(VALID_ENTITY_IDS);
  const [activeEntityId, setActiveEntityId] = useState<string | null>(initialHash.entityId ?? null);
  const [graphFocusId, setGraphFocusId] = useState<string | null>(null);
  const [fullEntities, setFullEntities] = useState<AtlasEntity[] | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Lazy-load full entity narratives/lenses only when opening a dialog or CompareView
  useEffect(() => {
    if (fullEntities) return;
    if (activeEntityId || viewMode === 'compare') {
      import('./data/entities').then((m) => setFullEntities(m.ATLAS_ENTITIES));
    }
  }, [activeEntityId, viewMode, fullEntities]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const mq = window.matchMedia('(min-width: 861px)');
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    mq.addEventListener('change', onMediaChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener('change', onMediaChange);
    };
  }, [mobileMenuOpen]);

  // Global Ctrl+K / Cmd+K shortcut for quick search
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMobileMenuOpen(false);
        setGlobalSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  // Reset pagination whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedTradition, selectedKind, onlyMultiTradition, onlyBookmarked]);

  // Keep URL in sync using clean History API paths (backward-compatible with #hash links)
  useEffect(() => {
    if (notFoundHash) return;
    const base = getBasePath(window.location.pathname);
    let route = '';
    if (activeEntityId) {
      route = `entity/${activeEntityId}`;
    } else if (viewMode === 'stories' && activeStoryId) {
      route = `story/${activeStoryId}`;
    } else if (viewMode === 'compare') {
      route = `compare/${comparePair[0]}/${comparePair[1]}`;
    } else if (viewMode === 'guides' && guidesSubTab !== 'paths') {
      route = `guides/${guidesSubTab}`;
    } else if (viewMode !== 'atlas') {
      route = viewMode;
    }
    const nextUrl = `${base}${route}${window.location.search}`;
    if (window.location.pathname + window.location.search !== nextUrl || window.location.hash) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [activeEntityId, viewMode, activeStoryId, comparePair, guidesSubTab, notFoundHash]);

  useEffect(() => {
    const onRouteChange = () => {
      const parsed = parseHash();
      if (parsed.view) setViewMode(parsed.view);
      if (parsed.storyId !== undefined) setActiveStoryId(parsed.storyId);
      if (parsed.comparePair) setComparePair(parsed.comparePair);
      if (parsed.guidesSubTab) setGuidesSubTab(parsed.guidesSubTab);
      setActiveEntityId(parsed.entityId ?? null);
      setNotFoundHash(parsed.notFound ?? null);
    };
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  const activeEntity = useMemo(() => {
    if (!activeEntityId) return null;
    const pool = fullEntities ?? ATLAS_ENTITIES;
    return pool.find((e) => e.id === activeEntityId) ?? null;
  }, [activeEntityId, fullEntities]);

  const didMountTrackRef = useRef(false);
  const lastTrackedPathRef = useRef<string | null>(null);
  const lastBaseTrackPathRef = useRef<string | null>(null);

  // Dynamic document.title, meta description & GoatCounter SPA virtual pageviews
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    const base = getBasePath(window.location.pathname);
    let route = '';
    let trackTitle = document.title;

    if (activeEntity) {
      trackTitle = `${activeEntity.title} | چِهر`;
      route = `entity/${activeEntity.id}`;
      document.title = trackTitle;
      if (metaDesc) metaDesc.setAttribute('content', `${activeEntity.title} — ${activeEntity.summary}`);
    } else {
      const tabMeta = VIEW_TABS.find((t) => t.id === viewMode);
      if (tabMeta) {
        trackTitle = tabMeta.pageTitle;
        document.title = trackTitle;
      }
      if (viewMode === 'stories' && activeStoryId) {
        route = `story/${activeStoryId}`;
      } else if (viewMode === 'guides' && guidesSubTab !== 'paths') {
        route = `guides/${guidesSubTab}`;
      } else if (viewMode !== 'atlas') {
        route = viewMode;
      }
    }

    const rawPath = `${base}${route}`;
    const trackPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;

    if (!didMountTrackRef.current) {
      didMountTrackRef.current = true;
      lastTrackedPathRef.current = trackPath;
      if (!activeEntity) {
        lastBaseTrackPathRef.current = trackPath;
      }
      return;
    }

    // Avoid duplicate count when fullEntities finishes lazy-loading for the same entity
    if (trackPath === lastTrackedPathRef.current) {
      return;
    }

    // Avoid recounting the underlying tab when simply closing an entity modal
    if (!activeEntity && trackPath === lastBaseTrackPathRef.current) {
      lastTrackedPathRef.current = trackPath;
      return;
    }

    lastTrackedPathRef.current = trackPath;
    if (!activeEntity) {
      lastBaseTrackPathRef.current = trackPath;
    }

    const gc = (window as unknown as { goatcounter?: { count?: (opts: { path: string; title?: string }) => void } }).goatcounter;
    gc?.count?.({ path: trackPath, title: trackTitle });
  }, [activeEntity, viewMode, activeStoryId, guidesSubTab]);

  const switchView = (next: ViewMode) => {
    setNotFoundHash(null);
    setViewMode(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }));
  };

  const openInGraph = (entityId: string) => {
    setActiveEntityId(null);
    setSearchQuery('');
    setSelectedTradition('all');
    setSelectedKind('all');
    setOnlyMultiTradition(false);
    setOnlyBookmarked(false);
    setGraphFocusId(entityId);
    switchView('graph');
  };

  const handleResetHome = () => {
    setNotFoundHash(null);
    setViewMode('atlas');
    setActiveEntityId(null);
    setActiveStoryId(null);
    setSearchQuery('');
    setSelectedTradition('all');
    setSelectedKind('all');
    setOnlyMultiTradition(false);
    setOnlyBookmarked(false);
    setShowAdvancedFilters(false);
    setShowAboutChehr(false);
    setMobileMenuOpen(false);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      if (selectedTradition === 'iran') {
        if (!entity.traditions.some((t) => IRAN_TRADITIONS.includes(t))) continue;
      } else if (selectedTradition !== 'all' && !entity.traditions.includes(selectedTradition)) {
        continue;
      }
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

      <header className="site-header site-header--two-row">
        <div className="header-top-row">
          <button
            type="button"
            className="brand brand-btn"
            onClick={handleResetHome}
            title="بازگشت به صفحه‌ی نخست چِهر"
          >
            <div className="brand-mark" aria-hidden="true">
              <Compass size={22} color="var(--accent-bronze)" />
            </div>
            <div>
              <h1 className="brand-title">چِهر</h1>
              <p className="brand-sub">اطلس مستند اساطیر، فلسفه و پیوند سنت‌ها</p>
            </div>
          </button>

          <div className="header-utility-actions">
            <button
              type="button"
              className="btn global-search-trigger"
              onClick={() => setGlobalSearchOpen(true)}
              onMouseEnter={() => void import('./components/GlobalSearchModal')}
              aria-label="جستجوی سراسری (Ctrl+K)"
              title="جستجوی سراسری در جُستارها، داستان‌ها و راهنماها (Ctrl+K)"
            >
              <Search size={16} />
              <span className="global-search-trigger-text">جستجو…</span>
              <kbd className="global-search-kbd" dir="ltr">Ctrl K</kbd>
            </button>

            <button
              type="button"
              className="btn btn-icon"
              onClick={handleRandomExplore}
              title="کاوش تصادفی"
              aria-label="کاوش تصادفی"
            >
              <Dices size={17} />
            </button>

            <ThemeToggle />

            <button
              type="button"
              className="btn mobile-menu-trigger"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="باز کردن فهرست بخش‌ها"
              title="فهرست بخش‌ها"
            >
              <Menu size={18} />
              <span className="mobile-menu-trigger-label">فهرست</span>
            </button>
          </div>
        </div>

        <div className="header-nav-row">
          <nav className="view-tabs view-tabs--wide" aria-label="بخش‌های اطلس">
            {VIEW_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className="view-tab"
                  aria-pressed={viewMode === tab.id}
                  onClick={() => switchView(tab.id)}
                  onMouseEnter={tab.prefetch}
                  onFocus={tab.prefetch}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {globalSearchOpen && (
        <Suspense fallback={null}>
          <GlobalSearchModal
            entities={ATLAS_ENTITIES}
            onClose={() => setGlobalSearchOpen(false)}
            onSelectEntity={(id) => setActiveEntityId(id)}
            onSelectStory={(storyId) => {
              setActiveStoryId(storyId);
              switchView('stories');
            }}
            onSelectGuide={(guideId) => {
              setActiveGuideId(guideId);
              setGuidesSubTab('guides');
              switchView('guides');
            }}
          />
        </Suspense>
      )}

      {mobileMenuOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          role="presentation"
        >
          <aside
            id="mobile-nav-drawer"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="فهرست بخش‌های چِهر"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer-head">
              <div className="brand">
                <div className="brand-mark" aria-hidden="true">
                  <Compass size={20} color="var(--accent-bronze)" />
                </div>
                <div>
                  <div className="brand-title" style={{ fontSize: '1.15rem' }}>چِهر</div>
                  <div className="brand-sub">فهرست بخش‌های اطلس</div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-icon"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="بستن فهرست"
                title="بستن"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="mobile-drawer-nav" aria-label="ناوبری موبایل">
              {VIEW_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`mobile-drawer-item${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      switchView(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    onFocus={tab.prefetch}
                  >
                    <span className="mobile-drawer-icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <span className="mobile-drawer-text">
                      <strong>{tab.label}</strong>
                      {tab.desc && <small>{tab.desc}</small>}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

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
                  className="btn btn-primary"
                  onClick={() => {
                    setGuidesSubTab('roadmap');
                    switchView('guides');
                  }}
                >
                  تازه‌واردید؟ از کجا شروع کنم؟
                </button>
                <button
                  type="button"
                  className="btn"
                  aria-expanded={showAboutChehr}
                  aria-pressed={showAboutChehr}
                  onClick={() => setShowAboutChehr((v) => !v)}
                >
                  چِهر چیست و چرا ساخته شد؟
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
                <span>زاویه‌دید سنت‌ها</span>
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

          <section className="start-here-section" aria-label="نقطه‌های شروع سریع">
            <div className="start-here-grid">
              <div className="start-here-card">
                <h3 className="start-here-title">۴ دنیای باستان در ۲ دقیقه</h3>
                <div className="start-here-list">
                  {QUICK_WORLDS.map((w) => {
                    const isSelected =
                      w.id === 'iran'
                        ? selectedTradition === 'iran' ||
                          IRAN_TRADITIONS.includes(selectedTradition as TraditionId)
                        : selectedTradition === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        className="start-here-item"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedTradition(isSelected ? 'all' : w.id);
                          if (!isSelected) {
                            mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }}
                      >
                        <span className="start-here-item-head">
                          <span
                            className="trad-dot"
                            style={{ backgroundColor: w.colorVar }}
                          />
                          <strong>{w.name}</strong>
                        </span>
                        <span className="start-here-item-sub">{w.vibe}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="start-here-card">
                <h3 className="start-here-title">اول داستان بخون، نه دانشنامه</h3>
                <div className="start-here-list">
                  {QUICK_STORIES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className="start-here-item"
                      onClick={() => {
                        setActiveStoryId(st.id);
                        switchView('stories');
                      }}
                    >
                      <span className="start-here-item-head">
                        <strong>{st.title}</strong>
                        <span className="start-here-tag">{st.world}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="start-here-card">
                <h3 className="start-here-title">مقایسه‌های کنجکاوکننده</h3>
                <div className="start-here-list">
                  {QUICK_COMPARISONS.map((cmp) => (
                    <button
                      key={cmp.pair.join('-')}
                      type="button"
                      className="start-here-item"
                      onClick={() => {
                        setComparePair(cmp.pair);
                        switchView('compare');
                      }}
                    >
                      <span className="start-here-item-head">
                        <strong>{cmp.title}</strong>
                        <ArrowLeft size={13} className="start-here-arrow" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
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
                placeholder="جست‌وجو در نام، داستان یا موضوع (مثلاً: رستم، زئوس، آنوبیس، ثور، سیمرغ...)"
                aria-label="جست‌وجو در جُستارها"
              />
            </div>

            <button
              type="button"
              className="chip"
              aria-expanded={showAdvancedFilters}
              aria-pressed={
                showAdvancedFilters ||
                selectedKind !== 'all' ||
                onlyMultiTradition ||
                onlyBookmarked ||
                selectedTradition === 'vedic-india' ||
                selectedTradition === 'philosophy'
              }
              onClick={() => setShowAdvancedFilters((v) => !v)}
            >
              <SlidersHorizontal size={14} />
              فیلترهای بیشتر
              {(selectedKind !== 'all' ||
                onlyMultiTradition ||
                onlyBookmarked ||
                selectedTradition === 'vedic-india' ||
                selectedTradition === 'philosophy') &&
                ' •'}
            </button>
          </div>

          <div className="chip-row">
            <span className="chip-group-label">موضوع‌های پرطرفدار:</span>
            {QUICK_TOPICS.map((topic) => {
              const isActive = topic.kind
                ? selectedKind === topic.kind
                : searchQuery.trim() === topic.query;
              return (
                <button
                  key={topic.label}
                  type="button"
                  className="chip"
                  aria-pressed={isActive}
                  onClick={() => {
                    if (topic.kind) {
                      setSelectedKind(isActive ? 'all' : topic.kind);
                    } else if (topic.query) {
                      setSearchQuery(isActive ? '' : topic.query);
                    }
                  }}
                >
                  {topic.label}
                </button>
              );
            })}
          </div>

          <div className="chip-row">
            <span className="chip-group-label">تمدن و فرهنگ:</span>
            <button
              type="button"
              className="chip"
              aria-pressed={selectedTradition === 'all'}
              onClick={() => setSelectedTradition('all')}
            >
              همه
            </button>
            {QUICK_WORLDS.map((w) => {
              const isSelected =
                w.id === 'iran'
                  ? selectedTradition === 'iran' ||
                    IRAN_TRADITIONS.includes(selectedTradition as TraditionId)
                  : selectedTradition === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  className="chip"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTradition(w.id)}
                >
                  <span className="trad-dot" style={{ backgroundColor: w.colorVar }} />
                  {w.name}
                </button>
              );
            })}
          </div>

          {(selectedTradition === 'iran' ||
            IRAN_TRADITIONS.includes(selectedTradition as TraditionId)) && (
            <div className="chip-row iran-subfilter-row">
              <span className="chip-group-label">لایه‌ی ایران:</span>
              <button
                type="button"
                className="chip"
                aria-pressed={selectedTradition === 'iran'}
                onClick={() => setSelectedTradition('iran')}
              >
                همه‌ی لایه‌های ایران
              </button>
              {IRAN_TRADITIONS.map((id) => {
                const trad = TRADITIONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    aria-pressed={selectedTradition === id}
                    onClick={() => setSelectedTradition(id)}
                  >
                    <span className="trad-dot" style={{ backgroundColor: trad.colorVar }} />
                    {trad.shortLabel}
                  </button>
                );
              })}
            </div>
          )}

          {showAdvancedFilters && (
            <div className="advanced-filters-panel">
              <div className="chip-row">
                <span className="chip-group-label">حوزه‌های مکمل:</span>
                {(['vedic-india', 'philosophy'] as TraditionId[]).map((id) => {
                  const trad = TRADITIONS[id];
                  const isActive = selectedTradition === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="chip"
                      aria-pressed={isActive}
                      onClick={() => setSelectedTradition(isActive ? 'all' : id)}
                    >
                      <span className="trad-dot" style={{ backgroundColor: trad.colorVar }} />
                      {trad.shortLabel}
                    </button>
                  );
                })}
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
              initialGuideId={activeGuideId}
              onSubTabChange={(tab) => setGuidesSubTab(tab)}
            />
          ) : viewMode === 'compare' ? (
            <CompareView
              allEntities={fullEntities ?? ATLAS_ENTITIES}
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
              onComparePair={(left, right) => {
                setComparePair([left, right]);
                switchView('compare');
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
                {pagedEntities.map((entity, idx) => {
                  const primaryTrad = TRADITIONS[entity.traditions[0]];
                  return (
                    <article key={entity.id} className="entity-card entity-card-article">
                      {entity.image ? (
                        <div className="card-media">
                          <img
                            src={resolveAssetUrl(entity.image.url)}
                            alt=""
                            aria-hidden="true"
                            width={400}
                            height={240}
                            loading={idx < 4 ? 'eager' : 'lazy'}
                            fetchPriority={idx < 4 ? 'high' : undefined}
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
                      <p className="entity-summary">
                        {renderRichText(entity.summary, searchQuery)}
                      </p>

                      <div className="entity-card-footer">
                        <div className="lens-pills">
                          {entity.traditions.slice(0, 2).map((tId) => {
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
              initialFocusId={graphFocusId}
              onComparePair={(left, right) => {
                setComparePair([left, right]);
                switchView('compare');
              }}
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
            onOpenInGraph={(id) => openInGraph(id)}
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
