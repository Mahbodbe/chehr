import type { ReactNode } from 'react';

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** Convert Latin digits in numbers or strings to Persian digits consistently. */
export function toFaDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

function buildFlexibleRegex(query: string): RegExp {
  const normalized = query
    .trim()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\s]+/g, ' ');
  let pattern = '';
  for (const ch of normalized) {
    if (ch === ' ') {
      pattern += '[\\s\\u200c]*';
    } else if (ch === 'ی') {
      pattern += '[یي]';
    } else if (ch === 'ک') {
      pattern += '[کك]';
    } else if (ch === 'ا' || ch === 'آ') {
      pattern += '[اآأإ]';
    } else {
      pattern += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(`(${pattern})`, 'gi');
}

/**
 * Safely render inline **bold** emphasis as <strong> elements without innerHTML.
 * Optionally highlights a plain search query inside text segments (Persian/Arabic normalized).
 */
export function renderRichText(text: string, highlightQuery?: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  const q = highlightQuery?.trim();
  const re = q && q.length >= 2 ? buildFlexibleRegex(q) : null;

  const renderSegment = (seg: string, keyPrefix: string): ReactNode => {
    if (!re) return seg;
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
