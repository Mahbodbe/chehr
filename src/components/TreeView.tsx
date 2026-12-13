import { useState } from 'react';
import { ChevronDown, ChevronLeft, GitFork } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';
import { TRADITIONS } from '../data/taxonomy';

interface TreeNodeData {
  id: string;
  label: string;
  note?: string;
  entityId?: string;
  children?: TreeNodeData[];
}

const MYTH_TREE: TreeNodeData[] = [
  {
    id: 'branch-cosmology',
    label: 'کیهان‌شناسی و آفرینش ایران باستان (اوستا و بندهش)',
    note: 'ساختار هستی، امشاسپندان، ایزدان و نبرد ۱۲هزارساله',
    children: [
      {
        id: 'n-ahura',
        label: 'اهورامزدا / هرمزد',
        entityId: 'ahura-mazda',
        note: 'آفریدگار یکتا در گاهان و فرمانروای روشنایی در بندهش',
        children: [
          {
            id: 'n-amesha',
            label: 'امشاسپندانِ شش‌گانه',
            entityId: 'amesha-spentas',
            children: [
              { id: 'n-vohu', label: 'وهومنه (بهمن — اندیشه‌ی نیک)', entityId: 'vohu-manah' },
              { id: 'n-asha', label: 'اَشَه وهیشتَه (اردیبهشت — راستی)', entityId: 'asha' },
              { id: 'n-khshathra', label: 'خشتروئیریه (شهریور — شهریاری آرمانی)', entityId: 'khshathra-vairya' },
              { id: 'n-armaiti', label: 'سپنتا آرمیتی (اسفند — فروتنی و زمین)', entityId: 'spenta-armaiti' },
              { id: 'n-haurvatat', label: 'خرداد و امرداد (کمال و بی‌مرگی)', entityId: 'haurvatat-ameretat' },
            ],
          },
          {
            id: 'n-yazatas',
            label: 'ایزدان بزرگِ اوستا',
            children: [
              { id: 'n-mithra', label: 'میترا / مهر (پیمان و نور)', entityId: 'mithra' },
              { id: 'n-anahita', label: 'آناهیتا (آب‌ها و باروری)', entityId: 'anahita' },
              { id: 'n-verethraghna', label: 'بهرام / وِرِثرَغنَه (پیروزی، ۱۰ کالبد)', entityId: 'verethraghna' },
              { id: 'n-sraosha', label: 'سروش و رشن (نگهبان شب و ترازودار عدالت)', entityId: 'sraosha-rashnu' },
              { id: 'n-atar', label: 'آذر (آتش مقدس و سه آتشکده‌ی بزرگ)', entityId: 'atar' },
              { id: 'n-tishtrya', label: 'تیشتر / تیر (ستاره‌ی شباهنگ و باران)', entityId: 'tishtrya' },
              { id: 'n-stars', label: 'ستوس، ونند و هفتورنگ (سه سپهبد دیگر آسمان)', entityId: 'satavaesa-vanant-haptoiringa' },
              { id: 'n-haoma', label: 'هوم / سُومه (گیاه و ایزد بی‌مرگی)', entityId: 'haoma-soma' },
              { id: 'n-fravashi', label: 'فروشی / فروهر (روان‌های نگهبان)', entityId: 'fravashi' },
              { id: 'n-ashtad', label: 'اَشتاد و رام', entityId: 'ashtad-ram' },
              { id: 'n-manthra', label: 'مانثره سپنته (کلام ورجاوند)', entityId: 'manthra-spenta' },
              { id: 'n-zam', label: 'زَم / زامیاد (ایزدبانوی زمین)', entityId: 'zam-zamyad' },
            ],
          },
          {
            id: 'n-creatures',
            label: 'موجودات و جغرافیای کیهانی فراخکرت',
            children: [
              { id: 'n-xar', label: 'خرِ سه‌پای (پالاینده‌ی اقیانوس)', entityId: 'three-legged-ass' },
              { id: 'n-kara', label: 'ماهیِ کَر و چمروش', entityId: 'kara-chamrosh' },
              { id: 'n-simurgh', label: 'سیمرغ (درخت همه‌تخم و البرز)', entityId: 'simurgh' },
              { id: 'n-sarsaok', label: 'گاوِ سَرسَئوک', entityId: 'sarsaok' },
              { id: 'n-airyanem', label: 'ایران‌ویج، کوه هرا و هفت‌کِشور', entityId: 'airyanem-vaeja' },
            ],
          },
          {
            id: 'n-eschatology',
            label: 'آخرت‌شناسی و نوسازی جهان',
            children: [
              { id: 'n-chinvat', label: 'پل چینوَد و دِئنا', entityId: 'chinvat-bridge' },
              { id: 'n-ardaviraf', label: 'ارداویراف‌نامه', entityId: 'ardaviraf' },
              { id: 'n-immortals', label: 'جاودانان ایران باستان (پشوتن و بهرام ورجاوند)', entityId: 'immortals-iran' },
              { id: 'n-saoshyant', label: 'سوشیانت', entityId: 'saoshyant' },
              { id: 'n-frasho', label: 'فرشگرد (تازه‌سازی نهایی جهان)', entityId: 'frashokereti' },
            ],
          },
        ],
      },
      {
        id: 'n-ahriman-branch',
        label: 'انگره‌مینو / اهریمن و نیروهای تقابل',
        entityId: 'two-spirits',
        children: [
          { id: 'n-druj', label: 'دروج (دروغ کیهانی)', entityId: 'druj' },
          { id: 'n-daeva', label: 'دیو / دِوا (وارونگی هندوایرانی)', entityId: 'daeva-deva' },
          { id: 'n-apaosha', label: 'اَپوش (دیو خشکسالی)', entityId: 'apaosha' },
          { id: 'n-aeshma', label: 'خشم و آز', entityId: 'aeshma-az' },
          { id: 'n-bushyasta', label: 'بوشاسب (دیو خواب‌آلودگی)', entityId: 'bushyasta' },
          { id: 'n-nasu', label: 'نَسو (دیو فساد)', entityId: 'nasu' },
          { id: 'n-asto', label: 'استوویهاد (دیو مرگ)', entityId: 'astovidhatu' },
          { id: 'n-akomana', label: 'اکومنه (بداندیشی)', entityId: 'akomana' },
          { id: 'n-jahi', label: 'جَهی', entityId: 'jahi' },
          { id: 'n-pairika', label: 'پری / پیریکه و فولکلور آل', entityId: 'pairika' },
        ],
      },
    ],
  },
  {
    id: 'branch-elam-pre',
    label: 'ایرانِ پیشازرتشتی و تمدن عیلام',
    note: 'کهن‌ترین لایه‌های دینی فلات ایران (۲۷۰۰ پ.م تا هندوایرانی باستان)',
    children: [
      {
        id: 'n-elam-pantheon',
        label: 'پانتئون تمدن عیلام (شوش، انشان و چغازنبیل)',
        children: [
          { id: 'n-inshushinak', label: 'اینشوشیناک (سرور شوش و چغازنبیل)', entityId: 'inshushinak' },
          { id: 'n-humban', label: 'هومبان (خدای آسمان تا تخت‌جمشید)', entityId: 'humban' },
          { id: 'n-napirisha', label: 'ناپیرشا (خدای انشان)', entityId: 'napirisha' },
          { id: 'n-kiririsha', label: 'کیریریشا و پینیکیر (ایزدبانوان مادر)', entityId: 'kiririsha-pinikir' },
        ],
      },
      {
        id: 'n-indo-iranian',
        label: 'ایزدان مشترکِ هندوایرانیِ پیشازرتشتی',
        children: [
          { id: 'n-vayu', label: 'وای / وایه (باد و فضا)', entityId: 'vayu' },
          { id: 'n-apam', label: 'اپام‌نپات (فرزند آب‌ها)', entityId: 'apam-napat' },
          { id: 'n-airyaman', label: 'آرْیَمَن و اَشی', entityId: 'airyaman-ashi' },
          { id: 'n-hvar', label: 'خورشید، ماه و دْرواسپ', entityId: 'hvar-mah-drvaspa' },
        ],
      },
    ],
  },
  {
    id: 'branch-shahnameh-dynasties',
    label: 'تبارنامه‌ی خاندان‌ها و شهریاران در شاهنامه',
    note: 'درختِ عمودیِ نسل به نسل از کیومرث تا ساسانیان',
    children: [
      {
        id: 'n-pishdadian',
        label: 'خاندان پیشدادیان (آغاز تمدن)',
        children: [
          {
            id: 'n-gayomart',
            label: 'کیومرث (نخستین انسان / شهریار)',
            entityId: 'gayomart',
            children: [
              { id: 'n-mashya', label: 'مَشی و مَشیانه (در روایت بندهش)', entityId: 'mashya-mashyana' },
              {
                id: 'n-hushang',
                label: 'هوشنگ (کشف آتش و جشن سده)',
                entityId: 'fire-myth',
                children: [
                  {
                    id: 'n-tahmuras',
                    label: 'تهمورث دیوبند (آموزگار خط)',
                    entityId: 'tahmuras',
                    children: [
                      { id: 'n-jamshid', label: 'جمشید (نوروز و وَرِ جمکرد)', entityId: 'jamshid' },
                    ],
                  },
                ],
              },
            ],
          },
          { id: 'n-zahhak', label: 'ضحاک ماردوش (هزار سال ستم)', entityId: 'zahhak' },
          {
            id: 'n-fereydun',
            label: 'فریدون و کاوه‌ی آهنگر',
            entityId: 'fereydun-kaveh',
            children: [
              {
                id: 'n-iraj',
                label: 'ایرج، سلم و تور (تقسیم جهان)',
                entityId: 'iraj-salm-tur',
                children: [
                  {
                    id: 'n-manuchehr',
                    label: 'منوچهر (دوران آرش کمانگیر)',
                    entityId: 'manuchehr',
                    children: [
                      { id: 'n-arash', label: 'آرش کمانگیر', entityId: 'arash' },
                      { id: 'n-nowzar', label: 'نوذر ← توسِ نوذر', entityId: 'nowzar' },
                    ],
                  },
                  {
                    id: 'n-afrasiyab',
                    label: 'شاخه‌ی تور ← افراسیاب (توران)',
                    entityId: 'afrasiyab',
                    children: [
                      { id: 'n-aghrires', label: 'اَغریرث (برادر نیک‌نهاد)', entityId: 'aghrires' },
                      { id: 'n-piran', label: 'پیرانِ ویسه (وزیر خردمند توران)', entityId: 'piran-viseh' },
                      { id: 'n-farangis', label: 'فرنگیس (مادر کیخسرو)', entityId: 'farangis' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'n-sistan',
        label: 'خاندان پهلوانیِ سیستان (گرشاسب تا رستم)',
        children: [
          {
            id: 'n-garshasp',
            label: 'گرشاسب (نیای اژدهاکش)',
            entityId: 'garshasp',
            children: [
              {
                id: 'n-sam',
                label: 'سام نریمان',
                entityId: 'sam-nariman',
                children: [
                  {
                    id: 'n-zal',
                    label: 'زال و رودابه (پرورده‌ی سیمرغ)',
                    entityId: 'zal-rudabeh',
                    children: [
                      {
                        id: 'n-rostam',
                        label: 'رستم دستان (و رخش)',
                        entityId: 'rostam',
                        children: [
                          { id: 'n-rakhsh', label: 'رخش (اسب افسانه‌ای)', entityId: 'rakhsh' },
                          {
                            id: 'n-sohrab',
                            label: 'سهراب (از تهمینه) ← برّزو',
                            entityId: 'sohrab',
                            children: [
                              { id: 'n-tahmineh', label: 'تهمینه', entityId: 'tahmineh' },
                              { id: 'n-gordafarid', label: 'گُردآفرید (نبرد با سهراب)', entityId: 'gordafarid' },
                              { id: 'n-barzu', label: 'برّزو (پسر سهراب)', entityId: 'barzu' },
                            ],
                          },
                          { id: 'n-faramarz', label: 'فرامرز', entityId: 'faramarz' },
                          { id: 'n-banu', label: 'بانوگشسب (دختر جنگجوی رستم)', entityId: 'banu-goshasp' },
                        ],
                      },
                      { id: 'n-shaghad', label: 'شغاد (برادر ناتنی و پایان رستم)', entityId: 'shaghad' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'n-kayanian',
        label: 'خاندان کیانیان',
        children: [
          {
            id: 'n-kayqobad',
            label: 'کی‌قباد (بنیان‌گذار کیانیان)',
            entityId: 'kay-qobad',
            children: [
              {
                id: 'n-kaykavus',
                label: 'کیکاووس (و سودابه)',
                entityId: 'kay-kavus',
                children: [
                  { id: 'n-sudabeh', label: 'سودابه', entityId: 'sudabeh' },
                  {
                    id: 'n-siyavash',
                    label: 'سیاوش (گذر از آتش)',
                    entityId: 'siyavash',
                    children: [
                      {
                        id: 'n-kaykhosrow',
                        label: 'کیخسرو (شهریار آرمانی)',
                        entityId: 'kay-khosrow',
                        children: [
                          { id: 'n-goudarz', label: 'گودرز و گیو ← بیژن و منیژه', entityId: 'goudarz-giv' },
                          { id: 'n-bijan', label: 'بیژن و منیژه', entityId: 'bijan-manijeh' },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                id: 'n-lohrasp',
                label: 'لهراسب',
                entityId: 'lohrasp',
                children: [
                  {
                    id: 'n-goshtasp',
                    label: 'گشتاسب، جاماسب و زرتشت',
                    entityId: 'goshtasp-jamasp',
                    children: [
                      { id: 'n-zarathushtra', label: 'اَشو زرتشت', entityId: 'zarathushtra' },
                      { id: 'n-katayun', label: 'کتایون (مادر اسفندیار)', entityId: 'katayun' },
                      { id: 'n-zarir', label: 'زریر (یادگار زریران)', entityId: 'zarir' },
                      {
                        id: 'n-esfandiyar',
                        label: 'اسفندیارِ رویین‌تن',
                        entityId: 'esfandiyar',
                        children: [
                          {
                            id: 'n-bahman',
                            label: 'بهمنِ اسفندیار ← همای چهرآزاد ← داراب و اسکندر',
                            entityId: 'bahman-esfandiyar',
                            children: [
                              { id: 'n-homay', label: 'همای چهرآزاد', entityId: 'homay-chehrazad' },
                              { id: 'n-darab', label: 'داراب و اسکندر', entityId: 'darab-eskandar' },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'n-sasanians',
        label: 'دوره‌ی ساسانیان در شاهنامه و تاریخ',
        children: [
          { id: 'n-ardashir', label: 'اردشیر بابکان', entityId: 'ardashir-babakan' },
          { id: 'n-bahramgur', label: 'بهرام گور', entityId: 'bahram-gur' },
          { id: 'n-mazdak', label: 'مزدک', entityId: 'mazdak' },
          { id: 'n-anushirvan', label: 'انوشیروان و بزرگمهر حکیم', entityId: 'anushirvan-bozorgmehr' },
          { id: 'n-bahramchobin', label: 'بهرام چوبین', entityId: 'bahram-chobin' },
        ],
      },
    ],
  },
  {
    id: 'branch-events',
    label: 'جشن‌ها و رویدادهای بزرگ اسطوره‌ای و حماسی',
    note: 'آیین‌ها و نبردهای ماندگار ایران باستان',
    children: [
      { id: 'ev-nowruz', label: 'نوروز و تخت جمشید', entityId: 'event-nowruz-jamshid' },
      { id: 'ev-sadeh', label: 'جشن سده و پیدایش آتش', entityId: 'event-sadeh-fire' },
      { id: 'ev-tirgan', label: 'تیراندازی آرش و جشن تیرگان', entityId: 'event-tirgan-arrow' },
      { id: 'ev-mehregan', label: 'جشن مهرگان و پیروزی فریدون', entityId: 'event-mehregan' },
      { id: 'ev-yalda', label: 'شب یلدا (چله) و زایش خورشید', entityId: 'event-yalda-mithra' },
      { id: 'ev-gahanbar', label: 'جشن‌های شش‌گانه‌ی گهنبار', entityId: 'event-gahanbar' },
      { id: 'ev-fravardigan', label: 'جشن فروردگان (پنجه)', entityId: 'event-fravardigan' },
      { id: 'ev-12rokh', label: 'جنگ دوازده‌رخ', entityId: 'event-twelve-rokh' },
      { id: 'ev-esf7', label: 'هفت‌خوان اسفندیار', entityId: 'event-haft-khan-esfandiyar' },
      { id: 'ev-akvan', label: 'نبرد رستم و اکوان دیو', entityId: 'event-akvan-div' },
      { id: 'ev-whitediv', label: 'نبرد رستم و دیو سپید', entityId: 'event-white-div' },
      { id: 'ev-shaghad', label: 'چاهِ نیزه‌ی شغاد', entityId: 'event-pit-of-shaghad' },
      { id: 'ev-chess', label: 'شطرنج و نرد (بزرگمهر)', entityId: 'event-chess-india' },
      { id: 'ev-cypress', label: 'سرو کاشمر', entityId: 'event-cypress-kashmar' },
      { id: 'ev-sog', label: 'سووشون (سوگ سیاوش)', entityId: 'event-sog-siyavash' },
    ],
  },
  {
    id: 'branch-norse',
    label: 'اساطیر نورس (آفرینش، آسگارد، نُه جهان و راگناروک)',
    note: 'پوشش کامل اساطیر نورس (۳۳ جُستار) با پیوندهای تطبیقی به ایران باستان',
    children: [
      {
        id: 'n-ymir',
        label: 'ییمیر، آئودوملا و گینونگاگاپ (آفرینش جهان ↔ بندهش)',
        entityId: 'ymir-audhumla',
      },
      {
        id: 'n-war',
        label: 'جنگِ آسیر و وانیر (گول‌ویگ و نخستین جنگ جهان)',
        entityId: 'aesir-vanir-war',
      },
      {
        id: 'n-yggdrasil',
        label: 'ایگدراسیل و نُه جهان (درخت کیهانی ↔ درخت همه‌تخم)',
        entityId: 'yggdrasil',
        children: [
          { id: 'n-norns', label: 'نورن‌ها (اورد، ورداندی، اسکولد — سرنوشت)', entityId: 'norns' },
          { id: 'n-sol', label: 'سول و مانی (خورشید و ماه)', entityId: 'sol-mani' },
          { id: 'n-elves', label: 'الف‌ها و دورف‌ها (آلف‌هایم و سوارت‌آلف‌هایم)', entityId: 'elves-dwarves' },
          {
            id: 'n-aesir',
            label: 'خاندان آسیر (آسگارد)',
            children: [
              { id: 'n-odin', label: 'اودین (پدر همگان، رون‌ها و اسلیپنیر)', entityId: 'odin' },
              { id: 'n-frigg', label: 'فریگ (ملکه‌ی آسگارد)', entityId: 'frigg' },
              { id: 'n-sleipnir', label: 'اسلیپنیر (اسب هشت‌پای اودین)', entityId: 'sleipnir' },
              { id: 'n-mead', label: 'شهدِ شعر و کواسیر', entityId: 'mead-of-poetry' },
              { id: 'n-thor', label: 'ثور (ایزد تندر و میولنیر)', entityId: 'thor' },
              { id: 'n-sif', label: 'سیف، اِیر و گفیون', entityId: 'sif-eir-gefjon' },
              { id: 'n-magni', label: 'ماگنی و مودی (پسران ثور و وارثان میولنیر)', entityId: 'magni-modi' },
              { id: 'n-mjolnir', label: 'ساخت میولنیر و دورف‌ها (سندری و بروکر)', entityId: 'mjolnir-dwarves' },
              { id: 'n-baldr', label: 'بالدر (ایزد نور و تیر دارواش)', entityId: 'baldr' },
              { id: 'n-hodr', label: 'هود و هرمود (برادر نابینا و پیک هل‌هایم)', entityId: 'hodr-hermodr' },
              { id: 'n-ullr', label: 'اُول و فورستی (کماندار زمستان و داور گلیتنیر)', entityId: 'ullr-forseti' },
              { id: 'n-tyr', label: 'تیر و هایمدال (دستِ تیر و پل بیفروست)', entityId: 'tyr-heimdall' },
              { id: 'n-idunn', label: 'ایدون و براگی (سیب‌های جوانی و شعر)', entityId: 'idunn-bragi' },
              { id: 'n-vidar', label: 'ویدار و والی (بازماندگان راگناروک)', entityId: 'vidar-vali' },
            ],
          },
          {
            id: 'n-vanir',
            label: 'خاندان وانیر و ایزدان دریا',
            children: [
              { id: 'n-njord', label: 'نیورد و اسکادی (دریا و زمستان)', entityId: 'njord-skadi' },
              { id: 'n-freya', label: 'فریا و فریر (فولک‌وانگر و باروری)', entityId: 'freya-freyr' },
              { id: 'n-aegir', label: 'اِگیر و ران (ضیافت دریا و تور غرق‌شدگان)', entityId: 'aegir-ran' },
            ],
          },
          {
            id: 'n-loki-line',
            label: 'لوکی، غول‌ها و فرزندانِ راگناروک',
            entityId: 'loki',
            children: [
              { id: 'n-fenrir', label: 'گرگ فنریر (گلایپنیر و سرنوشت اودین)', entityId: 'fenrir' },
              { id: 'n-jorm', label: 'مار جهانی یورمونگاند (رقیب ثور)', entityId: 'jormungandr' },
              { id: 'n-hel', label: 'والهالا، والکیری‌ها و هِل', entityId: 'hel-valhalla' },
              { id: 'n-surtr', label: 'سورت (غول آتش موسپل‌هایم)', entityId: 'surtr' },
              { id: 'n-utgarda', label: 'اوتگارد-لوکی (قلعه‌ی خطای دید)', entityId: 'utgarda-loki' },
            ],
          },
          { id: 'n-ragnarok', label: 'راگناروک (فیمبول‌وینتر ↔ زمستان جمشید و فرشگرد)', entityId: 'ragnarok' },
          {
            id: 'n-sigurd',
            label: 'سیگورد و اژدهای فافنیر (حماسه‌ی ولسونگ‌ها)',
            entityId: 'sigurd-fafnir',
            children: [
              { id: 'n-brynhildr', label: 'برونهیلد (والکیریِ حلقه‌ی آتش)', entityId: 'brynhildr' },
              { id: 'n-ragnar', label: 'ساگاهای وایکینگی: راگنار لودبروک و بیوولف', entityId: 'ragnar-lodbrok-sagas' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'greece-root',
    label: 'اساطیر یونان و روم باستان (خائوس تا المپ و حماسه‌ها)',
    note: '۵۶ جُستار مستند — هزیود، هومر، سوفوکل، اووید',
    children: [
      {
        id: 'greece-primordial',
        label: 'آفرینش، تیتان‌ها و نیروهای کیهانی',
        children: [
          { id: 'gr-chaos', label: 'خائوس، گایا و اورانوس', entityId: 'chaos-gaia-uranus', note: 'آغاز کیهان در تئوگونیا' },
          {
            id: 'gr-titans',
            label: 'تیتان‌ها و کرونوس (تیتانوماکیا)',
            entityId: 'titans-kronos',
            children: [
              { id: 'gr-prom', label: 'پرومتئوس و پاندورا', entityId: 'prometheus-pandora' },
              { id: 'gr-atlas', label: 'اطلس (نگهبان گنبد آسمان)', entityId: 'atlas-titan' },
              { id: 'gr-hecate', label: 'هکاته (جادو و چهارراه‌ها)', entityId: 'hecate' },
            ],
          },
          { id: 'gr-nyx', label: 'نیکس (شب)، هلیوس (خورشید) و سلنه (ماه)', entityId: 'nyx-helios-selene' },
          { id: 'gr-moirai', label: 'موئرای‌ها (سه الهه‌ی سرنوشت)', entityId: 'moirai-fates' },
          { id: 'gr-nemesis', label: 'نمسیس و تاناتوس', entityId: 'nemesis-thanatos' },
          { id: 'gr-erinyes', label: 'ارینی‌ها (الهگان انتقام)', entityId: 'erinyes-furies' },
        ],
      },
      {
        id: 'greece-olympians',
        label: 'دوازده خدای المپ و جهان زیرین',
        children: [
          {
            id: 'gr-zeus',
            label: 'زئوس (ژوپیتر)',
            entityId: 'zeus',
            note: 'شهریار المپ و آذرخش',
            children: [
              { id: 'gr-athena', label: 'آتنا (مینروا)', entityId: 'athena', note: 'خرد و راهبرد جنگ' },
              { id: 'gr-apollo', label: 'آپولو (فویبوس)', entityId: 'apollo', children: [
                { id: 'gr-asclepius', label: 'آسکلپیوس (ایزد پزشکی)', entityId: 'asclepius' },
                { id: 'gr-muses', label: 'موزها (نُه الهه‌ی هنر و دانش)', entityId: 'muses-nine' },
              ]},
              { id: 'gr-artemis', label: 'آرتمیس (دیانا)', entityId: 'artemis' },
              { id: 'gr-hermes', label: 'هرمس (مرکوری)', entityId: 'hermes', children: [
                { id: 'gr-pan', label: 'پان و ساتیرها', entityId: 'pan-satyrs' },
              ]},
              { id: 'gr-ares', label: 'آرس (مارس)', entityId: 'ares' },
              { id: 'gr-dionysus', label: 'دیونیسوس (باکوس)', entityId: 'dionysus' },
              { id: 'gr-nike', label: 'نیکه (پیروزی)', entityId: 'nike-victory' },
            ],
          },
          { id: 'gr-hera', label: 'هرا (جونو)', entityId: 'hera', children: [
            { id: 'gr-hephaestus', label: 'هفائستوس (ولکان)', entityId: 'hephaestus' },
          ]},
          { id: 'gr-poseidon', label: 'پوزئیدون (نپتون)', entityId: 'poseidon' },
          { id: 'gr-hades', label: 'هادس (پلوتو) و جهان زیرین', entityId: 'hades', children: [
            { id: 'gr-demeter', label: 'دمتر و پرسیفونه', entityId: 'demeter-persephone' },
          ]},
          { id: 'gr-aphrodite', label: 'آفرودیته (ونوس)', entityId: 'aphrodite', children: [
            { id: 'gr-eros', label: 'اروس و پسوخه (سایکی)', entityId: 'eros-psyche' },
          ]},
          { id: 'gr-hestia', label: 'هستیا (وستا)', entityId: 'hestia' },
        ],
      },
      {
        id: 'greece-heroes',
        label: 'پهلوانان، چرخه‌ی تروا و تراژدی‌ها',
        children: [
          { id: 'gr-heracles', label: 'هراکلس (هرکول) و دوازده خوان', entityId: 'heracles' },
          {
            id: 'gr-troy',
            label: 'هلن، پاریس و جنگِ تروا',
            entityId: 'helen-paris-troy',
            children: [
              { id: 'gr-achilles', label: 'آشیل (آخیلس)', entityId: 'achilles' },
              { id: 'gr-hector', label: 'هکتور', entityId: 'hector' },
              { id: 'gr-odysseus', label: 'اودیسئوس (اولیس)', entityId: 'odysseus', children: [
                { id: 'gr-circe', label: 'کیرکه و کالیپسو', entityId: 'circe-calypso' },
              ]},
              { id: 'gr-agamemnon', label: 'آگاممنون، کلوتایمنسترا و اورستس', entityId: 'agamemnon-orestes' },
              { id: 'gr-cassandra', label: 'کاساندرا', entityId: 'cassandra' },
              { id: 'gr-aeneas', label: 'آینیاس (پل تروا به روم)', entityId: 'aeneas' },
            ],
          },
          { id: 'gr-perseus', label: 'پرسئوس', entityId: 'perseus' },
          { id: 'gr-theseus', label: 'تسئوس (تزئوس)', entityId: 'theseus' },
          { id: 'gr-jason', label: 'یاسون، مِدِئا و آرگونات‌ها', entityId: 'jason-argonauts' },
          { id: 'gr-orpheus', label: 'اورفئوس و ائوریدیکه', entityId: 'orpheus-eurydice' },
          { id: 'gr-oedipus', label: 'اودیپ و آنتیگونه', entityId: 'oedipus-antigone' },
          { id: 'gr-daedalus', label: 'دایدالوس و ایکاروس', entityId: 'daedalus-icarus' },
          { id: 'gr-atalanta', label: 'آتالانتا و بلروفون', entityId: 'atalanta-bellerophon' },
        ],
      },
      {
        id: 'greece-monsters-phil',
        label: 'هیولاها و اسطوره‌های فلسفی-روان‌شناختی',
        children: [
          {
            id: 'gr-typhon',
            label: 'تایفون و اکیدنا (پدر و مادر هیولاها)',
            entityId: 'typhon-echidna',
            children: [
              { id: 'gr-cerberus', label: 'سربروس', entityId: 'cerberus' },
              { id: 'gr-hydra', label: 'هیدرای لرنا', entityId: 'lernaean-hydra' },
              { id: 'gr-sphinx', label: 'اسفینکس تبس', entityId: 'greek-sphinx' },
              { id: 'gr-pegasus', label: 'پگاسوس و کیمرا', entityId: 'pegasus-chimera' },
            ],
          },
          { id: 'gr-medusa', label: 'مدوسا و گورگون‌ها', entityId: 'medusa-gorgons' },
          { id: 'gr-minotaur', label: 'مینوتور و هزارتوی کرت', entityId: 'minotaur-labyrinth' },
          { id: 'gr-sirens', label: 'سیرن‌ها، اسکیلا و کاریبدیس', entityId: 'sirens-scylla' },
          { id: 'gr-centaurs', label: 'سانتورها و کیرونِ حکیم', entityId: 'centaurs-chiron' },
          { id: 'gr-sisyphus', label: 'سیزیف و تانتالوس', entityId: 'sisyphus-tantalus' },
          { id: 'gr-midas', label: 'شاه میداس و نارسیسوس', entityId: 'king-midas-narcissus' },
          { id: 'gr-pygmalion', label: 'پیگمالیون و گالاتئا', entityId: 'pygmalion-galatea' },
        ],
      },
    ],
  },
  {
    id: 'branch-egypt',
    label: 'اساطیر مصر باستان (انئاد هلیوپولیس و جهان زیرین)',
    note: 'از آب‌های ازلی نون تا رع، اوزیریس، حوروس و تالار ترازوی قلب',
    children: [
      {
        id: 'eg-nun',
        label: 'نون (اقیانوس ازلی)',
        entityId: 'nun-egypt',
        children: [
          {
            id: 'eg-atum',
            label: 'آتوم / رع (آفرینش بر تپه‌ی بن‌بن)',
            entityId: 'atum',
            children: [
              { id: 'eg-ra', label: 'رع (قایق خورشید و دوات)', entityId: 'ra' },
              { id: 'eg-khepri', label: 'خِپری (خورشیدِ سپیده‌دم)', entityId: 'khepri' },
              { id: 'eg-maat', label: 'ماعت (راستی و نظم کیهانی)', entityId: 'maat' },
              { id: 'eg-sekhmet', label: 'سخمت و حتحور و باستت (چشم رع)', entityId: 'sekhmet' },
              {
                id: 'eg-shu',
                label: 'شو و تفنوت (هوا و رطوبت)',
                entityId: 'shu-tefnut',
                children: [
                  {
                    id: 'eg-nut-geb',
                    label: 'نوت (آسمان) و گِب (زمین)',
                    entityId: 'nut-geb',
                    children: [
                      {
                        id: 'eg-osiris',
                        label: 'اوزیریس و ایزیس',
                        entityId: 'osiris',
                        children: [
                          { id: 'eg-horus', label: 'حوروس (وارث تاج و چشم اودجات)', entityId: 'horus' },
                        ],
                      },
                      {
                        id: 'eg-set',
                        label: 'سِت و نفتیس',
                        entityId: 'set-egypt',
                        children: [
                          { id: 'eg-anubis', label: 'آنوبیس (نگهبان مومیایی و ترازو)', entityId: 'anubis' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'eg-underworld',
        label: 'دوات، ترازوی قلب و آفرینش ممفیس',
        children: [
          { id: 'eg-weighing', label: 'ترازوی قلب (تالار دو ماعت)', entityId: 'weighing-of-the-heart' },
          { id: 'eg-thoth', label: 'تحوت (دبیر دادگاه و خط)', entityId: 'thoth' },
          { id: 'eg-ammit', label: 'آمیت (بلعنده‌ی قلب‌های سنگین)', entityId: 'ammit' },
          { id: 'eg-apophis', label: 'آپوفیس (مارِ تاریکی)', entityId: 'apophis' },
          { id: 'eg-duat', label: 'دوات و کتاب مردگان', entityId: 'duat' },
          { id: 'eg-ptah', label: 'پتاح و ایمحوتپ (ممفیس)', entityId: 'ptah' },
          { id: 'eg-khnum', label: 'خنوم و کا/با/آخ', entityId: 'khnum' },
          { id: 'eg-bennu', label: 'بنّو (ققنوس) و ابوالهولِ مصر', entityId: 'bennu' },
          { id: 'eg-akhenaten', label: 'آخناتون (آتون) و توت‌عنخ‌آمون', entityId: 'akhenaten-aten' },
          { id: 'eg-sons', label: 'چهار پسر حوروس و آنخ/اودجات', entityId: 'four-sons-of-horus' },
          { id: 'eg-ogdoad', label: 'اگدواد هرموپولیس و حعپی (نیل)', entityId: 'ogdoad-hermopolis' },
          { id: 'eg-bes', label: 'بِس و تاورت و ملوان کشتی‌شکسته', entityId: 'bes-taweret' },
        ],
      },
    ],
  },
  {
    id: 'branch-elam',
    label: 'تمدن و اساطیر عیلام باستان (ایرانِ پیشازرتشتی)',
    note: 'پانتئون شوش، انشان، چغازنبیل و پیوند با تخت‌جمشید',
    children: [
      {
        id: 'el-pantheon',
        label: 'ایزدان بزرگ شوش و انشان',
        children: [
          { id: 'el-inshu', label: 'اینشوشیناک (سرور شوش و داور مردگان)', entityId: 'inshushinak' },
          { id: 'el-humban', label: 'هومبان (خدای آسمان و تخت‌جمشید)', entityId: 'humban' },
          { id: 'el-napi', label: 'ناپیرشا و کیریریشا (چغازنبیل)', entityId: 'napirisha' },
          { id: 'el-kiri', label: 'کیریریشا و پینیکیر', entityId: 'kiririsha-pinikir' },
          { id: 'el-manzat', label: 'مَنزَت (رنگین‌کمان) و خوت‌ران', entityId: 'manzat-hutran' },
          { id: 'el-nahhunte', label: 'ناهونته (خورشید و دادگری)', entityId: 'nahhunte' },
          { id: 'el-narundi', label: 'ناروندی (ایزدبانوی پیروزی شوش)', entityId: 'narundi' },
          { id: 'el-simut', label: 'سیموت (پیک خدایان و بهرام)', entityId: 'simut' },
          { id: 'el-judges', label: 'ایشمه-کَرَب و لَگَمال (داوران جهان زیرین)', entityId: 'ishmekarab-lagamal' },
        ],
      },
      {
        id: 'el-sacred',
        label: 'مفاهیم، خط و جغرافیای مقدس عیلام',
        children: [
          { id: 'el-kiten', label: 'کی‌تِن (فرّ و حمایت الهی)', entityId: 'kiten-elam' },
          { id: 'el-chogha', label: 'چغازنبیل و کورانگون', entityId: 'chogha-zanbil-kurangun' },
          { id: 'el-kulfarah', label: 'کول‌فرح و شکفت سلمان (ایذه)', entityId: 'kul-e-farah-shekaft-salman' },
          { id: 'el-linear', label: 'خط عیلامی خطی (رمزگشایی ۲۰۲۲)', entityId: 'linear-elamite' },
        ],
      },
    ],
  },
];

interface TreeViewProps {
  entities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

function TreeBranch({
  node,
  entityMap,
  onSelectEntity,
  depth = 0,
}: {
  node: TreeNodeData;
  entityMap: Map<string, AtlasEntity>;
  onSelectEntity: (id: string) => void;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const entity = node.entityId ? entityMap.get(node.entityId) : undefined;
  const dotColor = entity ? TRADITIONS[entity.traditions[0]].colorVar : 'var(--accent-bronze)';

  return (
    <li className="tree-item">
      <div className="tree-row">
        {hasChildren ? (
          <button
            type="button"
            className="tree-toggle"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? 'بستن شاخه' : 'باز کردن شاخه'}
          >
            {expanded ? <ChevronDown size={15} /> : <ChevronLeft size={15} />}
          </button>
        ) : (
          <span className="tree-leaf-spacer" aria-hidden="true" />
        )}

        {entity ? (
          <button
            type="button"
            className="tree-node-btn"
            onClick={() => onSelectEntity(entity.id)}
          >
            <span className="trad-dot" style={{ backgroundColor: dotColor }} />
            <strong>{node.label}</strong>
            {node.note && <span className="tree-node-note">— {node.note}</span>}
          </button>
        ) : (
          <button
            type="button"
            className="tree-group-btn"
            onClick={() => setExpanded((v) => !v)}
          >
            <GitFork size={14} color="var(--accent-bronze)" />
            <strong>{node.label}</strong>
            {node.note && <span className="tree-node-note">— {node.note}</span>}
          </button>
        )}
      </div>

      {hasChildren && expanded && (
        <ul className="tree-children">
          {node.children!.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              entityMap={entityMap}
              onSelectEntity={onSelectEntity}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function TreeView({ entities, onSelectEntity }: TreeViewProps) {
  const entityMap = new Map(entities.map((e) => [e.id, e]));

  return (
    <section className="tree-panel" aria-label="نمودار درختی خاندان‌ها و اساطیر">
      <div className="tree-header">
        <div>
          <strong style={{ fontSize: '1.02rem' }}>
            نمودار درختی خاندان‌ها، ایزدان و اسطوره‌های ایران، نورس، یونان و مصر باستان
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            هر رسته به‌صورت عمودی و نسل‌به‌نسل مرتب شده؛ با کلیک روی هر گره، پرونده‌ی کامل جُستار باز می‌شود.
          </div>
        </div>
      </div>

      <ul className="tree-root">
        {MYTH_TREE.map((rootNode) => (
          <TreeBranch
            key={rootNode.id}
            node={rootNode}
            entityMap={entityMap}
            onSelectEntity={onSelectEntity}
            depth={0}
          />
        ))}
      </ul>
    </section>
  );
}
