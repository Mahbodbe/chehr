import { useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Flame, Leaf, Sparkles } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';

interface CalendarViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

interface ZoroDayMeta {
  day: number;
  name: string;
  meaning: string;
  isNabor?: boolean;
  entityId?: string;
}

const ZORO_DAYS: ZoroDayMeta[] = [
  { day: 1, name: 'اورمزد', meaning: 'اهورامزدا، سرور دانا', entityId: 'ahura-mazda' },
  { day: 2, name: 'وَهمَن (بهمن)', meaning: 'اندیشه‌ی نیک و نگهبان جانوران سودمند', isNabor: true, entityId: 'vohu-manah' },
  { day: 3, name: 'اردیبهشت', meaning: 'بهترین راستی (اَشَه وهیشتَه)', entityId: 'asha' },
  { day: 4, name: 'شهریور', meaning: 'شهریاری آرمانی', entityId: 'khshathra-vairya' },
  { day: 5, name: 'سپندارمذ', meaning: 'فروتنی و زمینِ بارور', entityId: 'spenta-armaiti' },
  { day: 6, name: 'خرداد', meaning: 'کمال و رسایی', entityId: 'haurvatat-ameretat' },
  { day: 7, name: 'امرداد', meaning: 'بی‌مرگی و جاودانگی', entityId: 'haurvatat-ameretat' },
  { day: 8, name: 'دی‌به‌آذر', meaning: 'آفریدگار (پیش از آذر)', entityId: 'ahura-mazda' },
  { day: 9, name: 'آذر', meaning: 'آتشِ مقدس', entityId: 'atar' },
  { day: 10, name: 'آبان', meaning: 'آب‌های پاک (آناهیتا)', entityId: 'anahita' },
  { day: 11, name: 'خیر (خور)', meaning: 'خورشیدِ تیزاسب', entityId: 'khorshid-mah-drvaspa' },
  { day: 12, name: 'ماه', meaning: 'ماهِ گاوچهر (پالاینده‌ی جانوران)', isNabor: true, entityId: 'khorshid-mah-drvaspa' },
  { day: 13, name: 'تیر', meaning: 'تیشتر (ستاره‌ی شباهنگ و باران)', entityId: 'tishtrya' },
  { day: 14, name: 'گوش', meaning: 'روانِ گاو و پاسدار چارپایان', isNabor: true, entityId: 'khorshid-mah-drvaspa' },
  { day: 15, name: 'دی‌به‌مهر', meaning: 'آفریدگار (پیش از مهر)', entityId: 'ahura-mazda' },
  { day: 16, name: 'مهر', meaning: 'میترا، پیمان و روشنایی', entityId: 'mithra' },
  { day: 17, name: 'سروش', meaning: 'فرمان‌برداری و نگهبان شب', entityId: 'sraosha-rashnu' },
  { day: 18, name: 'رشن', meaning: 'داورِ ترازودار عدالت', entityId: 'sraosha-rashnu' },
  { day: 19, name: 'فروردین', meaning: 'فروشی‌ها (روان‌های نگهبان)', entityId: 'fravashi' },
  { day: 20, name: 'ورَهرام (بهرام)', meaning: 'ایزد پیروزی (ورثرغنه)', entityId: 'verethraghna' },
  { day: 21, name: 'رام', meaning: 'آرامش، شادی و هوای خوش', isNabor: true, entityId: 'ashtad-ram' },
  { day: 22, name: 'باد', meaning: 'وای / بادِ زندگی‌بخش' },
  { day: 23, name: 'دی‌به‌دین', meaning: 'آفریدگار (پیش از دین)', entityId: 'ahura-mazda' },
  { day: 24, name: 'دین', meaning: 'دِئنا، وجدان و بینش درونی', entityId: 'chinvat-bridge' },
  { day: 25, name: 'ارد', meaning: 'اَشی، برکت و پاداشِ نیک' },
  { day: 26, name: 'اشتاد', meaning: 'راستی و همراه رشن', entityId: 'ashtad-ram' },
  { day: 27, name: 'آسمان', meaning: 'طاقِ بلورین سپهر' },
  { day: 28, name: 'زامیاد', meaning: 'ایزدبانوی زمین و فرّه', entityId: 'zam-zamyad' },
  { day: 29, name: 'مانثره‌سپند', meaning: 'کلامِ ورجاوند و مقدس', entityId: 'manthra-spenta' },
  { day: 30, name: 'آنارام', meaning: 'روشناییِ بی‌آغاز و بیکران' },
];

const PANJEH_DAYS = [
  { day: 1, name: 'اَهنود', meaning: 'نخستین گاه از گاهان زرتشت · گهنبار همسپت‌میدیم' },
  { day: 2, name: 'اُشتَود', meaning: 'دومین گاه (خوشبختی) · گهنبار همسپت‌میدیم' },
  { day: 3, name: 'سپنتَمَد', meaning: 'سومین گاه (منشِ پاک) · گهنبار همسپت‌میدیم' },
  { day: 4, name: 'وهوخشتر', meaning: 'چهارمین گاه (شهریاری نیک) · گهنبار همسپت‌میدیم' },
  { day: 5, name: 'وهیشتوایش', meaning: 'پنجمین گاه (بهترین آرزو) · گهنبار همسپت‌میدیم' },
  { day: 6, name: 'آورداد (روز کبیسه)', meaning: 'روز افزوده‌ی سال کبیسه پیش از نوروز' },
];

interface DayEvent {
  day: number;
  label: string;
  kind: 'festival' | 'gahanbar' | 'pilgrimage' | 'commemoration';
}

interface MonthMeta {
  num: number;
  name: string;
  events: DayEvent[];
}

const MONTHS: MonthMeta[] = [
  {
    num: 1,
    name: 'فروردین',
    events: [
      { day: 1, label: 'جشن نوروز (۱ فروردین)', kind: 'festival' },
      { day: 6, label: 'زایش و پیامبری اشو زرتشت اسپنتمان (۶ فروردین)', kind: 'festival' },
      { day: 7, label: 'آغاز زیارت پیر هریشت (۷ تا ۱۱ فروردین)', kind: 'pilgrimage' },
      { day: 19, label: 'جشن فروردینگان / فرودگ (۱۹ فروردین)', kind: 'festival' },
    ],
  },
  {
    num: 2,
    name: 'اردیبهشت',
    events: [
      { day: 3, label: 'جشن اردیبهشتگان (۲ اردیبهشت)', kind: 'festival' },
      { day: 11, label: 'گهنبار چهره‌ی میدیوزرم (۱۰ تا ۱۴ اردیبهشت)', kind: 'gahanbar' },
      { day: 12, label: 'گهنبار میدیوزرم (روز ۲)', kind: 'gahanbar' },
      { day: 13, label: 'گهنبار میدیوزرم (روز ۳)', kind: 'gahanbar' },
      { day: 14, label: 'گهنبار میدیوزرم (روز ۴)', kind: 'gahanbar' },
      { day: 15, label: 'گهنبار میدیوزرم (روز ۵ — آفرینش آسمان)', kind: 'gahanbar' },
    ],
  },
  {
    num: 3,
    name: 'خرداد',
    events: [
      { day: 6, label: 'جشن خردادگان (۴ خرداد)', kind: 'festival' },
      { day: 26, label: 'زیارت پیر ستی‌پیر (۲۴ خرداد) و آغاز پیر سبز چک‌چکو (۲۴–۲۸ خرداد)', kind: 'pilgrimage' },
    ],
  },
  {
    num: 4,
    name: 'تیر',
    events: [
      { day: 1, label: 'پرسه‌ی همگانی (۲۹ خرداد)', kind: 'commemoration' },
      { day: 5, label: 'آغاز زیارت پیر نارستانه (۲ تا ۶ تیر)', kind: 'pilgrimage' },
      { day: 11, label: 'گهنبار چهره‌ی میدیوشهم (۸ تا ۱۲ تیر)', kind: 'gahanbar' },
      { day: 12, label: 'گهنبار میدیوشهم (روز ۲)', kind: 'gahanbar' },
      { day: 13, label: 'جشن تیرگان — آب‌پاشان (۱۰ تیر) · گهنبار میدیوشهم', kind: 'festival' },
      { day: 14, label: 'گهنبار میدیوشهم (روز ۴)', kind: 'gahanbar' },
      { day: 15, label: 'گهنبار میدیوشهم (روز ۵ — آفرینش آب)', kind: 'gahanbar' },
      { day: 16, label: 'آغاز زیارت پیر پارس‌بانو (۱۳ تا ۱۷ تیر)', kind: 'pilgrimage' },
    ],
  },
  {
    num: 5,
    name: 'امرداد',
    events: [
      { day: 7, label: 'جشن امردادگان (۳ امرداد)', kind: 'festival' },
      { day: 16, label: 'آغاز زیارت پیر نارکی (۱۲ تا ۱۶ امرداد)', kind: 'pilgrimage' },
    ],
  },
  {
    num: 6,
    name: 'شهریور',
    events: [
      { day: 4, label: 'جشن شهریورگان — روز مردان و پدران (۳۰ امرداد)', kind: 'festival' },
      { day: 26, label: 'گهنبار چهره‌ی پَیته‌شهیم (۲۱ تا ۲۵ شهریور)', kind: 'gahanbar' },
      { day: 27, label: 'گهنبار پیته‌شهیم (روز ۲)', kind: 'gahanbar' },
      { day: 28, label: 'گهنبار پیته‌شهیم (روز ۳)', kind: 'gahanbar' },
      { day: 29, label: 'گهنبار پیته‌شهیم (روز ۴)', kind: 'gahanbar' },
      { day: 30, label: 'گهنبار پیته‌شهیم (روز ۵ — آفرینش زمین)', kind: 'gahanbar' },
    ],
  },
  {
    num: 7,
    name: 'مهر',
    events: [
      { day: 16, label: 'جشن مهرگان (۱۰ مهر خورشیدی)', kind: 'festival' },
      { day: 26, label: 'گهنبار چهره‌ی اَیاسرَم (۲۰ تا ۲۴ مهر)', kind: 'gahanbar' },
      { day: 27, label: 'گهنبار ایاسرم (روز ۲)', kind: 'gahanbar' },
      { day: 28, label: 'گهنبار ایاسرم (روز ۳)', kind: 'gahanbar' },
      { day: 29, label: 'گهنبار ایاسرم (روز ۴)', kind: 'gahanbar' },
      { day: 30, label: 'گهنبار ایاسرم (روز ۵ — آفرینش گیاه)', kind: 'gahanbar' },
    ],
  },
  {
    num: 8,
    name: 'آبان',
    events: [{ day: 10, label: 'جشن آبانگان (۴ آبان خورشیدی)', kind: 'festival' }],
  },
  {
    num: 9,
    name: 'آذر',
    events: [{ day: 9, label: 'جشن آذرگان (۳ آذر خورشیدی)', kind: 'festival' }],
  },
  {
    num: 10,
    name: 'دی',
    events: [
      { day: 1, label: 'جشن دیگان نخست — اورمزد (۲۵ آذر)', kind: 'festival' },
      { day: 8, label: 'جشن دیگان دوم — دی‌به‌آذر (۲ دی)', kind: 'festival' },
      { day: 11, label: 'درگذشت اشو زرتشت اسپنتمان (۵ دی)', kind: 'commemoration' },
      { day: 15, label: 'جشن دیگان سوم — دی‌به‌مهر (۹ دی)', kind: 'festival' },
      { day: 16, label: 'گهنبار چهره‌ی مِدیارَم (۱۰ تا ۱۴ دی)', kind: 'gahanbar' },
      { day: 17, label: 'گهنبار مدیارم (روز ۲)', kind: 'gahanbar' },
      { day: 18, label: 'گهنبار مدیارم (روز ۳)', kind: 'gahanbar' },
      { day: 19, label: 'گهنبار مدیارم (روز ۴)', kind: 'gahanbar' },
      { day: 20, label: 'گهنبار مدیارم (روز ۵ — آفرینش جانوران)', kind: 'gahanbar' },
      { day: 23, label: 'جشن دیگان چهارم — دی‌به‌دین (۱۷ دی)', kind: 'festival' },
    ],
  },
  {
    num: 11,
    name: 'بهمن',
    events: [
      { day: 2, label: 'جشن بهمنگان (۲۶ دی خورشیدی)', kind: 'festival' },
      { day: 16, label: 'جشن سَده (۱۰ بهمن خورشیدی)', kind: 'festival' },
    ],
  },
  {
    num: 12,
    name: 'اسفند',
    events: [
      { day: 1, label: 'پرسه‌ی همگانی (۲۵ بهمن)', kind: 'commemoration' },
      { day: 5, label: 'جشن اسفندگان — روز بزرگداشت مقام مادر (۲۹ بهمن)', kind: 'festival' },
    ],
  },
];

const GAHANBARS_LIST = [
  { name: '۱. میدیوزرم', creation: 'آفرینش آسمان', zoro: '۱۱ تا ۱۵ اردیبهشت زرتشتی', solar: '۱۰ تا ۱۴ اردیبهشت' },
  { name: '۲. میدیوشهم', creation: 'آفرینش آب', zoro: '۱۱ تا ۱۵ تیر زرتشتی', solar: '۸ تا ۱۲ تیر' },
  { name: '۳. پَیته‌شهیم', creation: 'آفرینش زمین', zoro: '۲۶ تا ۳۰ شهریور زرتشتی', solar: '۲۱ تا ۲۵ شهریور' },
  { name: '۴. اَیاسرَم', creation: 'آفرینش گیاه', zoro: '۲۶ تا ۳۰ مهر زرتشتی', solar: '۲۰ تا ۲۴ مهر' },
  { name: '۵. مِدیارَم', creation: 'آفرینش جانوران', zoro: '۱۶ تا ۲۰ دی زرتشتی', solar: '۱۰ تا ۱۴ دی' },
  { name: '۶. هَمَسپَت‌میدیم', creation: 'آفرینش انسان', zoro: '۵ روز پنجه‌ی وَه (اهنود تا وهیشتوایش)', solar: '۲۵ تا ۲۹ اسفند' },
];

const SOLAR_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'امرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

const MAJOR_FESTIVALS = [
  { name: 'نوروز', doy: 1, entityId: 'event-nowruz-jamshid' },
  { name: 'زایش و پیامبری زرتشت', doy: 6, entityId: 'ahura-mazda' },
  { name: 'گهنبار میدیوزرم', doy: 41, entityId: 'event-gahanbar' },
  { name: 'جشن تیرگان', doy: 103, entityId: 'event-tirgan-arrow' },
  { name: 'جشن مهرگان', doy: 196, entityId: 'event-mehregan' },
  { name: 'دیگان نخست (اورمزد)', doy: 271, entityId: 'zoroastrian-calendar' },
  { name: 'شب یلدا (چله)', doy: 276, entityId: 'event-yalda-mithra' },
  { name: 'گهنبار مدیارم', doy: 286, entityId: 'event-gahanbar' },
  { name: 'جشن سَده', doy: 316, entityId: 'event-sadeh-fire' },
  { name: 'اسفندگان (سپندارمذگان)', doy: 335, entityId: 'spenta-armaiti' },
  { name: 'گهنبار همسپت‌میدیم', doy: 361, entityId: 'event-gahanbar' },
];

function getPersianParts(date: Date): { jy: number; jm: number; jd: number } {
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

function jalaliToDoy(jm: number, jd: number): number {
  return jm <= 6 ? (jm - 1) * 31 + jd : 186 + (jm - 7) * 30 + jd;
}

function findNowruzDate(jy: number): Date {
  const approxYear = jy + 621;
  for (let day = 19; day <= 23; day++) {
    const d = new Date(Date.UTC(approxYear, 2, day, 12, 0, 0));
    const p = getPersianParts(d);
    if (p.jy === jy && p.jm === 1 && p.jd === 1) return d;
  }
  return new Date(Date.UTC(approxYear, 2, 21, 12, 0, 0));
}

function isJalaliLeap(jy: number): boolean {
  const d1 = findNowruzDate(jy);
  const d2 = findNowruzDate(jy + 1);
  return Math.round((d2.getTime() - d1.getTime()) / 86400000) === 366;
}

function maxSolarDays(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeap(jy) ? 30 : 29;
}

function jalaliToDate(jy: number, jm: number, jd: number): Date {
  const nowruz = findNowruzDate(jy);
  const doy = jalaliToDoy(jm, jd);
  return new Date(nowruz.getTime() + (doy - 1) * 86400000);
}

function doyToZoro(doy: number) {
  if (doy <= 360) {
    const zm = Math.floor((doy - 1) / 30) + 1;
    const zd = ((doy - 1) % 30) + 1;
    return { isPanjeh: false, zm, zd, dayMeta: ZORO_DAYS[zd - 1], monthName: MONTHS[zm - 1].name };
  }
  const pd = Math.min(doy - 360, 6);
  const p = PANJEH_DAYS[pd - 1];
  return {
    isPanjeh: true,
    zm: 13,
    zd: pd,
    dayMeta: {
      day: pd,
      name: p.name,
      meaning: p.meaning,
      isNabor: false,
      entityId: 'event-gahanbar' as string | undefined,
    },
    monthName: 'پنجه‌ی وَه (گهنبار همسپت‌میدیم)',
  };
}

export function CalendarView({ allEntities, onSelectEntity }: CalendarViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayPersian = useMemo(() => getPersianParts(today), [today]);

  const [solarYear, setSolarYear] = useState<number>(todayPersian.jy);
  const [solarMonth, setSolarMonth] = useState<number>(todayPersian.jm);
  const [solarDay, setSolarDay] = useState<number>(todayPersian.jd);

  const clampedDay = Math.min(solarDay, maxSolarDays(solarYear, solarMonth));
  const selectedDate = useMemo(
    () => jalaliToDate(solarYear, solarMonth, clampedDay),
    [solarYear, solarMonth, clampedDay]
  );

  const info = useMemo(() => {
    const jy = solarYear;
    const jm = solarMonth;
    const jd = clampedDay;
    const doy = jalaliToDoy(jm, jd);
    const zoro = doyToZoro(doy);
    const zoroYear = jy + 2359;
    const gregLabel = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    }).format(selectedDate);
    const solarLabel = `${jd.toLocaleString('fa-IR')} ${SOLAR_MONTH_NAMES[jm - 1]} ${jy.toLocaleString('fa-IR')}`;
    const selectedEvent =
      !zoro.isPanjeh ? MONTHS[zoro.zm - 1].events.find((e) => e.day === zoro.zd) : undefined;
    return { jy, jm, jd, doy, zoro, zoroYear, gregLabel, solarLabel, selectedEvent };
  }, [solarYear, solarMonth, clampedDay, selectedDate]);

  const [viewMonth, setViewMonth] = useState<number>(() => info.zoro.zm);

  const nextFestival = useMemo(() => {
    const { jm, jd } = getPersianParts(today);
    const todayDoy = jalaliToDoy(jm, jd);
    const sorted = MAJOR_FESTIVALS.map((f) => ({
      ...f,
      diff: f.doy >= todayDoy ? f.doy - todayDoy : 365 - todayDoy + f.doy,
    })).sort((a, b) => a.diff - b.diff);
    return sorted[0];
  }, [today]);

  const monthCells = useMemo(() => {
    const nowruz = findNowruzDate(info.jy);
    const leap = isJalaliLeap(info.jy);
    const isPanjeh = viewMonth === 13;
    const count = isPanjeh ? (leap ? 6 : 5) : 30;
    const startDoy = isPanjeh ? 361 : (viewMonth - 1) * 30 + 1;
    const monthMeta = !isPanjeh ? MONTHS[viewMonth - 1] : null;

    return Array.from({ length: count }, (_, idx) => {
      const doy = startDoy + idx;
      const gDate = new Date(nowruz.getTime() + (doy - 1) * 86400000);
      const { jm, jd } = getPersianParts(gDate);
      const gShort = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(gDate);
      const dayNum = idx + 1;
      const meta: ZoroDayMeta = isPanjeh
        ? { day: dayNum, name: PANJEH_DAYS[idx].name, meaning: PANJEH_DAYS[idx].meaning, entityId: 'event-gahanbar' }
        : ZORO_DAYS[idx];
      const isSelectedDay = info.zoro.zm === viewMonth && info.zoro.zd === dayNum;
      const ev = monthMeta?.events.find((e) => e.day === dayNum);
      return {
        dayNum,
        meta,
        solarText: `${jd.toLocaleString('fa-IR')} ${SOLAR_MONTH_NAMES[jm - 1]}`,
        gregText: gShort,
        isSelectedDay,
        ev,
        isPanjehGahanbar: isPanjeh && dayNum <= 5,
      };
    });
  }, [info.jy, info.zoro.zm, info.zoro.zd, viewMonth]);

  const entityMap = useMemo(() => new Map(allEntities.map((e) => [e.id, e])), [allEntities]);
  const selectedEntity = info.zoro.dayMeta.entityId ? entityMap.get(info.zoro.dayMeta.entityId) : undefined;

  return (
    <section className="tree-panel" aria-label="گاه‌شمار زرتشتی، خورشیدی و میلادی">
      <div
        className="tree-header"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <strong style={{ fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <CalendarDays size={18} color="var(--accent-bronze)" />
            گاه‌شمار زرتشتی ↔ خورشیدی رسمی ↔ میلادی
          </strong>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            بر پایه‌ی تقویم رسمی زرتشتیان ایران: ۳۰ روز ماه، ۴ روز نَبُر، ۶ گهنبار پنج‌روزه، جشن‌های ماهانه و تبدیل تاریخ خورشیدی
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>تبدیل تاریخ خورشیدی:</span>
          <select
            aria-label="روز خورشیدی"
            className="graph-select"
            style={{ width: 'auto', minWidth: 68, padding: '6px 8px' }}
            value={clampedDay}
            onChange={(e) => {
              const d = Number(e.target.value);
              setSolarDay(d);
              setViewMonth(doyToZoro(jalaliToDoy(solarMonth, d)).zm);
            }}
          >
            {Array.from({ length: maxSolarDays(solarYear, solarMonth) }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d.toLocaleString('fa-IR')}
              </option>
            ))}
          </select>
          <select
            aria-label="ماه خورشیدی"
            className="graph-select"
            style={{ width: 'auto', minWidth: 102, padding: '6px 8px' }}
            value={solarMonth}
            onChange={(e) => {
              const m = Number(e.target.value);
              const d = Math.min(solarDay, maxSolarDays(solarYear, m));
              setSolarMonth(m);
              setSolarDay(d);
              setViewMonth(doyToZoro(jalaliToDoy(m, d)).zm);
            }}
          >
            {SOLAR_MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
          <input
            aria-label="سال خورشیدی"
            type="number"
            min={1300}
            max={1450}
            value={solarYear}
            onChange={(e) => {
              const y = Number(e.target.value);
              if (y >= 1300 && y <= 1450) setSolarYear(y);
            }}
            style={{
              width: 78,
              padding: '6px 8px',
              borderRadius: 8,
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
              fontFamily: 'inherit',
              fontSize: '0.86rem',
              textAlign: 'center',
            }}
          />
          <button
            type="button"
            className="chip"
            onClick={() => {
              setSolarYear(todayPersian.jy);
              setSolarMonth(todayPersian.jm);
              setSolarDay(todayPersian.jd);
              setViewMonth(doyToZoro(jalaliToDoy(todayPersian.jm, todayPersian.jd)).zm);
            }}
          >
            امروز
          </button>
        </div>
      </div>

      {/* Selected Day / Today Highlight Card */}
      <div
        className="compare-grid"
        style={{ marginBottom: 18, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}
      >
        <div className="compare-col" style={{ margin: 0, borderColor: 'var(--accent-bronze)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--accent-bronze)', fontWeight: 700 }}>
              گاه‌شماری زرتشتی · سال {info.zoroYear.toLocaleString('fa-IR')}
            </span>
            {info.zoro.dayMeta.isNabor && (
              <span
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'var(--accent-ochre-soft)',
                  color: 'var(--accent-ochre)',
                }}
              >
                روز نَبُر (پرهیز از گوشت)
              </span>
            )}
          </div>
          <div style={{ fontSize: '1.32rem', fontWeight: 700, marginBottom: 4 }}>
            {info.zoro.dayMeta.name}‌روز از ماه {info.zoro.monthName}
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginBottom: 8 }}>
            روز {info.zoro.zd.toLocaleString('fa-IR')}م — {info.zoro.dayMeta.meaning}
          </div>
          {info.selectedEvent && (
            <div style={{ fontSize: '0.84rem', color: 'var(--accent-ochre)', fontWeight: 600, marginBottom: 10 }}>
              ★ مناسبت این روز: {info.selectedEvent.label}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {selectedEntity && (
              <button
                type="button"
                className="btn"
                onClick={() => onSelectEntity(selectedEntity.id)}
              >
                باز کردن جُستار «{selectedEntity.title}» ←
              </button>
            )}
            <button
              type="button"
              className="chip"
              onClick={() => onSelectEntity('zoroastrian-calendar')}
            >
              راز اختلاف دو تقویم
            </button>
          </div>
        </div>

        <div className="compare-col" style={{ margin: 0 }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 6 }}>
            معادل در دو تقویم دیگر:
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
            خورشیدی رسمی: {info.solarLabel}
          </div>
          <div
            style={{
              fontSize: '0.95rem',
              color: 'var(--ink-muted)',
              fontFamily: 'ui-monospace, monospace',
              direction: 'ltr',
              textAlign: 'right',
              marginBottom: 12,
            }}
          >
            {info.gregLabel}
          </div>
          <div
            className="compare-meta-block"
            style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.84rem' }}>
              <Sparkles size={14} color="var(--accent-bronze)" />
              نزدیک‌ترین مناسبت: <strong>{nextFestival.name}</strong> ({nextFestival.diff === 0 ? 'امروز!' : `${nextFestival.diff.toLocaleString('fa-IR')} روز دیگر`})
            </span>
            <button
              type="button"
              className="chip"
              onClick={() => onSelectEntity(nextFestival.entityId)}
            >
              مشاهده
            </button>
          </div>
        </div>
      </div>

      {/* Month Switcher + Legend */}
      <div className="chip-row" style={{ marginBottom: 10 }}>
        <span className="chip-group-label">ماه زرتشتی:</span>
        {MONTHS.map((m) => (
          <button
            key={m.num}
            type="button"
            className="chip"
            aria-pressed={viewMonth === m.num}
            onClick={() => setViewMonth(m.num)}
          >
            {m.name}
          </button>
        ))}
        <button
          type="button"
          className="chip"
          aria-pressed={viewMonth === 13}
          onClick={() => setViewMonth(13)}
        >
          پنجه‌ی وَه ({isJalaliLeap(info.jy) ? '۶' : '۵'} روز)
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 14 }}>
        <span>● <strong style={{ color: 'var(--accent-ochre)' }}>نَبُر</strong>: ۴ روز گیاه‌خواری و پرهیز از کشتار (وهمن، ماه، گوش، رام)</span>
        <span>● <strong style={{ color: '#4e7264' }}>گهنبار</strong>: ۶ جشن پنج‌روزه‌ی فصلی</span>
        <span>● <strong style={{ color: 'var(--accent-bronze)' }}>★ جشن</strong>: جشن‌های ماهانه و آیینی</span>
      </div>

      {/* 30-Day Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
          gap: 10,
          marginBottom: 24,
        }}
      >
        {monthCells.map((cell) => {
          const hasEntity = Boolean(cell.meta.entityId && entityMap.has(cell.meta.entityId));
          const isGahanbar = cell.isPanjehGahanbar || cell.ev?.kind === 'gahanbar';
          const isFest = cell.ev?.kind === 'festival';
          return (
            <button
              key={cell.dayNum}
              type="button"
              disabled={!hasEntity}
              onClick={() => cell.meta.entityId && onSelectEntity(cell.meta.entityId)}
              style={{
                textAlign: 'right',
                padding: '11px 12px',
                borderRadius: 10,
                border: cell.isSelectedDay
                  ? '2px solid var(--accent-bronze)'
                  : isFest
                  ? '1.5px solid var(--accent-bronze)'
                  : isGahanbar
                  ? '1.5px solid #4e7264'
                  : '1px solid var(--border-subtle)',
                background: cell.isSelectedDay
                  ? 'var(--accent-bronze-soft)'
                  : isGahanbar
                  ? 'rgba(78, 114, 100, 0.1)'
                  : 'var(--bg-surface)',
                color: 'var(--ink-primary)',
                font: 'inherit',
                cursor: hasEntity ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                <span>روز {cell.dayNum.toLocaleString('fa-IR')}</span>
                <span style={{ fontFamily: 'ui-monospace, monospace', direction: 'ltr' }}>{cell.gregText}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: '0.94rem', color: cell.meta.isNabor ? 'var(--accent-ochre)' : 'var(--ink-primary)' }}>
                  {cell.meta.name}
                </strong>
                {cell.meta.isNabor && (
                  <span style={{ fontSize: '0.68rem', color: 'var(--accent-ochre)', fontWeight: 700 }}>نَبُر</span>
                )}
              </div>
              <span style={{ fontSize: '0.77rem', color: 'var(--accent-bronze)' }}>{cell.solarText}</span>
              <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>{cell.meta.meaning}</span>
              {cell.ev && (
                <span
                  style={{
                    fontSize: '0.72rem',
                    color: isGahanbar ? '#4e7264' : isFest ? 'var(--accent-bronze)' : 'var(--ink-muted)',
                    fontWeight: 700,
                    marginTop: 2,
                    lineHeight: 1.45,
                  }}
                >
                  {isFest ? '★ ' : isGahanbar ? '◈ ' : '• '}
                  {cell.ev.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Dedicated Educational Explainers: Nabor & Gahanbar */}
      <div className="compare-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div className="compare-col" style={{ margin: 0 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '1.02rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Leaf size={17} color="var(--accent-ochre)" />
            روزهای «نَبُر» چیستند؟
          </h3>
          <p style={{ margin: '0 0 10px', fontSize: '0.88rem', lineHeight: 1.85, color: 'var(--ink-muted)' }}>
            واژه‌ی <strong>نَبُر</strong> (از ریشه‌ی «نَبُریدن» و سرنبریدن) در سنت زرتشتی به <strong>۴ روز در هر ماه</strong> گفته می‌شود
            که زرتشتیان برای پاسداشت جانوران و مهر به هستی، از کشتار حیوانات و خوردن گوشت پرهیز می‌کنند (و در تقویم رسمی با رنگ سرخ مشخص می‌شوند):
          </p>
          <ul style={{ margin: '0 0 12px', paddingRight: 18, fontSize: '0.86rem', lineHeight: 1.85 }}>
            <li><strong>روز ۲ — وَهمَن (بهمن):</strong> امشاسپندِ اندیشه‌ی نیک و نگهبان جانوران سودمند</li>
            <li><strong>روز ۱۲ — ماه:</strong> ماهِ «گاوچهر» که در بندهش پالاینده‌ی نطفه‌ی جانوران است</li>
            <li><strong>روز ۱۴ — گوش:</strong> «گوش‌اورون»، روانِ گاو یکتاآفریده و پاسدار چارپایان</li>
            <li><strong>روز ۲۱ — رام:</strong> ایزد آرامش، شادی و هوای خوش (همکارِ بهمن در آرامش جانداران)</li>
          </ul>
          <button type="button" className="chip" onClick={() => onSelectEntity('vohu-manah')}>
            <BookOpen size={14} />
            مطالعه‌ی جُستار وهومنه (بهمن)
          </button>
        </div>

        <div className="compare-col" style={{ margin: 0 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '1.02rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Flame size={17} color="#4e7264" />
            شش «گَهنبار» (جشن‌های فصلی آفرینش)
          </h3>
          <p style={{ margin: '0 0 10px', fontSize: '0.88rem', lineHeight: 1.85, color: 'var(--ink-muted)' }}>
            <strong>گهنبار</strong> (در پهلوی <em>Gāhānbār</em> = فصل بار دادن و همبستگی) شش جشنِ پنج‌روزه‌ی همگانی در طول سال است که هر یک
            به یاد یکی از شش مرحله‌ی آفرینش گیتی به دست اهورامزدا برگزار می‌شود؛ فلسفه‌ی اجتماعی آن نشستن همگان (دارا و ندار) بر سر یک سفره‌ی مشترک است:
          </p>
          <ul style={{ margin: '0 0 12px', paddingRight: 18, fontSize: '0.84rem', lineHeight: 1.8 }}>
            {GAHANBARS_LIST.map((g) => (
              <li key={g.name}>
                <strong>{g.name}</strong> ({g.creation}): {g.solar}{' '}
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.78rem' }}>({g.zoro})</span>
              </li>
            ))}
          </ul>
          <button type="button" className="chip" onClick={() => onSelectEntity('event-gahanbar')}>
            <BookOpen size={14} />
            باز کردن جُستار کامل گهنبار
          </button>
        </div>
      </div>
    </section>
  );
}
