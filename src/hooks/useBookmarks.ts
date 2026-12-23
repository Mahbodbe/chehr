import { useCallback, useState } from 'react';

const BOOKMARKS_KEY = 'chehr-bookmarks';

function loadBookmarks(validIds: Set<string>): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && validIds.has(item));
  } catch {
    return [];
  }
}

export function useBookmarks(validIds: Set<string>) {
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks(validIds));

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id];
      try {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  return { bookmarks, toggleBookmark };
}
