import { useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Flame, HelpCircle, Leaf, Sparkles, X } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import {
  daysUntilFestival,
  findNowruzDate,
  getPersianParts,
  isJalaliLeap,
  jalaliToDate,
  jalaliToDoy,
  maxSolarDays,
} from '../utils/calendar';

interface CalendarViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

import { GAHANBARS_LIST, MAJOR_FESTIVALS, MONTHS, PANJEH_DAYS, SOLAR_MONTH_NAMES, ZORO_DAYS, type ZoroDayMeta } from '../data/calendarData';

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

const CALENDAR_GLOSSARY: { id: string; term: string; desc: string }[] = [
  {
    id: 'nabor',
    term: 'روز نَبُر',
    desc: 'چهار روز در هر ماه (بهمن، ماه، گوش و رام) که در سنت زرتشتی به احترام جانوران از کشتار و خوردن گوشت پرهیز می‌شود.',
  },
  {
    id: 'gahanbar',
    term: 'گهنبار',
    desc: 'شش جشنِ پنج‌روزه‌ی فصلی در طول سال که یادآور شش مرحله‌ی آفرینش جهان (آسمان، آب، زمین، گیاه، جانور و انسان) است.',
  },
  {
    id: 'panjeh',
    term: 'پنجه‌ی وَه',
    desc: 'پنج روزِ پایانی سال (در سال کبیسه شش روز) پس از دوازده ماه ۳۰روزه که به نام پنج سرودِ گات‌ها نام‌گذاری شده است.',
  },
];

export function CalendarView({ allEntities, onSelectEntity }: CalendarViewProps) {
  const [activeTermId, setActiveTermId] = useState<string | null>(null);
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
    const { jy, jm, jd } = getPersianParts(today);
    const todayDoy = jalaliToDoy(jm, jd);
    const sorted = MAJOR_FESTIVALS.map((f) => ({
      ...f,
      diff: daysUntilFestival(jy, todayDoy, f.doy),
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
      <div className="tree-header section-header-row">
        <div>
          <strong className="section-title-inline">
            <CalendarDays size={18} color="var(--accent-bronze)" />
            گاه‌شمار زرتشتی ↔ خورشیدی رسمی ↔ میلادی
          </strong>
          <div className="section-sub-muted">
            بر پایه‌ی تقویم رسمی زرتشتیان ایران: ۳۰ روز ماه، ۴ روز نَبُر، ۶ گهنبار پنج‌روزه، جشن‌های ماهانه و تبدیل تاریخ خورشیدی
          </div>
        </div>

        <div className="cal-picker-row">
          <label className="cal-picker-label" htmlFor="cal-day-select">روز:</label>
          <select
            id="cal-day-select"
            className="graph-select cal-select-day"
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
          <label className="cal-picker-label" htmlFor="cal-month-select">ماه:</label>
          <select
            id="cal-month-select"
            className="graph-select cal-select-month"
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
          <label className="cal-picker-label" htmlFor="cal-year-input">سال:</label>
          <input
            id="cal-year-input"
            type="number"
            min={1300}
            max={1450}
            value={solarYear}
            onChange={(e) => {
              const y = Number(e.target.value);
              if (y >= 1300 && y <= 1450) setSolarYear(y);
            }}
            className="cal-year-input"
          />
          <button
            type="button"
            className="btn"
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
            onClick={() => {
              setSolarYear(todayPersian.jy);
              setSolarMonth(todayPersian.jm);
              setSolarDay(todayPersian.jd);
              setViewMonth(doyToZoro(jalaliToDoy(todayPersian.jm, todayPersian.jd)).zm);
            }}
          >
            بازگشت به امروز
          </button>
        </div>
      </div>

      <div className="cal-glossary-bar">
        <span className="chip-group-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <HelpCircle size={14} color="var(--accent-bronze)" />
          راهنمای اصطلاحات:
        </span>
        {CALENDAR_GLOSSARY.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip"
            aria-pressed={activeTermId === item.id}
            onClick={() => setActiveTermId(activeTermId === item.id ? null : item.id)}
          >
            {item.term}
          </button>
        ))}
      </div>

      {activeTermId && (() => {
        const term = CALENDAR_GLOSSARY.find((t) => t.id === activeTermId);
        if (!term) return null;
        return (
          <div className="cal-glossary-card" role="status">
            <div>
              <strong>{term.term}:</strong> {term.desc}
            </div>
            <button
              type="button"
              className="btn btn-icon"
              style={{ width: 28, height: 28, flexShrink: 0 }}
              onClick={() => setActiveTermId(null)}
              aria-label="بستن توضیح"
            >
              <X size={14} />
            </button>
          </div>
        );
      })()}

      {/* Selected Day / Today Highlight Card */}
      <div className="cal-summary-grid">
        <div className="compare-col cal-card-accent">
          <div className="cal-card-top">
            <span className="cal-year-badge">
              گاه‌شماری زرتشتی · سال {info.zoroYear.toLocaleString('fa-IR')}
            </span>
            {info.zoro.dayMeta.isNabor && (
              <span className="cal-nabor-pill">روز نَبُر (پرهیز از گوشت)</span>
            )}
          </div>
          <div className="cal-day-headline">
            {info.zoro.dayMeta.name}‌روز از ماه {info.zoro.monthName}
          </div>
          <div className="cal-day-sub">
            روز {info.zoro.zd.toLocaleString('fa-IR')}م — {info.zoro.dayMeta.meaning}
          </div>
          {info.selectedEvent && (
            <div className="cal-event-highlight">
              ★ مناسبت این روز: {info.selectedEvent.label}
            </div>
          )}
          <div className="cal-actions-row">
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

        <div className="compare-col cal-card-plain">
          <div className="cal-equiv-label">معادل در دو تقویم دیگر:</div>
          <div className="cal-solar-headline">خورشیدی رسمی: {info.solarLabel}</div>
          <div className="cal-greg-line">{info.gregLabel}</div>
          <div className="compare-meta-block cal-next-festival">
            <span className="cal-next-festival-text">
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
      <div className="chip-row cal-month-row">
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

      <div className="cal-legend">
        <span>● <strong className="cal-legend-nabor">نَبُر</strong>: ۴ روز گیاه‌خواری و پرهیز از کشتار (وهمن، ماه، گوش، رام)</span>
        <span>● <strong className="cal-legend-gahanbar">گهنبار</strong>: ۶ جشن پنج‌روزه‌ی فصلی</span>
        <span>● <strong className="cal-legend-fest">★ جشن</strong>: جشن‌های ماهانه و آیینی</span>
      </div>

      {/* 30-Day Grid */}
      <div className="cal-days-grid">
        {monthCells.map((cell) => {
          const hasEntity = Boolean(cell.meta.entityId && entityMap.has(cell.meta.entityId));
          const isGahanbar = cell.isPanjehGahanbar || cell.ev?.kind === 'gahanbar';
          const isFest = cell.ev?.kind === 'festival';
          const cellClass = [
            'cal-day-cell',
            cell.isSelectedDay ? 'is-selected' : '',
            isFest ? 'is-festival' : '',
            isGahanbar ? 'is-gahanbar' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={cell.dayNum}
              type="button"
              disabled={!hasEntity}
              onClick={() => cell.meta.entityId && onSelectEntity(cell.meta.entityId)}
              className={cellClass}
            >
              <div className="cal-cell-head">
                <span>روز {cell.dayNum.toLocaleString('fa-IR')}</span>
                <span className="cal-cell-greg">{cell.gregText}</span>
              </div>
              <div className="cal-cell-title-row">
                <strong className={cell.meta.isNabor ? 'cal-cell-name is-nabor' : 'cal-cell-name'}>
                  {cell.meta.name}
                </strong>
                {cell.meta.isNabor && <span className="cal-cell-nabor-tag">نَبُر</span>}
              </div>
              <span className="cal-cell-solar">{cell.solarText}</span>
              <span className="cal-cell-meaning">{cell.meta.meaning}</span>
              {cell.ev && (
                <span
                  className={
                    isGahanbar
                      ? 'cal-cell-ev is-gahanbar'
                      : isFest
                      ? 'cal-cell-ev is-festival'
                      : 'cal-cell-ev'
                  }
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
      <div className="cal-explainers-grid">
        <div className="compare-col cal-card-plain">
          <h3 className="cal-explainer-title">
            <Leaf size={17} color="var(--accent-ochre)" />
            روزهای «نَبُر» چیستند؟
          </h3>
          <p className="cal-explainer-text">
            واژه‌ی <strong>نَبُر</strong> (از ریشه‌ی «نَبُریدن» و سرنبریدن) در سنت زرتشتی به <strong>۴ روز در هر ماه</strong> گفته می‌شود
            که زرتشتیان برای پاسداشت جانوران و مهر به هستی، از کشتار حیوانات و خوردن گوشت پرهیز می‌کنند (و در تقویم رسمی با رنگ سرخ مشخص می‌شوند):
          </p>
          <ul className="cal-explainer-list">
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

        <div className="compare-col cal-card-plain">
          <h3 className="cal-explainer-title">
            <Flame size={17} color="#4e7264" />
            شش «گَهنبار» (جشن‌های فصلی آفرینش)
          </h3>
          <p className="cal-explainer-text">
            <strong>گهنبار</strong> (در پهلوی <em>Gāhānbār</em> = فصل بار دادن و همبستگی) شش جشنِ پنج‌روزه‌ی همگانی در طول سال است که هر یک
            به یاد یکی از شش مرحله‌ی آفرینش گیتی به دست اهورامزدا برگزار می‌شود؛ فلسفه‌ی اجتماعی آن نشستن همگان (دارا و ندار) بر سر یک سفره‌ی مشترک است:
          </p>
          <ul className="cal-explainer-list">
            {GAHANBARS_LIST.map((g) => (
              <li key={g.name}>
                <strong>{g.name}</strong> ({g.creation}): {g.solar}{' '}
                <span className="cal-zoro-note">({g.zoro})</span>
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
