import { APARTMENTS_CONTENT } from './apartmentsContent';
import { FACILITIES_CONTENT } from './facilitiesContent';
import { BRAM_BANK_INFO } from './bookingPageContent';

export type AdminLang = 'ar' | 'en';
export type AdminTheme = 'light' | 'dark';

export type AdminSectionId =
  | 'dashboard'
  | 'reservations'
  | 'calendar'
  | 'apartments'
  | 'pricing'
  | 'guests'
  | 'checkinout'
  | 'offers'
  | 'services'
  | 'content'
  | 'housekeeping';

export interface AdminNavItem {
  id: AdminSectionId;
  ar: string;
  en: string;
  group: 'core' | 'operations' | 'finance' | 'system';
  badge?: number;
}

export const ADMIN_NAV_GROUPS: { id: AdminNavItem['group']; ar: string; en: string }[] = [
  { id: 'core', ar: 'الإدارة الرئيسية', en: 'Core Management' },
  { id: 'operations', ar: 'العمليات والضيوف', en: 'Operations & Guests' },
  { id: 'finance', ar: 'المالية والتسويق', en: 'Finance & Growth' },
  { id: 'system', ar: 'النظام والإعدادات', en: 'System & Settings' },
];

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'dashboard', ar: 'لوحة التحكم', en: 'Dashboard', group: 'core' },
  { id: 'reservations', ar: 'الحجوزات', en: 'Reservations', group: 'core', badge: 6 },
  { id: 'calendar', ar: 'تقويم الحجوزات', en: 'Booking Calendar', group: 'core' },
  { id: 'apartments', ar: 'إدارة الشقق', en: 'Apartments', group: 'core' },
  { id: 'pricing', ar: 'إدارة الأسعار', en: 'Pricing', group: 'core' },
  { id: 'guests', ar: 'إدارة الضيوف', en: 'Guests', group: 'operations' },
  { id: 'checkinout', ar: 'تسجيل الدخول والخروج', en: 'Check-in / Out', group: 'operations', badge: 4 },
  { id: 'housekeeping', ar: 'النظافة والصيانة', en: 'Housekeeping & Maint.', group: 'operations', badge: 3 },
  { id: 'services', ar: 'الخدمات والمرافق', en: 'Services & Facilities', group: 'operations' },
  { id: 'offers', ar: 'العروض والخصومات', en: 'Offers & Discounts', group: 'finance' },
  { id: 'content', ar: 'إدارة محتوى الموقع', en: 'Website Content', group: 'system' },
];

export type UnitStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';

export interface AdminApartmentRow {
  id: string;
  number: number;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  floor: number;
  areaSqm: number;
  guests: number;
  nightlyPrice: number;
  status: UnitStatus;
  housekeeper: string;
}

const HOUSEKEEPERS = ['أحمد سالم', 'خالد الحربي', 'سارة العتيبي', 'يوسف القحطاني', 'ندى الشمري'];

export const ADMIN_APARTMENTS: AdminApartmentRow[] = APARTMENTS_CONTENT.ar.items.map(
  (apt, idx) => {
    const enMatch = APARTMENTS_CONTENT.en.items[idx];
    const mod = (apt.number * 7) % 13;
    let status: UnitStatus = 'available';
    if (mod <= 4) status = 'occupied';
    else if (mod <= 6) status = 'reserved';
    else if (mod <= 8) status = 'cleaning';
    else if (mod === 9) status = 'maintenance';

    return {
      id: apt.id,
      number: apt.number,
      nameAr: apt.name,
      nameEn: enMatch?.name ?? `Apartment ${apt.number}`,
      categoryAr: apt.categoryLabel,
      categoryEn: enMatch?.categoryLabel ?? apt.categoryLabel,
      floor: apt.floor,
      areaSqm: apt.areaSqm,
      guests: apt.guests,
      nightlyPrice: apt.nightlyPrice,
      status,
      housekeeper: HOUSEKEEPERS[idx % HOUSEKEEPERS.length],
    };
  }
);

export const ADMIN_KPI_COUNTS = {
  totalUnits: ADMIN_APARTMENTS.length,
  occupiedUnits: ADMIN_APARTMENTS.filter((a) => a.status === 'occupied').length,
  reservedUnits: ADMIN_APARTMENTS.filter((a) => a.status === 'reserved').length,
  availableUnits: ADMIN_APARTMENTS.filter((a) => a.status === 'available').length,
  cleaningUnits: ADMIN_APARTMENTS.filter((a) => a.status === 'cleaning').length,
  maintenanceUnits: ADMIN_APARTMENTS.filter((a) => a.status === 'maintenance').length,
  occupancyPct: Math.round(
    (ADMIN_APARTMENTS.filter((a) => a.status === 'occupied' || a.status === 'reserved').length /
      ADMIN_APARTMENTS.length) *
      100
  ),
};

export type ReservationStatus = 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
export type PaymentStatus = 'awaiting' | 'paid' | 'partial' | 'refunded';

export interface AdminReservation {
  ref: string;
  guestAr: string;
  guestEn: string;
  idNumber: string;
  phone: string;
  aptNumber: number;
  apt: string;
  aptEn: string;
  apartmentsCount: number;
  guestCount: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  pricePerNight: number;
  total: number;
  source: string;
  sourceEn: string;
  notes?: string;
  status: ReservationStatus;
  payment: PaymentStatus;
  createdAt: string;
}

export const ADMIN_RESERVATIONS: AdminReservation[] = [
  {
    ref: 'BRM-2026-4812',
    guestAr: 'عبدالله محمد الغامدي',
    guestEn: 'Abdullah M. Al-Ghamdi',
    idNumber: '1048294821',
    phone: '+966 55 312 8841',
    aptNumber: 14,
    apt: 'الشقة 14',
    aptEn: 'Apartment 14',
    apartmentsCount: 1,
    guestCount: 2,
    checkIn: '2026-12-25',
    checkOut: '2026-12-29',
    nights: 4,
    pricePerNight: 650,
    total: 2600,
    source: 'الموقع الرسمي',
    sourceEn: 'Direct Website',
    notes: 'وصول متوقع الساعة 5 مساءً — يفضل دور علوي هادئ.',
    status: 'confirmed',
    payment: 'paid',
    createdAt: '2026-12-20',
  },
  {
    ref: 'BRM-2026-4819',
    guestAr: 'نورة فهد العتيبي',
    guestEn: 'Noura F. Al-Otaibi',
    idNumber: '1102934410',
    phone: '+966 50 981 4410',
    aptNumber: 32,
    apt: 'الشقة 32',
    aptEn: 'Apartment 32',
    apartmentsCount: 1,
    guestCount: 2,
    checkIn: '2026-12-25',
    checkOut: '2026-12-27',
    nights: 2,
    pricePerNight: 520,
    total: 1040,
    source: 'واتساب المباشر',
    sourceEn: 'WhatsApp',
    notes: 'بانتظار إرسال إيصال التحويل البنكي.',
    status: 'pending',
    payment: 'awaiting',
    createdAt: '2026-12-23',
  },
  {
    ref: 'BRM-2026-4824',
    guestAr: 'فيصل سعيد الزهراني',
    guestEn: 'Faisal S. Al-Zahrani',
    idNumber: '1077141923',
    phone: '+966 54 776 1923',
    aptNumber: 5,
    apt: 'الشقة 5',
    aptEn: 'Apartment 5',
    apartmentsCount: 1,
    guestCount: 4,
    checkIn: '2026-12-24',
    checkOut: '2026-12-28',
    nights: 4,
    pricePerNight: 780,
    total: 3120,
    source: 'Booking.com',
    sourceEn: 'Booking.com',
    notes: 'طلب سرير أطفال إضافي.',
    status: 'checked_in',
    payment: 'paid',
    createdAt: '2026-12-18',
  },
  {
    ref: 'BRM-2026-4830',
    guestAr: 'ريم خالد الشهري',
    guestEn: 'Reem K. Al-Shehri',
    idNumber: '1133106640',
    phone: '+966 59 112 6640',
    aptNumber: 51,
    apt: 'الشقة 51',
    aptEn: 'Apartment 51',
    apartmentsCount: 1,
    guestCount: 3,
    checkIn: '2026-12-26',
    checkOut: '2026-12-30',
    nights: 4,
    pricePerNight: 570,
    total: 2280,
    source: 'الموقع الرسمي',
    sourceEn: 'Direct Website',
    status: 'pending',
    payment: 'partial',
    createdAt: '2026-12-24',
  },
  {
    ref: 'BRM-2026-4835',
    guestAr: 'طارق عبدالعزيز الحربي',
    guestEn: 'Tariq A. Al-Harbi',
    idNumber: '1055612890',
    phone: '+966 56 440 2890',
    aptNumber: 22,
    apt: 'الشقة 22',
    aptEn: 'Apartment 22',
    apartmentsCount: 1,
    guestCount: 2,
    checkIn: '2026-12-22',
    checkOut: '2026-12-25',
    nights: 3,
    pricePerNight: 530,
    total: 1590,
    source: 'Expedia',
    sourceEn: 'Expedia',
    status: 'checked_out',
    payment: 'paid',
    createdAt: '2026-12-15',
  },
  {
    ref: 'BRM-2026-4841',
    guestAr: 'ماجد حسن القحطاني',
    guestEn: 'Majed H. Al-Qahtani',
    idNumber: '1088477120',
    phone: '+966 53 884 7120',
    aptNumber: 68,
    apt: 'الشقة 68',
    aptEn: 'Apartment 68',
    apartmentsCount: 1,
    guestCount: 1,
    checkIn: '2026-12-27',
    checkOut: '2026-12-28',
    nights: 1,
    pricePerNight: 490,
    total: 490,
    source: 'Almosafer',
    sourceEn: 'Almosafer',
    notes: 'تم الإلغاء بطلب العميل قبل الوصول بـ 48 ساعة.',
    status: 'cancelled',
    payment: 'refunded',
    createdAt: '2026-12-19',
  },
  {
    ref: 'BRM-2026-4848',
    guestAr: 'سلطان ناصر الدوسري',
    guestEn: 'Sultan N. Al-Dosari',
    idNumber: '1062193844',
    phone: '+966 55 901 3844',
    aptNumber: 14,
    apt: 'الشقة 14',
    aptEn: 'Apartment 14',
    apartmentsCount: 1,
    guestCount: 3,
    checkIn: '2026-12-16',
    checkOut: '2026-12-20',
    nights: 4,
    pricePerNight: 650,
    total: 2600,
    source: 'الموقع الرسمي',
    sourceEn: 'Direct Website',
    status: 'checked_out',
    payment: 'paid',
    createdAt: '2026-12-10',
  },
  {
    ref: 'BRM-2026-4853',
    guestAr: 'هند سالم المطيري',
    guestEn: 'Hind S. Al-Mutairi',
    idNumber: '1119402255',
    phone: '+966 50 442 2255',
    aptNumber: 5,
    apt: 'الشقة 5',
    aptEn: 'Apartment 5',
    apartmentsCount: 2,
    guestCount: 6,
    checkIn: '2026-12-30',
    checkOut: '2027-01-03',
    nights: 4,
    pricePerNight: 780,
    total: 3120,
    source: 'واتساب المباشر',
    sourceEn: 'WhatsApp',
    notes: 'إقامة عائلية — رأس السنة.',
    status: 'confirmed',
    payment: 'paid',
    createdAt: '2026-12-21',
  },
  {
    ref: 'BRM-2026-4860',
    guestAr: 'وليد أحمد باوزير',
    guestEn: 'Waleed A. Bawazir',
    idNumber: '1034921877',
    phone: '+966 58 210 1877',
    aptNumber: 1,
    apt: 'الشقة 1',
    aptEn: 'Apartment 1',
    apartmentsCount: 1,
    guestCount: 2,
    checkIn: '2026-12-10',
    checkOut: '2026-12-14',
    nights: 4,
    pricePerNight: 420,
    total: 1680,
    source: 'Booking.com',
    sourceEn: 'Booking.com',
    status: 'checked_out',
    payment: 'paid',
    createdAt: '2026-12-05',
  },
];

export const REVENUE_SERIES = [
  { labelAr: 'يوليو', labelEn: 'Jul', value: 148000 },
  { labelAr: 'أغسطس', labelEn: 'Aug', value: 176500 },
  { labelAr: 'سبتمبر', labelEn: 'Sep', value: 162300 },
  { labelAr: 'أكتوبر', labelEn: 'Oct', value: 194800 },
  { labelAr: 'نوفمبر', labelEn: 'Nov', value: 212400 },
  { labelAr: 'ديسمبر', labelEn: 'Dec', value: 248900 },
];

export type FinancialPeriod = 'week' | 'month' | 'year';

export interface FinancialPoint {
  key: string;
  labelAr: string;
  labelEn: string;
  revenue: number;
  expenses: number;
  profit: number;
  bookings: number;
  occupancy: number;
}

export const FINANCIAL_SERIES_BY_PERIOD: Record<
  FinancialPeriod,
  {
    deltaLabelAr: string;
    deltaLabelEn: string;
    points: FinancialPoint[];
  }
> = {
  week: {
    deltaLabelAr: '+12.4% عن الأسبوع السابق',
    deltaLabelEn: '+12.4% vs last week',
    points: [
      { key: 'sat', labelAr: 'السبت', labelEn: 'Sat', revenue: 11400, expenses: 3200, profit: 8200, bookings: 18, occupancy: 82 },
      { key: 'sun', labelAr: 'الأحد', labelEn: 'Sun', revenue: 8900, expenses: 2900, profit: 6000, bookings: 14, occupancy: 66 },
      { key: 'mon', labelAr: 'الاثنين', labelEn: 'Mon', revenue: 9600, expenses: 3000, profit: 6600, bookings: 15, occupancy: 70 },
      { key: 'tue', labelAr: 'الثلاثاء', labelEn: 'Tue', revenue: 10200, expenses: 3100, profit: 7100, bookings: 16, occupancy: 74 },
      { key: 'wed', labelAr: 'الأربعاء', labelEn: 'Wed', revenue: 12100, expenses: 3350, profit: 8750, bookings: 19, occupancy: 84 },
      { key: 'thu', labelAr: 'الخميس', labelEn: 'Thu', revenue: 14800, expenses: 3800, profit: 11000, bookings: 24, occupancy: 94 },
      { key: 'fri', labelAr: 'الجمعة', labelEn: 'Fri', revenue: 13900, expenses: 3650, profit: 10250, bookings: 22, occupancy: 91 },
    ],
  },
  month: {
    deltaLabelAr: '+17.2% عن النصف الأول',
    deltaLabelEn: '+17.2% vs previous half',
    points: [
      { key: 'jul', labelAr: 'يوليو', labelEn: 'Jul', revenue: 148000, expenses: 46500, profit: 101500, bookings: 214, occupancy: 64 },
      { key: 'aug', labelAr: 'أغسطس', labelEn: 'Aug', revenue: 176500, expenses: 52000, profit: 124500, bookings: 258, occupancy: 73 },
      { key: 'sep', labelAr: 'سبتمبر', labelEn: 'Sep', revenue: 162300, expenses: 49200, profit: 113100, bookings: 236, occupancy: 68 },
      { key: 'oct', labelAr: 'أكتوبر', labelEn: 'Oct', revenue: 194800, expenses: 55400, profit: 139400, bookings: 281, occupancy: 77 },
      { key: 'nov', labelAr: 'نوفمبر', labelEn: 'Nov', revenue: 212400, expenses: 58900, profit: 153500, bookings: 304, occupancy: 81 },
      { key: 'dec', labelAr: 'ديسمبر', labelEn: 'Dec', revenue: 248900, expenses: 64200, profit: 184700, bookings: 349, occupancy: 89 },
    ],
  },
  year: {
    deltaLabelAr: '+24.8% عن العام السابق',
    deltaLabelEn: '+24.8% vs last year',
    points: [
      { key: 'q1-25', labelAr: 'ربع 1 · 25', labelEn: 'Q1 25', revenue: 465000, expenses: 148000, profit: 317000, bookings: 684, occupancy: 66 },
      { key: 'q2-25', labelAr: 'ربع 2 · 25', labelEn: 'Q2 25', revenue: 512000, expenses: 159000, profit: 353000, bookings: 742, occupancy: 71 },
      { key: 'q3-25', labelAr: 'ربع 3 · 25', labelEn: 'Q3 25', revenue: 548000, expenses: 168000, profit: 380000, bookings: 798, occupancy: 74 },
      { key: 'q4-25', labelAr: 'ربع 4 · 25', labelEn: 'Q4 25', revenue: 604000, expenses: 181000, profit: 423000, bookings: 876, occupancy: 79 },
      { key: 'q1-26', labelAr: 'ربع 1 · 26', labelEn: 'Q1 26', revenue: 590000, expenses: 174000, profit: 416000, bookings: 851, occupancy: 77 },
      { key: 'q2-26', labelAr: 'ربع 2 · 26', labelEn: 'Q2 26', revenue: 642000, expenses: 186000, profit: 456000, bookings: 924, occupancy: 83 },
      { key: 'q3-26', labelAr: 'ربع 3 · 26', labelEn: 'Q3 26', revenue: 698000, expenses: 196000, profit: 502000, bookings: 1012, occupancy: 86 },
      { key: 'q4-26', labelAr: 'ربع 4 · 26', labelEn: 'Q4 26', revenue: 756000, expenses: 209000, profit: 547000, bookings: 1089, occupancy: 91 },
    ],
  },
};

export const CHANNEL_BREAKDOWN = [
  { nameAr: 'الموقع الرسمي', nameEn: 'Direct Website', pct: 38, color: '#C89119', revenue: 94580, bookings: 132 },
  { nameAr: 'Booking.com', nameEn: 'Booking.com', pct: 29, color: '#3A3B3F', revenue: 72180, bookings: 101 },
  { nameAr: 'واتساب المباشر', nameEn: 'WhatsApp', pct: 18, color: '#2F8046', revenue: 44800, bookings: 63 },
  { nameAr: 'Expedia & Agoda', nameEn: 'Expedia & Agoda', pct: 10, color: '#6E717A', revenue: 24890, bookings: 35 },
  { nameAr: 'Almosafer', nameEn: 'Almosafer', pct: 5, color: '#9E6D08', revenue: 12450, bookings: 18 },
];

export const CATEGORY_PERFORMANCE_REPORT = [
  { nameAr: 'استوديو', nameEn: 'Studio', units: 20, occupancy: 84, revenue: 58400, avgRate: 415 },
  { nameAr: 'غرفة وصالة', nameEn: '1-Bedroom Suite', units: 26, occupancy: 88, revenue: 86200, avgRate: 548 },
  { nameAr: 'غرفتان وصالة', nameEn: '2-Bedroom Suite', units: 21, occupancy: 79, revenue: 67900, avgRate: 745 },
  { nameAr: 'جناح عائلي', nameEn: 'Family Suite', units: 10, occupancy: 91, revenue: 36400, avgRate: 960 },
];

export const PRICING_MATRIX = [
  { categoryAr: 'استوديو', categoryEn: 'Studio', units: 20, base: 390, weekend: 450, highSeason: 520 },
  { categoryAr: 'غرفة وصالة', categoryEn: '1-Bedroom Suite', units: 26, base: 520, weekend: 590, highSeason: 680 },
  { categoryAr: 'غرفتان وصالة', categoryEn: '2-Bedroom Suite', units: 21, base: 720, weekend: 820, highSeason: 950 },
  { categoryAr: 'جناح عائلي', categoryEn: 'Family Suite', units: 10, base: 920, weekend: 1050, highSeason: 1220 },
];

export const ADMIN_GUESTS = [
  { id: 'G-101', nameAr: 'عبدالله محمد الغامدي', nameEn: 'Abdullah Al-Ghamdi', phone: '+966 55 312 8841', idMask: '10••••4821', stays: 7, spend: 14200, tier: 'VIP' },
  { id: 'G-102', nameAr: 'نورة فهد العتيبي', nameEn: 'Noura Al-Otaibi', phone: '+966 50 981 4410', idMask: '11••••9032', stays: 3, spend: 4850, tier: 'Gold' },
  { id: 'G-103', nameAr: 'فيصل سعيد الزهراني', nameEn: 'Faisal Al-Zahrani', phone: '+966 54 776 1923', idMask: '10••••7714', stays: 5, spend: 10940, tier: 'VIP' },
  { id: 'G-104', nameAr: 'ريم خالد الشهري', nameEn: 'Reem Al-Shehri', phone: '+966 59 112 6640', idMask: '11••••3310', stays: 2, spend: 3680, tier: 'Standard' },
  { id: 'G-105', nameAr: 'طارق عبدالعزيز الحربي', nameEn: 'Tariq Al-Harbi', phone: '+966 56 440 2890', idMask: '10••••5561', stays: 4, spend: 7120, tier: 'Gold' },
];

export const ADMIN_OFFERS = [
  { code: 'BRAM15', titleAr: 'خصم الإقامة الطويلة (5+ ليالٍ)', titleEn: 'Extended Stay (5+ Nights)', discount: '15%', validTo: '2027-02-28', used: 42, limit: 100, active: true },
  { code: 'WEEKEND10', titleAr: 'عرض عطلة نهاية الأسبوع', titleEn: 'Weekend Escape Offer', discount: '10%', validTo: '2027-01-31', used: 68, limit: 120, active: true },
  { code: 'EARLY2027', titleAr: 'الحجز المبكر للموسم الجديد', titleEn: 'Early Bird 2027', discount: '20%', validTo: '2027-03-15', used: 19, limit: 80, active: false },
];

export const ADMIN_FACILITIES = FACILITIES_CONTENT.ar.items.map((item, idx) => ({
  id: item.id,
  titleAr: item.title,
  titleEn: FACILITIES_CONTENT.en.items[idx]?.title ?? item.title,
  categoryAr: item.categoryLabel,
  categoryEn: FACILITIES_CONTENT.en.items[idx]?.categoryLabel ?? item.categoryLabel,
  hours: idx === 0 ? '08:00 – 23:00' : idx === 1 ? '07:00 – 23:30' : '10:00 – 22:00',
  status: idx === 2 ? ('busy' as const) : ('open' as const),
  image: item.image,
}));

export const ADMIN_TICKETS = [
  { id: 'MT-302', apt: 'الشقة 9', issueAr: 'فحص وتنظيف جهاز التكييف', priority: 'high' as const, assignee: 'يوسف القحطاني', state: 'in_progress' as const },
  { id: 'HK-811', apt: 'الشقة 22', issueAr: 'تجهيز شامل بعد مغادرة الضيف', priority: 'medium' as const, assignee: 'سارة العتيبي', state: 'pending' as const },
  { id: 'MT-305', apt: 'الشقة 44', issueAr: 'استبدال إضاءة السرير الجانبية', priority: 'low' as const, assignee: 'يوسف القحطاني', state: 'resolved' as const },
  { id: 'HK-814', apt: 'الشقة 57', issueAr: 'ترتيب إضافي وطلب سرير أطفال', priority: 'medium' as const, assignee: 'أحمد سالم', state: 'in_progress' as const },
];

export const ADMIN_HOTEL_INFO = {
  nameAr: 'برام للشقق الفندقية',
  nameEn: 'Bram Hotel & Suites',
  addressAr: 'طريق الأمير متعب بن عبدالعزيز، حي الصفا، جدة',
  addressEn: 'Prince Mutaib Bin Abdulaziz Rd, Al-Safa District, Jeddah',
  phone: '0556993366 / 0590666613',
  email: 'bramsuites@gmail.com',
  checkIn: '14:00',
  checkOut: '12:00',
  currency: 'SAR',
  accountNumber: BRAM_BANK_INFO.accountNumber,
  iban: BRAM_BANK_INFO.iban,
};
