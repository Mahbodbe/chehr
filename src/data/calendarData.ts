export interface ZoroDayMeta {
  day: number;
  name: string;
  meaning: string;
  isNabor?: boolean;
  entityId?: string;
}

export const ZORO_DAYS: ZoroDayMeta[] = [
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
  { day: 11, name: 'خیر (خور)', meaning: 'خورشیدِ تیزاسب', entityId: 'hvar-mah-drvaspa' },
  { day: 12, name: 'ماه', meaning: 'ماهِ گاوچهر (پالاینده‌ی جانوران)', isNabor: true, entityId: 'hvar-mah-drvaspa' },
  { day: 13, name: 'تیر', meaning: 'تیشتر (ستاره‌ی شباهنگ و باران)', entityId: 'tishtrya' },
  { day: 14, name: 'گوش', meaning: 'روانِ گاو و پاسدار چارپایان', isNabor: true, entityId: 'hvar-mah-drvaspa' },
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

export const PANJEH_DAYS = [
  { day: 1, name: 'اَهنود', meaning: 'نخستین گاه از گاهان زرتشت · گهنبار همسپت‌میدیم' },
  { day: 2, name: 'اُشتَود', meaning: 'دومین گاه (خوشبختی) · گهنبار همسپت‌میدیم' },
  { day: 3, name: 'سپنتَمَد', meaning: 'سومین گاه (منشِ پاک) · گهنبار همسپت‌میدیم' },
  { day: 4, name: 'وهوخشتر', meaning: 'چهارمین گاه (شهریاری نیک) · گهنبار همسپت‌میدیم' },
  { day: 5, name: 'وهیشتوایش', meaning: 'پنجمین گاه (بهترین آرزو) · گهنبار همسپت‌میدیم' },
  { day: 6, name: 'آورداد (روز کبیسه)', meaning: 'روز افزوده‌ی سال کبیسه پیش از نوروز' },
];

export interface DayEvent {
  day: number;
  label: string;
  kind: 'festival' | 'gahanbar' | 'pilgrimage' | 'commemoration';
}

export interface MonthMeta {
  num: number;
  name: string;
  events: DayEvent[];
}

export const MONTHS: MonthMeta[] = [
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

export const GAHANBARS_LIST = [
  { name: '۱. میدیوزرم', creation: 'آفرینش آسمان', zoro: '۱۱ تا ۱۵ اردیبهشت زرتشتی', solar: '۱۰ تا ۱۴ اردیبهشت' },
  { name: '۲. میدیوشهم', creation: 'آفرینش آب', zoro: '۱۱ تا ۱۵ تیر زرتشتی', solar: '۸ تا ۱۲ تیر' },
  { name: '۳. پَیته‌شهیم', creation: 'آفرینش زمین', zoro: '۲۶ تا ۳۰ شهریور زرتشتی', solar: '۲۱ تا ۲۵ شهریور' },
  { name: '۴. اَیاسرَم', creation: 'آفرینش گیاه', zoro: '۲۶ تا ۳۰ مهر زرتشتی', solar: '۲۰ تا ۲۴ مهر' },
  { name: '۵. مِدیارَم', creation: 'آفرینش جانوران', zoro: '۱۶ تا ۲۰ دی زرتشتی', solar: '۱۰ تا ۱۴ دی' },
  { name: '۶. هَمَسپَت‌میدیم', creation: 'آفرینش انسان', zoro: '۵ روز پنجه‌ی وَه (اهنود تا وهیشتوایش)', solar: '۲۵ تا ۲۹ اسفند' },
];

export const SOLAR_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'امرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

export const MAJOR_FESTIVALS = [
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
