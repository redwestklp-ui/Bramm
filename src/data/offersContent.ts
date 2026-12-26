import heroSedanImg from '../assets/images/offers_hero_sedan_1797886970723.jpg';
import featuredSuvImg from '../assets/images/offers_featured_suv_1797886972000.jpg';
import cardCamryImg from '../assets/images/offer_card_camry_1797886972498.jpg';
import cardCompactSuvImg from '../assets/images/offer_card_compact_suv_1797886974011.jpg';
import cardEconomySedanImg from '../assets/images/offer_card_economy_sedan_1797886992706.jpg';
import cardExecutiveCoupeImg from '../assets/images/offer_card_executive_coupe_1797886993852.jpg';
import cardFamilyVanImg from '../assets/images/offer_card_family_van_1797886995590.jpg';
import cardSportSedanImg from '../assets/images/offer_card_sport_sedan_1797886993814.jpg';
import gallerySedanInteriorImg from '../assets/images/gallery_sedan_interior_1797888632142.jpg';
import gallerySedanRearImg from '../assets/images/gallery_sedan_rear_1797888631797.jpg';
import gallerySuvInteriorImg from '../assets/images/gallery_suv_interior_1797888633079.jpg';
import gallerySuvRearImg from '../assets/images/gallery_suv_rear_1797888633376.jpg';
import galleryDetailWheelImg from '../assets/images/gallery_detail_wheel_1797888651395.jpg';

export type OffersLang = 'ar' | 'en';
export type OfferCategory = 'all' | 'daily' | 'weekly' | 'monthly' | 'special';

export interface OfferItem {
  id: string;
  featured?: boolean;
  category: Exclude<OfferCategory, 'all'>;
  categoryLabel: string;
  badge: string;
  title: string;
  carName: string;
  carModel: string;
  shortDesc: string;
  fullDesc: string;
  originalPrice?: string;
  discountedPrice: string;
  discountPercent?: number;
  priceUnit: string;
  duration: string;
  validUntil?: string;
  image: string;
  imageAlt: string;
  gallery: { src: string; alt: string }[];
  includedServices: string[];
  terms: string[];
  specs: { label: string; value: string }[];
}

export interface PackageItem {
  id: 'weekly' | 'monthly' | 'corporate';
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  cta: string;
  targetCategory: OfferCategory;
}

export interface TermAccordionItem {
  id: string;
  title: string;
  content: string;
}

export interface OffersDictionary {
  dir: 'rtl' | 'ltr';
  previewBanner: string;
  currencyLabel: string;
  hero: {
    kicker: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    image: string;
    imageAlt: string;
    highlights: { value: string; label: string }[];
  };
  featured: {
    kicker: string;
    originalLabel: string;
    discountedLabel: string;
    durationLabel: string;
    validityLabel: string;
    cta: string;
    detailsCta: string;
  };
  categories: {
    kicker: string;
    title: string;
    subtitle: string;
    items: { id: OfferCategory; label: string }[];
    emptyTitle: string;
    emptyDesc: string;
    resetCta: string;
  };
  card: {
    beforeLabel: string;
    afterLabel: string;
    durationLabel: string;
    validLabel: string;
    detailsCta: string;
  };
  packages: {
    kicker: string;
    title: string;
    subtitle: string;
    note: string;
    items: PackageItem[];
  };
  details: {
    backLabel: string;
    previewNote: string;
    priceComparisonTitle: string;
    previousPriceLabel: string;
    currentPriceLabel: string;
    savingBadgeLabel: string;
    durationLabel: string;
    validityLabel: string;
    aboutTitle: string;
    specsTitle: string;
    includedTitle: string;
    termsTitle: string;
    bookCta: string;
    similarTitle: string;
    closeAria: string;
    galleryLabel: string;
    zoomLabel: string;
    exitZoomLabel: string;
    zoomInLabel: string;
    zoomOutLabel: string;
    prevImageAria: string;
    nextImageAria: string;
  };
  terms: {
    kicker: string;
    title: string;
    subtitle: string;
    note: string;
    items: TermAccordionItem[];
  };
  finalCta: {
    title: string;
    description: string;
    cta: string;
    secondaryCta: string;
  };
  homeTeaser: {
    kicker: string;
    title: string;
    subtitle: string;
    cta: string;
    detailsCta: string;
  };
  footer: {
    about: string;
    copyright: string;
  };
  offers: OfferItem[];
}

export const OFFERS_CONTENT: Record<OffersLang, OffersDictionary> = {
  ar: {
    dir: 'rtl',
    previewBanner: 'نماذج عروض تجريبية للعرض والتصميم فقط — تُستبدل بالأسعار والحملات الرسمية لاحقاً',
    currencyLabel: 'ر.س',
    hero: {
      kicker: 'حملات وعروض وكالة الصدارة',
      title: 'عروض الصدارة... قيمة أكبر، ورحلات أجمل',
      description:
        'اكتشف عروضنا المختارة واستمتع بخيارات تأجير مميزة تمنحك تجربة قيادة تجمع بين الجودة والقيمة.',
      primaryCta: 'استكشف العروض',
      secondaryCta: 'عرض الباقات',
      image: heroSedanImg,
      imageAlt: 'سيارة سيدان فاخرة بيضاء داخل صالة عرض الصدارة باللون الأزرق البحري',
      highlights: [
        { value: '4', label: 'فئات عروض مرنة' },
        { value: '7', label: 'نماذج سيارات متنوعة' },
        { value: '3', label: 'باقات تأجير قابلة للتخصيص' },
      ],
    },
    featured: {
      kicker: 'العرض المميز',
      originalLabel: 'السعر قبل العرض',
      discountedLabel: 'السعر بعد العرض',
      durationLabel: 'مدة التأجير',
      validityLabel: 'صلاحية العرض',
      cta: 'استفد من العرض',
      detailsCta: 'كامل التفاصيل',
    },
    categories: {
      kicker: 'تصفّح حسب الفئة',
      title: 'العروض المتاحة',
      subtitle: 'اختر نوع العرض المناسب لرحلتك اليومية أو الأسبوعية أو التزاماتك الشهرية.',
      items: [
        { id: 'all', label: 'جميع العروض' },
        { id: 'daily', label: 'العروض اليومية' },
        { id: 'weekly', label: 'العروض الأسبوعية' },
        { id: 'monthly', label: 'العروض الشهرية' },
        { id: 'special', label: 'العروض الخاصة' },
      ],
      emptyTitle: 'لا توجد عروض مطابقة في هذا التصنيف حالياً',
      emptyDesc: 'جرّب اختيار تصنيف آخر أو عرض جميع النماذج المتاحة.',
      resetCta: 'عرض جميع العروض',
    },
    card: {
      beforeLabel: 'قبل الخصم',
      afterLabel: 'بعد الخصم',
      durationLabel: 'المدة',
      validLabel: 'صالح حتى',
      detailsCta: 'تفاصيل العرض',
    },
    packages: {
      kicker: 'باقات مرنة',
      title: 'باقات التأجير حسب الاستخدام',
      subtitle: 'خيارات منظمة تساعدك على اختيار المدة الأنسب لاحتياجاتك الشخصية أو المهنية.',
      note: 'أمثلة تصميمية للعرض فقط — تخضع الباقات الرسمية لاعتماد الوكالة.',
      items: [
        {
          id: 'weekly',
          title: 'التأجير الأسبوعي',
          subtitle: 'رحلات العائلة والعمل القصيرة',
          description:
            'باقة عملية مصممة للتنقلات الأسبوعية تمنحك مرونة استلام مريحة وتكلفة واضحة مقارنة بالتأجير اليومي.',
          highlights: ['مدة مرنة من 7 أيام', 'خيارات سيارات متعددة', 'خدمة دعم خلال المدة'],
          cta: 'اكتشف الباقة',
          targetCategory: 'weekly',
        },
        {
          id: 'monthly',
          title: 'التأجير الشهري',
          subtitle: 'استقرار ووضوح في التكلفة',
          description:
            'حل مريح لمن يحتاج سيارة لفترات أطول مع جدول واضح للصيانة الدورية ومتابعة مستمرة لحالة المركبة.',
          highlights: ['مدة تبدأ من 30 يوماً', 'صيانة دورية مشمولة تجريبياً', 'إمكانية التجديد المرن'],
          cta: 'اكتشف الباقة',
          targetCategory: 'monthly',
        },
        {
          id: 'corporate',
          title: 'عروض الشركات والأعمال',
          subtitle: 'أسطول مخصص للفرق التنفيذية',
          description:
            'ترتيبات مرنة للشركات وفرق العمل لتوفير سيارات فاخرة أو عملية وفق عقود مخصصة ومتابعة مباشرة.',
          highlights: ['عقود مرنة حسب الطلب', 'فواتير منظمة للأعمال', 'تنسيق مباشر مع الفرع'],
          cta: 'اكتشف الباقة',
          targetCategory: 'special',
        },
      ],
    },
    details: {
      backLabel: 'العودة إلى العروض',
      previewNote: 'بيانات وتكاليف تجريبية للعرض — لا تمثل التزاماً أو عرضاً رسمياً ملزماً.',
      priceComparisonTitle: 'ملخص السعر والخصم',
      previousPriceLabel: 'السعر السابق',
      currentPriceLabel: 'السعر بعد الخصم',
      savingBadgeLabel: 'قيمة الميزة',
      durationLabel: 'مدة التأجير المشمولة',
      validityLabel: 'مدة صلاحية العرض',
      aboutTitle: 'تفاصيل العرض',
      specsTitle: 'نظرة عامة على السيارة',
      includedTitle: 'الخدمات المشمولة (تجريبية)',
      termsTitle: 'شروط هذا العرض (تجريبية)',
      bookCta: 'احجز هذه السيارة',
      similarTitle: 'سيارات أخرى بعروض مشابهة',
      closeAria: 'إغلاق نافذة تفاصيل العرض',
      galleryLabel: 'معرض صور السيارة',
      zoomLabel: 'تكبير الصورة',
      exitZoomLabel: 'خروج من التكبير',
      zoomInLabel: 'تكبير إضافي',
      zoomOutLabel: 'تصغير',
      prevImageAria: 'الصورة السابقة',
      nextImageAria: 'الصورة التالية',
    },
    terms: {
      kicker: 'معلومات مهمة',
      title: 'شروط وأحكام العروض',
      subtitle: 'إرشادات عامة منظمة لفهم آلية الاستفادة من العروض بوضوح قبل تأكيد أي طلب.',
      note: 'نصوص تجريبية قابلة للاستبدال بالشروط الرسمية المعتمدة من وكالة الصدارة.',
      items: [
        {
          id: 'validity',
          title: 'فترة صلاحية العرض',
          content:
            'تُحدد فترة الصلاحية لكل حملة بشكل مستقل من قِبل الوكالة، وتُعرض التواريخ هنا كأمثلة تصميمية قابلة للتعديل.',
        },
        {
          id: 'vehicles',
          title: 'السيارات والفئات المشمولة',
          content:
            'يشمل كل عرض الفئة أو الطراز المذكور في بطاقة العرض حسب التوفر الفعلي لدى فروع وكالة الصدارة عند الطلب.',
        },
        {
          id: 'duration',
          title: 'مدة التأجير المطلوبة',
          content:
            'تعتمد أسعار العروض الأسبوعية والشهرية على إتمام المدة الكاملة المذكورة في العرض؛ وقد تختلف التسعيرة عند تغيير المدة.',
        },
        {
          id: 'eligibility',
          title: 'شروط الاستفادة والأهلية',
          content:
            'تخضع الاستفادة من العروض لسياسات التأجير الرسمية لدى الوكالة، بما يشمل متطلبات الرخصة والهوية والتأمين.',
        },
        {
          id: 'fees',
          title: 'الرسوم والخدمات الإضافية إن وجدت',
          content:
            'قد تخضع الإضافات الاختيارية مثل التغطية الشاملة الإضافية أو الكيلومترات الزائدة أو خدمات التوصيل لرسوم منفصلة تُوضح عند تأكيد العقد.',
        },
        {
          id: 'combining',
          title: 'إمكانية الجمع بين العروض',
          content:
            'لا يتم الجمع عادةً بين أكثر من عرض ترويجي على العقد نفسه ما لم تنص شروط الحملة الرسمية على خلاف ذلك.',
        },
      ],
    },
    finalCta: {
      title: 'وجدت العرض المناسب لك؟',
      description: 'اختر سيارتك واستمتع بتجربة تأجير مميزة مع الصدارة.',
      cta: 'استعرض أسطول السيارات',
      secondaryCta: 'تواصل معنا',
    },
    homeTeaser: {
      kicker: 'اختيارات الصدارة',
      title: 'عروض مميزة لك',
      subtitle: 'مجموعة مختارة من العروض التجريبية المصممة لتمنحك قيمة أعلى في تنقلاتك.',
      cta: 'اكتشف جميع العروض',
      detailsCta: 'تفاصيل العرض',
    },
    footer: {
      about:
        'وكالة الصدارة لتأجير السيارات — نقدم تجربة قيادة موثوقة وراقية بأسطول متنوع وخدمة عملاء قريبة منك في كل خطوة.',
      copyright: '© 2026 وكالة الصدارة لتأجير السيارات (AL SADARA). جميع الحقوق محفوظة.',
    },
    offers: [
      {
        id: 'featured-flagship-suv',
        featured: true,
        category: 'monthly',
        categoryLabel: 'العروض الشهرية',
        badge: 'وفر 20% تجريبياً',
        title: 'عرض الشهر للرحلات العائلية والتنفيذية',
        carName: 'دفع رباعي فاخر عائلي',
        carModel: 'فئة SUV — موديل حديث',
        shortDesc:
          'مساحة رحبة وتجهيزات أمان متقدمة مع سعر شهري تجريبي مخفّض يناسب الرحلات الطويلة والاستخدام العائلي الراقي.',
        fullDesc:
          'يجمع هذا العرض بين الرحابة والهدوء على الطريق مع وضوح كامل في التكلفة الشهرية. صُمم هذا النموذج لعرض فكرة الحملات الشهرية الرئيسية لوكالة الصدارة قبل اعتماد الأسعار النهائية.',
        originalPrice: '9,500',
        discountedPrice: '7,600',
        discountPercent: 20,
        priceUnit: 'شهرياً',
        duration: '30 يوماً (شهر كامل)',
        validUntil: 'نهاية الشهر (تاريخ تجريبي)',
        image: featuredSuvImg,
        imageAlt: 'سيارة دفع رباعي عائلية فاخرة باللون الفضي داخل استوديو مضاء',
        gallery: [
          { src: featuredSuvImg, alt: 'واجهة سيارة دفع رباعي عائلية فاخرة' },
          { src: gallerySuvRearImg, alt: 'منظر خلفي جانبي لفئة الدفع الرباعي' },
          { src: gallerySuvInteriorImg, alt: 'مقصورة داخلية رحبة وسقف بانورامي' },
          { src: galleryDetailWheelImg, alt: 'تفاصيل الجنوط الرياضية والإضاءة الأمامية' },
          { src: gallerySedanInteriorImg, alt: 'تفاصيل لوحة القيادة الرقمية' },
        ],
        includedServices: [
          'صيانة دورية مجدولة حسب السياسة المعتمدة',
          'مساعدة على الطريق خلال مدة العقد (نموذج تجريبي)',
          'فحص وتسليم جاهز للرحلات الطويلة',
          'دعم عملاء مخصص طوال فترة الاستئجار',
        ],
        terms: [
          'هذا السعر والموعد أمثلة تصميمية فقط وتُستبدل بالعرض الرسمي للوكالة.',
          'يسري السعر الموضح عند التعاقد لمدة 30 يوماً متواصلة.',
          'تخضع السيارة للتوفر الفعلي لدى فروع الصدارة وقت الطلب.',
        ],
        specs: [
          { label: 'الفئة', value: 'دفع رباعي فاخر' },
          { label: 'المقاعد', value: '7 ركاب' },
          { label: 'ناقل الحركة', value: 'أوتوماتيك' },
          { label: 'مناسب لـ', value: 'العائلات والسفر' },
        ],
      },
      {
        id: 'daily-city-sedan',
        category: 'daily',
        categoryLabel: 'العروض اليومية',
        badge: 'خصم 15% تجريبياً',
        title: 'عرض التنقل اليومي داخل المدينة',
        carName: 'سيدان عصرية مدمجة',
        carModel: 'فئة اقتصادية راقية',
        shortDesc: 'خيار أنيق وموفر للوقود يناسب المشاوير اليومية والالتزامات السريعة داخل المدينة.',
        fullDesc:
          'عرض يومي عملي صُمم للعملاء الباحثين عن سيارة حديثة سهلة القيادة ومريحة في الزحام اليومي، مع وضوح كامل للسعر قبل وبعد الخصم التجريبي.',
        originalPrice: '200',
        discountedPrice: '170',
        discountPercent: 15,
        priceUnit: 'يومياً',
        duration: '1 – 3 أيام',
        validUntil: 'متاح تجريبياً',
        image: cardEconomySedanImg,
        imageAlt: 'سيارة سيدان عصرية بيضاء داخل صالة عرض فاتحة',
        gallery: [
          { src: cardEconomySedanImg, alt: 'واجهة سيارة سيدان عصرية بيضاء' },
          { src: gallerySedanRearImg, alt: 'منظر خلفي جانبي لفئة السيدان' },
          { src: gallerySedanInteriorImg, alt: 'المقصورة الأمامية ولوحة القيادة الرقمية' },
          { src: galleryDetailWheelImg, alt: 'تفاصيل الجنوط والإضاءة الأمامية LED' },
        ],
        includedServices: [
          'تجهيز ونظافة كاملة قبل التسليم',
          'تأمين أساسي وفق سياسة الوكالة',
          'مرونة في اختيار فرع الاستلام',
        ],
        terms: [
          'أسعار وتفاصيل تجريبية لأغراض العرض البصري فقط.',
          'تُحسب الأيام الإضافية حسب التسعيرة المعتمدة في العقد الرسمي.',
        ],
        specs: [
          { label: 'الفئة', value: 'سيدان مدمجة' },
          { label: 'المقاعد', value: '5 ركاب' },
          { label: 'ناقل الحركة', value: 'أوتوماتيك' },
          { label: 'مناسب لـ', value: 'التنقل اليومي' },
        ],
      },
      {
        id: 'weekly-midsize-sedan',
        category: 'weekly',
        categoryLabel: 'العروض الأسبوعية',
        badge: 'ميزة الأسبوع',
        title: 'عرض نهاية الأسبوع ورحلات العمل',
        carName: 'سيدان متوسطة تنفيذية',
        carModel: 'لون كحلي — فئة الأعمال',
        shortDesc: 'اتزان ممتاز بين الأداء والراحة مع سعر أسبوعي تجريبي واضح ومناسب لرحلات العمل.',
        fullDesc:
          'نموذج عرض أسبوعي موجه للرحلات القصيرة والتزامات العمل الممتدة لأسبوع كامل، يوفر مقصورة هادئة وحضوراً أنيقاً على الطريق.',
        originalPrice: '1,650',
        discountedPrice: '1,390',
        discountPercent: 16,
        priceUnit: 'أسبوعياً',
        duration: '7 أيام متواصلة',
        validUntil: 'تاريخ تجريبي قابل للتحديث',
        image: cardCamryImg,
        imageAlt: 'سيارة سيدان تنفيذية باللون الأزرق الداكن في استوديو أبيض',
        gallery: [
          { src: cardCamryImg, alt: 'واجهة سيارة سيدان تنفيذية زرقاء داكنة' },
          { src: gallerySedanRearImg, alt: 'منظر خلفي وإضاءة LED ممتدة' },
          { src: gallerySedanInteriorImg, alt: 'مقصورة القيادة والمقاعد الجلدية' },
          { src: galleryDetailWheelImg, alt: 'تفاصيل العجلات الرياضية والمصابيح' },
        ],
        includedServices: [
          'جاهزية فنية كاملة قبل التسليم',
          'خدمة دعم خلال أيام الأسبوع',
          'تجهيز داخلي مريح للرحلات',
        ],
        terms: [
          'بيانات العرض تجريبية ولا تمثل تسعيرة نهائية للوكالة.',
          'يلزم استكمال مدة 7 أيام للاستفادة من التسعيرة الأسبوعية.',
        ],
        specs: [
          { label: 'الفئة', value: 'سيدان متوسطة' },
          { label: 'المقاعد', value: '5 ركاب' },
          { label: 'ناقل الحركة', value: 'أوتوماتيك' },
          { label: 'مناسب لـ', value: 'رحلات العمل' },
        ],
      },
      {
        id: 'weekly-compact-suv',
        category: 'weekly',
        categoryLabel: 'العروض الأسبوعية',
        badge: 'خصم 18% تجريبياً',
        title: 'انطلق بثقة مع فئة الكروس أوفر',
        carName: 'كروس أوفر رياضية مدمجة',
        carModel: 'لون جرافيتي — موديل حديث',
        shortDesc: 'ارتفاع مريح للطريق ومساحة أمتعة عملية مع عرض أسبوعي متوازن.',
        fullDesc:
          'خيار مثالي للعائلات الصغيرة ومحبي القيادة المرتفعة والمريحة، يجمع بين الأناقة والعملية في عرض أسبوعي مصمم بوضوح كامل.',
        originalPrice: '2,100',
        discountedPrice: '1,720',
        discountPercent: 18,
        priceUnit: 'أسبوعياً',
        duration: '7 أيام متواصلة',
        validUntil: 'نهاية الموسم (تجريبي)',
        image: cardCompactSuvImg,
        imageAlt: 'سيارة كروس أوفر رمادية داكنة داخل استوديو رمادي فاتح',
        gallery: [
          { src: cardCompactSuvImg, alt: 'واجهة كروس أوفر رياضية رمادية داكنة' },
          { src: gallerySuvRearImg, alt: 'منظر خلفي جانبي لفئة الكروس أوفر' },
          { src: gallerySuvInteriorImg, alt: 'مقصورة داخلية واسعة مع سقف بانورامي' },
          { src: galleryDetailWheelImg, alt: 'تفاصيل الجنوط والمصابيح الأمامية' },
        ],
        includedServices: [
          'فحص سلامة شامل قبل التسليم',
          'مساحة تخزين رحبة للحقائب',
          'خيارات تمديد مرنة بالتنسيق مع الفرع',
        ],
        terms: [
          'نموذج عرض تجريبي لأغراض المعاينة فقط.',
          'قد تختلف الإضافات الاختيارية حسب الفرع.',
        ],
        specs: [
          { label: 'الفئة', value: 'كروس أوفر مدمجة' },
          { label: 'المقاعد', value: '5 ركاب' },
          { label: 'ناقل الحركة', value: 'أوتوماتيك' },
          { label: 'مناسب لـ', value: 'الرحلات والمدينة' },
        ],
      },
      {
        id: 'special-executive-sedan',
        category: 'special',
        categoryLabel: 'العروض الخاصة',
        badge: 'عرض الشركات',
        title: 'باقة الضيافة واستقبال الشخصيات',
        carName: 'سيدان فاخرة للأعمال',
        carModel: 'لون فضي شامبين — فئة VIP',
        shortDesc: 'حضور راقٍ ومقصورة فاخرة مصممة للاجتماعات المهمة والمناسبات الخاصة.',
        fullDesc:
          'نموذج عرض خاص موجّه لعملاء الأعمال والمناسبات، يبرز الفئة التنفيذية بأناقة صامتة وتفاصيل واضحة للخدمات المشمولة.',
        originalPrice: '780',
        discountedPrice: '650',
        discountPercent: 17,
        priceUnit: 'يومياً',
        duration: '2 – 5 أيام',
        validUntil: 'عرض تصميمي خاص',
        image: cardExecutiveCoupeImg,
        imageAlt: 'سيارة سيدان فاخرة بلون شامبين فضي داخل صالة عرض راقية',
        gallery: [
          { src: cardExecutiveCoupeImg, alt: 'واجهة سيدان فاخرة بلون شامبين فضي' },
          { src: gallerySedanInteriorImg, alt: 'مقصورة فاخرة وشاشة وسطية متكاملة' },
          { src: gallerySedanRearImg, alt: 'تصميم خلفي أنيق وإضاءة LED' },
          { src: galleryDetailWheelImg, alt: 'تفاصيل العجلات المعدنية والإضاءة' },
        ],
        includedServices: [
          'أولوية تجهيز وتسليم نظيف وفاخر',
          'تنسيق مباشر لاحتياجات الأعمال',
          'مناسبة للاستقبال والمناسبات الرسمية',
        ],
        terms: [
          'هذا العرض مثال تصميمي قابل للاستبدال ببيانات الوكالة الرسمية.',
          'يُوصى بالحجز المسبق للتحقق من توفر الفئة.',
        ],
        specs: [
          { label: 'الفئة', value: 'سيدان فاخرة' },
          { label: 'المقاعد', value: '5 ركاب' },
          { label: 'ناقل الحركة', value: 'أوتوماتيك' },
          { label: 'مناسب لـ', value: 'الأعمال والضيافة' },
        ],
      },
      {
        id: 'monthly-family-mpv',
        category: 'monthly',
        categoryLabel: 'العروض الشهرية',
        badge: 'قيمة العائلة',
        title: 'رحابة العائلة طوال الشهر',
        carName: 'فان عائلي فاخر واسع',
        carModel: 'لون أسود لؤلؤي — 7 مقاعد',
        shortDesc: 'مقصورة رحبة تتسع للعائلة والأمتعة بكل راحة مع خطة شهرية تجريبية واضحة.',
        fullDesc:
          'صُممت هذه الباقة الشهرية للعائلات الكبيرة والتنقلات الجماعية، وتعرض بوضوح الفرق بين السعر الأساسي والسعر الترويجي التجريبي.',
        originalPrice: '8,200',
        discountedPrice: '6,900',
        discountPercent: 16,
        priceUnit: 'شهرياً',
        duration: '30 يوماً',
        validUntil: 'نهاية الشهر (تجريبي)',
        image: cardFamilyVanImg,
        imageAlt: 'فان عائلي فاخر باللون الأسود في استوديو حديث مضاء',
        gallery: [
          { src: cardFamilyVanImg, alt: 'واجهة فان عائلي فاخر باللون الأسود' },
          { src: gallerySuvInteriorImg, alt: 'مقاعد رحبة مع تكييف خلفي وسقف زجاجي' },
          { src: gallerySuvRearImg, alt: 'منظر خلفي جانبي للمساحة الواسعة' },
          { src: galleryDetailWheelImg, alt: 'تفاصيل العجلات والإضاءة الحديثة' },
        ],
        includedServices: [
          'مقاعد واسعة وتكييف خلفي منفصل',
          'متابعة دورية خلال فترة التعاقد',
          'جاهزية كاملة للرحلات العائلية',
        ],
        terms: [
          'بيانات أسعار تجريبية للعرض فقط.',
          'تشمل التغطية الأساسية وتُوضح الإضافات عند التعاقد.',
        ],
        specs: [
          { label: 'الفئة', value: 'فان عائلي MPV' },
          { label: 'المقاعد', value: '7 ركاب' },
          { label: 'ناقل الحركة', value: 'أوتوماتيك' },
          { label: 'مناسب لـ', value: 'العائلات الكبيرة' },
        ],
      },
      {
        id: 'special-sport-sedan',
        category: 'special',
        categoryLabel: 'العروض الخاصة',
        badge: 'إصدار خاص',
        title: 'تجربة قيادة رياضية أنيقة',
        carName: 'سيدان رياضية فاخرة',
        carModel: 'لون أخضر زمردي — فئة خاصة',
        shortDesc: 'تصميم ديناميكي جذاب وحضور متفرد لمحبي الأداء الراقي في عطلات نهاية الأسبوع.',
        fullDesc:
          'عرض خاص يضيف طابعاً حماسياً وأنيقاً لصفحة العروض، مع إبراز السعر الأصلي وسعر العرض بطريقة واضحة وسهلة المقارنة.',
        originalPrice: '620',
        discountedPrice: '520',
        discountPercent: 16,
        priceUnit: 'يومياً',
        duration: '1 – 4 أيام',
        validUntil: 'عرض تصميمي تجريبي',
        image: cardSportSedanImg,
        imageAlt: 'سيارة سيدان رياضية بلون أخضر زمردي معدني في استوديو فاتح',
        gallery: [
          { src: cardSportSedanImg, alt: 'واجهة سيدان رياضية بلون أخضر زمردي' },
          { src: gallerySedanRearImg, alt: 'منظر خلفي ديناميكي وإضاءة LED' },
          { src: gallerySedanInteriorImg, alt: 'مقصورة رياضية بلوحة عدادات رقمية' },
          { src: galleryDetailWheelImg, alt: 'تفاصيل الجنوط والمصابيح الأمامية' },
        ],
        includedServices: [
          'فحص أداء وسلامة قبل كل رحلة',
          'تجهيز خارجي وداخلي فاخر',
          'دعم مباشر من فريق الفروع',
        ],
        terms: [
          'أسعار وتواريخ تجريبية لأغراض عرض الواجهة فقط.',
          'يخضع التأجير لشروط الفئات الخاصة المعتمدة من الوكالة.',
        ],
        specs: [
          { label: 'الفئة', value: 'سيدان رياضية' },
          { label: 'المقاعد', value: '5 ركاب' },
          { label: 'ناقل الحركة', value: 'أوتوماتيك' },
          { label: 'مناسب لـ', value: 'عطلة نهاية الأسبوع' },
        ],
      },
    ],
  },
  en: {
    dir: 'ltr',
    previewBanner: 'Illustrative design preview offers only — to be replaced with official agency campaigns and pricing',
    currencyLabel: 'SAR',
    hero: {
      kicker: 'AL SADARA Campaigns & Offers',
      title: 'AL SADARA Offers... Greater Value, Finer Journeys',
      description:
        'Explore our curated offers and enjoy distinctive rental options designed to bring together quality and lasting value.',
      primaryCta: 'Explore Offers',
      secondaryCta: 'View Packages',
      image: heroSedanImg,
      imageAlt: 'Luxury pearl-white sedan inside a deep navy architectural showroom',
      highlights: [
        { value: '4', label: 'Flexible offer tiers' },
        { value: '7', label: 'Distinct vehicle previews' },
        { value: '3', label: 'Customizable rental packages' },
      ],
    },
    featured: {
      kicker: 'Featured Offer',
      originalLabel: 'Original Price',
      discountedLabel: 'Offer Price',
      durationLabel: 'Rental Duration',
      validityLabel: 'Validity',
      cta: 'Claim This Offer',
      detailsCta: 'Full Details',
    },
    categories: {
      kicker: 'Browse by Tier',
      title: 'Available Offers',
      subtitle: 'Filter by duration or special campaign to match your daily, weekly, or monthly journey.',
      items: [
        { id: 'all', label: 'All Offers' },
        { id: 'daily', label: 'Daily Offers' },
        { id: 'weekly', label: 'Weekly Offers' },
        { id: 'monthly', label: 'Monthly Offers' },
        { id: 'special', label: 'Special Offers' },
      ],
      emptyTitle: 'No offers in this category right now',
      emptyDesc: 'Try selecting another category or view all available preview offers.',
      resetCta: 'View All Offers',
    },
    card: {
      beforeLabel: 'Before',
      afterLabel: 'Offer',
      durationLabel: 'Duration',
      validLabel: 'Valid until',
      detailsCta: 'Offer Details',
    },
    packages: {
      kicker: 'Flexible Plans',
      title: 'Rental Packages by Need',
      subtitle: 'Structured options that help you pick the right duration for personal or business travel.',
      note: 'Design examples only — official packages are subject to agency confirmation.',
      items: [
        {
          id: 'weekly',
          title: 'Weekly Rental',
          subtitle: 'Short family & business trips',
          description:
            'A practical weekly structure built for extended city stays or quick business schedules with transparent pricing.',
          highlights: ['Flexible 7-day baseline', 'Multiple vehicle categories', 'Dedicated support line'],
          cta: 'Explore Package',
          targetCategory: 'weekly',
        },
        {
          id: 'monthly',
          title: 'Monthly Rental',
          subtitle: 'Stability & predictable cost',
          description:
            'A calm longer-term option with clear scheduling, periodic maintenance checks, and easy renewal coordination.',
          highlights: ['30-day structured term', 'Sample periodic maintenance', 'Flexible renewal options'],
          cta: 'Explore Package',
          targetCategory: 'monthly',
        },
        {
          id: 'corporate',
          title: 'Corporate & Business',
          subtitle: 'Dedicated executive fleets',
          description:
            'Tailored arrangements for companies and executive teams needing refined or practical vehicles under clear terms.',
          highlights: ['Custom duration contracts', 'Structured business billing', 'Direct branch coordination'],
          cta: 'Explore Package',
          targetCategory: 'special',
        },
      ],
    },
    details: {
      backLabel: 'Back to Offers',
      previewNote: 'Sample design figures only — not a binding commercial offer.',
      priceComparisonTitle: 'Price & Savings Summary',
      previousPriceLabel: 'Previous Price',
      currentPriceLabel: 'Offer Price',
      savingBadgeLabel: 'Offer Benefit',
      durationLabel: 'Included Duration',
      validityLabel: 'Offer Validity',
      aboutTitle: 'Offer Overview',
      specsTitle: 'Vehicle Snapshot',
      includedTitle: 'Included Services (Preview)',
      termsTitle: 'Offer Terms (Preview)',
      bookCta: 'Book This Car',
      similarTitle: 'More Vehicles With Similar Offers',
      closeAria: 'Close offer details',
      galleryLabel: 'Vehicle Photo Gallery',
      zoomLabel: 'Zoom Photo',
      exitZoomLabel: 'Exit Zoom',
      zoomInLabel: 'Zoom In',
      zoomOutLabel: 'Zoom Out',
      prevImageAria: 'Previous photo',
      nextImageAria: 'Next photo',
    },
    terms: {
      kicker: 'Good to Know',
      title: 'Offers Terms & Conditions',
      subtitle: 'Clear placeholder guidelines explaining how promotional offers typically apply.',
      note: 'Replaceable sample text to be updated with official AL SADARA terms.',
      items: [
        {
          id: 'validity',
          title: 'Offer Validity Period',
          content:
            'Each campaign validity window is defined independently by the agency. Dates shown here are replaceable design placeholders.',
        },
        {
          id: 'vehicles',
          title: 'Eligible Vehicles & Classes',
          content:
            'Each offer applies to the stated model or category subject to live branch availability at the time of request.',
        },
        {
          id: 'duration',
          title: 'Required Rental Duration',
          content:
            'Weekly and monthly offer rates assume completion of the stated rental term; modified durations may adjust pricing.',
        },
        {
          id: 'eligibility',
          title: 'Eligibility Requirements',
          content:
            'Offers follow standard agency rental policies, including valid licensing, identification, and coverage requirements.',
        },
        {
          id: 'fees',
          title: 'Additional Fees (If Applicable)',
          content:
            'Optional upgrades such as extended coverage, extra mileage, or delivery services may carry separate fees disclosed at contract review.',
        },
        {
          id: 'combining',
          title: 'Combining Multiple Offers',
          content:
            'Promotional offers generally cannot be combined on the same contract unless explicitly stated by an official campaign.',
        },
      ],
    },
    finalCta: {
      title: 'Found the Right Offer for You?',
      description: 'Choose your vehicle and enjoy a refined rental experience with AL SADARA.',
      cta: 'Browse Our Fleet',
      secondaryCta: 'Contact Us',
    },
    homeTeaser: {
      kicker: 'AL SADARA Picks',
      title: 'Featured Offers for You',
      subtitle: 'A curated trio of preview offers designed to elevate your next journey.',
      cta: 'Explore All Offers',
      detailsCta: 'Offer Details',
    },
    footer: {
      about:
        'AL SADARA Car Rental Agency — delivering a reliable, refined driving experience backed by attentive customer service at every step.',
      copyright: '© 2026 AL SADARA Car Rental Agency. All rights reserved.',
    },
    offers: [
      {
        id: 'featured-flagship-suv',
        featured: true,
        category: 'monthly',
        categoryLabel: 'Monthly Offers',
        badge: 'Save 20% (Sample)',
        title: 'Monthly Family & Executive SUV Offer',
        carName: 'Flagship Luxury SUV',
        carModel: 'SUV Class — Latest Model',
        shortDesc:
          'Generous cabin space and refined safety features paired with a clear illustrative monthly rate for long journeys.',
        fullDesc:
          'This flagship preview combines effortless road presence with predictable monthly value. Built to showcase AL SADARA’s headline campaign layout prior to publishing live rates.',
        originalPrice: '9,500',
        discountedPrice: '7,600',
        discountPercent: 20,
        priceUnit: '/ month',
        duration: '30 Days (Full Month)',
        validUntil: 'End of month (sample date)',
        image: featuredSuvImg,
        imageAlt: 'Metallic silver flagship luxury SUV in a light architectural studio',
        gallery: [
          { src: featuredSuvImg, alt: 'Metallic silver flagship luxury SUV front view' },
          { src: gallerySuvRearImg, alt: 'SUV rear three-quarter studio view' },
          { src: gallerySuvInteriorImg, alt: 'Spacious leather SUV cabin and panoramic sunroof' },
          { src: galleryDetailWheelImg, alt: 'Machined alloy wheel and LED matrix headlight detail' },
          { src: gallerySedanInteriorImg, alt: 'Digital instrument cockpit detail' },
        ],
        includedServices: [
          'Scheduled routine maintenance per agency policy',
          'Roadside assistance during contract period (sample)',
          'Full multi-point inspection before handover',
          'Dedicated customer support throughout the term',
        ],
        terms: [
          'Displayed price and validity are illustrative placeholders for UI review.',
          'Offer rate assumes a continuous 30-day rental commitment.',
          'Subject to live vehicle availability at AL SADARA branches.',
        ],
        specs: [
          { label: 'Class', value: 'Flagship SUV' },
          { label: 'Seats', value: '7 Passengers' },
          { label: 'Transmission', value: 'Automatic' },
          { label: 'Ideal for', value: 'Family & Travel' },
        ],
      },
      {
        id: 'daily-city-sedan',
        category: 'daily',
        categoryLabel: 'Daily Offers',
        badge: '15% Off (Sample)',
        title: 'Everyday City Commute Offer',
        carName: 'Modern Compact Sedan',
        carModel: 'Refined Economy Class',
        shortDesc: 'Crisp, fuel-conscious sedan tailored for daily errands and smooth city driving.',
        fullDesc:
          'A practical daily preview crafted for drivers seeking easy parking, comfortable seating, and transparent before-and-after pricing.',
        originalPrice: '200',
        discountedPrice: '170',
        discountPercent: 15,
        priceUnit: '/ day',
        duration: '1 – 3 Days',
        validUntil: 'Sample preview',
        image: cardEconomySedanImg,
        imageAlt: 'Satin white modern compact sedan in a clean light-gray studio',
        gallery: [
          { src: cardEconomySedanImg, alt: 'Satin white modern compact sedan front view' },
          { src: gallerySedanRearImg, alt: 'Sedan rear three-quarter studio view' },
          { src: gallerySedanInteriorImg, alt: 'Modern sedan cockpit and digital cluster' },
          { src: galleryDetailWheelImg, alt: 'Alloy wheel and LED matrix headlight detail' },
        ],
        includedServices: [
          'Prepared and sanitized prior to pickup',
          'Standard coverage per agency policy',
          'Flexible pickup branch selection',
        ],
        terms: [
          'Sample pricing for interface preview only.',
          'Extra days follow the standard rate noted in the final contract.',
        ],
        specs: [
          { label: 'Class', value: 'Compact Sedan' },
          { label: 'Seats', value: '5 Passengers' },
          { label: 'Transmission', value: 'Automatic' },
          { label: 'Ideal for', value: 'City Driving' },
        ],
      },
      {
        id: 'weekly-midsize-sedan',
        category: 'weekly',
        categoryLabel: 'Weekly Offers',
        badge: 'Weekly Pick',
        title: 'Business Week & Weekend Escape',
        carName: 'Executive Midsize Sedan',
        carModel: 'Midnight Blue — Business Class',
        shortDesc: 'Balanced comfort and crisp styling with a clear illustrative weekly rate.',
        fullDesc:
          'Built for multi-day business trips and extended weekends, pairing a quiet cabin with crisp executive aesthetics.',
        originalPrice: '1,650',
        discountedPrice: '1,390',
        discountPercent: 16,
        priceUnit: '/ week',
        duration: '7 Consecutive Days',
        validUntil: 'Sample date placeholder',
        image: cardCamryImg,
        imageAlt: 'Deep midnight-blue modern midsize sedan inside a bright white studio',
        gallery: [
          { src: cardCamryImg, alt: 'Deep midnight-blue midsize sedan front view' },
          { src: gallerySedanRearImg, alt: 'Executive sedan rear LED light bar view' },
          { src: gallerySedanInteriorImg, alt: 'Dark leather executive interior cockpit' },
          { src: galleryDetailWheelImg, alt: 'Wheel and headlight studio detail' },
        ],
        includedServices: [
          'Full technical readiness check before handover',
          'Weekday support from branch team',
          'Comfortable touring interior setup',
        ],
        terms: [
          'Illustrative offer preview — not an official agency quote.',
          'Requires a 7-day rental duration to apply weekly pricing.',
        ],
        specs: [
          { label: 'Class', value: 'Midsize Sedan' },
          { label: 'Seats', value: '5 Passengers' },
          { label: 'Transmission', value: 'Automatic' },
          { label: 'Ideal for', value: 'Business Travel' },
        ],
      },
      {
        id: 'weekly-compact-suv',
        category: 'weekly',
        categoryLabel: 'Weekly Offers',
        badge: '18% Off (Sample)',
        title: 'Elevated Crossover Week',
        carName: 'Sporty Compact Crossover',
        carModel: 'Graphite Metallic — New Model',
        shortDesc: 'Commanding view of the road and practical cargo space on a balanced weekly plan.',
        fullDesc:
          'Designed for small families and weekend explorers wanting crossover versatility without stepping up to a full-size SUV.',
        originalPrice: '2,100',
        discountedPrice: '1,720',
        discountPercent: 18,
        priceUnit: '/ week',
        duration: '7 Consecutive Days',
        validUntil: 'End of season (sample)',
        image: cardCompactSuvImg,
        imageAlt: 'Dark graphite metallic compact crossover SUV on a gray studio floor',
        gallery: [
          { src: cardCompactSuvImg, alt: 'Dark graphite compact crossover front view' },
          { src: gallerySuvRearImg, alt: 'Crossover rear three-quarter studio view' },
          { src: gallerySuvInteriorImg, alt: 'Spacious crossover cabin with glass roof' },
          { src: galleryDetailWheelImg, alt: 'Alloy wheel and LED lighting detail' },
        ],
        includedServices: [
          'Comprehensive safety check prior to release',
          'Flexible luggage space for trips',
          'Optional extension coordinated via branch',
        ],
        terms: [
          'Preview card only — actual inclusions vary by branch.',
          'Subject to official rate confirmation upon booking request.',
        ],
        specs: [
          { label: 'Class', value: 'Compact SUV' },
          { label: 'Seats', value: '5 Passengers' },
          { label: 'Transmission', value: 'Automatic' },
          { label: 'Ideal for', value: 'City & Getaways' },
        ],
      },
      {
        id: 'special-executive-sedan',
        category: 'special',
        categoryLabel: 'Special Offers',
        badge: 'Corporate Special',
        title: 'Executive Hospitality Package',
        carName: 'Luxury Business Sedan',
        carModel: 'Champagne Silver — VIP Class',
        shortDesc: 'Quiet presence and tailored cabin comfort suited for key meetings and VIP hosting.',
        fullDesc:
          'A special-tier showcase tailored to corporate hosting, airport greetings, and landmark occasions where presentation matters.',
        originalPrice: '780',
        discountedPrice: '650',
        discountPercent: 17,
        priceUnit: '/ day',
        duration: '2 – 5 Days',
        validUntil: 'Design preview offer',
        image: cardExecutiveCoupeImg,
        imageAlt: 'Champagne-silver luxury executive sedan in a bright architectural showroom',
        gallery: [
          { src: cardExecutiveCoupeImg, alt: 'Champagne-silver luxury sedan front view' },
          { src: gallerySedanInteriorImg, alt: 'Luxury leather cockpit and console' },
          { src: gallerySedanRearImg, alt: 'Sleek sedan rear profile studio view' },
          { src: galleryDetailWheelImg, alt: 'Precision alloy wheel and LED detail' },
        ],
        includedServices: [
          'Priority detailing and handover preparation',
          'Direct corporate coordination support',
          'Suited for executive hosting & events',
        ],
        terms: [
          'Sample placeholder to be replaced with official agency offer details.',
          'Advance request recommended to verify class availability.',
        ],
        specs: [
          { label: 'Class', value: 'Executive Sedan' },
          { label: 'Seats', value: '5 Passengers' },
          { label: 'Transmission', value: 'Automatic' },
          { label: 'Ideal for', value: 'VIP & Corporate' },
        ],
      },
      {
        id: 'monthly-family-mpv',
        category: 'monthly',
        categoryLabel: 'Monthly Offers',
        badge: 'Family Value',
        title: 'Spacious Monthly Family Plan',
        carName: 'Luxury Family MPV',
        carModel: 'Pearl Black — 7 Seater',
        shortDesc: 'Effortless seating for family and luggage with a clear monthly preview rate.',
        fullDesc:
          'Created for larger households and group travel, highlighting clean before-and-after pricing transparency across a 30-day term.',
        originalPrice: '8,200',
        discountedPrice: '6,900',
        discountPercent: 16,
        priceUnit: '/ month',
        duration: '30 Days',
        validUntil: 'End of month (sample)',
        image: cardFamilyVanImg,
        imageAlt: 'Pearl-black luxury family minivan inside a modern bright studio',
        gallery: [
          { src: cardFamilyVanImg, alt: 'Pearl-black luxury family MPV front view' },
          { src: gallerySuvInteriorImg, alt: 'Multi-row family cabin with rear climate controls' },
          { src: gallerySuvRearImg, alt: 'Rear three-quarter studio view' },
          { src: galleryDetailWheelImg, alt: 'Alloy wheel and LED matrix detail' },
        ],
        includedServices: [
          'Wide seating with rear climate comfort',
          'Routine follow-up during the contract',
          'Prepared for long family journeys',
        ],
        terms: [
          'Design preview figures only — non-binding.',
          'Standard coverage applies; add-ons clarified during booking.',
        ],
        specs: [
          { label: 'Class', value: 'Family MPV' },
          { label: 'Seats', value: '7 Passengers' },
          { label: 'Transmission', value: 'Automatic' },
          { label: 'Ideal for', value: 'Large Families' },
        ],
      },
      {
        id: 'special-sport-sedan',
        category: 'special',
        categoryLabel: 'Special Offers',
        badge: 'Special Edition',
        title: 'Refined Sport Driving Experience',
        carName: 'Performance Sport Sedan',
        carModel: 'Emerald Slate — Special Class',
        shortDesc: 'Dynamic silhouette and crisp handling curated for memorable weekend drives.',
        fullDesc:
          'Adds bold character to the offers showcase with clear visual hierarchy between original price, offer price, and included term.',
        originalPrice: '620',
        discountedPrice: '520',
        discountPercent: 16,
        priceUnit: '/ day',
        duration: '1 – 4 Days',
        validUntil: 'Design preview offer',
        image: cardSportSedanImg,
        imageAlt: 'Emerald-slate metallic sport sedan inside a bright minimalist studio',
        gallery: [
          { src: cardSportSedanImg, alt: 'Emerald-slate sport sedan front view' },
          { src: gallerySedanRearImg, alt: 'Dynamic sedan rear profile studio view' },
          { src: gallerySedanInteriorImg, alt: 'Sport-trimmed digital cockpit interior' },
          { src: galleryDetailWheelImg, alt: 'Turbine wheel and LED headlight macro detail' },
        ],
        includedServices: [
          'Safety and performance inspection before handover',
          'Detailed exterior & interior presentation',
          'Direct assistance from branch team',
        ],
        terms: [
          'Illustrative pricing and validity for UI preview only.',
          'Subject to special-class eligibility rules set by the agency.',
        ],
        specs: [
          { label: 'Class', value: 'Sport Sedan' },
          { label: 'Seats', value: '5 Passengers' },
          { label: 'Transmission', value: 'Automatic' },
          { label: 'Ideal for', value: 'Weekend Drives' },
        ],
      },
    ],
  },
};
