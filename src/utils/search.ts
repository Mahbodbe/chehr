const CHAR_MAP: Record<string, string> = {
  'ي': 'ی',
  'ى': 'ی',
  'ئ': 'ی',
  'ك': 'ک',
  'أ': 'ا',
  'إ': 'ا',
  'آ': 'ا',
  'ٱ': 'ا',
  'ؤ': 'و',
  'ة': 'ه',
  'ۀ': 'ه',
};

// Harakat, hamza above (هٔ), superscript alef, and tatweel/kashida
const DIACRITICS_RE = /[\u064B-\u065F\u0670\u0640]/g;
const FOLD_RE = /[يىئكأإآٱؤةۀ۰-۹٠-٩]/g;

function foldChar(ch: string): string {
  const code = ch.charCodeAt(0);
  if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0); // Persian ۰-۹
  if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660); // Arabic-Indic ٠-٩
  return CHAR_MAP[ch] ?? ch;
}

export interface SearchEntry {
  key: string;
  compactKey: string;
}

export function normalizeSearch(input: string): string {
  return input
    .normalize('NFKC')
    .replace(DIACRITICS_RE, '')
    .replace(FOLD_RE, foldChar)
    .replace(/عیلام/g, 'ایلام')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function toSearchEntry(input: string): SearchEntry {
  const key = normalizeSearch(input);
  return {
    key,
    compactKey: key.replace(/ /g, ''),
  };
}

export function matchesSearchEntry(entry: SearchEntry, query: SearchEntry): boolean {
  if (!query.key) return true;
  if (entry.key.includes(query.key)) return true;
  return query.compactKey.length > 0 && entry.compactKey.includes(query.compactKey);
}
