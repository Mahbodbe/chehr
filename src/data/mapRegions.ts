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
}

export const REGIONS: MapRegion[] = [
  {
    id: 'iran',
    name: 'فلات ایران و البرز',
    shortName: 'ایران باستان',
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
  },
  {
    id: 'egypt',
    name: 'دره‌ی نیل و مصر باستان',
    shortName: 'مصر باستان',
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
    storyIds: ['oedipus-tragedy-story'],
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
    storyIds: [],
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

export const ARCS: { from: string; to: string; color: string }[] = [
  { from: 'egypt', to: 'iran', color: '#3A7D8C' },
  { from: 'greece', to: 'iran', color: '#B0745D' },
  { from: 'iran', to: 'india', color: '#D48A3B' },
  { from: 'norse', to: 'greece', color: '#7C94AD' },
  { from: 'elam', to: 'iran', color: '#6B8E7E' },
];

// Map country ISO -> owning region for direct country clicks & subtle tinting
export const COUNTRY_TO_REGION: Record<string, MapRegion> = {};
for (const r of REGIONS) {
  if (r.id === 'elam') continue; // IRN defaults to iran when clicked, elam has its own Susa pin
  for (const iso of r.countryIsos) {
    COUNTRY_TO_REGION[iso] = r;
  }
}
