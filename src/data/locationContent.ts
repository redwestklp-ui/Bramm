export type LocationLang = 'ar' | 'en';
export type PlaceCategory = 'all' | 'landmarks' | 'shopping' | 'arrival' | 'services';

export const BRAM_MAPS_URL = 'https://maps.app.goo.gl/aUWuXdi7D3udGvRcA';
export const BRAM_ADDRESS_AR = 'طريق الأمير متعب بن عبدالعزيز، حي الصفا، جدة';
export const BRAM_ADDRESS_EN = 'Prince Mutaib Bin Abdulaziz Rd, Al-Safa District, Jeddah';

export interface QuickDistanceItem {
  value: string;
  label: string;
  detail: string;
}

export interface NearbyPlaceItem {
  id: string;
  category: Exclude<PlaceCategory, 'all'>;
  categoryLabel: string;
  name: string;
  distance: string;
  duration: string;
  description: string;
  mapsQuery: string;
}

export interface ArrivalNoteItem {
  number: string;
  title: string;
  description: string;
}

export interface LocationDictionary {
  dir: 'rtl' | 'ltr';
  addressText: string;
  hero: {
    kicker: string;
    title: string;
    description: string;
    openMapsCta: string;
    copyAddressCta: string;
    copiedNotice: string;
  };
  addressCard: {
    kicker: string;
    title: string;
    singlePropertyNote: string;
    rows: { label: string; value: string }[];
  };
  quickDistances: QuickDistanceItem[];
  places: {
    kicker: string;
    title: string;
    subtitle: string;
    directionsCta: string;
    countLabel: (count: number) => string;
    note: string;
    categories: { id: PlaceCategory; label: string }[];
    items: NearbyPlaceItem[];
  };
  arrivalGuide: {
    kicker: string;
    title: string;
    items: ArrivalNoteItem[];
  };
}

export const LOCATION_CONTENT: Record<LocationLang, LocationDictionary> = {
  ar: {
    dir: 'rtl',
    addressText: BRAM_ADDRESS_AR,
    hero: {
      kicker: 'برام للشقق الفندقية · مقرّ واحد فقط',
      title: 'موقع قريب من المطار ووجهات جدة الحيوية',
      description:
        'يقع برام في قلب حي الصفا على طريق الأمير متعب بن عبدالعزيز؛ موقع يختصر المسافات اليومية بين المطار، المجمعات التجارية، والمعالم البحرية والثقافية في جدة.',
      openMapsCta: 'افتح الموقع في خرائط قوقل',
      copyAddressCta: 'نسخ العنوان',
      copiedNotice: 'تم نسخ رابط الموقع على خرائط قوقل',
    },
    addressCard: {
      kicker: 'بيانات الوصول',
      title: 'العنوان ومواعيد الإقامة',
      singlePropertyNote: 'مقرّ واحد فقط في حي الصفا · بدون أي فروع أخرى',
      rows: [
        { label: 'العنوان', value: BRAM_ADDRESS_AR },
        { label: 'الحي والمدينة', value: 'حي الصفا · جدة، المملكة العربية السعودية' },
        { label: 'تسجيل الدخول', value: 'من ٢:٠٠ إلى ٤:٠٠ عصراً' },
        { label: 'تسجيل المغادرة', value: 'حتى ١٢:٠٠ ظهراً' },
        { label: 'المواقف', value: 'مجانية داخل الموقع مع خدمة صف السيارات' },
        { label: 'الاستقبال', value: 'متاح ٢٤ ساعة طوال أيام الأسبوع' },
      ],
    },
    quickDistances: [
      { value: '٣–٥ د', label: 'عزيز مول', detail: 'نحو ١.٥ كم بالسيارة' },
      { value: '٥–٧ د', label: 'حديقة الأمير ماجد', detail: 'نحو ٢.٥–٤ كم' },
      { value: '١٠ دقائق', label: 'مطار الملك عبدالعزيز', detail: 'نحو ١٠ كم عبر الطرق السريعة' },
      { value: '١٢–٢٠ د', label: 'كورنيش جدة', detail: 'الواجهة البحرية والبحر الأحمر' },
    ],
    places: {
      kicker: 'دليل المنطقة المحيطة',
      title: 'الأماكن والوجهات السياحية القريبة',
      subtitle:
        'استعرض أبرز المعالم، الأسواق، والمرافق المحيطة ببرام مع المسافة التقريبية ورابط الاتجاهات المباشر عبر خرائط قوقل.',
      directionsCta: 'الاتجاهات',
      countLabel: (count) => `عدد الوجهات: ${count}`,
      note: 'الأوقات والمسافات تقديرية وتختلف حسب حركة المرور اليومية في جدة.',
      categories: [
        { id: 'all', label: 'الكل' },
        { id: 'landmarks', label: 'معالم وسياحة' },
        { id: 'shopping', label: 'تسوق ومولات' },
        { id: 'arrival', label: 'سفر ووصول' },
        { id: 'services', label: 'خدمات قريبة' },
      ],
      items: [
        {
          id: 'aziz-mall',
          category: 'shopping',
          categoryLabel: 'تسوق ومولات',
          name: 'عزيز مول',
          distance: 'نحو ١.٥ كم',
          duration: '٣–٥ دقائق',
          description:
            'أقرب مجمع تجاري كبير إلى الفندق؛ يضم علامات تسوق يومية، مطاعم، ومقاهي مناسبة للعائلات.',
          mapsQuery: 'Aziz Mall Jeddah',
        },
        {
          id: 'prince-majid-park',
          category: 'landmarks',
          categoryLabel: 'معالم وسياحة',
          name: 'حديقة الأمير ماجد',
          distance: 'نحو ٢.٥–٤ كم',
          duration: '٥–٧ دقائق',
          description:
            'واحدة من أكبر حدائق جدة الحديثة، مثالية للمشي المسائي وأنشطة العائلة والأطفال.',
          mapsQuery: 'Prince Majid Park Jeddah',
        },
        {
          id: 'tayebat-museum',
          category: 'landmarks',
          categoryLabel: 'معالم وسياحة',
          name: 'متحف مدينة الطيبات العالمية',
          distance: 'نحو ٣.٢ كم',
          duration: '٨–١٠ دقائق',
          description:
            'وجهة ثقافية بطابع معماري حجازي تعرض مقتنيات تاريخية تحكي قصة جدة وتراث الجزيرة العربية.',
          mapsQuery: 'Al Tayebat International City Museum Jeddah',
        },
        {
          id: 'bicycle-square',
          category: 'landmarks',
          categoryLabel: 'معالم وسياحة',
          name: 'ميدان الدراجة',
          distance: 'نحو ٣.٢ كم',
          duration: '٧–١٠ دقائق',
          description:
            'أحد أشهر الميادين والمعالم البصرية في جدة، يربط عدداً من الشوارع الحيوية القريبة من الصفا.',
          mapsQuery: 'Bicycle Square Jeddah',
        },
        {
          id: 'sari-street',
          category: 'shopping',
          categoryLabel: 'تسوق ومولات',
          name: 'شارع صاري',
          distance: 'نحو ١.٥ كم',
          duration: '٣–٥ دقائق',
          description:
            'شريان تجاري وحيوي قريب تتوزع على جانبيه المطاعم، المقاهي، والمتاجر اليومية.',
          mapsQuery: 'Sari Street Jeddah',
        },
        {
          id: 'jeddah-airport',
          category: 'arrival',
          categoryLabel: 'سفر ووصول',
          name: 'مطار الملك عبدالعزيز الدولي',
          distance: 'نحو ١٠ كم',
          duration: '١٠ دقائق',
          description:
            'وصول سريع ومباشر من وإلى المطار يجعل الإقامة مريحة للمسافرين ورحلات العمل والعائلة.',
          mapsQuery: 'King Abdulaziz International Airport Jeddah',
        },
        {
          id: 'jeddah-corniche',
          category: 'landmarks',
          categoryLabel: 'معالم وسياحة',
          name: 'كورنيش جدة والواجهة البحرية',
          distance: 'نحو ١٢–١٥ كم',
          duration: '١٢–٢٠ دقيقة',
          description:
            'مسار بحري مفتوح على البحر الأحمر يضم جلسات عائلية، ممرات مشي، وإطلالات غروب هادئة.',
          mapsQuery: 'Jeddah Waterfront Corniche',
        },
        {
          id: 'mall-of-arabia',
          category: 'shopping',
          categoryLabel: 'تسوق ومولات',
          name: 'مجمع العرب التجاري',
          distance: 'نحو ٧.٥–٨ كم',
          duration: '١٢–١٥ دقيقة',
          description:
            'وجهة تسوق وترفيه متكاملة تضم خيارات واسعة من المتاجر العالمية والمطاعم وصالات الأطفال.',
          mapsQuery: 'Mall of Arabia Jeddah',
        },
        {
          id: 'king-fahd-fountain',
          category: 'landmarks',
          categoryLabel: 'معالم وسياحة',
          name: 'نافورة الملك فهد',
          distance: 'نحو ١٣–١٦ كم',
          duration: '٢٠–٢٥ دقيقة',
          description:
            'أحد أبرز رموز جدة المسائية بإطلالة مباشرة على البحر الأحمر ومشهد مضاء يمتد على الكورنيش.',
          mapsQuery: 'King Fahd Fountain Jeddah',
        },
        {
          id: 'al-balad',
          category: 'landmarks',
          categoryLabel: 'معالم وسياحة',
          name: 'جدة التاريخية (البلد)',
          distance: 'نحو ١٢–١٥ كم',
          duration: '٢٠–٣٠ دقيقة',
          description:
            'قلب جدة التراثي المسجّل في قائمة اليونسكو؛ أزقة تاريخية، رواشين خشبية، وأسواق شعبية عريقة.',
          mapsQuery: 'Al Balad Historic Jeddah',
        },
        {
          id: 'yacht-club',
          category: 'landmarks',
          categoryLabel: 'معالم وسياحة',
          name: 'نادي جدة لليخوت',
          distance: 'نحو ١٥–١٨ كم',
          duration: '٢٠–٣٠ دقيقة',
          description:
            'واجهة بحرية عصرية على الكورنيش الشمالي تضم مرسى لليخوت ومطاعم ومقاهي بإطلالة مفتوحة.',
          mapsQuery: 'Jeddah Yacht Club and Marina',
        },
        {
          id: 'eye-hospital',
          category: 'services',
          categoryLabel: 'خدمات قريبة',
          name: 'مستشفى العيون بجدة',
          distance: 'أقل من ١ كم',
          duration: '٣–٥ دقائق',
          description:
            'مرفق طبي متخصص داخل نطاق حي الصفا، يمنح المراجعين ومرافقيهم سهولة الوصول اليومي.',
          mapsQuery: 'Jeddah Eye Hospital',
        },
      ],
    },
    arrivalGuide: {
      kicker: 'تسهيلات الوصول',
      title: 'كل ما تحتاجه عند قدومك',
      items: [
        {
          number: '٠١',
          title: 'دخول مباشر ومواقف مجانية',
          description:
            'موقع واضح على طريق رئيسي مع مواقف مجانية داخل المبنى وخدمة صف السيارات للضيوف.',
        },
        {
          number: '٠٢',
          title: 'وصول سريع من المطار',
          description:
            'قرب الفندق من محاور الطرق الرئيسية يقلّص زمن الرحلة من مطار الملك عبدالعزيز إلى دقائق معدودة.',
        },
        {
          number: '٠٣',
          title: 'كل الاحتياجات بجوارك',
          description:
            'مطاعم، مقاهٍ، صيدليات، ومراكز تسوق يومية موزعة حول طريق الأمير متعب وشارع صاري.',
        },
      ],
    },
  },
  en: {
    dir: 'ltr',
    addressText: BRAM_ADDRESS_EN,
    hero: {
      kicker: 'Bram Hotel & Suites · Single Location',
      title: 'Well-connected to the airport and Jeddah highlights',
      description:
        'Set on Prince Mutaib Bin Abdulaziz Road in Al-Safa, Bram keeps daily commutes short between King Abdulaziz Airport, leading malls, and the Red Sea waterfront.',
      openMapsCta: 'Open in Google Maps',
      copyAddressCta: 'Copy Address',
      copiedNotice: 'Google Maps link copied',
    },
    addressCard: {
      kicker: 'Arrival Details',
      title: 'Address & Stay Hours',
      singlePropertyNote: 'One dedicated location in Al-Safa · No other branches',
      rows: [
        { label: 'Address', value: BRAM_ADDRESS_EN },
        { label: 'District & City', value: 'Al-Safa District · Jeddah, Saudi Arabia' },
        { label: 'Check-in', value: '2:00 PM – 4:00 PM' },
        { label: 'Check-out', value: 'Until 12:00 PM' },
        { label: 'Parking', value: 'Complimentary on-site & valet parking' },
        { label: 'Reception', value: 'Open 24 hours, 7 days a week' },
      ],
    },
    quickDistances: [
      { value: '3–5 min', label: 'Aziz Mall', detail: 'Approx. 1.5 km drive' },
      { value: '5–7 min', label: 'Prince Majid Park', detail: 'Approx. 2.5–4 km' },
      { value: '10 min', label: 'Jeddah Airport (JED)', detail: 'Approx. 10 km via main roads' },
      { value: '12–20 min', label: 'Jeddah Corniche', detail: 'Red Sea waterfront access' },
    ],
    places: {
      kicker: 'Neighborhood Guide',
      title: 'Nearby Attractions & Destinations',
      subtitle:
        'Browse key landmarks, malls, and everyday essentials around Bram with approximate distances and direct Google Maps directions.',
      directionsCta: 'Directions',
      countLabel: (count) => `${count} destinations`,
      note: 'Distances and driving times are approximate and vary with Jeddah traffic.',
      categories: [
        { id: 'all', label: 'All' },
        { id: 'landmarks', label: 'Attractions' },
        { id: 'shopping', label: 'Shopping' },
        { id: 'arrival', label: 'Airport' },
        { id: 'services', label: 'Nearby Services' },
      ],
      items: [
        {
          id: 'aziz-mall',
          category: 'shopping',
          categoryLabel: 'Shopping',
          name: 'Aziz Mall',
          distance: '~1.5 km',
          duration: '3–5 min',
          description:
            'The closest major shopping center to Bram, offering everyday brands, dining, and family cafes.',
          mapsQuery: 'Aziz Mall Jeddah',
        },
        {
          id: 'prince-majid-park',
          category: 'landmarks',
          categoryLabel: 'Attractions',
          name: 'Prince Majid Park',
          distance: '~2.5–4 km',
          duration: '5–7 min',
          description:
            'One of Jeddah’s largest modern parks, ideal for evening strolls and family activities.',
          mapsQuery: 'Prince Majid Park Jeddah',
        },
        {
          id: 'tayebat-museum',
          category: 'landmarks',
          categoryLabel: 'Attractions',
          name: 'Al Tayebat City Museum',
          distance: '~3.2 km',
          duration: '8–10 min',
          description:
            'A celebrated Hejazi architectural museum showcasing Jeddah’s heritage and regional artifacts.',
          mapsQuery: 'Al Tayebat International City Museum Jeddah',
        },
        {
          id: 'bicycle-square',
          category: 'landmarks',
          categoryLabel: 'Attractions',
          name: 'Bicycle Square',
          distance: '~3.2 km',
          duration: '7–10 min',
          description:
            'One of Jeddah’s iconic landmarks connecting key avenues just minutes from Al-Safa.',
          mapsQuery: 'Bicycle Square Jeddah',
        },
        {
          id: 'sari-street',
          category: 'shopping',
          categoryLabel: 'Shopping',
          name: 'Sari Street',
          distance: '~1.5 km',
          duration: '3–5 min',
          description:
            'A lively corridor lined with restaurants, specialty cafes, and everyday services.',
          mapsQuery: 'Sari Street Jeddah',
        },
        {
          id: 'jeddah-airport',
          category: 'arrival',
          categoryLabel: 'Airport',
          name: 'King Abdulaziz Airport',
          distance: '~10 km',
          duration: '10 min',
          description:
            'Direct highway access to and from the airport keeps arrivals calm for business and family stays.',
          mapsQuery: 'King Abdulaziz International Airport Jeddah',
        },
        {
          id: 'jeddah-corniche',
          category: 'landmarks',
          categoryLabel: 'Attractions',
          name: 'Jeddah Waterfront & Corniche',
          distance: '~12–15 km',
          duration: '12–20 min',
          description:
            'Open Red Sea promenade designed for sunset walks, coastal views, and evening outings.',
          mapsQuery: 'Jeddah Waterfront Corniche',
        },
        {
          id: 'mall-of-arabia',
          category: 'shopping',
          categoryLabel: 'Shopping',
          name: 'Mall of Arabia',
          distance: '~7.5–8 km',
          duration: '12–15 min',
          description:
            'Major retail and entertainment destination featuring international stores and family dining.',
          mapsQuery: 'Mall of Arabia Jeddah',
        },
        {
          id: 'king-fahd-fountain',
          category: 'landmarks',
          categoryLabel: 'Attractions',
          name: "King Fahd's Fountain",
          distance: '~13–16 km',
          duration: '20–25 min',
          description:
            'Jeddah’s iconic evening landmark rising dramatically over the Red Sea shoreline.',
          mapsQuery: 'King Fahd Fountain Jeddah',
        },
        {
          id: 'al-balad',
          category: 'landmarks',
          categoryLabel: 'Attractions',
          name: 'Historic Jeddah (Al-Balad)',
          distance: '~12–15 km',
          duration: '20–30 min',
          description:
            'UNESCO-listed heritage district celebrated for traditional coral-stone homes and historic souqs.',
          mapsQuery: 'Al Balad Historic Jeddah',
        },
        {
          id: 'yacht-club',
          category: 'landmarks',
          categoryLabel: 'Attractions',
          name: 'Jeddah Yacht Club',
          distance: '~15–18 km',
          duration: '20–30 min',
          description:
            'Contemporary waterfront marina lined with dining spots and open sea views.',
          mapsQuery: 'Jeddah Yacht Club and Marina',
        },
        {
          id: 'eye-hospital',
          category: 'services',
          categoryLabel: 'Nearby Services',
          name: 'Jeddah Eye Hospital',
          distance: 'Under 1 km',
          duration: '3–5 min',
          description:
            'Specialized medical center right within the neighborhood for convenient visitor access.',
          mapsQuery: 'Jeddah Eye Hospital',
        },
      ],
    },
    arrivalGuide: {
      kicker: 'Easy Access',
      title: 'Smooth arrival from day one',
      items: [
        {
          number: '01',
          title: 'Direct Entry & Free Parking',
          description:
            'Clear main-road access with complimentary on-site parking and guest valet service.',
        },
        {
          number: '02',
          title: 'Fast Airport Transfers',
          description:
            'Close to Jeddah’s major arterial roads so reaching King Abdulaziz Airport takes only minutes.',
        },
        {
          number: '03',
          title: 'Essentials Next Door',
          description:
            'Dining, coffee spots, pharmacies, and shopping surround Prince Mutaib Rd and Sari Street.',
        },
      ],
    },
  },
};
