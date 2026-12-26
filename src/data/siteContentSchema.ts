import { DEFAULT_SITE_CONTENT } from '../context/SiteContentContext';

export type ContentSectionId =
  | 'shared'
  | 'nav'
  | 'home'
  | 'suites'
  | 'location'
  | 'contact'
  | 'booking';

export type ContentFieldInputType = 'text' | 'textarea' | 'url' | 'tel' | 'email';

export interface ContentFieldDef {
  /** Key relative to `shared.*` (when isShared=true) OR relative to `ar.*`/`en.*` */
  relPath: string;
  labelAr: string;
  labelEn: string;
  type: ContentFieldInputType;
  isShared?: boolean;
  rows?: number;
  dirLtr?: boolean;
  hintAr?: string;
}

export interface ContentGroupDef {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
  fields: ContentFieldDef[];
}

export interface ContentSectionDef {
  id: ContentSectionId;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  previewTarget?: 'home' | 'cars' | 'offers' | 'contact' | 'booking';
  groups: ContentGroupDef[];
}

const f = (
  relPath: string,
  labelAr: string,
  labelEn: string,
  type: ContentFieldInputType = 'text',
  extra?: Partial<Pick<ContentFieldDef, 'isShared' | 'rows' | 'dirLtr' | 'hintAr'>>
): ContentFieldDef => ({ relPath, labelAr, labelEn, type, ...extra });

const sf = (
  relPath: string,
  labelAr: string,
  labelEn: string,
  type: ContentFieldInputType = 'text',
  extra?: Partial<Pick<ContentFieldDef, 'rows' | 'dirLtr' | 'hintAr'>>
): ContentFieldDef => ({ relPath, labelAr, labelEn, type, isShared: true, ...extra });


const nearbyPlaceGroups: ContentGroupDef[] = DEFAULT_SITE_CONTENT.ar.location.places.items.map(
  (place, idx) => ({
    id: `place-${place.id}`,
    titleAr: `معلم ${idx + 1}: ${place.name}`,
    titleEn: `Place ${idx + 1}: ${DEFAULT_SITE_CONTENT.en.location.places.items[idx]?.name ?? place.id}`,
    fields: [
      f(`location.places.items.${idx}.categoryLabel`, 'تصنيف المعلم', 'Category Label'),
      f(`location.places.items.${idx}.name`, 'اسم المكان', 'Place Name'),
      f(`location.places.items.${idx}.distance`, 'المسافة التقريبية', 'Distance'),
      f(`location.places.items.${idx}.duration`, 'الوقت بالسيارة', 'Duration'),
      f(`location.places.items.${idx}.description`, 'وصف مختصر', 'Short Description', 'textarea', { rows: 2 }),
      f(`location.places.items.${idx}.mapsQuery`, 'كلمة البحث في خرائط قوقل', 'Google Maps Query', 'text', { dirLtr: true }),
    ],
  })
);

export const CONTENT_SCHEMA: ContentSectionDef[] = [
  // 1. SHARED BRAND, CONTACTS, SOCIAL, BANK & SEO
  {
    id: 'shared',
    titleAr: 'الهوية والتواصل والبنك',
    titleEn: 'Brand, Contacts & Bank',
    subtitleAr: 'البيانات المشتركة الظاهرة في كل صفحات الموقع ونتائج البحث.',
    subtitleEn: 'Shared brand identity, phones, email, maps, social links, bank details, and SEO.',
    previewTarget: 'home',
    groups: [
      {
        id: 'shared-brand',
        titleAr: 'الهوية ومحركات البحث (SEO)',
        titleEn: 'Brand Identity & SEO',
        fields: [
          sf('shared.brandNameAr', 'اسم الفندق (عربي)', 'Hotel Name (Arabic)'),
          sf('shared.brandNameEn', 'اسم الفندق (إنجليزي)', 'Hotel Name (English)', 'text', { dirLtr: true }),
          sf('shared.seoTitle', 'عنوان الموقع في المتصفح (Title)', 'Browser Tab Title'),
          sf('shared.seoDescription', 'وصف الموقع في محركات البحث (Meta Description)', 'Meta Description', 'textarea', { rows: 2 }),
        ],
      },
      {
        id: 'shared-contacts',
        titleAr: 'أرقام الهواتف والبريد الإلكتروني',
        titleEn: 'Phones & Official Email',
        fields: [
          sf('shared.phone1Local', 'رقم التواصل الأول (للعرض والاتصال)', 'Primary Phone (Local)', 'tel', { dirLtr: true }),
          sf('shared.phone1Intl', 'رقم واتساب الأول (بالرمز الدولي)', 'Primary WhatsApp (Intl)', 'tel', { dirLtr: true, hintAr: 'يستخدم أيضاً في زر تأكيد الحجز' }),
          sf('shared.phone2Local', 'رقم التواصل الثاني (للعرض والاتصال)', 'Secondary Phone (Local)', 'tel', { dirLtr: true }),
          sf('shared.phone2Intl', 'رقم واتساب الثاني (بالرمز الدولي)', 'Secondary WhatsApp (Intl)', 'tel', { dirLtr: true }),
          sf('shared.email', 'البريد الإلكتروني الرسمي', 'Official Email', 'email', { dirLtr: true }),
        ],
      },
      {
        id: 'shared-links',
        titleAr: 'رابط الخرائط وحسابات التواصل',
        titleEn: 'Maps & Social Accounts',
        fields: [
          sf('shared.mapsUrl', 'رابط الموقع في خرائط قوقل', 'Google Maps URL', 'url', { dirLtr: true }),
          sf('shared.socialHandle', 'معرّف الحساب (Handle)', 'Social Handle', 'text', { dirLtr: true }),
          sf('shared.snapchatUrl', 'رابط سناب شات', 'Snapchat URL', 'url', { dirLtr: true }),
          sf('shared.tiktokUrl', 'رابط تيك توك', 'TikTok URL', 'url', { dirLtr: true }),
        ],
      },
      {
        id: 'shared-bank',
        titleAr: 'بيانات الحساب البنكي للتحويل',
        titleEn: 'Official Bank Details',
        fields: [
          sf('shared.bankAccount', 'رقم الحساب البنكي', 'Bank Account Number', 'text', { dirLtr: true }),
          sf('shared.bankIban', 'رقم الآيبان (IBAN)', 'Bank IBAN', 'text', { dirLtr: true }),
        ],
      },
    ],
  },

  // 2. NAVIGATION & FOOTER
  {
    id: 'nav',
    titleAr: 'القوائم والتذييل',
    titleEn: 'Menus & Footer',
    subtitleAr: 'نصوص الشريط العلوي والقائمة الجانبية والشريط السفلي وتذييل الصفحة.',
    subtitleEn: 'Top navbar, slide-out drawer, bottom navigation bar, and footer copy.',
    previewTarget: 'home',
    groups: [
      {
        id: 'nav-top',
        titleAr: 'الشريط العلوي والقائمة الجانبية',
        titleEn: 'Top Bar & Drawer Menu',
        fields: [
          f('nav.bookCta', 'نص زر الحجز العلوي', 'Top Book Button'),
          f('nav.bottomBookCta', 'نص زر الحجز في الشريط السفلي', 'Bottom Bar Book Button'),
          f('nav.drawerMenuTitle', 'عنوان القائمة الجانبية', 'Drawer Header Title'),
          f('nav.adminButton', 'نص زر لوحة الإدارة', 'Admin Panel Button'),
          f('nav.drawerTagline', 'السطر السفلي في القائمة الجانبية', 'Drawer Footer Tagline'),
        ],
      },
      {
        id: 'nav-links',
        titleAr: 'روابط التنقل الأربعة (الأسماء والأوصاف)',
        titleEn: 'Navigation Links',
        fields: [
          f('nav.home.label', 'رابط 1: الاسم (الرئيسية)', 'Link 1 Label (Home)'),
          f('nav.home.subtitle', 'رابط 1: الوصف المختصر', 'Link 1 Subtitle'),
          f('nav.cars.label', 'رابط 2: الاسم (الشقق)', 'Link 2 Label (Suites)'),
          f('nav.cars.subtitle', 'رابط 2: الوصف المختصر', 'Link 2 Subtitle'),
          f('nav.offers.label', 'رابط 3: الاسم (موقعنا)', 'Link 3 Label (Location)'),
          f('nav.offers.subtitle', 'رابط 3: الوصف المختصر', 'Link 3 Subtitle'),
          f('nav.contact.label', 'رابط 4: الاسم (تواصل معنا)', 'Link 4 Label (Contact)'),
          f('nav.contact.subtitle', 'رابط 4: الوصف المختصر', 'Link 4 Subtitle'),
        ],
      },
      {
        id: 'nav-footer',
        titleAr: 'تذييل الموقع (Footer) وأزرار المنصات',
        titleEn: 'Site Footer & Social Labels',
        fields: [
          f('footer.about', 'الوصف التعريفي أسفل الشعار', 'Footer Tagline', 'textarea', { rows: 2 }),
          f('footer.copyright', 'سطر حقوق النشر', 'Copyright Line'),
          f('footer.snapchatLabel', 'نص زر سناب شات', 'Snapchat Button Label'),
          f('footer.tiktokLabel', 'نص زر تيك توك', 'TikTok Button Label'),
        ],
      },
    ],
  },

  // 3. HOME PAGE
  {
    id: 'home',
    titleAr: 'الصفحة الرئيسية',
    titleEn: 'Home Page',
    subtitleAr: 'الواجهة الترحيبية، بطاقات الحقائق السريعة، تفاصيل المزايا، وبوابات الموقع.',
    subtitleEn: 'Hero copy, quick facts strip, amenities cards, and site directory links.',
    previewTarget: 'home',
    groups: [
      {
        id: 'home-hero',
        titleAr: 'الواجهة الرئيسية (Hero)',
        titleEn: 'Hero Section',
        fields: [
          f('home.hero.locationLine', 'سطر الموقع العلوي', 'Top Location Line'),
          f('home.hero.title', 'العنوان الرئيسي الكبير', 'Main Headline', 'textarea', { rows: 2 }),
          f('home.hero.description', 'الوصف أسفل العنوان', 'Hero Description', 'textarea', { rows: 3 }),
          f('home.hero.primaryCta', 'نص الزر الأساسي (الذهبي)', 'Primary Button'),
          f('home.hero.secondaryCta', 'نص الزر الثانوي (الأبيض)', 'Secondary Button'),
        ],
      },
      {
        id: 'home-facts',
        titleAr: 'بطاقات الحقائق السريعة (4 بطاقات)',
        titleEn: 'Quick Facts (4 Cards)',
        fields: [0, 1, 2, 3].flatMap((i) => [
          f(`home.facts.${i}.value`, `حقيقة ${i + 1}: العنوان البارز`, `Fact ${i + 1}: Value`),
          f(`home.facts.${i}.label`, `حقيقة ${i + 1}: الوصف`, `Fact ${i + 1}: Label`),
        ]),
      },
      {
        id: 'home-amenities',
        titleAr: 'قسم تفاصيل الفندق والمزايا',
        titleEn: 'Amenities Section',
        fields: [
          f('home.amenitiesSection.kicker', 'العنوان الصغير العلوي', 'Section Kicker'),
          f('home.amenitiesSection.heading', 'عنوان القسم', 'Section Heading'),
          ...[0, 1, 2].flatMap((i) => [
            f(`home.amenitiesSection.items.${i}.title`, `ميزة ${i + 1}: العنوان`, `Item ${i + 1}: Title`),
            f(`home.amenitiesSection.items.${i}.description`, `ميزة ${i + 1}: الوصف`, `Item ${i + 1}: Description`, 'textarea', { rows: 2 }),
          ]),
        ],
      },
      {
        id: 'home-gateways',
        titleAr: 'قسم أقسام الموقع السريعة',
        titleEn: 'Explore Directory Section',
        fields: [
          f('home.gatewaySection.heading', 'عنوان قسم الأقسام', 'Section Heading'),
          ...[0, 1, 2].flatMap((i) => [
            f(`home.gatewaySection.items.${i}.title`, `قسم ${i + 1}: العنوان`, `Directory ${i + 1}: Title`),
            f(`home.gatewaySection.items.${i}.subtitle`, `قسم ${i + 1}: الوصف`, `Directory ${i + 1}: Subtitle`),
          ]),
        ],
      },
    ],
  },

  // 4. APARTMENTS & FACILITIES
  {
    id: 'suites',
    titleAr: 'الشقق والمرافق',
    titleEn: 'Suites & Facilities',
    subtitleAr: 'نصوص صفحة الشقق والفلاتر ونافذة التفاصيل، والإدارة الكاملة للمرافق والخدمات.',
    subtitleEn: 'Apartments catalog labels, filters, details modal, and full facilities management.',
    previewTarget: 'cars',
    groups: [
      {
        id: 'suites-header',
        titleAr: 'رأس صفحة الشقق والعملة',
        titleEn: 'Header & Currency',
        fields: [
          f('suites.header.kicker', 'العنوان الصغير العلوي', 'Kicker'),
          f('suites.header.title', 'العنوان الرئيسي', 'Page Title'),
          f('suites.header.subtitle', 'الوصف أسفل العنوان', 'Subtitle', 'textarea', { rows: 2 }),
          f('suites.header.note', 'الملاحظة أسفل شريط البحث', 'Helper Note'),
          f('suites.currency', 'رمز العملة', 'Currency Symbol'),
          f('suites.perNight', 'كلمة "ليلة"', 'Per Night Label'),
          f('suites.searchPlaceholder', 'نص البحث في الشقق', 'Search Placeholder'),
          f('suites.searchClearLabel', 'تسمية زر مسح البحث', 'Clear Search Label'),
          f('suites.cardDetailsCta', 'نص زر تفاصيل البطاقة', 'Card Details Button'),
          f('suites.browseTitle', 'عنوان صندوق التنقل بين الشقق', 'Browse Box Title'),
          f('suites.backToFirstLabel', 'زر العودة لأول 12 شقة', 'Back to First 12 Label'),
        ],
      },
      {
        id: 'suites-categories',
        titleAr: 'أزرار الفئات وحالة عدم وجود نتائج',
        titleEn: 'Categories & Empty State',
        fields: [
          ...[0, 1, 2, 3, 4].map((i) =>
            f(`suites.categories.${i}.label`, `فئة ${i + 1}`, `Category ${i + 1}`)
          ),
          f('suites.empty.title', 'عنوان عدم وجود نتائج', 'Empty Title'),
          f('suites.empty.subtitle', 'وصف عدم وجود نتائج', 'Empty Subtitle'),
          f('suites.empty.resetCta', 'نص زر عرض الكل', 'Empty Reset Button'),
        ],
      },
      {
        id: 'suites-modal',
        titleAr: 'نافذة تفاصيل الشقة',
        titleEn: 'Apartment Details Modal',
        fields: [
          f('suites.modal.backLabel', 'زر الرجوع للشقق', 'Back Button'),
          f('suites.modal.zoomLabel', 'زر تكبير الصورة', 'Zoom Button'),
          f('suites.modal.exitZoomLabel', 'زر إغلاق التكبير', 'Exit Zoom Button'),
          f('suites.modal.prevImageLabel', 'تسمية الصورة السابقة', 'Previous Photo Label'),
          f('suites.modal.nextImageLabel', 'تسمية الصورة التالية', 'Next Photo Label'),
          f('suites.modal.specsTitle', 'عنوان المواصفات الكاملة', 'Specs Title'),
          f('suites.modal.featuresTitle', 'عنوان التجهيزات المشمولة', 'Features Title'),
          f('suites.modal.nightlyRateLabel', 'وصف السعر التقديري', 'Rate Label'),
          f('suites.modal.bookNowCta', 'زر احجز الآن داخل النافذة', 'Book Now Button'),
          f('suites.modal.specLabels.type', 'تسمية الفئة', 'Spec: Category'),
          f('suites.modal.specLabels.area', 'تسمية المساحة', 'Spec: Area'),
          f('suites.modal.specLabels.floor', 'تسمية الدور', 'Spec: Floor'),
          f('suites.modal.specLabels.guests', 'تسمية السعة', 'Spec: Capacity'),
          f('suites.modal.specLabels.bedrooms', 'تسمية الغرف', 'Spec: Bedrooms'),
          f('suites.modal.specLabels.bathrooms', 'تسمية دورات المياه', 'Spec: Bathrooms'),
          f('suites.modal.specLabels.beds', 'تسمية الأسرّة', 'Spec: Beds'),
          f('suites.modal.specLabels.kitchen', 'تسمية المطبخ', 'Spec: Kitchen'),
        ],
      },
      {
        id: 'suites-fac-header',
        titleAr: 'تبويب وتنويه المرافق والخدمات',
        titleEn: 'Facilities Tabs & Notice',
        fields: [
          f('suites.facilitiesTabs.apartments', 'نص تبويب الشقق', 'Apartments Tab'),
          f('suites.facilitiesTabs.facilities', 'نص تبويب المرافق', 'Facilities Tab'),
          f('suites.facilitiesNotice.title', 'عنوان تنويه المرافق', 'Notice Title'),
          f('suites.facilitiesNotice.description', 'وصف تنويه المرافق', 'Notice Description', 'textarea', { rows: 2 }),
          f('suites.facilitiesPreviewNote', 'الملاحظة التعريفية أسفل التنويه', 'Preview Note'),
          f('suites.facilitiesEmptyTitle', 'عنوان حالة إخفاء كل المرافق', 'Empty Facilities Title'),
          f('suites.facilitiesEmptySubtitle', 'وصف حالة إخفاء كل المرافق', 'Empty Facilities Subtitle', 'textarea', { rows: 2 }),
        ],
      },
    ],
  },

  // 5. LOCATION & NEARBY PLACES
  {
    id: 'location',
    titleAr: 'الموقع والأماكن',
    titleEn: 'Location & Nearby',
    subtitleAr: 'العنوان، مواعيد الدخول والمغادرة، المسافات السريعة، وجميع المعالم الـ 12.',
    subtitleEn: 'Address card, quick distances, arrival guide, and all 12 nearby places.',
    previewTarget: 'offers',
    groups: [
      {
        id: 'loc-hero',
        titleAr: 'رأس صفحة الموقع',
        titleEn: 'Location Hero',
        fields: [
          f('location.addressText', 'نص العنوان الكامل', 'Full Address'),
          f('location.hero.kicker', 'العنوان الصغير العلوي', 'Kicker'),
          f('location.hero.title', 'العنوان الرئيسي', 'Page Title', 'textarea', { rows: 2 }),
          f('location.hero.description', 'الوصف التعريفي', 'Description', 'textarea', { rows: 3 }),
          f('location.hero.openMapsCta', 'زر فتح الخريطة', 'Open Maps Button'),
          f('location.hero.copyAddressCta', 'زر نسخ العنوان', 'Copy Button'),
          f('location.hero.copiedButtonLabel', 'نص الزر بعد النسخ', 'Copied Button Label'),
          f('location.hero.copiedNotice', 'رسالة التأكيد بعد النسخ', 'Copied Notice Toast'),
        ],
      },
      {
        id: 'loc-card',
        titleAr: 'بطاقة العنوان ومواعيد الإقامة',
        titleEn: 'Address & Hours Card',
        fields: [
          f('location.addressCard.kicker', 'العنوان الصغير', 'Kicker'),
          f('location.addressCard.title', 'عنوان البطاقة', 'Card Title'),
          f('location.addressCard.singlePropertyNote', 'ملاحظة المقر الواحد', 'Single Property Note'),
          ...[0, 1, 2, 3, 4, 5].flatMap((i) => [
            f(`location.addressCard.rows.${i}.label`, `صف ${i + 1}: التسمية`, `Row ${i + 1}: Label`),
            f(`location.addressCard.rows.${i}.value`, `صف ${i + 1}: القيمة`, `Row ${i + 1}: Value`),
          ]),
        ],
      },
      {
        id: 'loc-quick',
        titleAr: 'المسافات السريعة (4 بطاقات)',
        titleEn: 'Quick Distances',
        fields: [0, 1, 2, 3].flatMap((i) => [
          f(`location.quickDistances.${i}.value`, `مسافة ${i + 1}: الوقت`, `Dist ${i + 1}: Time`),
          f(`location.quickDistances.${i}.label`, `مسافة ${i + 1}: المكان`, `Dist ${i + 1}: Place`),
          f(`location.quickDistances.${i}.detail`, `مسافة ${i + 1}: التفصيل`, `Dist ${i + 1}: Detail`),
        ]),
      },
      {
        id: 'loc-places-meta',
        titleAr: 'عنوان وفلاتر دليل الأماكن القريبة',
        titleEn: 'Nearby Guide Header & Filters',
        fields: [
          f('location.places.kicker', 'العنوان الصغير', 'Kicker'),
          f('location.places.title', 'عنوان الدليل', 'Guide Title'),
          f('location.places.subtitle', 'الوصف', 'Guide Subtitle', 'textarea', { rows: 2 }),
          f('location.places.directionsCta', 'نص زر الاتجاهات', 'Directions Button'),
          f('location.places.note', 'ملاحظة تقدير الأوقات', 'Estimation Note'),
          ...[0, 1, 2, 3, 4].map((i) =>
            f(`location.places.categories.${i}.label`, `فلتر ${i + 1}`, `Filter ${i + 1}`)
          ),
        ],
      },
      {
        id: 'loc-arrival',
        titleAr: 'دليل تسهيلات الوصول (3 بطاقات)',
        titleEn: 'Arrival Guide',
        fields: [
          f('location.arrivalGuide.kicker', 'العنوان الصغير', 'Kicker'),
          f('location.arrivalGuide.title', 'عنوان القسم', 'Title'),
          ...[0, 1, 2].flatMap((i) => [
            f(`location.arrivalGuide.items.${i}.title`, `بند ${i + 1}: العنوان`, `Item ${i + 1}: Title`),
            f(`location.arrivalGuide.items.${i}.description`, `بند ${i + 1}: الوصف`, `Item ${i + 1}: Description`, 'textarea', { rows: 2 }),
          ]),
        ],
      },
      ...nearbyPlaceGroups,
    ],
  },

  // 6. CONTACT PAGE
  {
    id: 'contact',
    titleAr: 'تواصل معنا',
    titleEn: 'Contact Page',
    subtitleAr: 'عناوين التواصل، ساعات عمل الاستقبال، نصائح المراسلة، ورسالة واتساب الجاهزة.',
    subtitleEn: 'Contact hero, channels labels, reception hours, inquiry tips, and WhatsApp message.',
    previewTarget: 'contact',
    groups: [
      {
        id: 'cnt-hero',
        titleAr: 'رأس صفحة التواصل',
        titleEn: 'Contact Hero',
        fields: [
          f('contact.hero.kicker', 'العنوان الصغير العلوي', 'Kicker'),
          f('contact.hero.title', 'العنوان الرئيسي', 'Page Title', 'textarea', { rows: 2 }),
          f('contact.hero.description', 'الوصف', 'Description', 'textarea', { rows: 3 }),
        ],
      },
      {
        id: 'cnt-channels',
        titleAr: 'قسم قنوات التواصل الرسمية',
        titleEn: 'Official Contact Channels',
        fields: [
          f('contact.channels.kicker', 'العنوان الصغير', 'Kicker'),
          f('contact.channels.title', 'عنوان القسم', 'Section Title'),
          f('contact.channels.subtitle', 'الوصف', 'Subtitle', 'textarea', { rows: 2 }),
          f('contact.channels.phone1Label', 'تسمية الرقم الأول', 'Phone 1 Label'),
          f('contact.channels.phone2Label', 'تسمية الرقم الثاني', 'Phone 2 Label'),
          f('contact.channels.whatsappCta', 'نص زر واتساب', 'WhatsApp Button'),
          f('contact.channels.callCta', 'نص زر الاتصال', 'Call Button'),
          f('contact.channels.copyCta', 'نص زر النسخ', 'Copy Button'),
          f('contact.channels.copiedLabel', 'نص حالة تم النسخ', 'Copied Label'),
          f('contact.channels.emailLabel', 'عنوان بطاقة البريد', 'Email Card Label'),
          f('contact.channels.emailCta', 'نص زر إرسال بريد', 'Email Button'),
          f('contact.channels.copyEmailCta', 'نص زر نسخ البريد', 'Copy Email Button'),
          f('contact.channels.emailCopiedLabel', 'نص تم نسخ البريد', 'Email Copied Label'),
          f('contact.channels.socialTitle', 'عنوان قسم منصات التواصل', 'Social Platforms Title'),
          f('contact.whatsappMessage', 'رسالة واتساب التلقائية', 'Default WhatsApp Message', 'textarea', { rows: 2 }),
        ],
      },
      {
        id: 'cnt-reception',
        titleAr: 'بطاقة ساعات الاستقبال',
        titleEn: 'Reception Hours',
        fields: [
          f('contact.reception.hoursKicker', 'العنوان الصغير', 'Kicker'),
          f('contact.reception.hoursTitle', 'العنوان الرئيسي', 'Title'),
          f('contact.reception.hoursValue', 'ساعات العمل', 'Hours Value'),
          f('contact.reception.hoursDesc', 'الوصف', 'Description', 'textarea', { rows: 2 }),
        ],
      },
      {
        id: 'cnt-tips',
        titleAr: 'إرشادات تسريع الخدمة (3 بطاقات)',
        titleEn: 'Quick Inquiry Tips',
        fields: [
          f('contact.tips.kicker', 'العنوان الصغير', 'Kicker'),
          f('contact.tips.heading', 'عنوان القسم', 'Heading'),
          ...[0, 1, 2].flatMap((i) => [
            f(`contact.tips.items.${i}.title`, `إرشاد ${i + 1}: العنوان`, `Tip ${i + 1}: Title`),
            f(`contact.tips.items.${i}.description`, `إرشاد ${i + 1}: الوصف`, `Tip ${i + 1}: Description`, 'textarea', { rows: 2 }),
          ]),
        ],
      },
    ],
  },

  // 7. BOOKING PAGE
  {
    id: 'booking',
    titleAr: 'الحجز والدفع',
    titleEn: 'Booking & Payment',
    subtitleAr: 'جميع خطوات ونصوص الحجز، التقويم، نموذج الضيف، وتعليمات التحويل وواتساب.',
    subtitleEn: 'Booking flow steps 1–6 labels, hints, form placeholders, errors, and payment copy.',
    previewTarget: 'booking',
    groups: [
      {
        id: 'bk-header',
        titleAr: 'عنوان صفحة الحجز ومراحل التقدم',
        titleEn: 'Header & Stepper',
        fields: [
          f('booking.kicker', 'العنوان الصغير العلوي', 'Kicker'),
          f('booking.pageTitle', 'عنوان الصفحة', 'Page Title'),
          f('booking.currency', 'رمز العملة', 'Currency'),
          f('booking.perNight', 'كلمة "ليلة"', 'Per Night'),
          ...[0, 1, 2, 3].map((i) =>
            f(`booking.stepLabels.${i}`, `الخطوة ${i + 1} في الشريط`, `Step ${i + 1} Label`)
          ),
        ],
      },
      {
        id: 'bk-step1',
        titleAr: 'الخطوة 1: اختيار الشقق',
        titleEn: 'Step 1: Select Apartments',
        fields: [
          f('booking.step1.title', 'عنوان الخطوة', 'Title'),
          f('booking.step1.subtitle', 'الوصف', 'Subtitle', 'textarea', { rows: 2 }),
          f('booking.step1.countTitle', 'عنوان محدد عدد الشقق', 'Count Title'),
          f('booking.step1.countSubtitle', 'وصف محدد عدد الشقق', 'Count Subtitle'),
          f('booking.step1.searchPlaceholder', 'نص البحث برقم الشقة', 'Search Placeholder'),
          f('booking.step1.clearAllCta', 'زر مسح الاختيار', 'Clear Selection Button'),
          f('booking.step1.browseTitle', 'عنوان شريط التنقل بين الشقق', 'Browse Bar Title'),
          f('booking.step1.backToFirstLabel', 'زر العودة لأول 12 شقة', 'Back to First 12'),
          f('booking.step1.emptyTitle', 'رسالة عدم وجود شقة', 'No Match Title'),
          f('booking.step1.emptyCta', 'زر عرض جميع الشقق', 'Show All Button'),
          f('booking.step1.continueCta', 'زر المتابعة عند اختيار عدة شقق', 'Continue Button'),
        ],
      },
      {
        id: 'bk-step2',
        titleAr: 'الخطوة 2: تقويم التوفر',
        titleEn: 'Step 2: Availability Calendar',
        fields: [
          f('booking.step2.title', 'عنوان الخطوة', 'Title'),
          f('booking.step2.subtitle', 'الوصف', 'Subtitle', 'textarea', { rows: 2 }),
          f('booking.step2.changeAptCta', 'زر تغيير الشقة', 'Change Apt Button'),
          f('booking.step2.yearLabel', 'تسمية قائمة السنة', 'Year Label'),
          f('booking.step2.monthLabel', 'تسمية قائمة الشهر', 'Month Label'),
          f('booking.step2.legendAvailable', 'دلالة المتاح', 'Legend: Available'),
          f('booking.step2.legendBooked', 'دلالة المحجوز', 'Legend: Booked'),
          f('booking.step2.legendSelected', 'دلالة اختيارك', 'Legend: Selected'),
          f('booking.step2.hintPickCheckIn', 'تلميح اختيار الدخول', 'Hint: Pick Check-in'),
          f('booking.step2.hintPickCheckOut', 'تلميح اختيار المغادرة', 'Hint: Pick Check-out'),
          f('booking.step2.hintRangeBlocked', 'تحذير الأيام المحجوزة', 'Hint: Blocked Range', 'textarea', { rows: 2 }),
          f('booking.step2.hintReady', 'رسالة اكتمال التحديد', 'Hint: Ready'),
          f('booking.step2.quickNightsLabel', 'عنوان التحديد السريع لليالي', 'Quick Nights Label'),
          f('booking.step2.checkInLabel', 'تسمية تاريخ الدخول', 'Check-in Label'),
          f('booking.step2.checkOutLabel', 'تسمية تاريخ المغادرة', 'Check-out Label'),
          f('booking.step2.nightsLabel', 'تسمية عدد الليالي', 'Nights Label'),
          f('booking.step2.totalLabel', 'تسمية الإجمالي التقديري', 'Total Label'),
          f('booking.step2.notSelected', 'نص "لم يُحدد بعد"', 'Not Selected Text'),
          f('booking.step2.previewNote', 'ملاحظة تأكيد التوفر', 'Preview Note', 'textarea', { rows: 2 }),
          f('booking.step2.backCta', 'زر الرجوع للشقق', 'Back Button'),
          f('booking.step2.confirmCta', 'زر موافق', 'Confirm Button'),
          f('booking.step2.clearDatesCta', 'زر مسح التحديد', 'Clear Dates Button'),
        ],
      },
      {
        id: 'bk-step3',
        titleAr: 'الخطوة 3: نموذج بيانات المستأجر',
        titleEn: 'Step 3: Guest Form',
        fields: [
          f('booking.step3.title', 'عنوان الخطوة', 'Title'),
          f('booking.step3.subtitle', 'الوصف', 'Subtitle', 'textarea', { rows: 2 }),
          f('booking.step3.summaryTitle', 'عنوان ملخص الاختيار', 'Summary Title'),
          f('booking.step3.fields.fullName', 'تسمية الاسم الكامل', 'Full Name Label'),
          f('booking.step3.fields.fullNamePlaceholder', 'مثال الاسم الكامل', 'Full Name Placeholder'),
          f('booking.step3.fields.phone', 'تسمية رقم الجوال', 'Phone Label'),
          f('booking.step3.fields.phonePlaceholder', 'مثال رقم الجوال', 'Phone Placeholder', 'text', { dirLtr: true }),
          f('booking.step3.fields.idNumber', 'تسمية رقم الهوية/الإقامة', 'ID Label'),
          f('booking.step3.fields.idNumberPlaceholder', 'مثال رقم الهوية', 'ID Placeholder'),
          f('booking.step3.fields.guests', 'تسمية عدد الضيوف', 'Guests Label'),
          f('booking.step3.fields.arrivalTime', 'تسمية وقت الوصول', 'Arrival Time Label'),
          f('booking.step3.fields.notes', 'تسمية الملاحظات', 'Notes Label'),
          f('booking.step3.fields.notesPlaceholder', 'مثال الملاحظات', 'Notes Placeholder'),
          f('booking.step3.errors.fullName', 'رسالة خطأ الاسم', 'Error: Full Name'),
          f('booking.step3.errors.phone', 'رسالة خطأ الجوال', 'Error: Phone'),
          f('booking.step3.errors.idNumber', 'رسالة خطأ الهوية', 'Error: ID'),
          f('booking.step3.backCta', 'زر الرجوع للتقويم', 'Back Button'),
          f('booking.step3.submitCta', 'زر متابعة للدفع', 'Submit Button'),
          f('booking.step3.rateLine', 'تسمية سعر الليلة', 'Rate Line'),
          f('booking.step3.totalLabel', 'تسمية الإجمالي', 'Total Label'),
        ],
      },
      {
        id: 'bk-step45',
        titleAr: 'الخطوتان 4 و 5: المعالجة والتسجيل',
        titleEn: 'Steps 4 & 5: Processing & Pending',
        fields: [
          f('booking.step4.title', 'عنوان شاشة الانتظار', 'Processing Title'),
          f('booking.step4.subtitle', 'وصف شاشة الانتظار', 'Processing Subtitle'),
          f('booking.step5.kicker', 'العنوان الصغير', 'Pending Kicker'),
          f('booking.step5.title', 'عنوان تسجيل الحجز', 'Pending Title'),
          f('booking.step5.subtitle', 'شرح الخطوة التالية', 'Pending Subtitle', 'textarea', { rows: 2 }),
          f('booking.step5.refLabel', 'تسمية رقم الحجز', 'Ref Label'),
          f('booking.step5.statusLabel', 'شارة الحالة', 'Status Badge'),
          f('booking.step5.continueCta', 'زر مواصلة للدفع', 'Continue Button'),
        ],
      },
      {
        id: 'bk-step6',
        titleAr: 'الخطوة 6: التحويل البنكي وواتساب',
        titleEn: 'Step 6: Payment, QR & WhatsApp',
        fields: [
          f('booking.step6.kicker', 'العنوان الصغير', 'Kicker'),
          f('booking.step6.title', 'العنوان الرئيسي', 'Title'),
          f('booking.step6.subtitle', 'تعليمات التحويل والإيصال', 'Subtitle', 'textarea', { rows: 3 }),
          f('booking.step6.refTitle', 'عنوان رقم المرجع', 'Ref Title'),
          f('booking.step6.copyRefCta', 'زر نسخ رقم الحجز', 'Copy Ref Button'),
          f('booking.step6.copiedShort', 'نص حالة "تم النسخ"', 'Copied Short Label'),
          f('booking.step6.copyLabel', 'نص زر النسخ البنكي', 'Bank Copy Label'),
          f('booking.step6.statusLabel', 'شارة بانتظار التحويل', 'Status Badge'),
          f('booking.step6.qrTitle', 'عنوان بطاقة QR', 'QR Title'),
          f('booking.step6.qrSubtitle', 'وصف بطاقة QR', 'QR Subtitle'),
          f('booking.step6.qrBadge', 'نص بديل رمز التحويل', 'QR Fallback Label'),
          f('booking.step6.bankSectionTitle', 'عنوان بيانات البنك', 'Bank Title'),
          f('booking.step6.accountNumberLabel', 'تسمية رقم الحساب', 'Account Label'),
          f('booking.step6.ibanLabel', 'تسمية رقم الآيبان', 'IBAN Label'),
          f('booking.step6.summaryTitle', 'عنوان ملخص الحجز', 'Summary Title'),
          f('booking.step6.labels.apartment', 'ملخص: تسمية الشقة', 'Summary: Apartment'),
          f('booking.step6.labels.guestName', 'ملخص: تسمية الضيف', 'Summary: Guest Name'),
          f('booking.step6.labels.checkIn', 'ملخص: تسمية الدخول', 'Summary: Check-in'),
          f('booking.step6.labels.checkOut', 'ملخص: تسمية المغادرة', 'Summary: Check-out'),
          f('booking.step6.labels.nights', 'ملخص: تسمية الليالي', 'Summary: Nights'),
          f('booking.step6.labels.total', 'ملخص: تسمية الإجمالي', 'Summary: Total'),
          f('booking.step6.whatsappCta', 'نص زر واتساب للتأكيد', 'WhatsApp Button'),
          f('booking.step6.attachHint', 'تلميح إرفاق صورة الإيصال', 'Attach Receipt Hint', 'textarea', { rows: 2 }),
          f('booking.step6.newBookingCta', 'نص زر حجز شقة أخرى', 'New Booking Button'),
          f('booking.step6.whatsappHeader', 'مقدمة رسالة تأكيد واتساب', 'WhatsApp Message Intro', 'textarea', { rows: 2 }),
          f('booking.step6.whatsappFooter', 'خاتمة رسالة تأكيد واتساب', 'WhatsApp Message Outro', 'textarea', { rows: 2 }),
        ],
      },
    ],
  },
];

export function countTotalEditableFields(): number {
  let total = 0;
  for (const sec of CONTENT_SCHEMA) {
    for (const grp of sec.groups) {
      for (const field of grp.fields) {
        total += field.isShared ? 1 : 2; // shared = 1 field, localized = AR + EN
      }
    }
  }
  return total;
}
