import test from 'node:test';
import assert from 'node:assert/strict';

// Lightweight ESM test suite for core pure utilities (search + calendar).
// Run via: node --experimental-strip-types scripts/run-tests.mjs
import { normalizeSearch, toSearchEntry, matchesSearchEntry } from '../src/utils/search.ts';
import {
  jalaliToDoy,
  isJalaliLeap,
  maxSolarDays,
  daysUntilFestival,
  getPersianParts,
  jalaliToDate,
} from '../src/utils/calendar.ts';
import { parseHashString, safeDecode } from '../src/utils/hashRouter.ts';

test('search: normalizes Arabic/Persian Yeh, Kaf, Alef, diacritics, and ZWNJ', () => {
  assert.equal(normalizeSearch('آناهيتا'), normalizeSearch('اناهیتا'));
  assert.equal(normalizeSearch('میترا كهن'), normalizeSearch('میترا کهن'));
  assert.equal(normalizeSearch('گاه‌شمار'), 'گاه شمار');
  assert.equal(normalizeSearch('۱۲۳'), '123');
});

test('search: matches both spaced and compact ZWNJ variants', () => {
  const entry = toSearchEntry('اهورامزدا — آفریدگار کیهان');
  assert.equal(matchesSearchEntry(entry, toSearchEntry('اهورا مزدا')), true);
  assert.equal(matchesSearchEntry(entry, toSearchEntry('اهورامزدا')), true);
  assert.equal(matchesSearchEntry(entry, toSearchEntry('زئوس')), false);
});

test('calendar: Jalali day-of-year calculation for Nowruz, Tirgan, Panjeh', () => {
  assert.equal(jalaliToDoy(1, 1), 1);
  assert.equal(jalaliToDoy(4, 10), 103); // 10 Tir = Tirgan
  assert.equal(jalaliToDoy(12, 29), 365);
  assert.equal(jalaliToDoy(12, 30), 366);
});

test('calendar: Jalali leap years (1403 leap, 1404 & 1405 common)', () => {
  assert.equal(isJalaliLeap(1403), true);
  assert.equal(maxSolarDays(1403, 12), 30);
  assert.equal(isJalaliLeap(1404), false);
  assert.equal(maxSolarDays(1404, 12), 29);
  assert.equal(isJalaliLeap(1405), false);
});

test('calendar: daysUntilFestival accounts for leap year 366 vs common 365', () => {
  // From 29 Esfand (doy 365) to Nowruz (doy 1):
  // In common year 1405 (365 days), Nowruz is 1 day away.
  assert.equal(daysUntilFestival(1405, 365, 1), 1);
  // In leap year 1403 (366 days), 29 Esfand to Nowruz is 2 days away (30 Esfand is Avardad).
  assert.equal(daysUntilFestival(1403, 365, 1), 2);
  // Same day festival = 0
  assert.equal(daysUntilFestival(1405, 103, 103), 0);
});

test('calendar: jalaliToDate round-trips back to identical Persian parts', () => {
  const d = jalaliToDate(1405, 1, 1);
  const p = getPersianParts(d);
  assert.deepEqual(p, { jy: 1405, jm: 1, jd: 1 });
});

test('hashRouter: parses views, entities, stories, compare pairs, guides, and notFound', () => {
  const valid = new Set(['ahura-mazda', 'maat', 'asha']);
  assert.equal(safeDecode('%E2%80%8C%'), '');
  assert.deepEqual(parseHashString('', valid), { view: 'atlas', entityId: null, storyId: null, notFound: null });
  assert.deepEqual(parseHashString('#entity/ahura-mazda', valid), { entityId: 'ahura-mazda', notFound: null });
  assert.deepEqual(parseHashString('#entity/unknown', valid), { view: 'atlas', entityId: null, notFound: 'entity/unknown' });
  assert.deepEqual(parseHashString('#story/rostam-sohrab', valid), { view: 'stories', storyId: 'rostam-sohrab', entityId: null, notFound: null });
  assert.deepEqual(parseHashString('#compare/maat/asha', valid), { view: 'compare', comparePair: ['maat', 'asha'], entityId: null, storyId: null, notFound: null });
  assert.deepEqual(parseHashString('#guides/timeline-iran', valid), { view: 'guides', guidesSubTab: 'timeline-iran', entityId: null, storyId: null, notFound: null });
});
