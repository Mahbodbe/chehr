export interface MapPlace {
  id: string;
  name: string;
  lon: number;
  lat: number;
  note: string;
  entityId?: string;
  storyId?: string;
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
    landmarks: 'کوه هرا (البرز) · طاق‌بستان · سیستان · دماوند · تخت‌جمشید',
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
      {
        id: 'damavand',
        name: 'دماوند',
        lon: 52.1,
        lat: 35.95,
        note: 'محل بند شدن ضحاک به دست فریدون و خاستگاه پرتاب تیر آرش کمانگیر.',
        entityId: 'zahhak',
        storyId: 'arash-the-archer',
      },
      {
        id: 'sistan',
        name: 'سیستان',
        lon: 61.5,
        lat: 31.0,
        note: 'زادگاه رستم دستان و خاندان سام و زال در شاهنامه.',
        entityId: 'rostam',
        storyId: 'haft-khan-rostam',
      },
      {
        id: 'persepolis',
        name: 'تخت‌جمشید',
        lon: 52.89,
        lat: 29.93,
        note: 'نماد فرّه کیانی، آیین‌های نوروزی و پیوند شاهنشاهی هخامنشی با اهورامزدا.',
        entityId: 'khvarenah',
      },
      {
        id: 'taq-bostan',
        name: 'طاق‌بستان',
        lon: 47.13,
        lat: 34.39,
        note: 'نگاره‌های نامدار ساسانی از آناهیتا، میترا و آیین اعطای حلقه فرّه.',
        entityId: 'anahita',
      },
    ],
  },
  {
    id: 'elam',
    name: 'شوش و عیلام باستان',
    shortName: 'عیلام',
    subtitle: 'ایرانِ پیشازرتشتی (خوزستان و فارس)',
    lon: 48.25,
    lat: 31.8,
    labelDy: 24,
    color: '#6B8E7E',
    countryIsos: ['IRN'],
    landmarks: 'شوش · زیگورات چغازنبیل · کورانگون · کول‌فرح ایذه · انشان',
    description:
      'کهن‌ترین لایه‌ی تمدنی و اسطوره‌ای فلات ایران پیش از ورود آریایی‌ها: زیگورات چغازنبیل، ایزد خورشید ناهونته، داوری ترازودار اینشوشیناک و پیوند زنده با تخت‌جمشید.',
    entityIds: [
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
      {
        id: 'susa',
        name: 'شوش',
        lon: 48.25,
        lat: 32.19,
        note: 'پایتخت کهن عیلام و کانون پرستش اینشوشیناک، داور مردگان.',
        entityId: 'inshushinak',
      },
      {
        id: 'chogha-zanbil',
        name: 'چغازنبیل',
        lon: 48.52,
        lat: 32.01,
        note: 'زیگورات بزرگ عیلامی ساخته‌شده برای ناپیرشا و اینشوشیناک.',
        entityId: 'chogha-zanbil-kurangun',
      },
      {
        id: 'izeh',
        name: 'کول‌فرح (ایذه)',
        lon: 49.87,
        lat: 31.83,
        note: 'نیایشگاه صخره‌ای عیلامی با نقش‌برجسته‌های آیین قربانی و موسیقی.',
        entityId: 'kul-e-farah-shekaft-salman',
      },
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
    landmarks: 'فلات جیزه · کارناک · دره‌ی پادشاهان · ابیدوس · اسوان',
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
      {
        id: 'giza',
        name: 'جیزه',
        lon: 31.13,
        lat: 29.97,
        note: 'اهرام بزرگ و ابوالهول؛ نگهبان آستانه‌ی خورشید و فرعون.',
        entityId: 'sphinx-egypt',
      },
      {
        id: 'abydos',
        name: 'ابیدوس',
        lon: 31.92,
        lat: 26.18,
        note: 'مقدس‌ترین زیارتگاه اوزیریس و مرکز آیین‌های رستاخیز در مصر.',
        entityId: 'osiris',
        storyId: 'story-osiris-myth',
      },
      {
        id: 'thebes',
        name: 'تبس و دره‌ی پادشاهان',
        lon: 32.6,
        lat: 25.74,
        note: 'آرامگاه‌های پادشاهان با متون آم‌دوات و سفر شبانه‌ی رع.',
        entityId: 'ra',
        storyId: 'story-ra-night-journey',
      },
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
    landmarks: 'کوه المپ · آتن · دلفی · تبس · تروا · جزیره‌ی کرت · رم',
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
      {
        id: 'olympus',
        name: 'کوه المپ',
        lon: 22.35,
        lat: 40.08,
        note: 'تختگاه زئوس و دوازده ایزد بزرگ المپ‌نشین در اساطیر یونان.',
        entityId: 'zeus',
      },
      {
        id: 'delphi',
        name: 'دلفی',
        lon: 22.5,
        lat: 38.48,
        note: 'نیایشگاه آپولو و پیشگوی نامدار دلفی (ناف جهان).',
        entityId: 'apollo',
      },
      {
        id: 'athens',
        name: 'آتن',
        lon: 23.72,
        lat: 37.98,
        note: 'شهر آتنا، پارتنون و خاستگاه تراژدی‌های سوفوکل و فلسفه‌ی یونان.',
        entityId: 'athena',
      },
      {
        id: 'rome',
        name: 'رم',
        lon: 12.49,
        lat: 41.9,
        note: 'کانون میترائیسم رومی و بازآفرینی اساطیر یونانی در جهان لاتین.',
        entityId: 'mithra',
      },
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
    landmarks: 'نروژ · ایسلند · سوئد · اوپسالا · دانمارک',
    description:
      'جهانِ درخت ایگدراسیل، آسگارد و یوتون‌هایم: داستان‌های اودین، ثور، لوکی، والکیری‌ها و سرنوشت نهایی خدایان در رگناروک.',
    entityIds: ['odin', 'thor', 'loki', 'fenrir', 'yggdrasil', 'jormungandr', 'baldr', 'ragnarok'],
    storyIds: ['ragnarok-full-story', 'odin-runes-yggdrasil'],
    places: [
      {
        id: 'uppsala',
        name: 'اوپسالا',
        lon: 17.63,
        lat: 59.89,
        note: 'بزرگ‌ترین نیایشگاه تاریخی اودین، ثور و فریر در سوئد باستان.',
        entityId: 'odin',
      },
      {
        id: 'iceland',
        name: 'ایسلند',
        lon: -19.0,
        lat: 64.9,
        note: 'سرزمینی که ادای منظوم و منثور (منابع اصلی اساطیر نورس) در آن ثبت شدند.',
        entityId: 'yggdrasil',
        storyId: 'ragnarok-full-story',
      },
      {
        id: 'norway',
        name: 'آبدره‌های نروژ',
        lon: 8.5,
        lat: 61.0,
        note: 'خاستگاه افسانه‌های ثور، غول‌های یخی یوتون‌هایم و سفرهای وایکینگ‌ها.',
        entityId: 'thor',
      },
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
    landmarks: 'دره‌ی سند · سرسوتی · پنجاب باستان',
    description:
      'هم‌ریشگی ژرف زبانی و اسطوره‌ای با ایران باستان: از میترا/میتره و هوم/سُومه تا وارونگی تاریخی اهورا/اسورا و دیو/دِوا.',
    entityIds: ['daeva-deva', 'haoma-soma', 'mithra', 'asha', 'jamshid'],
    storyIds: [],
    places: [
      {
        id: 'indus',
        name: 'دره‌ی سند و پنجاب',
        lon: 72.5,
        lat: 31.2,
        note: 'خاستگاه سرودهای ریگ‌ودا و هم‌ریشگی هوم/سومه و دیو/دِوا.',
        entityId: 'daeva-deva',
      },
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
    title: 'پیوند عیلام و ایران باستان: تداوم فرهنگی فلات ایران',
    summary:
      'تمدن عیلام در شوش و انشان پیش از هخامنشیان زیست و مفاهیمی چون «کی‌تِن» (فرّ و حمایت الهی) و سنت‌های اداری و دینی‌اش در ایرانِ هخامنشی تداوم یافت.',
    entityIds: ['kiten-elam', 'khvarenah', 'humban', 'inshushinak'],
    comparePair: ['kiten-elam', 'khvarenah'],
  },
];

// Map country ISO -> owning region for direct country clicks & subtle tinting
export const COUNTRY_TO_REGION: Record<string, MapRegion> = {};
for (const r of REGIONS) {
  if (r.id === 'elam') continue; // IRN defaults to iran when clicked, elam has its own Susa pin
  for (const iso of r.countryIsos) {
    COUNTRY_TO_REGION[iso] = r;
  }
}
