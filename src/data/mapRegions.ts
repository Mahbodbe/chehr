export interface MapPlace {
  id: string;
  name: string;
  lon: number;
  lat: number;
  tier: 1 | 2 | 3; // 1 = >=1.45x, 2 = >=2.1x, 3 = >=2.9x
  note: string;
  entityId?: string;
  storyId?: string;
}

export interface LocalMapLink {
  id: string;
  fromPlaceId?: string;
  toPlaceId?: string;
  fromLon: number;
  fromLat: number;
  toLon: number;
  toLat: number;
  label: string;
  color: string;
  regionId: string;
  minZoom?: number; // default 2.1
  entityId?: string;
}

export interface MapRegion {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  lon: number;
  lat: number;
  labelDy?: number;
  color: string;
  countryIsos: string[];
  landmarks: string;
  description: string;
  entityIds: string[];
  storyIds: string[];
  places: MapPlace[];
}

export interface MapArc {
  id: string;
  from: string;
  to: string;
  color: string;
  shortLabel: string;
  title: string;
  summary: string;
  entityIds: string[];
  comparePair: [string, string];
}

export const REGIONS: MapRegion[] = [
  {
    id: 'iran',
    name: 'فلات ایران و البرز',
    shortName: 'ایران',
    subtitle: 'ایران باستان، اوستا و شاهنامه',
    lon: 54.5,
    lat: 35.2,
    labelDy: -22,
    color: '#C89B54',
    countryIsos: ['IRN', 'AFG', 'TJK'],
    landmarks: 'دماوند · سیستان · تخت‌جمشید · طاق‌بستان · تخت سلیمان · توس · بلخ · بیشاپور · نیشابور · ری',
    description:
      'قلب کیهان‌شناسی اوستا و حماسه شاهنامه: از پل چینوَد بر فراز البرز و آشیانه‌ی سیمرغ تا نبرد فریدون در دماوند و هفت‌خوان رستم.',
    entityIds: [
      'ahura-mazda',
      'mithra',
      'anahita',
      'simurgh',
      'rostam',
      'chinvat-bridge',
      'event-tirgan-arrow',
      'zoroastrian-calendar',
    ],
    storyIds: ['haft-khan-rostam', 'arash-the-archer'],
    places: [
      { id: 'damavand', name: 'دماوند', lon: 52.1, lat: 35.95, tier: 1, note: 'محل بند شدن ضحاک به دست فریدون و خاستگاه پرتاب تیر آرش کمانگیر.', entityId: 'zahhak', storyId: 'arash-the-archer' },
      { id: 'sistan', name: 'سیستان', lon: 61.5, lat: 31.0, tier: 1, note: 'زادگاه رستم دستان و خاندان سام و زال در شاهنامه.', entityId: 'rostam', storyId: 'haft-khan-rostam' },
      { id: 'persepolis', name: 'تخت‌جمشید', lon: 52.89, lat: 29.93, tier: 1, note: 'نماد فرّه کیانی، آیین‌های نوروزی و پیوند شاهنشاهی هخامنشی با اهورامزدا.', entityId: 'khvarenah' },
      { id: 'taq-bostan', name: 'طاق‌بستان', lon: 47.13, lat: 34.39, tier: 1, note: 'نگاره‌های نامدار ساسانی از آناهیتا، میترا و آیین اعطای حلقه فرّه.', entityId: 'anahita' },
      { id: 'takht-soleyman', name: 'تخت سلیمان', lon: 47.23, lat: 36.6, tier: 2, note: 'آتشکده‌ی شاهیِ ساسانیان (آذرگشسب) و دریاچه‌ی آتشفشانی مقدس.', entityId: 'ahura-mazda' },
      { id: 'tus', name: 'توس (خراسان)', lon: 59.51, lat: 36.48, tier: 2, note: 'زادگاه فردوسی و کانون زنده نگه‌داشتن حماسه‌ی شاهنامه و پهلوانان.', entityId: 'simurgh' },
      { id: 'balkh', name: 'بلخ باستان', lon: 66.89, lat: 36.75, tier: 2, note: 'مرکز کهن کیانیان و خاستگاه بسیاری از روایت‌های اوستایی و گشتاسپ.', entityId: 'chinvat-bridge' },
      { id: 'bishapur', name: 'بیشاپور (معبد آناهیتا)', lon: 51.57, lat: 29.77, tier: 3, note: 'نیایشگاه سنگیِ آناهیتا در شهر ساسانی بیشاپور با کانال‌های آب آیینی.', entityId: 'anahita' },
      { id: 'nishapur', name: 'نیشابور (آذر برزین‌مهر)', lon: 58.79, lat: 36.21, tier: 3, note: 'کانون آتشکده‌ی آذر برزین‌مهر (آتش کشاورزان) و درخت سرو کشمر.', entityId: 'mithra' },
      { id: 'ray', name: 'ری باستان (رَغه)', lon: 51.43, lat: 35.59, tier: 3, note: 'از شهرهای مقدس وندیداد و زادگاه زرتشت در برخی روایت‌های پهلوی.', entityId: 'ahura-mazda' },
      { id: 'alborz-hara', name: 'کوه هَرا (البرز)', lon: 50.9, lat: 36.4, tier: 3, note: 'کوه کیهانیِ اوستا، آشیانه‌ی سیمرغ و تکیه‌گاه پل چینوَد.', entityId: 'simurgh' },
      { id: 'estakhr', name: 'استخر و نقش رستم', lon: 52.87, lat: 29.99, tier: 3, note: 'کعبه‌ی زرتشت، آرامگاه شاهان هخامنشی و سنگ‌نگاره‌ی تاج‌گذاری ساسانی.', entityId: 'khvarenah' },
    ],
  },
  {
    id: 'elam',
    name: 'شوش و ایلام باستان (هَلتَمتی)',
    shortName: 'ایلام باستان',
    subtitle: 'ایرانِ پیشازرتشتی (خوزستان و فارس)',
    lon: 48.25,
    lat: 31.8,
    labelDy: 24,
    color: '#6B8E7E',
    countryIsos: ['IRN'],
    landmarks: 'شوش · زیگورات چغازنبیل · کورانگون · کول‌فرح ایذه · انشان · هفت‌تپه',
    description:
      'کهن‌ترین لایه‌ی تمدنی و اسطوره‌ای فلات ایران پیش از ورود آریایی‌ها (نام بومی: هَلتَمتی): زیگورات چغازنبیل، ایزد خورشید ناهونته، داوری ترازودار اینشوشیناک و پیوند زنده با تخت‌جمشید.',
    entityIds: [
      'haltamti-elam',
      'inshushinak',
      'humban',
      'kiririsha-pinikir',
      'napirisha',
      'nahhunte',
      'narundi',
      'ishmekarab-lagamal',
      'simut',
      'chogha-zanbil-kurangun',
      'kiten-elam',
      'kul-e-farah-shekaft-salman',
      'manzat-hutran',
      'linear-elamite',
    ],
    storyIds: [],
    places: [
      { id: 'susa', name: 'شوش', lon: 48.25, lat: 32.19, tier: 1, note: 'پایتخت کهن ایلام و کانون پرستش اینشوشیناک، داور مردگان.', entityId: 'inshushinak' },
      { id: 'chogha-zanbil', name: 'چغازنبیل', lon: 48.52, lat: 32.01, tier: 1, note: 'زیگورات بزرگ ایلامی ساخته‌شده برای ناپیرشا و اینشوشیناک.', entityId: 'chogha-zanbil-kurangun' },
      { id: 'izeh', name: 'کول‌فرح (ایذه)', lon: 49.87, lat: 31.83, tier: 2, note: 'نیایشگاه صخره‌ای ایلامی با نقش‌برجسته‌های آیین قربانی و موسیقی.', entityId: 'kul-e-farah-shekaft-salman' },
      { id: 'anshan', name: 'انشان (ملیان)', lon: 52.4, lat: 30.01, tier: 2, note: 'پایتخت کوهستانی ایلام در فارس و خاستگاه عنوان «شاه انشان» کوروش.', entityId: 'humban' },
      { id: 'kurangun', name: 'کورانگون', lon: 51.35, lat: 30.22, tier: 3, note: 'نقش‌برجسته‌ی ایلامی خدای آب‌ها بر تخت ماری در کنار رود فهلیان.', entityId: 'napirisha' },
      { id: 'haft-tappeh', name: 'هفت‌تپه (کَبناک)', lon: 48.32, lat: 32.07, tier: 3, note: 'آرامگاه‌ها و لوح‌های ایلامیِ میانه با نشانه‌های آیین‌های جهان زیرین.', entityId: 'ishmekarab-lagamal' },
    ],
  },
  {
    id: 'egypt',
    name: 'دره‌ی نیل و مصر باستان',
    shortName: 'مصر',
    subtitle: 'هلیوپولیس، ممفیس، تبس و جیزه',
    lon: 31.2,
    lat: 29.8,
    labelDy: 24,
    color: '#3A7D8C',
    countryIsos: ['EGY'],
    landmarks: 'جیزه · ابیدوس · تبس و دره‌ی پادشاهان · هلیوپولیس · ممفیس · کارناک · اسوان · آمارنا',
    description:
      'تمدنِ خورشید و جاودانگی در کرانه‌ی نیل: از آفرینش بر تپه‌ی بن‌بن و سفر شبانه‌ی رع تا تالار ترازوی قلب و کتاب مردگان.',
    entityIds: [
      'ra',
      'osiris',
      'isis',
      'horus',
      'anubis',
      'maat',
      'weighing-of-the-heart',
      'sphinx-egypt',
      'akhenaten-aten',
      'tutankhamun-curse',
    ],
    storyIds: ['story-osiris-myth', 'story-weighing-heart', 'story-ra-night-journey', 'story-isis-secret-name'],
    places: [
      { id: 'giza', name: 'جیزه', lon: 31.13, lat: 29.97, tier: 1, note: 'اهرام بزرگ و ابوالهول؛ نگهبان آستانه‌ی خورشید و فرعون.', entityId: 'sphinx-egypt' },
      { id: 'abydos', name: 'ابیدوس', lon: 31.92, lat: 26.18, tier: 1, note: 'مقدس‌ترین زیارتگاه اوزیریس و مرکز آیین‌های رستاخیز در مصر.', entityId: 'osiris', storyId: 'story-osiris-myth' },
      { id: 'thebes', name: 'تبس و دره‌ی پادشاهان', lon: 32.6, lat: 25.74, tier: 1, note: 'آرامگاه‌های پادشاهان با متون آم‌دوات و سفر شبانه‌ی رع.', entityId: 'ra', storyId: 'story-ra-night-journey' },
      { id: 'heliopolis', name: 'هلیوپولیس', lon: 31.32, lat: 30.13, tier: 2, note: 'شهر خورشید و خاستگاه کیهان‌شناسی نُه‌خدایی (اِنِئاد) و تپه‌ی بن‌بن.', entityId: 'maat' },
      { id: 'aswan', name: 'اسوان و معبد فیله', lon: 32.88, lat: 24.02, tier: 2, note: 'آخرین نیایشگاه بزرگ ایزیس در جنوب مصر باستان.', entityId: 'isis' },
      { id: 'memphis', name: 'ممفیس', lon: 31.25, lat: 29.84, tier: 3, note: 'پایتخت پادشاهی کهن و مرکز آیین پتاح، آفریننده‌ی جهان با کلام.', entityId: 'anubis' },
      { id: 'karnak', name: 'معبد کارناک', lon: 32.65, lat: 25.71, tier: 3, note: 'بزرگ‌ترین مجتمع نیایشگاهی جهان باستان برای آمون-رع.', entityId: 'ra' },
      { id: 'amarna', name: 'تل‌العمارنة (آخت‌آتون)', lon: 30.89, lat: 27.64, tier: 3, note: 'پایتخت آخناتون و انقلاب یکتاپرستانه‌ی آتون (قرص خورشید).', entityId: 'akhenaten-aten' },
      { id: 'edfu', name: 'ادفو (معبد حوروس)', lon: 32.87, lat: 24.97, tier: 3, note: 'سالم‌ترین معبد مصر باستان با نقش‌برجسته‌ی نبرد حوروس و ست.', entityId: 'horus' },
    ],
  },
  {
    id: 'greece',
    name: 'یونان، کوه المپ و روم باستان',
    shortName: 'یونان و روم',
    subtitle: 'اساطیر یونان و مدیترانه',
    lon: 23.7,
    lat: 38.2,
    labelDy: -22,
    color: '#B0745D',
    countryIsos: ['GRC', 'ITA'],
    landmarks: 'کوه المپ · آتن · دلفی · تبس · تروا · کرت · اسپارت · میکِنای · رم',
    description:
      'سرزمین المپ‌نشینان، حماسه‌های ایلیاد و اودیسه و تراژدی‌های آتنی که زبانِ مشترک هنر، ادبیات و فلسفه‌ی مدیترانه شد.',
    entityIds: [
      'zeus',
      'athena',
      'apollo',
      'aphrodite',
      'hades',
      'heracles',
      'odysseus',
      'prometheus-pandora',
    ],
    storyIds: ['oedipus-tragedy-story', 'pandora-box-story'],
    places: [
      { id: 'olympus', name: 'کوه المپ', lon: 22.35, lat: 40.08, tier: 1, note: 'تختگاه زئوس و دوازده ایزد بزرگ المپ‌نشین در اساطیر یونان.', entityId: 'zeus' },
      { id: 'delphi', name: 'دلفی', lon: 22.5, lat: 38.48, tier: 1, note: 'نیایشگاه آپولو و پیشگوی نامدار دلفی (ناف جهان).', entityId: 'apollo' },
      { id: 'athens', name: 'آتن', lon: 23.72, lat: 37.98, tier: 1, note: 'شهر آتنا، پارتنون و خاستگاه تراژدی‌های سوفوکل و فلسفه‌ی یونان.', entityId: 'athena' },
      { id: 'rome', name: 'رم', lon: 12.49, lat: 41.9, tier: 1, note: 'کانون میترائیسم رومی و بازآفرینی اساطیر یونانی در جهان لاتین.', entityId: 'mithra' },
      { id: 'crete', name: 'جزیره‌ی کرت', lon: 25.14, lat: 35.3, tier: 2, note: 'کاخ کنوسوس، لابیرنت مینوتور و زادگاه افسانه‌ای زئوس.', entityId: 'heracles' },
      { id: 'troy', name: 'تروا', lon: 26.24, lat: 39.95, tier: 2, note: 'صحنه‌ی جنگ ده‌ساله‌ی ایلیاد و نیرنگ اسب تروای اودیسه.', entityId: 'odysseus' },
      { id: 'thebes-gr', name: 'تبس یونان', lon: 23.31, lat: 38.32, tier: 3, note: 'شهر اودیپ شهریار، ابوالهول یونانی و زادگاه هراکلس.', entityId: 'heracles', storyId: 'oedipus-tragedy-story' },
      { id: 'mycenae', name: 'میکِنای', lon: 22.75, lat: 37.73, tier: 3, note: 'قلعه‌ی آگاممنون و آغازگاه دوازده خوان هراکلس.', entityId: 'heracles' },
      { id: 'sparta', name: 'اسپارت', lon: 22.43, lat: 37.07, tier: 3, note: 'زادگاه هلن و کانون فرهنگ پهلوانی و رزم در یونان باستان.', entityId: 'aphrodite' },
      { id: 'ithaca', name: 'جزیره‌ی ایتاکا', lon: 20.66, lat: 38.36, tier: 3, note: 'سرزمین اودیسه و مقصد نهاییِ سفر ده‌ساله‌ی اودیسه.', entityId: 'odysseus' },
    ],
  },
  {
    id: 'norse',
    name: 'اسکاندیناوی و شمال اروپا',
    shortName: 'نورس',
    subtitle: 'اساطیر نورس (ادای منظوم و منثور)',
    lon: 15.0,
    lat: 61.5,
    labelDy: -22,
    color: '#7C94AD',
    countryIsos: ['NOR', 'SWE', 'DNK', 'ISL'],
    landmarks: 'اوپسالا · ایسلند · نروژ · دانمارک · بیرکا · گوتلند · یورک',
    description:
      'جهانِ درخت ایگدراسیل، آسگارد و یوتون‌هایم: داستان‌های اودین، ثور، لوکی، والکیری‌ها و سرنوشت نهایی خدایان در رگناروک.',
    entityIds: ['odin', 'thor', 'loki', 'fenrir', 'yggdrasil', 'jormungandr', 'baldr', 'ragnarok'],
    storyIds: ['ragnarok-full-story', 'odin-runes-yggdrasil'],
    places: [
      { id: 'uppsala', name: 'اوپسالا', lon: 17.63, lat: 59.89, tier: 1, note: 'بزرگ‌ترین نیایشگاه تاریخی اودین، ثور و فریر در سوئد باستان.', entityId: 'odin' },
      { id: 'iceland', name: 'ایسلند', lon: -19.0, lat: 64.9, tier: 1, note: 'سرزمینی که ادای منظوم و منثور (منابع اصلی اساطیر نورس) در آن ثبت شدند.', entityId: 'yggdrasil', storyId: 'ragnarok-full-story' },
      { id: 'norway', name: 'آبدره‌های نروژ', lon: 8.5, lat: 61.0, tier: 1, note: 'خاستگاه افسانه‌های ثور، غول‌های یخی یوتون‌هایم و سفرهای وایکینگ‌ها.', entityId: 'thor' },
      { id: 'denmark', name: 'دانمارک (یِلینگ)', lon: 9.5, lat: 56.1, tier: 2, note: 'کانون سنگ‌نوشته‌های رونی و افسانه‌های پهلوانی شمال اروپا.', entityId: 'loki' },
      { id: 'birka', name: 'بیرکا (سوئد)', lon: 17.54, lat: 59.33, tier: 3, note: 'بندر تجاری وایکینگ‌ها و پل ارتباطی شمال اروپا با شرق و بیزانس.', entityId: 'odin' },
      { id: 'gotland', name: 'جزیره‌ی گوتلند', lon: 18.49, lat: 57.46, tier: 3, note: 'سنگ‌نگاره‌های مشهور از اودین سوار بر اسلیپنیر و کشتی‌های والهالا.', entityId: 'odin' },
      { id: 'york', name: 'یورک (یورویک)', lon: -1.08, lat: 53.95, tier: 3, note: 'پایتخت وایکینگیِ شمال انگلستان و کانون آمیزش افسانه‌های نورس.', entityId: 'thor' },
    ],
  },
  {
    id: 'india',
    name: 'هند ودایی و پیوند هندوایرانی',
    shortName: 'هند ودایی',
    subtitle: 'ریگ‌ودا و ریشه‌های مشترک اوستایی',
    lon: 75.5,
    lat: 28.5,
    labelDy: 24,
    color: '#D48A3B',
    countryIsos: ['IND', 'PAK'],
    landmarks: 'دره‌ی سند · سرسوتی · تاکسیلا · گنداره · کورکشتره',
    description:
      'هم‌ریشگی ژرف زبانی و اسطوره‌ای با ایران باستان: از میترا/میتره و هوم/سُومه تا وارونگی تاریخی اهورا/اسورا و دیو/دِوا.',
    entityIds: ['daeva-deva', 'haoma-soma', 'mithra', 'asha', 'jamshid'],
    storyIds: [],
    places: [
      { id: 'indus', name: 'دره‌ی سند و پنجاب', lon: 72.5, lat: 31.2, tier: 1, note: 'خاستگاه سرودهای ریگ‌ودا و هم‌ریشگی هوم/سومه و دیو/دِوا.', entityId: 'daeva-deva' },
      { id: 'sarasvati', name: 'حوضه‌ی سرسوتی', lon: 75.8, lat: 29.4, tier: 2, note: 'رود مقدس سرودهای ودایی و همتای زبانی هَرَخوئیتی (آناهیتا).', entityId: 'haoma-soma' },
      { id: 'gandhara', name: 'گنداره و تاکسیلا', lon: 72.8, lat: 33.74, tier: 3, note: 'چهارراه تاریخی فرهنگ ایران هخامنشی، یونان و هند باستان.', entityId: 'mithra' },
      { id: 'kurukshetra', name: 'کورکشتره', lon: 76.87, lat: 29.96, tier: 3, note: 'سرزمین نبرد بزرگ مهابهاراتا و هم‌ریشگی آیین‌های ودایی.', entityId: 'asha' },
    ],
  },
];

export const SEA_LABELS = [
  { label: 'اقیانوس اطلس', lon: -16.5, lat: 36.0 },
  { label: 'دریای شمال', lon: 3.5, lat: 56.5 },
  { label: 'دریای مدیترانه', lon: 17.5, lat: 34.8 },
  { label: 'دریای سیاه', lon: 34.5, lat: 43.3 },
  { label: 'کاسپین', lon: 50.8, lat: 41.8 },
  { label: 'خلیج فارس', lon: 51.6, lat: 26.6 },
  { label: 'دریای سرخ', lon: 38.2, lat: 21.5 },
  { label: 'دریای عرب', lon: 64.5, lat: 16.5 },
  { label: 'اقیانوس هند', lon: 76.0, lat: 4.5 },
];

export const ARCS: MapArc[] = [
  {
    id: 'egypt-iran',
    from: 'egypt',
    to: 'iran',
    color: '#3A7D8C',
    shortLabel: 'اَشَه ↔ ماعت (ترازوی داوری)',
    title: 'پیوند ایران و مصر: نظم کیهانی و ترازوی پس از مرگ',
    summary:
      'در هر دو تمدن، جهان بر پایه‌ی یک اصلِ اخلاقی-کیهانی می‌چرخد (اَشَه در ایران و ماعت در مصر) و روح پس از مرگ در داوریِ ترازو (پل چینوَد و تالار دو ماعت) سنجیده می‌شود.',
    entityIds: ['asha', 'maat', 'chinvat-bridge', 'weighing-of-the-heart'],
    comparePair: ['asha', 'maat'],
  },
  {
    id: 'greece-iran',
    from: 'greece',
    to: 'iran',
    color: '#B0745D',
    shortLabel: 'سفر میترا · رستم و هرکول',
    title: 'پیوند ایران و یونان/روم: سفر میترا و هم‌الگویی پهلوانان',
    summary:
      'آیین میترا از فلات ایران تا قلب امپراتوری روم گسترش یافت؛ هم‌زمان، الگوهای پهلوانیِ رستم و هفت‌خوان او شباهت‌های شگفتی با هراکلس (هرکول) و دوازده خوان دارد.',
    entityIds: ['mithra', 'rostam', 'heracles', 'apollo'],
    comparePair: ['rostam', 'heracles'],
  },
  {
    id: 'iran-india',
    from: 'iran',
    to: 'india',
    color: '#D48A3B',
    shortLabel: 'اوستا ↔ ریگ‌ودا (دیو/دِوا)',
    title: 'پیوند ایران و هند ودایی: ریشه‌ی مشترک هندوایرانی',
    summary:
      'اوستا و ریگ‌ودا از یک ریشه‌ی زبانی-اسطوره‌ای می‌آیند: میترا/میتره، هوم/سومه و ییمه/یمه مشترک‌اند، اما واژگان «اهورا/اسورا» و «دیو/دِوا» در دو سو معنای وارونه پیدا کردند.',
    entityIds: ['daeva-deva', 'haoma-soma', 'mithra', 'jamshid'],
    comparePair: ['daeva-deva', 'haoma-soma'],
  },
  {
    id: 'norse-greece',
    from: 'norse',
    to: 'greece',
    color: '#7C94AD',
    shortLabel: 'زئوس ↔ اودین (پادشاهان آسمان)',
    title: 'پیوند نورس و یونان: پادشاهان آسمان و تقدیر',
    summary:
      'هر دو سنتِ هندواروپایی از خدایان طوفان و آسمان (زئوس و ثور/اودین)، نبرد با غول‌ها و تیتان‌ها و مفهومِ تقدیرِ گریزناپذیر سخن می‌گویند.',
    entityIds: ['zeus', 'odin', 'thor', 'hades'],
    comparePair: ['zeus', 'odin'],
  },
  {
    id: 'elam-iran',
    from: 'elam',
    to: 'iran',
    color: '#6B8E7E',
    shortLabel: 'کی‌تِن ↔ فرّه کیانی',
    title: 'پیوند ایلام و ایران باستان: تداوم فرهنگی فلات ایران',
    summary:
      'تمدن ایلام در شوش و انشان پیش از هخامنشیان زیست و مفاهیمی چون «کی‌تِن» (فرّ و حمایت الهی) و سنت‌های اداری و دینی‌اش در ایرانِ هخامنشی تداوم یافت.',
    entityIds: ['kiten-elam', 'khvarenah', 'humban', 'inshushinak'],
    comparePair: ['kiten-elam', 'khvarenah'],
  },
];

// 16 Outgoing Local Mythic Connection Lines (visible at deep zoom >= 2.1, highlighted on place select!)
export const LOCAL_MAP_LINKS: LocalMapLink[] = [
  { id: 'damavand-sistan', fromPlaceId: 'damavand', toPlaceId: 'sistan', fromLon: 52.1, fromLat: 35.95, toLon: 61.5, toLat: 31.0, label: 'مسیر حماسی شاهنامه', color: '#C89B54', regionId: 'iran', entityId: 'rostam' },
  { id: 'damavand-balkh', fromPlaceId: 'damavand', toPlaceId: 'balkh', fromLon: 52.1, fromLat: 35.95, toLon: 66.89, toLat: 36.75, label: 'تیر آرش تا مرز جیحون', color: '#C89B54', regionId: 'iran', entityId: 'arash' },
  { id: 'alborz-tus', fromPlaceId: 'alborz-hara', toPlaceId: 'tus', fromLon: 50.9, fromLat: 36.4, toLon: 59.51, toLat: 36.48, label: 'سیمرغ و روایت فردوسی', color: '#C89B54', regionId: 'iran', entityId: 'simurgh' },
  { id: 'taqbostan-rome', fromPlaceId: 'taq-bostan', toPlaceId: 'rome', fromLon: 47.13, fromLat: 34.39, toLon: 12.49, toLat: 41.9, label: 'گسترش آیین میترا به روم', color: '#B0745D', regionId: 'iran', entityId: 'mithra' },
  { id: 'persepolis-takht', fromPlaceId: 'persepolis', toPlaceId: 'takht-soleyman', fromLon: 52.89, fromLat: 29.93, toLon: 47.23, toLat: 36.6, label: 'پیوند فرّه و آذرگشسب', color: '#C89B54', regionId: 'iran', entityId: 'khvarenah' },
  { id: 'susa-persepolis', fromPlaceId: 'susa', toPlaceId: 'persepolis', fromLon: 48.25, fromLat: 32.19, toLon: 52.89, toLat: 29.93, label: 'تداوم کی‌تِن تا فرّه هخامنشی', color: '#6B8E7E', regionId: 'elam', entityId: 'kiten-elam' },
  { id: 'chogha-anshan', fromPlaceId: 'chogha-zanbil', toPlaceId: 'anshan', fromLon: 48.52, fromLat: 32.01, toLon: 52.4, toLat: 30.01, label: 'محور دشت شوش تا انشان', color: '#6B8E7E', regionId: 'elam', entityId: 'humban' },
  { id: 'giza-abydos', fromPlaceId: 'giza', toPlaceId: 'abydos', fromLon: 31.13, fromLat: 29.97, toLon: 31.92, toLat: 26.18, label: 'زیارتگاه اوزیریس و رستاخیز', color: '#3A7D8C', regionId: 'egypt', entityId: 'osiris' },
  { id: 'heliopolis-thebes', fromPlaceId: 'heliopolis', toPlaceId: 'thebes', fromLon: 31.32, fromLat: 30.13, toLon: 32.6, toLat: 25.74, label: 'سفر خورشید (رع و آمون)', color: '#3A7D8C', regionId: 'egypt', entityId: 'ra' },
  { id: 'thebes-aswan', fromPlaceId: 'thebes', toPlaceId: 'aswan', fromLon: 32.6, fromLat: 25.74, toLon: 32.88, toLat: 24.02, label: 'آیین ایزیس تا معبد فیله', color: '#3A7D8C', regionId: 'egypt', entityId: 'isis' },
  { id: 'olympus-delphi', fromPlaceId: 'olympus', toPlaceId: 'delphi', fromLon: 22.35, fromLat: 40.08, toLon: 22.5, toLat: 38.48, label: 'وحی آپولو و فرمان زئوس', color: '#B0745D', regionId: 'greece', entityId: 'apollo' },
  { id: 'troy-ithaca', fromPlaceId: 'troy', toPlaceId: 'ithaca', fromLon: 26.24, fromLat: 39.95, toLon: 20.66, toLat: 38.36, label: 'سفر ده‌ساله‌ی اودیسه', color: '#B0745D', regionId: 'greece', entityId: 'odysseus' },
  { id: 'mycenae-crete', fromPlaceId: 'mycenae', toPlaceId: 'crete', fromLon: 22.75, fromLat: 37.73, toLon: 25.14, toLat: 35.3, label: 'دوازده خوان هراکلس', color: '#B0745D', regionId: 'greece', entityId: 'heracles' },
  { id: 'uppsala-iceland', fromPlaceId: 'uppsala', toPlaceId: 'iceland', fromLon: 17.63, fromLat: 59.89, toLon: -19.0, toLat: 64.9, label: 'انتقال و ثبت ادای منظوم', color: '#7C94AD', regionId: 'norse', entityId: 'yggdrasil' },
  { id: 'norway-york', fromPlaceId: 'norway', toPlaceId: 'york', fromLon: 8.5, fromLat: 61.0, toLon: -1.08, toLat: 53.95, label: 'مسیر وایکینگ‌ها به بریتانیا', color: '#7C94AD', regionId: 'norse', entityId: 'thor' },
  { id: 'balkh-gandhara', fromPlaceId: 'balkh', toPlaceId: 'gandhara', fromLon: 66.89, fromLat: 36.75, toLon: 72.8, toLat: 33.74, label: 'چهارراه ایران و هند ودایی', color: '#D48A3B', regionId: 'india', entityId: 'daeva-deva' },
];

// Map country ISO -> owning region for direct country clicks & subtle tinting
export const COUNTRY_TO_REGION: Record<string, MapRegion> = {};
for (const r of REGIONS) {
  if (r.id === 'elam') continue; // IRN defaults to iran when clicked, elam has its own Susa pin
  for (const iso of r.countryIsos) {
    COUNTRY_TO_REGION[iso] = r;
  }
}
