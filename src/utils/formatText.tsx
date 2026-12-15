import type { ReactNode } from 'react';

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** Convert Latin digits in numbers or strings to Persian digits consistently. */
export function toFaDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/**
 * Safely render inline **bold** emphasis as <strong> elements without innerHTML.
 * Optionally highlights a plain search query inside text segments.
 */
export function renderRichText(text: string, highlightQuery?: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  const q = highlightQuery?.trim();

  const renderSegment = (seg: string, keyPrefix: string): ReactNode => {
    if (!q || q.length < 2) return seg;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(${escaped})`, 'gi');
    const chunks = seg.split(re);
    if (chunks.length === 1) return seg;
    return chunks.map((chunk, idx) =>
      idx % 2 === 1 ? (
        <mark key={`${keyPrefix}-m-${idx}`} className="search-mark">
          {chunk}
        </mark>
      ) : (
        chunk
      )
    );
  };

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`b-${idx}`}>{renderSegment(part.slice(2, -2), `b-${idx}`)}</strong>;
    }
    return <span key={`t-${idx}`}>{renderSegment(part, `t-${idx}`)}</span>;
  });
}
