import { useMemo, useState } from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';

interface CalendarViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

interface ZoroDayMeta {
  day: number;
  name: string;
  meaning: string;
  entityId?: string;
}

const ZORO_DAYS: ZoroDayMeta[] = [
  { day: 1, name: 'هرمزد', meaning: 'اهورامزدا، سرور دانا', entityId: 'ahura-mazda' },
  { day: 2, name: 'بهمن', meaning: 'اندیشه‌ی نیک (وهومنه)', entityId: 'vohu-manah' },
  { day: 3, name: 'اردیبهشت', meaning: 'بهترین راستی (اَشَه وهیشتَه)', entityId: 'asha' },
  { day: 4, name: 'شهریور', meaning: 'شهریاری آرمانی', entityId: 'khshathra-vairya' },
  { day: 5, name: 'سپندارمذ', meaning: 'فروتنی و زمینِ بارور', entityId: 'spenta-armaiti' },
  { day: 6, name: 'خرداد', meaning: 'کمال و رسایی', entityId: 'haurvatat-ameretat' },
  { day: 7, name: 'امرداد', meaning: 'بی‌مرگی و جاودانگی', entityId: 'haurvatat-ameretat' },
  { day: 8, name: 'دی‌به‌آذر', meaning: 'آفریدگار (پیش از آذر)', entityId: 'ahura-mazda' },
  { day: 9, name: 'آذر', meaning: 'آتشِ مقدس', entityId: 'atar' },
  { day: 10, name: 'آبان', meaning: 'آب‌های پاک (آناهیتا)', entityId: 'anahita' },
  { day: 11, name: 'خور', meaning: 'خورشیدِ تیزاسب', entityId: 'khorshid-mah-drvaspa' },
  { day: 12, name: 'ماه', meaning: 'ماهِ گاوچهر', entityId: 'khorshid-mah-drvaspa' },
  { day: 13, name: 'تیر', meaning: 'تیشتر (ستاره‌ی شباهنگ و باران)', entityId: 'tishtrya' },
  { day: 14, name: 'گوش', meaning: 'روانِ گاو و چهارپایان', entityId: 'khorshid-mah-drvaspa' },
  { day: 15, name: 'دی‌به‌مهر', meaning: 'آفریدگار (پیش از مهر)', entityId: 'ahura-mazda' },
  { day: 16, name: 'مهر', meaning: 'میترا، پیمان و روشنایی', entityId: 'mithra' },
  { day: 17, name: 'سروش', meaning: 'فرمان‌برداری و نگهبان شب', entityId: 'sraosha-rashnu' },
  { day: 18, name: 'رشن', meaning: 'داورِ ترازودار عدالت', entityId: 'sraosha-rashnu' },
  { day: 19, name: 'فروردین', meaning: 'فروشی‌ها (روان‌های نگهبان)', entityId: 'fravashi' },
  { day: 20, name: 'بهرام', meaning: 'ایزد پیروزی (ورثرغنه)', entityId: 'verethraghna' },
  { day: 21, name: 'رام', meaning: 'آرامش و شادی', entityId: 'ashtad-ram' },
  { day: 22, name: 'باد', meaning: 'وای / بادِ زندگی‌بخش' },
  { day: 23, name: 'دی‌به‌دین', meaning: 'آفریدگار (پیش از دین)', entityId: 'ahura-mazda' },
  { day: 24, name: 'دین', meaning: 'دِئنا، وجدان و بینش درونی', entityId: 'chinvat-bridge' },
  { day: 25, name: 'ارد', meaning: 'اَشی، برکت و پاداشِ نیک' },
  { day: 26, name: 'اشتاد', meaning: 'راستی و همراه رشن', entityId: 'ashtad-ram' },
  { day: 27, name: 'آسمان', meaning: 'طاقِ بلورین سپهر' },
  { day: 28, name: 'زامیاد', meaning: 'ایزدبانوی زمین و فرّه', entityId: 'zam-zamyad' },
  { day: 29, name: 'مانثره‌سپند', meaning: 'کلامِ ورجاوند و مقدس', entityId: 'manthra-spenta' },
  { day: 30, name: 'انارام', meaning: 'روشناییِ بی‌آغاز و بیکران' },
];

const PANJEH_DAYS = [
  { day: 1, name: 'اهونود گاه', meaning: 'نخستین سرود گاهان زرتشت' },
  { day: 2, name: 'اشتود گاه', meaning: 'دومین سرود گاهان (خوشبختی)' },
  { day: 3, name: 'سپنتمد گاه', meaning: 'سومین سرود گاهان (منشِ پاک)' },
  { day: 4, name: 'وهوخشتر گاه', meaning: 'چهارمین سرود گاهان (شهریاری نیک)' },
  { day: 5, name: 'وهشتوئیشت گاه', meaning: 'پنجمین سرود گاهان (بهترین آرزو)' },
  { day: 6, name: 'آورداد (روز کبیسه)', meaning: 'روز افزوده‌ی سال کبیسه پیش از نوروز' },
];

interface MonthMeta {
  num: number;
  name: string;
  fests: { day: number; name: string }[];
}

const MONTHS: MonthMeta[] = [
  { num: 1, name: 'فروردین', fests: [{ day: 1, name: 'جشن نوروز (۱ فروردین)' }, { day: 19, name: 'جشن فروردینگان (۱۹ فروردین)' }] },
  { num: 2, name: 'اردیبهشت', fests: [{ day: 3, name: 'جشن اردیبهشتگان (۲ اردیبهشت)' }] },
  { num: 3, name: 'خرداد', fests: [{ day: 6, name: 'جشن خردادگان (۴ خرداد)' }] },
  { num: 4, name: 'تیر', fests: [{ day: 13, name: 'جشن تیرگان (۱۰ تیر خورشیدی)' }] },
  { num: 5, name: 'امرداد', fests: [{ day: 7, name: 'جشن امردادگان (۳ مرداد)' }] },
  { num: 6, name: 'شهریور', fests: [{ day: 4, name: 'جشن شهریورگان (۳۰ مرداد)' }] },
  { num: 7, name: 'مهر', fests: [{ day: 16, name: 'جشن مهرگان (۱۰ مهر خورشیدی)' }] },
  { num: 8, name: 'آبان', fests: [{ day: 10, name: 'جشن آبانگان (۴ آبان خورشیدی)' }] },
  { num: 9, name: 'آذر', fests: [{ day: 9, name: 'جشن آذرگان (۳ آذر خورشیدی)' }] },
  {
    num: 10,
    name: 'دی',
    fests: [
      { day: 1, name: 'جشن دیگان نخست — اورمزد (۲۵ آذر)' },
      { day: 8, name: 'جشن دیگان دوم — دی‌به‌آذر (۲ دی)' },
      { day: 15, name: 'جشن دیگان سوم — دی‌به‌مهر (۹ دی)' },
      { day: 23, name: 'جشن دیگان چهارم — دی‌به‌دین (۱۷ دی)' },
    ],
  },
  { num: 11, name: 'بهمن', fests: [{ day: 2, name: 'جشن بهمنگان (۲۶ دی خورشیدی)' }] },
  { num: 12, name: 'اسفند', fests: [{ day: 5, name: 'جشن سپندارمذگان (۲۹ بهمن خورشیدی)' }] },
];

const SOLAR_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

const MAJOR_FESTIVALS = [
  { name: 'نوروز', doy: 1, solarLabel: '۱ فروردین', entityId: 'event-nowruz-jamshid' },
  { name: 'جشن تیرگان', doy: 103, solarLabel: '۱۰ تیر (۱۳ تیر زرتشتی)', entityId: 'event-tirgan-arrow' },
  { name: 'جشن مهرگان', doy: 196, solarLabel: '۱۰ مهر (۱۶ مهر زرتشتی)', entityId: 'event-mehregan' },
  { name: 'شب یلدا (چله)', doy: 276, solarLabel: '۳۰ آذر', entityId: 'event-yalda-mithra' },
  { name: 'جشن سَده', doy: 316, solarLabel: '۱۰ بهمن', entityId: 'event-sadeh-fire' },
  { name: 'سپندارمذگان (اسفندگان)', doy: 335, solarLabel: '۲۹ بهمن (۵ اسفند زرتشتی)', entityId: 'spenta-armaiti' },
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
    dayMeta: { day: pd, name: p.name, meaning: p.meaning, entityId: 'zoroastrian-calendar' as string | undefined },
    monthName: 'پنجه‌ی وَه (گاتابیو)',
  };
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

function jalaliToDate(jy: number, jm: number, jd: number): Date {
  const nowruz = findNowruzDate(jy);
  const doy = jalaliToDoy(jm, jd);
  return new Date(nowruz.getTime() + (doy - 1) * 86400000);
}

function maxSolarDays(jm: number): number {
  return jm <= 6 ? 31 : 30;
}

export function CalendarView({ allEntities, onSelectEntity }: CalendarViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayPersian = useMemo(() => getPersianParts(today), [today]);

  const [solarYear, setSolarYear] = useState<number>(todayPersian.jy);
  const [solarMonth, setSolarMonth] = useState<number>(todayPersian.jm);
  const [solarDay, setSolarDay] = useState<number>(todayPersian.jd);

  const clampedDay = Math.min(solarDay, maxSolarDays(solarMonth));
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
    const gregLabel = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    }).format(selectedDate);
    const solarLabel = `${jd.toLocaleString('fa-IR')} ${SOLAR_MONTH_NAMES[jm - 1]} ${jy.toLocaleString('fa-IR')}`;
    return { jy, jm, jd, doy, zoro, gregLabel, solarLabel };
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
    const isPanjeh = viewMonth === 13;
    const count = isPanjeh ? 5 : 30;
    const startDoy = isPanjeh ? 361 : (viewMonth - 1) * 30 + 1;
    const monthMeta = !isPanjeh ? MONTHS[viewMonth - 1] : null;

    return Array.from({ length: count }, (_, idx) => {
      const doy = startDoy + idx;
      const gDate = new Date(nowruz.getTime() + (doy - 1) * 86400000);
      const { jm, jd } = getPersianParts(gDate);
      const gShort = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(gDate);
      const dayNum = idx + 1;
      const meta = isPanjeh
        ? { day: dayNum, name: PANJEH_DAYS[idx].name, meaning: PANJEH_DAYS[idx].meaning, entityId: 'zoroastrian-calendar' }
        : ZORO_DAYS[idx];
      const isSelectedDay = info.zoro.zm === viewMonth && info.zoro.zd === dayNum;
      const festMatch = monthMeta?.fests.find((f) => f.day === dayNum);
      const isFest = Boolean(festMatch);
      return {
        dayNum,
        meta,
        solarText: `${jd.toLocaleString('fa-IR')} ${SOLAR_MONTH_NAMES[jm - 1]}`,
        gregText: gShort,
        isSelectedDay,
        isFest,
        festName: festMatch?.name,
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
            نام هر ۳۰ روز ماه در گاه‌شماری ایران باستان + تبدیل دقیق هر تاریخ (مثلاً تاریخ تولدتان) به روز و ایزدِ آن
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
            {Array.from({ length: maxSolarDays(solarMonth) }, (_, i) => i + 1).map((d) => (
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
              const d = Math.min(solarDay, maxSolarDays(m));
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
          <div style={{ fontSize: '0.78rem', color: 'var(--accent-bronze)', fontWeight: 700, marginBottom: 4 }}>
            گاه‌شماری زرتشتی (سی‌روزه)
          </div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 4 }}>
            {info.zoro.dayMeta.name}‌روز از ماه {info.zoro.monthName}
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginBottom: 10 }}>
            روز {info.zoro.zd.toLocaleString('fa-IR')}م — {info.zoro.dayMeta.meaning}
          </div>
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
              چرا تاریخ زرتشتی و رسمی فرق دارد؟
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
              نزدیک‌ترین جشن: <strong>{nextFestival.name}</strong> ({nextFestival.diff === 0 ? 'امروز!' : `${nextFestival.diff.toLocaleString('fa-IR')} روز دیگر`})
            </span>
            <button
              type="button"
              className="chip"
              onClick={() => onSelectEntity(nextFestival.entityId)}
            >
              درباره‌ی جشن
            </button>
          </div>
        </div>
      </div>

      {/* Month Switcher */}
      <div className="chip-row" style={{ marginBottom: 14 }}>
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
          پنجه‌ی وَه (۵ روز)
        </button>
      </div>

      {/* 30-Day Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
          gap: 10,
        }}
      >
        {monthCells.map((cell) => {
          const hasEntity = Boolean(cell.meta.entityId && entityMap.has(cell.meta.entityId));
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
                  : cell.isFest
                  ? '1.5px solid var(--accent-ochre)'
                  : '1px solid var(--border-subtle)',
                background: cell.isSelectedDay
                  ? 'var(--accent-bronze-soft)'
                  : cell.isFest
                  ? 'var(--accent-ochre-soft)'
                  : 'var(--bg-surface)',
                color: 'var(--ink-primary)',
                font: 'inherit',
                cursor: hasEntity ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                <span>روز {cell.dayNum.toLocaleString('fa-IR')}</span>
                <span style={{ fontFamily: 'ui-monospace, monospace', direction: 'ltr' }}>{cell.gregText}</span>
              </div>
              <strong style={{ fontSize: '0.96rem' }}>{cell.meta.name}</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--accent-bronze)' }}>{cell.solarText}</span>
              <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>{cell.meta.meaning}</span>
              {cell.festName && (
                <span style={{ fontSize: '0.73rem', color: 'var(--accent-ochre)', fontWeight: 700, marginTop: 2 }}>
                  ★ {cell.festName}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
