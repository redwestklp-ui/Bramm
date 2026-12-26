import bramHeroSuiteImg from '../assets/images/bram_hero_suite_1798149774443.jpg';
import bramSuiteBedroomImg from '../assets/images/bram_suite_bedroom_1798149774382.jpg';
import bramLoungeCafeImg from '../assets/images/bram_lounge_cafe_1798149774922.jpg';
import bramRooftopPoolImg from '../assets/images/bram_indoor_pool_1798218723797.jpg';
import bramAptStudioImg from '../assets/images/bram_apt_studio_1798152742090.jpg';
import bramAptLivingCornerImg from '../assets/images/bram_apt_living_corner_1798152742017.jpg';
import bramAptKitchenImg from '../assets/images/bram_apt_kitchen_1798152742354.jpg';
import bramAptTwinBedroomImg from '../assets/images/bram_apt_twin_bedroom_1798152743146.jpg';
import bramAptFamilySalonImg from '../assets/images/bram_apt_family_salon_1798152743105.jpg';
import bramAptBathroomImg from '../assets/images/bram_apt_bathroom_1798152743746.jpg';

export type ApartmentLang = 'ar' | 'en';
export type BuiltInApartmentCategory = 'studio' | 'one-br' | 'two-br' | 'family';
export type ApartmentCategory = 'all' | BuiltInApartmentCategory | (string & {});

export interface ApartmentPhoto {
  src: string;
  alt: string;
}

export interface ApartmentItem {
  id: string;
  number: number;
  name: string;
  category: Exclude<ApartmentCategory, 'all'>;
  categoryLabel: string;
  shortSpec: string;
  secondarySpec: string;
  areaSqm: number;
  floor: number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  bedsLabel: string;
  kitchenLabel: string;
  nightlyPrice: number;
  description: string;
  image: string;
  imageAlt: string;
  gallery: ApartmentPhoto[];
  features: string[];
}

export interface ApartmentsDictionary {
  dir: 'rtl' | 'ltr';
  currency: string;
  perNight: string;
  header: {
    kicker: string;
    title: string;
    subtitle: string;
    note: string;
  };
  searchPlaceholder: string;
  searchClearLabel: string;
  resultsLabel: (count: number) => string;
  categories: { id: ApartmentCategory; label: string }[];
  card: {
    detailsCta: string;
    guestsUnit: (n: number) => string;
    sqmUnit: (n: number) => string;
  };
  empty: {
    title: string;
    subtitle: string;
    resetCta: string;
  };
  modal: {
    backLabel: string;
    zoomLabel: string;
    exitZoomLabel: string;
    prevImageLabel: string;
    nextImageLabel: string;
    specsTitle: string;
    featuresTitle: string;
    nightlyRateLabel: string;
    bookNowCta: string;
    specLabels: {
      type: string;
      area: string;
      floor: string;
      guests: string;
      bedrooms: string;
      bathrooms: string;
      beds: string;
      kitchen: string;
    };
    floorLabel: (n: number) => string;
  };
  items: ApartmentItem[];
}

function buildArItems(): ApartmentItem[] {
  const sharedKitchen: ApartmentPhoto = {
    src: bramAptKitchenImg,
    alt: 'مطبخ مجهز داخل شقق برام الفندقية',
  };
  const sharedBath: ApartmentPhoto = {
    src: bramAptBathroomImg,
    alt: 'دورة مياه رخامية مشرقة بتجهيزات نحاسية',
  };
  const sharedPool: ApartmentPhoto = {
    src: bramRooftopPoolImg,
    alt: 'المسبح الداخلي المتاح لضيوف برام',
  };
  const sharedLounge: ApartmentPhoto = {
    src: bramLoungeCafeImg,
    alt: 'لاونج ومقهى برام الفندقي',
  };

  return [
    {
      id: 'apt-1',
      number: 1,
      name: 'الشقة 1',
      category: 'studio',
      categoryLabel: 'استوديو',
      shortSpec: '2 ضيوف · 36 م²',
      secondarySpec: 'سرير مزدوج · مطبخ صغير',
      areaSqm: 36,
      floor: 1,
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'سرير كينج مريح',
      kitchenLabel: 'مطبخ صغير مجهز',
      nightlyPrice: 310,
      description:
        'استوديو هادئ ومشرق مناسب للإقامة الفردية أو لشخصين، يجمع بين ركن النوم، جلسة قراءة خفيفة، ومطبخ صغير جاهز للاستخدام اليومي.',
      image: bramAptStudioImg,
      imageAlt: 'داخل الشقة 1 استوديو في برام للشقق الفندقية',
      gallery: [
        { src: bramAptStudioImg, alt: 'الشقة 1 — مساحة النوم والجلسة' },
        sharedKitchen,
        sharedBath,
        sharedLounge,
      ],
      features: [
        'سرير كينج ببياضات قطنية فندقية',
        'مطبخ صغير (ثلاجة، غلاية، أدوات أساسية)',
        'واي فاي مجاني وتلفاز ذكي',
        'تكييف مركزي وستائر حاجبة للضوء',
        'دخول للمسبح الداخلي والنادي الرياضي',
        'مواقف مجانية وخدمة صف السيارات',
      ],
    },
    {
      id: 'apt-2',
      number: 2,
      name: 'الشقة 2',
      category: 'studio',
      categoryLabel: 'استوديو',
      shortSpec: '2 ضيوف · 38 م²',
      secondarySpec: 'سرير كينج · هادئة',
      areaSqm: 38,
      floor: 1,
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'سرير كينج واسع',
      kitchenLabel: 'ركن مطبخ متكامل',
      nightlyPrice: 330,
      description:
        'شقة استوديو بتوزيع مريح وإضاءة جانبية دافئة، مصممة للضيوف الباحثين عن الهدوء والخصوصية مع سهولة الوصول لمرافق الفندق.',
      image: bramSuiteBedroomImg,
      imageAlt: 'داخل الشقة 2 في برام للشقق الفندقية',
      gallery: [
        { src: bramSuiteBedroomImg, alt: 'الشقة 2 — غرفة النوم الرئيسية' },
        sharedKitchen,
        sharedBath,
        sharedPool,
      ],
      features: [
        'سرير كينج مع إضاءة قراءة نحاسية',
        'خزانة ملابس واسعة ومكواة',
        'ركن تحضير قهوة ومطبخ صغير',
        'واي فاي مجاني عالي السرعة',
        'دورة مياه خاصة بدش مطري',
        'خدمة تنظيف يومية واستقبال 24 ساعة',
      ],
    },
    {
      id: 'apt-3',
      number: 3,
      name: 'الشقة 3',
      category: 'one-br',
      categoryLabel: 'غرفة وصالة',
      shortSpec: '3 ضيوف · 52 م²',
      secondarySpec: 'صالة مستقلة · طاولة طعام',
      areaSqm: 52,
      floor: 2,
      guests: 3,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'سرير كينج + أريكة مريحة',
      kitchenLabel: 'مطبخ مجهز بالكامل',
      nightlyPrice: 420,
      description:
        'جناح متوازن يضم غرفة نوم منفصلة عن صالة المعيشة وطاولة طعام دائرية، خيار عملي لإقامات العمل أو الأزواج.',
      image: bramAptLivingCornerImg,
      imageAlt: 'صالة المعيشة والطعام في الشقة 3 ببرام',
      gallery: [
        { src: bramAptLivingCornerImg, alt: 'الشقة 3 — صالة المعيشة وركن الطعام' },
        { src: bramSuiteBedroomImg, alt: 'الشقة 3 — غرفة النوم' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'غرفة نوم مستقلة عن الصالة',
        'طاولة طعام تتسع لأربعة أشخاص',
        'مطبخ مجهز بأجهزة الطبخ والتخزين',
        'غسالة ملابس داخل الشقة',
        'واي فاي مجاني وتلفاز بشاشة مسطحة',
        'استقبال على مدار الساعة ومواقف مجانية',
      ],
    },
    {
      id: 'apt-4',
      number: 4,
      name: 'الشقة 4',
      category: 'one-br',
      categoryLabel: 'غرفة وصالة',
      shortSpec: '3 ضيوف · 55 م²',
      secondarySpec: 'إضاءة طبيعية · شرفة هادئة',
      areaSqm: 55,
      floor: 2,
      guests: 3,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'سرير كينج مريح',
      kitchenLabel: 'مطبخ مجهز وغسالة',
      nightlyPrice: 440,
      description:
        'شقة غرفة وصالة بنوافذ واسعة تسمح بدخول ضوء النهار الطبيعي، وأثاث رمادي هادئ يمنح إحساس المنزل المرتّب.',
      image: bramHeroSuiteImg,
      imageAlt: 'صالة الشقة 4 المشمسة في برام للشقق الفندقية',
      gallery: [
        { src: bramHeroSuiteImg, alt: 'الشقة 4 — الصالة الرئيسية' },
        { src: bramSuiteBedroomImg, alt: 'الشقة 4 — غرفة النوم' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'صالة معيشة واسعة بنوافذ ممتدة',
        'غرفة نوم هادئة مع عزل صوتي ممتاز',
        'مطبخ كامل وغسالة ملابس خاصة',
        'تلفاز ذكي وواي فاي مجاني',
        'دخول المسبح الداخلي واللاونج',
        'مواقف مجانية وخدمة صف سيارات',
      ],
    },
    {
      id: 'apt-5',
      number: 5,
      name: 'الشقة 5',
      category: 'one-br',
      categoryLabel: 'غرفة وصالة',
      shortSpec: '2 ضيوف · 54 م²',
      secondarySpec: 'سريران مفردان · صالة',
      areaSqm: 54,
      floor: 2,
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'سريران مفردان',
      kitchenLabel: 'مطبخ مجهز بالكامل',
      nightlyPrice: 430,
      description:
        'خيار مثالي للمرافقين أو رحلات العمل المشتركة؛ تضم سريرين مفردين منفصلين مع صالة جلوس ومطبخ متكامل.',
      image: bramAptTwinBedroomImg,
      imageAlt: 'غرفة السريرين المفردين في الشقة 5 ببرام',
      gallery: [
        { src: bramAptTwinBedroomImg, alt: 'الشقة 5 — غرفة بسريرين مفردين' },
        { src: bramAptLivingCornerImg, alt: 'الشقة 5 — الصالة' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'سريران مفردان ببياضات قطنية فاخرة',
        'صالة معيشة منفصلة ومريحة',
        'مطبخ مجهز وثلاجة كاملة',
        'إضاءة قراءة جانبية لكل سرير',
        'واي فاي مجاني وتلفاز ذكي',
        'دخول مجاني للمسبح والنادي الرياضي',
      ],
    },
    {
      id: 'apt-6',
      number: 6,
      name: 'الشقة 6',
      category: 'two-br',
      categoryLabel: 'غرفتين وصالة',
      shortSpec: '5 ضيوف · 78 م²',
      secondarySpec: 'غرفتان · دورتا مياه',
      areaSqm: 78,
      floor: 3,
      guests: 5,
      bedrooms: 2,
      bathrooms: 2,
      bedsLabel: 'سرير كينج + سريران مفردان',
      kitchenLabel: 'مطبخ كامل + غسالة',
      nightlyPrice: 590,
      description:
        'شقة عائلية عملية تضم غرفتي نوم، صالة واسعة بأريكة ركنية مريحة، دورتي مياه، ومطبخ مجهز للإقامات القصيرة والطويلة.',
      image: bramAptFamilySalonImg,
      imageAlt: 'الصالة الواسعة في الشقة 6 العائلية ببرام',
      gallery: [
        { src: bramAptFamilySalonImg, alt: 'الشقة 6 — الصالة العائلية' },
        { src: bramSuiteBedroomImg, alt: 'الشقة 6 — غرفة النوم الرئيسية' },
        { src: bramAptTwinBedroomImg, alt: 'الشقة 6 — الغرفة الثانية' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'غرفة نوم رئيسية + غرفة بسريرين مفردين',
        'صالة معيشة رحبة تتسع لجميع أفراد العائلة',
        'دورتا مياه بتجهيزات حديثة',
        'مطبخ متكامل وغسالة ملابس داخل الشقة',
        'إمكانية الاستفادة من ركن الأطفال وصالة الألعاب',
        'واي فاي مجاني ومواقف مع خدمة صف السيارات',
      ],
    },
    {
      id: 'apt-7',
      number: 7,
      name: 'الشقة 7',
      category: 'two-br',
      categoryLabel: 'غرفتين وصالة',
      shortSpec: '5 ضيوف · 80 م²',
      secondarySpec: 'مطبخ متكامل · طاولة طعام',
      areaSqm: 80,
      floor: 3,
      guests: 5,
      bedrooms: 2,
      bathrooms: 2,
      bedsLabel: 'سرير كينج + سريران مفردان',
      kitchenLabel: 'مطبخ كبير مجهز',
      nightlyPrice: 610,
      description:
        'تتميز الشقة 7 بمساحة مطبخ وتناول طعام مريحة ومرتبة، مناسبة للعائلات التي تفضّل تحضير وجباتها بخصوصية تامة.',
      image: bramAptKitchenImg,
      imageAlt: 'المطبخ المجهز في الشقة 7 ببرام',
      gallery: [
        { src: bramAptKitchenImg, alt: 'الشقة 7 — المطبخ المجهز' },
        { src: bramAptLivingCornerImg, alt: 'الشقة 7 — ركن الطعام والمعيشة' },
        { src: bramSuiteBedroomImg, alt: 'الشقة 7 — غرفة النوم الرئيسية' },
        sharedBath,
      ],
      features: [
        'مطبخ واسع بأسطح رخامية وتجهيزات كاملة',
        'غرفتا نوم منفصلتان بخصوصية عالية',
        'صالة معيشة وركن طعام عائلي',
        'غسالة ملابس ومستلزمات تنظيف أساسية',
        'واي فاي مجاني وتكييف متوازن',
        'دخول المسبح الداخلي والنادي الرياضي',
      ],
    },
    {
      id: 'apt-8',
      number: 8,
      name: 'الشقة 8',
      category: 'two-br',
      categoryLabel: 'غرفتين وصالة',
      shortSpec: '4 ضيوف · 74 م²',
      secondarySpec: 'غرفتان · توزيع هادئ',
      areaSqm: 74,
      floor: 3,
      guests: 4,
      bedrooms: 2,
      bathrooms: 2,
      bedsLabel: 'سرير كينج + سريران مفردان',
      kitchenLabel: 'مطبخ مجهز وغسالة',
      nightlyPrice: 560,
      description:
        'شقة مرتبة بتوزيع يراعي الخصوصية بين غرف النوم وصالة الاستقبال، مع أثاث دافئ وإضاءة طبيعية مريحة.',
      image: bramAptLivingCornerImg,
      imageAlt: 'صالة الطعام والجلوس في الشقة 8 ببرام',
      gallery: [
        { src: bramAptLivingCornerImg, alt: 'الشقة 8 — الصالة وركن الطعام' },
        { src: bramAptTwinBedroomImg, alt: 'الشقة 8 — الغرفة الثانية' },
        { src: bramSuiteBedroomImg, alt: 'الشقة 8 — الغرفة الرئيسية' },
        sharedBath,
      ],
      features: [
        'غرفتا نوم ودورتا مياه',
        'صالة جلوس هادئة مع طاولة طعام',
        'مطبخ جاهز مع ثلاجة وغلاية وموقد',
        'غسالة ملابس وخزائن تخزين رحبة',
        'واي فاي مجاني وتلفاز ذكي',
        'خدمة استقبال وتنظيف يومية',
      ],
    },
    {
      id: 'apt-9',
      number: 9,
      name: 'الشقة 9',
      category: 'family',
      categoryLabel: 'جناح عائلي',
      shortSpec: '6 ضيوف · 98 م²',
      secondarySpec: '3 غرف · صالة واسعة',
      areaSqm: 98,
      floor: 4,
      guests: 6,
      bedrooms: 3,
      bathrooms: 2,
      bedsLabel: 'سرير كينج + 4 أسرة مفردة',
      kitchenLabel: 'مطبخ عائلي كامل',
      nightlyPrice: 740,
      description:
        'جناح عائلي فسيح في الدور الرابع يوفّر ثلاث غرف نوم مستقلة وصالة معيشة كبيرة، مثالي للعائلات الكبيرة والإقامات الممتدة.',
      image: bramAptFamilySalonImg,
      imageAlt: 'الجناح العائلي الواسع في الشقة 9 ببرام',
      gallery: [
        { src: bramAptFamilySalonImg, alt: 'الشقة 9 — الصالة العائلية الكبرى' },
        { src: bramSuiteBedroomImg, alt: 'الشقة 9 — الغرفة الرئيسية' },
        { src: bramAptTwinBedroomImg, alt: 'الشقة 9 — غرفة الأبناء' },
        sharedKitchen,
        sharedBath,
        sharedPool,
      ],
      features: [
        'ثلاث غرف نوم مستقلة تتسع لستة ضيوف',
        'صالة عائلية رحبة بأريكة ركنية مريحة',
        'مطبخ عائلي متكامل وغسالة ملابس',
        'دورتا مياه حديثتان مع مستلزمات كاملة',
        'قرب سريع من المسبح الداخلي وصالة الألعاب',
        'واي فاي مجاني ومواقف مجانية وصف سيارات',
      ],
    },
    {
      id: 'apt-10',
      number: 10,
      name: 'الشقة 10',
      category: 'family',
      categoryLabel: 'جناح عائلي',
      shortSpec: '6 ضيوف · 105 م²',
      secondarySpec: '3 غرف · 3 دورات مياه',
      areaSqm: 105,
      floor: 4,
      guests: 6,
      bedrooms: 3,
      bathrooms: 3,
      bedsLabel: 'سريران كينج + سريران مفردان',
      kitchenLabel: 'مطبخ متكامل + غسالة',
      nightlyPrice: 790,
      description:
        'أوسع أجنحة برام؛ مساحة معمارية رحبة مع ثلاث غرف نوم وثلاث دورات مياه وصالة مضاءة بنور النهار، تمنح العائلة أعلى درجات الراحة والخصوصية.',
      image: bramHeroSuiteImg,
      imageAlt: 'الصالة الرئيسية الواسعة في الشقة 10 ببرام',
      gallery: [
        { src: bramHeroSuiteImg, alt: 'الشقة 10 — الصالة البانورامية' },
        { src: bramAptFamilySalonImg, alt: 'الشقة 10 — جلسة العائلة' },
        { src: bramSuiteBedroomImg, alt: 'الشقة 10 — الجناح الرئيسي' },
        sharedKitchen,
        sharedBath,
        sharedPool,
      ],
      features: [
        'أكبر مساحة في الفندق (105 م²)',
        'ثلاث غرف نوم وثلاث دورات مياه',
        'صالة مشرقة بإضاءة طبيعية واسعة',
        'مطبخ مجهز بالكامل وغسالة ملابس',
        'أولوية الاستفادة من كافة مرافق الفندق واللاونج',
        'استقبال 24 ساعة ومواقف مجانية مع خدمة الصف',
      ],
    },
  ];
}

function expandApartmentsTo77(
  baseItems: ApartmentItem[],
  lang: ApartmentLang
): ApartmentItem[] {
  const isAr = lang === 'ar';
  const result: ApartmentItem[] = [...baseItems];

  const coverPool: { src: string; altAr: string; altEn: string }[] = [
    {
      src: bramAptStudioImg,
      altAr: 'استوديو مشرق بألوان عاجية هادئة',
      altEn: 'Sunlit studio interior in warm ivory tones',
    },
    {
      src: bramAptLivingCornerImg,
      altAr: 'صالة معيشة مريحة مع إضاءة طبيعية',
      altEn: 'Cozy daylight living corner',
    },
    {
      src: bramSuiteBedroomImg,
      altAr: 'غرفة نوم رئيسية أنيقة بتجهيزات فندقية',
      altEn: 'Refined master bedroom suite',
    },
    {
      src: bramAptTwinBedroomImg,
      altAr: 'غرفة نوم مزدوجة بسريرين مفردين',
      altEn: 'Twin bedroom with two crisp single beds',
    },
    {
      src: bramAptFamilySalonImg,
      altAr: 'صالة عائلية رحبة بأريكة ركنية',
      altEn: 'Spacious family salon with sectional sofa',
    },
    {
      src: bramHeroSuiteImg,
      altAr: 'صالة رئيسية واسعة بتصميم فندقي راقٍ',
      altEn: 'Expansive luxury hotel living room',
    },
  ];

  // Deterministic mix so adjacent apartments feel distinct in type, image, floor, and rate
  const templateOrder = [0, 3, 6, 1, 8, 4, 2, 9, 5, 7];

  for (let num = 11; num <= 77; num += 1) {
    const templateIdx = templateOrder[(num * 3 + Math.floor(num / 4)) % templateOrder.length];
    const tpl = baseItems[templateIdx];
    const cover = coverPool[(num * 5 + templateIdx) % coverPool.length];
    const floor = ((num - 1) % 7) + 1;

    const areaDelta = ((num * 7) % 9) - 3; // -3 to +5 m²
    const areaSqm = Math.max(32, tpl.areaSqm + areaDelta);

    const priceStep = (((num * 11) % 7) - 2) * 15; // -30 to +60 SAR
    const nightlyPrice = Math.max(290, Math.round((tpl.nightlyPrice + priceStep) / 5) * 5);

    const name = isAr ? `الشقة ${num}` : `Apartment ${num}`;
    const shortSpec = isAr
      ? `${tpl.guests} ضيوف · ${areaSqm} م²`
      : `${tpl.guests} guests · ${areaSqm} m²`;

    // Rotate gallery with the chosen cover first, keeping unique photos
    const otherPhotos = tpl.gallery.filter((p) => p.src !== cover.src);
    const gallery: ApartmentPhoto[] = [
      {
        src: cover.src,
        alt: isAr ? `${name} — ${cover.altAr}` : `${name} — ${cover.altEn}`,
      },
      ...otherPhotos.map((p, idx) => ({
        src: p.src,
        alt: idx < 2 ? `${name} — ${p.alt.replace(/^.+?—\s*/, '')}` : p.alt,
      })),
    ];

    result.push({
      ...tpl,
      id: `apt-${num}`,
      number: num,
      name,
      areaSqm,
      floor,
      nightlyPrice,
      shortSpec,
      image: cover.src,
      imageAlt: isAr ? `${name} — ${cover.altAr}` : `${name} — ${cover.altEn}`,
      gallery,
    });
  }

  return result;
}

function buildEnItems(): ApartmentItem[] {
  const sharedKitchen: ApartmentPhoto = {
    src: bramAptKitchenImg,
    alt: 'Fully equipped kitchenette inside Bram Hotel & Suites',
  };
  const sharedBath: ApartmentPhoto = {
    src: bramAptBathroomImg,
    alt: 'Bright marble suite bathroom with brushed brass fittings',
  };
  const sharedPool: ApartmentPhoto = {
    src: bramRooftopPoolImg,
    alt: 'Bram indoor swimming pool available to guests',
  };
  const sharedLounge: ApartmentPhoto = {
    src: bramLoungeCafeImg,
    alt: 'Bram hotel lobby lounge and specialty cafe',
  };

  return [
    {
      id: 'apt-1',
      number: 1,
      name: 'Apartment 1',
      category: 'studio',
      categoryLabel: 'Studio',
      shortSpec: '2 Guests · 36 m²',
      secondarySpec: 'King bed · Kitchenette',
      areaSqm: 36,
      floor: 1,
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'King Bed',
      kitchenLabel: 'Compact Kitchenette',
      nightlyPrice: 310,
      description:
        'A calm, sunlit studio ideal for solo travelers or couples, blending restful bedding, a compact lounge chair, and an everyday kitchenette.',
      image: bramAptStudioImg,
      imageAlt: 'Apartment 1 studio interior at Bram Hotel & Suites',
      gallery: [
        { src: bramAptStudioImg, alt: 'Apartment 1 — sleeping and reading zone' },
        sharedKitchen,
        sharedBath,
        sharedLounge,
      ],
      features: [
        'King bed with crisp cotton linens',
        'Kitchenette (fridge, kettle, basic ware)',
        'Complimentary Wi-Fi and smart TV',
        'Climate control and blackout drapes',
        'Indoor pool and fitness room access',
        'Free on-site and valet parking',
      ],
    },
    {
      id: 'apt-2',
      number: 2,
      name: 'Apartment 2',
      category: 'studio',
      categoryLabel: 'Studio',
      shortSpec: '2 Guests · 38 m²',
      secondarySpec: 'King bed · Quiet layout',
      areaSqm: 38,
      floor: 1,
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'Spacious King Bed',
      kitchenLabel: 'Equipped Kitchenette',
      nightlyPrice: 330,
      description:
        'A neatly arranged studio with warm bedside lighting, tailored for quiet rest and easy access to hotel services.',
      image: bramSuiteBedroomImg,
      imageAlt: 'Apartment 2 serene bedroom at Bram Hotel & Suites',
      gallery: [
        { src: bramSuiteBedroomImg, alt: 'Apartment 2 — main sleeping area' },
        sharedKitchen,
        sharedBath,
        sharedPool,
      ],
      features: [
        'King bed with warm brass reading lights',
        'Generous wardrobe and iron',
        'Coffee corner and compact kitchen',
        'High-speed complimentary Wi-Fi',
        'Private rain-shower bathroom',
        'Daily housekeeping and 24-hour desk',
      ],
    },
    {
      id: 'apt-3',
      number: 3,
      name: 'Apartment 3',
      category: 'one-br',
      categoryLabel: '1 Bedroom',
      shortSpec: '3 Guests · 52 m²',
      secondarySpec: 'Living room · Dining',
      areaSqm: 52,
      floor: 2,
      guests: 3,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'King Bed + Sofa',
      kitchenLabel: 'Full Kitchen',
      nightlyPrice: 420,
      description:
        'Balanced one-bedroom suite separating sleep from a sunlit living room and round dining table—ideal for business stays or couples.',
      image: bramAptLivingCornerImg,
      imageAlt: 'Apartment 3 living and dining corner at Bram',
      gallery: [
        { src: bramAptLivingCornerImg, alt: 'Apartment 3 — living and dining area' },
        { src: bramSuiteBedroomImg, alt: 'Apartment 3 — bedroom' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'Separate bedroom and lounge',
        'Dining table for four guests',
        'Equipped kitchen with storage',
        'In-unit washing machine',
        'Complimentary Wi-Fi and flat-screen TV',
        '24-hour reception and free parking',
      ],
    },
    {
      id: 'apt-4',
      number: 4,
      name: 'Apartment 4',
      category: 'one-br',
      categoryLabel: '1 Bedroom',
      shortSpec: '3 Guests · 55 m²',
      secondarySpec: 'Bright view · Living room',
      areaSqm: 55,
      floor: 2,
      guests: 3,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'King Bed',
      kitchenLabel: 'Full Kitchen & Laundry',
      nightlyPrice: 440,
      description:
        'An airy one-bedroom suite with wide daylight windows and calm gray-and-brass finishes that feel immediately lived-in.',
      image: bramHeroSuiteImg,
      imageAlt: 'Apartment 4 sunlit living space at Bram Hotel & Suites',
      gallery: [
        { src: bramHeroSuiteImg, alt: 'Apartment 4 — main living area' },
        { src: bramSuiteBedroomImg, alt: 'Apartment 4 — bedroom' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'Generous living area with wide windows',
        'Quiet bedroom with acoustic balance',
        'Full kitchen and in-unit laundry',
        'Smart TV and complimentary Wi-Fi',
        'Access to indoor pool and lounge',
        'Free on-site and valet parking',
      ],
    },
    {
      id: 'apt-5',
      number: 5,
      name: 'Apartment 5',
      category: 'one-br',
      categoryLabel: '1 Bedroom',
      shortSpec: '2 Guests · 54 m²',
      secondarySpec: 'Twin beds · Living room',
      areaSqm: 54,
      floor: 2,
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      bedsLabel: 'Two Twin Beds',
      kitchenLabel: 'Full Kitchen',
      nightlyPrice: 430,
      description:
        'Designed for companions or colleagues, featuring two separate single beds paired with a private living room and equipped kitchen.',
      image: bramAptTwinBedroomImg,
      imageAlt: 'Apartment 5 twin bedroom at Bram Hotel & Suites',
      gallery: [
        { src: bramAptTwinBedroomImg, alt: 'Apartment 5 — twin bedroom' },
        { src: bramAptLivingCornerImg, alt: 'Apartment 5 — lounge' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'Twin single beds with cotton-sateen sheets',
        'Separate sitting area',
        'Equipped kitchen and full fridge',
        'Dedicated bedside reading sconces',
        'Free Wi-Fi and smart TV',
        'Complimentary pool and gym access',
      ],
    },
    {
      id: 'apt-6',
      number: 6,
      name: 'Apartment 6',
      category: 'two-br',
      categoryLabel: '2 Bedrooms',
      shortSpec: '5 Guests · 78 m²',
      secondarySpec: '2 Bedrooms · 2 Baths',
      areaSqm: 78,
      floor: 3,
      guests: 5,
      bedrooms: 2,
      bathrooms: 2,
      bedsLabel: 'King + Two Twins',
      kitchenLabel: 'Full Kitchen & Laundry',
      nightlyPrice: 590,
      description:
        'A practical family residence with two private bedrooms, a spacious sectional living room, two bathrooms, and full kitchen.',
      image: bramAptFamilySalonImg,
      imageAlt: 'Apartment 6 family salon at Bram Hotel & Suites',
      gallery: [
        { src: bramAptFamilySalonImg, alt: 'Apartment 6 — family living room' },
        { src: bramSuiteBedroomImg, alt: 'Apartment 6 — master bedroom' },
        { src: bramAptTwinBedroomImg, alt: 'Apartment 6 — second bedroom' },
        sharedKitchen,
        sharedBath,
      ],
      features: [
        'Master bedroom plus twin room',
        'Spacious L-shaped family salon',
        'Two modern bathrooms',
        'Full kitchen and washing machine',
        'Access to kids corner and games zone',
        'Free Wi-Fi and valet parking',
      ],
    },
    {
      id: 'apt-7',
      number: 7,
      name: 'Apartment 7',
      category: 'two-br',
      categoryLabel: '2 Bedrooms',
      shortSpec: '5 Guests · 80 m²',
      secondarySpec: 'Large kitchen · Dining',
      areaSqm: 80,
      floor: 3,
      guests: 5,
      bedrooms: 2,
      bathrooms: 2,
      bedsLabel: 'King + Two Twins',
      kitchenLabel: 'Large Equipped Kitchen',
      nightlyPrice: 610,
      description:
        'Featuring a generous marble-counter kitchen and comfortable dining area for families who appreciate home-style stays.',
      image: bramAptKitchenImg,
      imageAlt: 'Apartment 7 equipped kitchen at Bram Hotel & Suites',
      gallery: [
        { src: bramAptKitchenImg, alt: 'Apartment 7 — kitchen' },
        { src: bramAptLivingCornerImg, alt: 'Apartment 7 — dining and lounge' },
        { src: bramSuiteBedroomImg, alt: 'Apartment 7 — master bedroom' },
        sharedBath,
      ],
      features: [
        'Spacious marble-finished kitchen',
        'Two separated private bedrooms',
        'Family lounge and dining table',
        'In-unit washer and cleaning essentials',
        'Complimentary Wi-Fi and climate control',
        'Indoor pool and gym access',
      ],
    },
    {
      id: 'apt-8',
      number: 8,
      name: 'Apartment 8',
      category: 'two-br',
      categoryLabel: '2 Bedrooms',
      shortSpec: '4 Guests · 74 m²',
      secondarySpec: '2 Bedrooms · Calm layout',
      areaSqm: 74,
      floor: 3,
      guests: 4,
      bedrooms: 2,
      bathrooms: 2,
      bedsLabel: 'King + Two Twins',
      kitchenLabel: 'Equipped Kitchen & Washer',
      nightlyPrice: 560,
      description:
        'Thoughtfully zoned for privacy between bedrooms and living quarters, finished in soft warm neutrals and crisp light.',
      image: bramAptLivingCornerImg,
      imageAlt: 'Apartment 8 living and dining area at Bram',
      gallery: [
        { src: bramAptLivingCornerImg, alt: 'Apartment 8 — living and dining' },
        { src: bramAptTwinBedroomImg, alt: 'Apartment 8 — second bedroom' },
        { src: bramSuiteBedroomImg, alt: 'Apartment 8 — master bedroom' },
        sharedBath,
      ],
      features: [
        'Two bedrooms and two bathrooms',
        'Calm living room with dining corner',
        'Kitchen with fridge, kettle, and cooktop',
        'Washing machine and ample closets',
        'Free Wi-Fi and smart TV',
        '24-hour desk and daily housekeeping',
      ],
    },
    {
      id: 'apt-9',
      number: 9,
      name: 'Apartment 9',
      category: 'family',
      categoryLabel: 'Family Suite',
      shortSpec: '6 Guests · 98 m²',
      secondarySpec: '3 Bedrooms · Large salon',
      areaSqm: 98,
      floor: 4,
      guests: 6,
      bedrooms: 3,
      bathrooms: 2,
      bedsLabel: 'King + Four Twins',
      kitchenLabel: 'Full Family Kitchen',
      nightlyPrice: 740,
      description:
        'An expansive fourth-floor family suite with three separate bedrooms and a roomy salon designed for extended family stays.',
      image: bramAptFamilySalonImg,
      imageAlt: 'Apartment 9 spacious family suite at Bram Hotel & Suites',
      gallery: [
        { src: bramAptFamilySalonImg, alt: 'Apartment 9 — expansive family salon' },
        { src: bramSuiteBedroomImg, alt: 'Apartment 9 — master suite' },
        { src: bramAptTwinBedroomImg, alt: 'Apartment 9 — twin room' },
        sharedKitchen,
        sharedBath,
        sharedPool,
      ],
      features: [
        'Three independent bedrooms for six guests',
        'Expansive sectional family salon',
        'Full family kitchen and washer',
        'Two contemporary bathrooms',
        'Quick lift access to indoor pool and games',
        'Complimentary Wi-Fi and valet parking',
      ],
    },
    {
      id: 'apt-10',
      number: 10,
      name: 'Apartment 10',
      category: 'family',
      categoryLabel: 'Family Suite',
      shortSpec: '6 Guests · 105 m²',
      secondarySpec: '3 Bedrooms · 3 Baths',
      areaSqm: 105,
      floor: 4,
      guests: 6,
      bedrooms: 3,
      bathrooms: 3,
      bedsLabel: 'Two Kings + Two Twins',
      kitchenLabel: 'Full Kitchen & Laundry',
      nightlyPrice: 790,
      description:
        'The largest residence at Bram—three bedrooms, three bathrooms, and a sunlit architectural living room built for generous family comfort.',
      image: bramHeroSuiteImg,
      imageAlt: 'Apartment 10 largest family living space at Bram',
      gallery: [
        { src: bramHeroSuiteImg, alt: 'Apartment 10 — sunlit main salon' },
        { src: bramAptFamilySalonImg, alt: 'Apartment 10 — family lounge' },
        { src: bramSuiteBedroomImg, alt: 'Apartment 10 — master bedroom' },
        sharedKitchen,
        sharedBath,
        sharedPool,
      ],
      features: [
        'Largest suite in the residence (105 m²)',
        'Three bedrooms and three full bathrooms',
        'Bright daylight living room',
        'Fully equipped kitchen and washer',
        'Full access to indoor pool, gym, and lounge',
        '24-hour reception and complimentary valet',
      ],
    },
  ];
}

export const APARTMENTS_CONTENT: Record<ApartmentLang, ApartmentsDictionary> = {
  ar: {
    dir: 'rtl',
    currency: 'ر.س',
    perNight: 'ليلة',
    header: {
      kicker: 'برام للشقق الفندقية · جدة',
      title: 'شقق برام الفندقية',
      subtitle:
        'اكتشف شقق برام الفندقية وتعرّف على تفاصيل كل وحدة؛ اضغط على أي شقة لاستعراض الصور الكاملة والتفاصيل الدقيقة والحجز المباشر',
      note: 'المواصفات المختصرة خارج كل شقة، وكافة التفاصيل بالداخل.',
    },
    searchPlaceholder: 'ابحث برقم الشقة (مثلاً: 42) أو نوعها...',
    searchClearLabel: 'مسح البحث',
    resultsLabel: (count) => `عدد الشقق: ${count}`,
    categories: [
      { id: 'all', label: 'الكل' },
      { id: 'studio', label: 'استوديو' },
      { id: 'one-br', label: 'غرفة وصالة' },
      { id: 'two-br', label: 'غرفتين وصالة' },
      { id: 'family', label: 'جناح عائلي' },
    ],
    card: {
      detailsCta: 'التفاصيل والحجز',
      guestsUnit: (n) => `${n} ضيوف`,
      sqmUnit: (n) => `${n} م²`,
    },
    empty: {
      title: 'لا توجد شقة مطابقة للبحث',
      subtitle: 'جرّب مسح البحث أو اختيار فئة أخرى لعرض جميع الشقق الـ 77.',
      resetCta: 'عرض جميع الشقق',
    },
    modal: {
      backLabel: 'رجوع للشقق',
      zoomLabel: 'تكبير الصورة',
      exitZoomLabel: 'إغلاق التكبير',
      prevImageLabel: 'الصورة السابقة',
      nextImageLabel: 'الصورة التالية',
      specsTitle: 'المواصفات الكاملة',
      featuresTitle: 'التجهيزات والخدمات المشمولة',
      nightlyRateLabel: 'السعر التقديري لليلة الواحدة',
      bookNowCta: 'احجز الآن',
      specLabels: {
        type: 'الفئة',
        area: 'المساحة',
        floor: 'الدور',
        guests: 'السعة',
        bedrooms: 'الغرف',
        bathrooms: 'دورات المياه',
        beds: 'توزيع الأسرّة',
        kitchen: 'المطبخ',
      },
      floorLabel: (n) => `الدور ${n}`,
    },
    items: expandApartmentsTo77(buildArItems(), 'ar'),
  },
  en: {
    dir: 'ltr',
    currency: 'SAR',
    perNight: 'night',
    header: {
      kicker: 'Bram Hotel & Suites · Jeddah',
      title: 'Bram Hotel Apartments',
      subtitle:
        'Explore Bram Hotel Apartments and discover each unit’s details; select any apartment to view full galleries, complete specifications, and direct booking.',
      note: 'Brief specs outside; complete details and booking inside each apartment.',
    },
    searchPlaceholder: 'Search by number (e.g. 42) or type...',
    searchClearLabel: 'Clear search',
    resultsLabel: (count) => `${count} apartments`,
    categories: [
      { id: 'all', label: 'All' },
      { id: 'studio', label: 'Studio' },
      { id: 'one-br', label: '1 Bedroom' },
      { id: 'two-br', label: '2 Bedrooms' },
      { id: 'family', label: 'Family Suite' },
    ],
    card: {
      detailsCta: 'Details & Book',
      guestsUnit: (n) => `${n} guests`,
      sqmUnit: (n) => `${n} m²`,
    },
    empty: {
      title: 'No matching apartment found',
      subtitle: 'Clear your search or choose another category to view all 77 apartments.',
      resetCta: 'Show All Apartments',
    },
    modal: {
      backLabel: 'Back to Apartments',
      zoomLabel: 'Expand Photo',
      exitZoomLabel: 'Close Preview',
      prevImageLabel: 'Previous photo',
      nextImageLabel: 'Next photo',
      specsTitle: 'Full Specifications',
      featuresTitle: 'Included Amenities & Services',
      nightlyRateLabel: 'Indicative nightly rate',
      bookNowCta: 'Book Now',
      specLabels: {
        type: 'Category',
        area: 'Area',
        floor: 'Floor',
        guests: 'Capacity',
        bedrooms: 'Bedrooms',
        bathrooms: 'Bathrooms',
        beds: 'Bed Setup',
        kitchen: 'Kitchen',
      },
      floorLabel: (n) => `Floor ${n}`,
    },
    items: expandApartmentsTo77(buildEnItems(), 'en'),
  },
};
