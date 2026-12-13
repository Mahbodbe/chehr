import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Download, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';

interface QuizViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

type QuizScope = 'all' | 'iran' | 'egypt' | 'greece' | 'norse';

interface QuizQuestion {
  id: string;
  scope: Exclude<QuizScope, 'all'>;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  entityId: string;
}

const QUESTION_BANK: QuizQuestion[] = [
  // Iran
  {
    id: 'q-tirgan',
    scope: 'iran',
    prompt: 'چرا جشن تیرگان که «روز سیزدهم ماه تیر» در تقویم زرتشتی است، در تقویم خورشیدی رسمی امروز ۱۰ تیر می‌شود؟',
    options: [
      'چون در تقویم زرتشتی همه‌ی ماه‌ها ۳۰ روزه‌اند اما سه ماه بهار در تقویم رسمی ۳۱ روزه است',
      'چون در دوره‌ی ساسانی ۳ روز از ماه تیر حذف شد',
      'چون سال کبیسه‌ی زرتشتی هر ۳ سال یک‌بار بود',
      'به دلیل تفاوت گاه‌شماری قمری و خورشیدی',
    ],
    correctIndex: 0,
    explanation:
      'در گاه‌شماری زرتشتی هر ۱۲ ماه دقیقاً ۳۰ روز دارند؛ به دلیل ۳۱روزه بودن فروردین، اردیبهشت و خرداد در تقویم رسمی، ۱۳ تیر زرتشتی ۳ روز جلوتر می‌افتد و برابر با ۱۰ تیر خورشیدی می‌شود.',
    entityId: 'zoroastrian-calendar',
  },
  {
    id: 'q-chinvat',
    scope: 'iran',
    prompt: 'در اساطیر ایران باستان، روانِ انسان بر سر پل چینوَد با تجسمِ وجدان و کردارِ خود به چه نامی روبه‌رو می‌شود؟',
    options: ['فروشی', 'دِئنا (Daēnā)', 'اَشَه', 'سوشیانت'],
    correctIndex: 1,
    explanation:
      'بر اساس هادخت‌نسک و بندهش، «دِئنا» تجسم اندیشه، گفتار و کردارِ خودِ انسان است که در سپیده‌دم روز چهارم پس از مرگ به استقبال روان می‌آید.',
    entityId: 'chinvat-bridge',
  },
  {
    id: 'q-daeva',
    scope: 'iran',
    prompt: 'وارونگی مشهور واژگان هندوایرانی میان اوستا و ریگ‌ودا درباره‌ی کدام دو واژه رخ داده است؟',
    options: [
      'سیمرغ و گارودا',
      'اهورا/اسورا در برابر دیو/دِوا',
      'میترا و وارونا',
      'جمشید و منو',
    ],
    correctIndex: 1,
    explanation:
      'در ایران «اهورا» سرورِ نیک ماند و «دیو» منفی شد؛ در هندِ متأخر دقیقاً برعکس، «دِوا» خدای آسمانی ماند و «اسورا» معنای منفی گرفت.',
    entityId: 'daeva-deva',
  },
  {
    id: 'q-fire-myth',
    scope: 'iran',
    prompt: 'در شاهنامه‌ی فردوسی، کشف آتش و بنیان‌گذاری جشن سده به کدام شهریار پیشدادی نسبت داده شده است؟',
    options: ['جمشید', 'تهمورث', 'هوشنگ', 'فریدون'],
    correctIndex: 2,
    explanation:
      'هوشنگ سنگی به سوی مار سیاه انداخت و از برخورد دو سنگ جرقه‌ی آتش جست؛ همان شب را «جشن سده» نامید.',
    entityId: 'event-sadeh-fire',
  },
  {
    id: 'q-tishtrya',
    scope: 'iran',
    prompt: 'ایزد بارانِ ایران باستان «تیشتر / تیر» با کدام ستاره‌ی درخشان آسمان پیوند دارد و رقیبش در نبرد خشکسالی کیست؟',
    options: [
      'ستاره‌ی شباهنگ (Sirius) در برابر دیو اَپوش',
      'ستاره‌ی قطبی در برابر ضحاک',
      'سیاره‌ی بهرام در برابر خشم',
      'خورشید در برابر بوشاسب',
    ],
    correctIndex: 0,
    explanation:
      'در تیریشت اوستا، تیشتر (ستاره‌ی شباهنگ) در پیکر اسب سپید با دیو خشکسالی «اَپوش» (اسب سیاه بی‌موی) می‌جنگد تا آب‌ها را آزاد کند.',
    entityId: 'tishtrya',
  },

  // Egypt
  {
    id: 'q-maat-asha',
    scope: 'egypt',
    prompt: 'کدام مفهوم در مصر باستان هم‌ارزِ «اَشَه» در ایران (هم نظم کیهانی و هم راستی اخلاقی) است و پرِ شترمرغش در ترازوی قلب گذاشته می‌شود؟',
    options: ['دوات', 'ماعت (Maat)', 'آخ', 'نون'],
    correctIndex: 1,
    explanation:
      'ماعت هم قانونِ نظم ستارگان و نیل است و هم معیارِ سبک‌وزنیِ قلب انسان در تالار داوریِ فصل ۱۲۵ کتاب مردگان.',
    entityId: 'maat',
  },
  {
    id: 'q-bennu',
    scope: 'egypt',
    prompt: 'پرنده‌ی خورشیدیِ هلیوپولیس که یونانیان اسطوره‌ی «ققنوس» (Phoenix) را بر پایه‌ی آن پرداختند چه نام داشت؟',
    options: ['بِنّو (Bennu)', 'آمیت', 'خپری', 'نفتیس'],
    correctIndex: 0,
    explanation:
      'بنّو حواصیلی زرین و روانِ زنده‌ی رع بود؛ هرودوت گزارش مصریان از این پرنده را به جهان یونانی برد و هسته‌ی افسانه‌ی ققنوس شکل گرفت.',
    entityId: 'bennu',
  },
  {
    id: 'q-sekhmet',
    scope: 'egypt',
    prompt: 'رع برای متوقف کردن خشمِ «سخمت» و نجات بشریت از چه ترفندی استفاده کرد؟',
    options: [
      'او را در دوات زندانی کرد',
      'دشت را با هفت هزار خمره آبجوی سرخ‌رنگ پوشاند تا شبیه خون شود',
      'تحوت نام پنهان او را خواند',
      'ست با نیزه او را عقب راند',
    ],
    correctIndex: 1,
    explanation:
      'در کتاب گاو آسمانی، رع با خاک اخرای سرخ آبجوها را رنگ کرد؛ سخمت به گمان خون نوشید، مست شد و به خواب رفت و بشریت نجات یافت.',
    entityId: 'sekhmet',
  },
  {
    id: 'q-ptah-egypt',
    scope: 'egypt',
    prompt: 'نام انگلیسی کشور مصر (Egypt / Aigyptos) از نیایشگاه کدام ایزدِ آفریننده در شهر ممفیس گرفته شده است؟',
    options: ['آمون', 'پتاح (حوت-کا-پتاح)', 'اوزیریس', 'خنوم'],
    correctIndex: 1,
    explanation:
      'یونانیان نام «حوت-کا-پتاح» (نیایشگاهِ کا/روانِ پتاح در ممفیس) را به‌صورت «آیگوپتوس» تلفظ کردند و بر کل سرزمین مصر گذاشتند.',
    entityId: 'ptah',
  },
  {
    id: 'q-imhotep',
    scope: 'egypt',
    prompt: 'نخستین معمار و مهندسِ نامدار در تاریخ بشر (طراح هرم پلکانی سقاره) که قرن‌ها بعد به مقام ایزد پزشکی رسید کیست؟',
    options: ['آخناتون', 'توت‌عنخ‌آمون', 'ایمحوتِپ (Imhotep)', 'پتاح‌حتپ'],
    correctIndex: 2,
    explanation:
      'ایمحوتپ وزیر و معمار فرعون جوزر (حدود ۲۶۵۰ پ.م.) بود که یونانیان بعدها او را همتای اسکلپیوس (ایزد پزشکی) دانستند.',
    entityId: 'imhotep',
  },

  // Greece
  {
    id: 'q-prometheus',
    scope: 'greece',
    prompt: 'تفاوتِ بنیادینِ اسطوره‌ی پیدایش آتش در یونان (پرومتئوس) و ایران (هوشنگ) چیست؟',
    options: [
      'در یونان آتش با دزدی از خدایان و کیفر همراه است، در ایران با کشف و جشن سده',
      'در هر دو سنت آتش از دریا به دست می‌آید',
      'در ایران آتش را سیمرغ می‌آورد و در یونان آتنا',
      'در هر دو سنت آورنده‌ی آتش به کوه زنجیر می‌شود',
    ],
    correctIndex: 0,
    explanation:
      'پرومتئوس برای آوردن آتش به انسان‌ها به صخره‌ی قفقاز زنجیر می‌شود، اما در شاهنامه هوشنگ به سپاس از کشف آتش جشن سده برپا می‌کند.',
    entityId: 'fire-myth',
  },
  {
    id: 'q-pandora',
    scope: 'greece',
    prompt: 'پس از آنکه پاندورا درِ کوزه‌ی مُهرشده را گشود و رنج‌ها در جهان پراکنده شدند، تنها چه چیزی در تهِ کوزه باقی ماند؟',
    options: ['خرد', 'امید (Elpis)', 'فراموشی', 'آتش'],
    correctIndex: 1,
    explanation:
      'در کارها و روزهای هزیود، تنها «امید» در کوزه ماند—معمایی که فیلسوفان تا امروز درباره‌ی تسلی‌بخش یا فریبنده بودنش بحث می‌کنند.',
    entityId: 'prometheus-pandora',
  },
  {
    id: 'q-odysseus',
    scope: 'greece',
    prompt: 'اودیسئوس در برابر غولِ یک‌چشم «پولیفموس» (سیکلوپ) نام خود را چه معرفی کرد تا با نیرنگ بگریزد؟',
    options: ['آشیل', '«هیچ‌کس» (Outis)', 'هرمس', 'پسر پوسیدون'],
    correctIndex: 1,
    explanation:
      'وقتی پولیفموس فریاد زد «هیچ‌کس مرا کور کرده است!»، دیگر سیکلوپ‌ها پنداشتند دیوانه شده و به کمکش نیامدند.',
    entityId: 'odysseus',
  },
  {
    id: 'q-sisyphus',
    scope: 'greece',
    prompt: 'کدام فیلسوف معاصر از کیفرِ ابدیِ «سیزیف» (غلتاندن سنگ به قله و سقوط دوباره‌ی آن) برای تبیین فلسفه‌ی پوچی بهره برد؟',
    options: ['آلبر کامو', 'فردریش نیچه', 'مارتین هایدگر', 'کانت'],
    correctIndex: 0,
    explanation:
      'آلبر کامو در کتاب «افسانه‌ی سیزیف» (۱۹۴۲) می‌نویسد: «باید سیزیف را خوشبخت تصور کرد.»',
    entityId: 'sisyphus-tantalus',
  },
  {
    id: 'q-thoth-hermes',
    scope: 'greece',
    prompt: 'ایزد یونانی «هرمس» در دوران هلنیستی با کدام ایزد مصری درآمیخت و سنتِ «هرمسِ تریسمگیستوس» را پدید آورد؟',
    options: ['رع', 'تحوت (Thoth)', 'سِت', 'پتاح'],
    correctIndex: 1,
    explanation:
      'هرمس و تحوت هر دو پیام‌آور، نگهبانِ دانش و راهنمای روان‌ها بودند؛ پیوندشان در اسکندریه سرچشمه‌ی متون هرمسی شد.',
    entityId: 'thoth',
  },

  // Norse
  {
    id: 'q-odin-eye',
    scope: 'norse',
    prompt: 'اودین، شهریار آسگارد، برای نوشیدن از چشمه‌ی خردِ «میمیر» چه بهایی پرداخت کرد؟',
    options: ['چکش میولنیر را بخشید', 'یکی از چشمان خود را در چشمه انداخت', 'دست راستش را فدا کرد', 'تخت آسگارد را واگذار کرد'],
    correctIndex: 1,
    explanation:
      'اودین یک چشم خود را در چشمه‌ی میمیر گرو گذاشت و نه شبانه‌روز بر درخت ایگدراسیل آویخت تا راز خط رون (Runes) را دریابد.',
    entityId: 'odin',
  },
  {
    id: 'q-baldr',
    scope: 'norse',
    prompt: 'تنها گیاهی که فریگ از آن سوگند نگرفت و لوکی با آن تیرِ مرگِ «بالدر» را ساخت چه بود؟',
    options: ['گیاه دارواش (Mistletoe)', 'درخت زبان‌گنجشک', 'نیلوفر آبی', 'رازیانه'],
    correctIndex: 0,
    explanation:
      'فریگ گیاه دارواش را بیش از حد کوچک و بی‌آزار پنداشت؛ لوکی شاخه‌ای از آن را به دست هودرِ نابینا داد و مرگ بالدر زنگِ آغاز رگناروک شد.',
    entityId: 'baldr',
  },
  {
    id: 'q-ragnarok',
    scope: 'norse',
    prompt: 'در اساطیر نورس، نبردِ پایانی جهان که به مرگ اودین، ثور و بسیاری از خدایان و سپس زایش جهانِ نو می‌انجامد چه نام دارد؟',
    options: ['فرشگرد', 'رگناروک (Ragnarök)', 'والهالا', 'فیمبول‌وینتر'],
    correctIndex: 1,
    explanation:
      'رگناروک به معنای «سرنوشتِ خدایان» است و از نظر ساختارِ فرجام‌شناختی اغلب با «فرشگرد» در ایران باستان مقایسه می‌شود.',
    entityId: 'ragnarok',
  },
  {
    id: 'q-fenrir',
    scope: 'norse',
    prompt: 'کدام ایزد نورس برای آنکه گرگ غول‌پیکر «فنریر» بپذیرد زنجیر جادویی گلیپنیر را ببندند، دست راستش را در دهان او گذاشت و از دست داد؟',
    options: ['ثور', 'تیر (Týr)', 'هایمدال', 'فری'],
    correctIndex: 1,
    explanation:
      'تیر (هم‌ریشه با زئوس و دیو هندواروپایی) ایزد دادگری و شجاعت بود که برای حفظ پیمان و امنیت جهان دست خود را فدا کرد.',
    entityId: 'fenrir',
  },
  {
    id: 'q-yggdrasil',
    scope: 'norse',
    prompt: 'درختِ کیهانیِ عظیمی که نُه جهانِ اساطیر نورس را به هم پیوند می‌دهد چه نام دارد؟',
    options: ['ایگدراسیل (Yggdrasil)', 'گائوکرنه', 'هوم سپید', 'بیفروست'],
    correctIndex: 0,
    explanation:
      'ایگدراسیل درخت زبان‌گنجشکِ همیشهسبزی است که ریشه‌هایش تا آسگارد، یوتون‌هایم و نیفل‌هایم کشیده شده است.',
    entityId: 'yggdrasil',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const SCOPE_LABELS: Record<QuizScope, string> = {
  all: 'همه‌ی سنت‌ها (۵ پرسش)',
  iran: 'ایران باستان',
  egypt: 'مصر باستان',
  greece: 'یونان باستان',
  norse: 'اساطیر نورس',
};

export function QuizView({ allEntities, onSelectEntity }: QuizViewProps) {
  const [scope, setScope] = useState<QuizScope>('all');
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    void seed;
    const pool = scope === 'all' ? QUESTION_BANK : QUESTION_BANK.filter((q) => q.scope === scope);
    return shuffle(pool).slice(0, 5);
  }, [scope, seed]);

  const current = questions[idx];

  const reset = (nextScope: QuizScope = scope) => {
    setScope(nextScope);
    setSeed((s) => s + 1);
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const choose = (optIndex: number) => {
    if (selected !== null) return;
    setSelected(optIndex);
    if (optIndex === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const rank =
    score === questions.length
      ? 'اسطوره‌شناسِ چِهر'
      : score >= 4
      ? 'راویِ دانای اساطیر'
      : score >= 2
      ? 'جوینده‌ی کهن‌الگوها'
      : 'رهجوی نوآموزِ اطلس';

  const downloadScoreCard = () => {
    const W = 1200;
    const H = 630;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#151311';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(209, 164, 92, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.fillStyle = '#C89B54';
    ctx.fillRect(28, 28, W - 56, 7);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D1A45C';
    ctx.font = '600 26px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(`آزمون اسطوره‌شناسی چِهر  •  ${SCOPE_LABELS[scope]}`, W / 2, 130);

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 84px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(
      `${score.toLocaleString('fa-IR')} از ${questions.length.toLocaleString('fa-IR')}`,
      W / 2,
      275
    );

    ctx.fillStyle = '#E0C48F';
    ctx.font = '700 42px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(rank, W / 2, 365);

    ctx.fillStyle = '#B8AE9E';
    ctx.font = '400 24px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText('چهار سنت ایران، مصر، یونان و نورس در یک اطلس مستند', W / 2, 445);

    ctx.fillStyle = '#8F877B';
    ctx.direction = 'ltr';
    ctx.font = '500 22px ui-monospace, monospace';
    ctx.fillText('mahbodbe.github.io/chehr', W / 2, 555);

    const a = document.createElement('a');
    a.download = `chehr-quiz-${score}-of-${questions.length}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const linkedEntity = current ? allEntities.find((e) => e.id === current.entityId) : undefined;

  return (
    <section className="tree-panel" aria-label="آزمون کوتاه اسطوره‌شناسی">
      <div
        className="tree-header"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <strong style={{ fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Sparkles size={17} color="var(--accent-bronze)" />
            آزمون تعاملی اسطوره‌شناسی (چند چهره می‌شناسی؟)
          </strong>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            ۵ پرسش کوتاه با پاسخ تشریحی، لینک مستقیم به جُستارها و کارت امتیاز قابل اشتراک‌گذاری
          </div>
        </div>
        <div className="chip-row">
          {(Object.keys(SCOPE_LABELS) as QuizScope[]).map((sc) => (
            <button
              key={sc}
              type="button"
              className="chip"
              aria-pressed={scope === sc}
              onClick={() => reset(sc)}
            >
              {SCOPE_LABELS[sc]}
            </button>
          ))}
        </div>
      </div>

      {finished ? (
        <div style={{ textAlign: 'center', padding: '28px 16px', maxWidth: 600, margin: '0 auto' }}>
          <Award size={44} color="var(--accent-bronze)" style={{ marginBottom: 10 }} />
          <h3 style={{ margin: '0 0 8px', fontSize: '1.5rem' }}>
            امتیاز شما: {score.toLocaleString('fa-IR')} از {questions.length.toLocaleString('fa-IR')}
          </h3>
          <p style={{ margin: '0 0 18px', fontSize: '1.1rem', color: 'var(--accent-bronze)', fontWeight: 700 }}>
            لقب شما: {rank}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn" onClick={downloadScoreCard}>
              <Download size={16} />
              ذخیره‌ی کارت امتیاز (PNG برای توییتر)
            </button>
            <button type="button" className="btn" onClick={() => reset(scope)}>
              <RotateCcw size={16} />
              دور جدید با پرسش‌های تازه
            </button>
          </div>
        </div>
      ) : (
        current && (
          <div style={{ maxWidth: 740, margin: '12px auto 0' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.84rem',
                color: 'var(--ink-muted)',
                marginBottom: 12,
              }}
            >
              <span>
                پرسش {(idx + 1).toLocaleString('fa-IR')} از {questions.length.toLocaleString('fa-IR')}
              </span>
              <span>امتیاز فعلی: {score.toLocaleString('fa-IR')}</span>
            </div>

            <h3 style={{ margin: '0 0 16px', fontSize: '1.12rem', lineHeight: 1.75 }}>{current.prompt}</h3>

            <div style={{ display: 'grid', gap: 10 }}>
              {current.options.map((opt, i) => {
                const isPicked = selected === i;
                const isCorrect = i === current.correctIndex;
                let borderColor = 'var(--border-subtle)';
                let bg = 'var(--bg-surface)';
                if (selected !== null) {
                  if (isCorrect) {
                    borderColor = '#4e7264';
                    bg = 'rgba(78, 114, 100, 0.14)';
                  } else if (isPicked) {
                    borderColor = 'var(--accent-ochre)';
                    bg = 'rgba(158, 59, 46, 0.14)';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => choose(i)}
                    style={{
                      textAlign: 'right',
                      padding: '13px 16px',
                      borderRadius: 10,
                      border: `1.5px solid ${borderColor}`,
                      background: bg,
                      color: 'var(--ink-primary)',
                      font: 'inherit',
                      fontSize: '0.95rem',
                      cursor: selected === null ? 'pointer' : 'default',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <span>{opt}</span>
                    {selected !== null && isCorrect && <CheckCircle2 size={18} color="#4e7264" />}
                    {selected !== null && isPicked && !isCorrect && <XCircle size={18} color="var(--accent-ochre)" />}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div
                className="compare-meta-block"
                style={{ marginTop: 16, borderColor: 'var(--accent-bronze)' }}
              >
                <p style={{ margin: '0 0 12px', lineHeight: 1.85 }}>{current.explanation}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
                  {linkedEntity && (
                    <button
                      type="button"
                      className="chip"
                      onClick={() => onSelectEntity(linkedEntity.id)}
                    >
                      باز کردن جُستار «{linkedEntity.title}» ←
                    </button>
                  )}
                  <button type="button" className="btn" onClick={next}>
                    {idx + 1 >= questions.length ? 'مشاهده‌ی نتیجه‌ی نهایی' : 'پرسش بعدی ←'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </section>
  );
}
