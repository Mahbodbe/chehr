import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpenText, HelpCircle, LayoutGrid, Search, X } from 'lucide-react';
import { ATLAS_STORIES } from '../data/stories';
import { CONCEPT_GUIDES } from '../data/guides';
import { ENTITY_KINDS, TRADITIONS } from '../data/taxonomy';
import type { AtlasEntity } from '../types/atlas';
import { toFaDigits } from '../utils/formatText';
import { matchesSearchEntry, toSearchEntry, type SearchEntry } from '../utils/search';

type SearchScope = 'all' | 'entity' | 'story' | 'guide';

interface SearchResultItem {
  kind: 'entity' | 'story' | 'guide';
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accent?: string;
  score: number;
}

interface GlobalSearchModalProps {
  entities: AtlasEntity[];
  onClose: () => void;
  onSelectEntity: (id: string) => void;
  onSelectStory: (id: string) => void;
  onSelectGuide: (id: string) => void;
}

const FEATURED_ENTITY_IDS = ['ahura-mazda', 'mithra', 'rostam', 'zeus', 'odin', 'osiris'];
const FEATURED_STORY_IDS = ['haft-khan-rostam', 'arash-the-archer', 'ragnarok-full-story'];
const FEATURED_GUIDE_IDS = ['amesha-vs-yazata', 'daeva-inversion'];

export function GlobalSearchModal({
  entities,
  onClose,
  onSelectEntity,
  onSelectStory,
  onSelectGuide,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const indexedEntities = useMemo(
    () =>
      entities.map((e) => {
        const primaryTradition = e.traditions[0];
        const trad = primaryTradition ? TRADITIONS[primaryTradition] : undefined;
        const kindLabel = ENTITY_KINDS[e.kind] ?? '';
        return {
          entity: e,
          tradLabel: trad?.shortLabel ?? trad?.label ?? '',
          accent: trad?.colorVar,
          titleEntry: toSearchEntry(`${e.title} ${e.nativeScript ?? ''}`),
          subEntry: toSearchEntry(`${e.subtitle} ${e.etymology ?? ''} ${trad?.label ?? ''} ${kindLabel}`),
          bodyEntry: toSearchEntry(e.summary),
        };
      }),
    [entities]
  );

  const indexedStories = useMemo(
    () =>
      ATLAS_STORIES.map((s) => ({
        story: s,
        accent: TRADITIONS[s.traditionId]?.colorVar,
        titleEntry: toSearchEntry(s.title),
        subEntry: toSearchEntry(`${s.subtitle} ${s.category}`),
        bodyEntry: toSearchEntry(s.summary),
      })),
    []
  );

  const indexedGuides = useMemo(
    () =>
      CONCEPT_GUIDES.map((g) => ({
        guide: g,
        titleEntry: toSearchEntry(g.title),
        subEntry: toSearchEntry(g.subtitle),
        bodyEntry: toSearchEntry(g.summary),
      })),
    []
  );

  const results = useMemo<SearchResultItem[]>(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      const quick: SearchResultItem[] = [];
      if (scope === 'all' || scope === 'entity') {
        for (const id of FEATURED_ENTITY_IDS) {
          const item = indexedEntities.find((x) => x.entity.id === id);
          if (item) {
            quick.push({
              kind: 'entity',
              id: item.entity.id,
              title: item.entity.title,
              subtitle: item.entity.subtitle,
              badge: item.tradLabel,
              accent: item.accent,
              score: 100,
            });
          }
        }
      }
      if (scope === 'all' || scope === 'story') {
        for (const id of FEATURED_STORY_IDS) {
          const item = indexedStories.find((x) => x.story.id === id);
          if (item) {
            quick.push({
              kind: 'story',
              id: item.story.id,
              title: item.story.title,
              subtitle: item.story.subtitle,
              badge: `داستان • ${item.story.category}`,
              accent: item.accent,
              score: 90,
            });
          }
        }
      }
      if (scope === 'all' || scope === 'guide') {
        for (const id of FEATURED_GUIDE_IDS) {
          const item = indexedGuides.find((x) => x.guide.id === id);
          if (item) {
            quick.push({
              kind: 'guide',
              id: item.guide.id,
              title: item.guide.title,
              subtitle: item.guide.subtitle,
              badge: 'راهنمای مفهومی',
              score: 80,
            });
          }
        }
      }
      return quick;
    }

    const qEntry = toSearchEntry(trimmed);
    const scoreMatch = (t: SearchEntry, s: SearchEntry, b: SearchEntry): number => {
      if (matchesSearchEntry(t, qEntry)) return 3;
      if (matchesSearchEntry(s, qEntry)) return 2;
      if (matchesSearchEntry(b, qEntry)) return 1;
      return 0;
    };

    const hits: SearchResultItem[] = [];

    if (scope === 'all' || scope === 'entity') {
      for (const item of indexedEntities) {
        const sc = scoreMatch(item.titleEntry, item.subEntry, item.bodyEntry);
        if (sc > 0) {
          hits.push({
            kind: 'entity',
            id: item.entity.id,
            title: item.entity.title,
            subtitle: item.entity.subtitle,
            badge: item.tradLabel,
            accent: item.accent,
            score: sc * 10 + 3,
          });
        }
      }
    }

    if (scope === 'all' || scope === 'story') {
      for (const item of indexedStories) {
        const sc = scoreMatch(item.titleEntry, item.subEntry, item.bodyEntry);
        if (sc > 0) {
          hits.push({
            kind: 'story',
            id: item.story.id,
            title: item.story.title,
            subtitle: item.story.subtitle,
            badge: `داستان • ${item.story.category}`,
            accent: item.accent,
            score: sc * 10 + 2,
          });
        }
      }
    }

    if (scope === 'all' || scope === 'guide') {
      for (const item of indexedGuides) {
        const sc = scoreMatch(item.titleEntry, item.subEntry, item.bodyEntry);
        if (sc > 0) {
          hits.push({
            kind: 'guide',
            id: item.guide.id,
            title: item.guide.title,
            subtitle: item.guide.subtitle,
            badge: 'راهنمای مفهومی',
            score: sc * 10 + 1,
          });
        }
      }
    }

    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, 36);
  }, [query, scope, indexedEntities, indexedStories, indexedGuides]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scope]);

  const handleChoose = (item: SearchResultItem) => {
    if (item.kind === 'entity') onSelectEntity(item.id);
    else if (item.kind === 'story') onSelectStory(item.id);
    else onSelectGuide(item.id);
    onClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleChoose(results[activeIndex]);
    }
  };

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  return (
    <div
      className="global-search-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="global-search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="جستجوی سراسری در چِهر"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="global-search-head">
          <Search size={18} className="global-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="global-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="جستجوی سریع در ۲۸۹ جُستار، ۴۴ داستان و راهنماها (مثلاً: تیشتر، هفت‌خوان، اَشَه...)"
            aria-label="عبارت جستجوی سراسری"
          />
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="بستن جستجو"
            title="بستن (Esc)"
          >
            <X size={16} />
          </button>
        </div>

        <div className="global-search-scopes" role="tablist" aria-label="فیلتر نوع نتیجه">
          {(
            [
              { id: 'all', label: 'همه' },
              { id: 'entity', label: `جُستارها (${toFaDigits(entities.length)})` },
              { id: 'story', label: `داستان‌ها (${toFaDigits(ATLAS_STORIES.length)})` },
              { id: 'guide', label: `راهنماها (${toFaDigits(CONCEPT_GUIDES.length)})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={scope === tab.id}
              className={`chip${scope === tab.id ? ' is-active' : ''}`}
              aria-pressed={scope === tab.id}
              onClick={() => setScope(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="global-search-list" ref={listRef} role="listbox" aria-label="نتایج جستجو">
          {!query.trim() && (
            <div className="global-search-section-label">پیشنهادهای پرمخاطب</div>
          )}

          {results.length === 0 ? (
            <div className="global-search-empty">
              نتیجه‌ای برای «{query.trim()}» پیدا نشد. املای دیگر یا نام لاتین را هم می‌توانید امتحان کنید.
            </div>
          ) : (
            results.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  data-active={isActive ? 'true' : undefined}
                  className={`global-search-item${isActive ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleChoose(item)}
                >
                  <span className="global-search-item-icon" aria-hidden="true">
                    {item.kind === 'entity' ? (
                      <LayoutGrid size={16} />
                    ) : item.kind === 'story' ? (
                      <BookOpenText size={16} />
                    ) : (
                      <HelpCircle size={16} />
                    )}
                  </span>
                  <span className="global-search-item-copy">
                    <strong>{item.title}</strong>
                    <small>{item.subtitle}</small>
                  </span>
                  <span className="global-search-badge">
                    {item.accent && (
                      <span
                        className="trad-dot"
                        style={{ backgroundColor: item.accent, width: 7, height: 7 }}
                      />
                    )}
                    {item.badge}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="global-search-foot">
          <span>حرکت: ↑ ↓</span>
          <span>باز کردن: Enter</span>
          <span>بستن: Esc</span>
        </div>
      </div>
    </div>
  );
}
