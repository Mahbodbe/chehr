export type ViewMode =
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

export type GuidesSubTab =
  | 'paths'
  | 'roadmap'
  | 'guides'
  | 'timeline-iran'
  | 'timeline-norse'
  | 'timeline-greece'
  | 'timeline-egypt';

export const GUIDES_SUBTABS: GuidesSubTab[] = [
  'paths',
  'roadmap',
  'guides',
  'timeline-iran',
  'timeline-norse',
  'timeline-greece',
  'timeline-egypt',
];

export const VIEW_IDS: ViewMode[] = [
  'atlas',
  'tree',
  'stories',
  'guides',
  'compare',
  'graph',
  'map',
  'quiz',
  'calendar',
  'questions',
];

export interface ParsedHash {
  view?: ViewMode;
  entityId?: string | null;
  storyId?: string | null;
  comparePair?: [string, string];
  guidesSubTab?: GuidesSubTab;
  notFound?: string | null;
}

export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
}

export function parseHashString(hash: string, validEntityIds: Set<string>): ParsedHash {
  const raw = hash.replace(/^#\/?/, '').trim();
  if (!raw || raw === 'toggle-goatcounter') {
    return { view: 'atlas', entityId: null, storyId: null, notFound: null };
  }

  if (raw.startsWith('entity/')) {
    const id = safeDecode(raw.slice('entity/'.length));
    if (id && validEntityIds.has(id)) return { entityId: id, notFound: null };
    return { view: 'atlas', entityId: null, notFound: raw };
  }

  if (raw.startsWith('story/')) {
    const id = safeDecode(raw.slice('story/'.length));
    if (id) return { view: 'stories', storyId: id, entityId: null, notFound: null };
    return { view: 'atlas', entityId: null, notFound: raw };
  }

  if (raw.startsWith('compare/')) {
    const parts = raw.slice('compare/'.length).split('/').map(safeDecode);
    if (parts.length === 2 && validEntityIds.has(parts[0]) && validEntityIds.has(parts[1])) {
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

  if (VIEW_IDS.includes(raw as ViewMode)) {
    return { view: raw as ViewMode, storyId: null, entityId: null, notFound: null };
  }

  const decodedRaw = safeDecode(raw);
  if (decodedRaw && validEntityIds.has(decodedRaw)) {
    return { entityId: decodedRaw, notFound: null };
  }

  return { view: 'atlas', entityId: null, storyId: null, notFound: raw };
}

export function getBasePath(pathname: string): string {
  return pathname.startsWith('/chehr/') || pathname === '/chehr' ? '/chehr/' : '/';
}

export function resolveAssetUrl(url: string): string {
  if (!url) return url;
  if (/^(https?:|data:|blob:|\/)/i.test(url)) return url;
  const base = typeof window !== 'undefined' ? getBasePath(window.location.pathname) : '/';
  return `${base}${url.replace(/^\.\//, '')}`;
}

export function parseAppLocation(
  pathname: string,
  hash: string,
  validEntityIds: Set<string>
): ParsedHash {
  if (hash && hash !== '#' && hash !== '#/') {
    return parseHashString(hash, validEntityIds);
  }
  const base = getBasePath(pathname);
  const rel = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\/+/, '');
  const trimmed = rel.replace(/\/+$/, '');
  if (!trimmed || trimmed === 'index.html') {
    return { view: 'atlas', entityId: null, storyId: null, notFound: null };
  }
  return parseHashString(trimmed, validEntityIds);
}
