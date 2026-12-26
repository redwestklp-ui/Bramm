export type HomeLang = 'ar' | 'en';

export interface HomeFactItem {
  value: string;
  label: string;
}

export interface HomeAmenityItem {
  number: string;
  title: string;
  description: string;
}

export interface HomeGatewayItem {
  number: string;
  key: 'suites' | 'location' | 'contact';
  title: string;
  subtitle: string;
}

export interface HomeDictionary {
  dir: 'rtl' | 'ltr';
  hero: {
    locationLine: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
  };
  facts: HomeFactItem[];
  amenitiesSection: {
    kicker: string;
    heading: string;
    items: HomeAmenityItem[];
  };
  gatewaySection: {
    heading: string;
    items: HomeGatewayItem[];
  };
  footer: {
    about: string;
    copyright: string;
  };
}

export const HOME_CONTENT: Record<HomeLang, HomeDictionary> = {
  ar: {
    dir: 'rtl',
    hero: {
      locationLine: 'حي الصفا · طريق الأمير متعب · جدة',
      title: 'شقق برام الفندقية لاقامتك معنى مختلف',
      description:
        'شقق فندقية فاخرة تجمع بين أناقة الأثاث وراحة الإقامة، مع خصوصية متكاملة وخدمات متنوعة تشمل المسبح الداخلي والمطعم والمساج والحلاقة الرجالية والنسائية، واستقبال على مدار الساعة.',
      primaryCta: 'احجز إقامتك',
      secondaryCta: 'تصفح الشقق',
    },
    facts: [
      { value: 'خدمات ٤ نجوم', label: 'شقق فندقية مخدومة بالكامل' },
      { value: '١٠ دقائق', label: 'بالسيارة إلى مطار الملك عبدالعزيز' },
      { value: '٢٤ ساعة', label: 'استقبال وخدمة صف السيارات' },
      { value: 'مسبح داخلي', label: 'خصوصية وراحة متكاملة للضيوف' },
    ],
    amenitiesSection: {
      kicker: 'تفاصيل حقيقية من الفندق',
      heading: 'ما الذي ينتظرك فعلياً في برام',
      items: [
        {
          number: '01',
          title: 'شقق وأجنحة مجهزة بالكامل',
          description:
            'تتنوع الوحدات بين استوديوهات، أجنحة غرفة وصالة، وشقق عائلية رحبة تضم مطبخاً مجهزاً، صالة معيشة مستقلة، غسالة ملابس، وخدمة واي فاي مجانية.',
        },
        {
          number: '02',
          title: 'المطعم واللاونج والمرافق الصحية',
          description:
            'مطعم برام وبوفيه فطور متنوع، لاونج ومقهى للجلسات الهادئة، مسبح داخلي هادئ للضيوف، ونادٍ رياضي داخلي مجهز.',
        },
        {
          number: '03',
          title: 'مناسب للعائلات والإقامات الطويلة',
          description:
            'صالة ألعاب تضم البلياردو وتنس الطاولة والفرفيرة، ركن مخصص للأطفال، تنظيف جاف وغسيل ملابس يومي، ومواقف مجانية داخل الموقع مع خدمة صف السيارات.',
        },
      ],
    },
    gatewaySection: {
      heading: 'أقسام الموقع',
      items: [
        {
          number: '01',
          key: 'suites',
          title: 'الشقق والأجنحة',
          subtitle: 'استوديوهات، أجنحة غرفة وصالة، وخيارات عائلية بمطبخ متكامل',
        },
        {
          number: '02',
          key: 'location',
          title: 'موقعنا ومحيطنا',
          subtitle: 'المسافات من المطار والمولات وأهم معالم جدة القريبة',
        },
        {
          number: '03',
          key: 'contact',
          title: 'الاستقبال والتواصل',
          subtitle: 'خدمة الضيوف على مدار الساعة للاستفسار والحجوزات المباشرة',
        },
      ],
    },
    footer: {
      about:
        'إقامة هادئة بخدمات أربع نجوم في حي الصفا بجدة، تجمع بين رحابة البيت وانتظام الخدمة الفندقية.',
      copyright: 'جميع الحقوق محفوظة لبرام للشقق الفندقية 2027',
    },
  },
  en: {
    dir: 'ltr',
    hero: {
      locationLine: 'Al-Safa · Prince Mutaib Rd · Jeddah',
      title: 'The quiet ease of home, tuned to hotel rhythm',
      description:
        'Luxury serviced apartments blending refined furnishings with restful comfort, offering complete privacy, an indoor pool, restaurant, massage, men’s and women’s grooming salons, and 24-hour reception.',
      primaryCta: 'Reserve Your Stay',
      secondaryCta: 'Browse Suites',
    },
    facts: [
      { value: '4-Star Service', label: 'Fully serviced hotel apartments' },
      { value: '10 min', label: 'Drive to King Abdulaziz Airport' },
      { value: '24 Hours', label: 'Front desk & valet parking' },
      { value: 'Indoor Pool', label: 'Private & restful guest swimming' },
    ],
    amenitiesSection: {
      kicker: 'Verified Property Details',
      heading: 'What actually awaits inside Bram',
      items: [
        {
          number: '01',
          title: 'Fully Equipped Apartments & Suites',
          description:
            'Studios, one-bedroom suites, and spacious family apartments featuring ready kitchens, separate living areas, in-unit laundry, and complimentary Wi-Fi.',
        },
        {
          number: '02',
          title: 'Dining, Lounge & Wellness',
          description:
            'Bram Restaurant with daily breakfast buffet, a calm lobby lounge and café, a calm indoor swimming pool, and an indoor fitness center.',
        },
        {
          number: '03',
          title: 'Built for Families & Longer Stays',
          description:
            'A games zone with billiards, table tennis, and foosball, a dedicated kids area, dry cleaning and daily laundry, plus free on-site and valet parking.',
        },
      ],
    },
    gatewaySection: {
      heading: 'Explore Bram',
      items: [
        {
          number: '01',
          key: 'suites',
          title: 'Apartments & Suites',
          subtitle: 'Studios, one-bedroom suites, and family residences with full kitchens',
        },
        {
          number: '02',
          key: 'location',
          title: 'Our Location',
          subtitle: 'Driving times to the airport, shopping centers, and key Jeddah landmarks',
        },
        {
          number: '03',
          key: 'contact',
          title: 'Front Desk & Contact',
          subtitle: 'Round-the-clock guest assistance for direct reservations and inquiries',
        },
      ],
    },
    footer: {
      about:
        'A serviced apartment residence with four-star services in Al-Safa, Jeddah, pairing residential warmth with attentive hospitality.',
      copyright: 'All rights reserved to Bram Hotel & Suites 2027',
    },
  },
};
