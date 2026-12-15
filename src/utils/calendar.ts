export interface PersianDateParts {
  jy: number;
  jm: number;
  jd: number;
}

export function getPersianParts(date: Date): PersianDateParts {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);
  const jy = Number(parts.find((p) => p.type === 'year')?.value ?? 1405);
  const jm = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
  const jd = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
  return { jy, jm, jd };
}

export function jalaliToDoy(jm: number, jd: number): number {
  return jm <= 6 ? (jm - 1) * 31 + jd : 186 + (jm - 7) * 30 + jd;
}

export function findNowruzDate(jy: number): Date {
  const approxYear = jy + 621;
  for (let day = 19; day <= 23; day++) {
    const d = new Date(Date.UTC(approxYear, 2, day, 12, 0, 0));
    const p = getPersianParts(d);
    if (p.jy === jy && p.jm === 1 && p.jd === 1) return d;
  }
  return new Date(Date.UTC(approxYear, 2, 21, 12, 0, 0));
}

export function isJalaliLeap(jy: number): boolean {
  const d1 = findNowruzDate(jy);
  const d2 = findNowruzDate(jy + 1);
  return Math.round((d2.getTime() - d1.getTime()) / 86400000) === 366;
}

export function yearLengthJalali(jy: number): 365 | 366 {
  return isJalaliLeap(jy) ? 366 : 365;
}

export function maxSolarDays(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeap(jy) ? 30 : 29;
}

export function jalaliToDate(jy: number, jm: number, jd: number): Date {
  const nowruz = findNowruzDate(jy);
  const doy = jalaliToDoy(jm, jd);
  return new Date(nowruz.getTime() + (doy - 1) * 86400000);
}

/**
 * Days remaining from (jy, todayDoy) until a festival at targetDoy,
 * accounting for Jalali leap years (365 vs 366 days).
 */
export function daysUntilFestival(jy: number, todayDoy: number, targetDoy: number): number {
  if (targetDoy >= todayDoy) return targetDoy - todayDoy;
  return yearLengthJalali(jy) - todayDoy + targetDoy;
}
