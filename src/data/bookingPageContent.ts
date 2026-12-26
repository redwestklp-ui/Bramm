export type BookingPageLang = 'ar' | 'en';

export type BookingStepId =
  | 'apartment'
  | 'calendar'
  | 'details'
  | 'processing'
  | 'pending'
  | 'receipt';

export interface ReceiptApartmentEntry {
  number: number;
  name: string;
  categoryLabel: string;
  nightlyPrice: number;
}

export interface ReceiptData {
  reference: string;
  apartmentName: string;
  apartmentNumber: number;
  categoryLabel: string;
  apartmentsList: ReceiptApartmentEntry[];
  checkInIso: string;
  checkOutIso: string;
  nights: number;
  nightlyPrice: number;
  originalTotal?: number;
  discountAmount?: number;
  appliedOfferCode?: string;
  appliedOfferTitle?: string;
  totalPrice: number;
  guestName: string;
  guestPhone: string;
  guestIdNumber: string;
  guestsCount: number;
  arrivalTime: string;
  notes: string;
  createdAtLabel: string;
}

export const BRAM_BANK_INFO = {
  accountNumber: '694000010006080665868',
  iban: 'SA5580000694608010665868',
  qrImagePath: '/assets/aistudio/WhatsApp_Image_2026-12-25_at_9.22.40_PM_072db38c.jpeg',
} as const;

export function addDaysIso(iso: string, days: number): string {
  const base = parseIsoDate(iso);
  if (!base) return iso;
  base.setDate(base.getDate() + days);
  return formatIsoDate(base.getFullYear(), base.getMonth(), base.getDate());
}

export interface BookingPageDictionary {
  dir: 'rtl' | 'ltr';
  currency: string;
  perNight: string;
  kicker: string;
  pageTitle: string;
  steps: { id: 'apartment' | 'calendar' | 'details' | 'receipt'; label: string }[];
  months: string[];
  weekdays: string[];
  arrivalTimes: string[];
  step1: {
    title: string;
    subtitle: string;
    countTitle: string;
    countSubtitle: string;
    continueMultiCta: (count: number) => string;
  };
  step2: {
    title: string;
    subtitle: string;
    changeAptCta: string;
    yearLabel: string;
    monthLabel: string;
    legendAvailable: string;
    legendBooked: string;
    legendSelected: string;
    hintPickCheckIn: string;
    hintPickCheckOut: string;
    hintRangeBlocked: string;
    hintReady: string;
    quickNightsLabel: string;
    checkInLabel: string;
    checkOutLabel: string;
    nightsLabel: string;
    totalLabel: string;
    notSelected: string;
    previewNote: string;
    backCta: string;
    confirmCta: string;
    clearDatesCta: string;
  };
  step3: {
    title: string;
    subtitle: string;
    summaryTitle: string;
    fields: {
      fullName: string;
      fullNamePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      idNumber: string;
      idNumberPlaceholder: string;
      guests: string;
      arrivalTime: string;
      notes: string;
      notesPlaceholder: string;
    };
    errors: {
      fullName: string;
      phone: string;
      idNumber: string;
    };
    maxGuestsHint: (max: number) => string;
    backCta: string;
    submitCta: string;
    rateLine: string;
    nightsCount: (n: number) => string;
    totalLabel: string;
  };
  step4: {
    title: string;
    subtitle: string;
  };
  step5: {
    kicker: string;
    title: string;
    subtitle: string;
    refLabel: string;
    statusLabel: string;
    continueCta: string;
  };
  step6: {
    kicker: string;
    title: string;
    subtitle: string;
    refTitle: string;
    copyRefCta: string;
    copiedShort: string;
    statusLabel: string;
    qrTitle: string;
    qrSubtitle: string;
    bankSectionTitle: string;
    accountNumberLabel: string;
    ibanLabel: string;
    copyLabel: string;
    summaryTitle: string;
    labels: {
      apartment: string;
      guestName: string;
      checkIn: string;
      checkOut: string;
      nights: string;
      total: string;
    };
    whatsappCta: string;
    attachHint: string;
    newBookingCta: string;
    whatsappMessage: (r: ReceiptData) => string;
  };
}

/** Deterministic realistic booked day ranges per apartment, year, and month. */
export function isApartmentDateBooked(
  aptNumber: number,
  year: number,
  monthZeroIndexed: number,
  day: number
): boolean {
  const daysInMonth = new Date(year, monthZeroIndexed + 1, 0).getDate();
  if (day < 1 || day > daysInMonth) return false;

  const seed = aptNumber * 17 + monthZeroIndexed * 7 + (year % 5) * 11;
  const block1Start = ((seed * 3) % Math.max(10, daysInMonth - 6)) + 3;
  const block1Len = 2 + (seed % 2);

  const block2Start = ((seed * 5 + 11) % Math.max(10, daysInMonth - 5)) + 2;
  const block2Len = 2 + ((seed + aptNumber) % 2);

  const inBlock1 = day >= block1Start && day < block1Start + block1Len;
  const inBlock2 =
    Math.abs(block2Start - block1Start) > 4 &&
    day >= block2Start &&
    day < block2Start + block2Len;

  // Keep a small occasional third block for higher-demand apartments
  const hasBlock3 = aptNumber % 3 === 0 || monthZeroIndexed % 4 === 1;
  const block3Start = ((seed * 7 + 19) % Math.max(10, daysInMonth - 4)) + 2;
  const inBlock3 =
    hasBlock3 &&
    Math.abs(block3Start - block1Start) > 3 &&
    Math.abs(block3Start - block2Start) > 3 &&
    day >= block3Start &&
    day < block3Start + 2;

  return inBlock1 || inBlock2 || inBlock3;
}

export function formatIsoDate(year: number, monthZeroIndexed: number, day: number): string {
  const m = String(monthZeroIndexed + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date | null {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const a = parseIsoDate(startIso);
  const b = parseIsoDate(endIso);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function hasBookedDayInRange(
  aptNumber: number,
  startIso: string,
  endIso: string
): boolean {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end || end <= start) return true;
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (cursor < end) {
    if (
      isApartmentDateBooked(
        aptNumber,
        cursor.getFullYear(),
        cursor.getMonth(),
        cursor.getDate()
      )
    ) {
      return true;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return false;
}

export function generateBookingReference(year: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `BRM-${year}-${suffix}`;
}

export const BOOKING_PAGE_CONTENT: Record<BookingPageLang, BookingPageDictionary> = {
  ar: {
    dir: 'rtl',
    currency: 'ر.س',
    perNight: 'ليلة',
    kicker: 'برام للشقق الفندقية · جدة',
    pageTitle: 'حجز شقة فندقية',
    steps: [
      { id: 'apartment', label: 'اختيار الشقة' },
      { id: 'calendar', label: 'تقويم التوفر' },
      { id: 'details', label: 'بيانات المستأجر' },
      { id: 'receipt', label: 'الدفع والتأكيد' },
    ],
    months: [
      'يناير',
      'فبراير',
      'مارس',
      'أبريل',
      'مايو',
      'يونيو',
      'يوليو',
      'أغسطس',
      'سبتمبر',
      'أكتوبر',
      'نوفمبر',
      'ديسمبر',
    ],
    weekdays: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    arrivalTimes: [
      '٢:٠٠ عصراً',
      '٣:٠٠ عصراً',
      '٤:٠٠ عصراً',
      'مساءً (بعد ٦:٠٠)',
      'وصول متأخر (بعد ١٠:٠٠)',
    ],
    step1: {
      title: 'اختر الشقق المطلوبة',
      subtitle: 'حدد عدد الشقق أولاً ثم اضغط على الشقق المناسبة للانتقال إلى تقويم التوفر.',
      countTitle: 'عدد الشقق المطلوبة',
      countSubtitle: 'اختر شقة واحدة أو أكثر لحجزها معاً ضمن طلب واحد وبرقم حجز موحد.',
      continueMultiCta: (count) =>
        count === 1
          ? 'متابعة لاختيار التواريخ'
          : count === 2
            ? 'متابعة لاختيار التواريخ (شقتان)'
            : `متابعة لاختيار التواريخ (${count} شقق)`,
    },
    step2: {
      title: 'تقويم توفر الشقة',
      subtitle: 'اختر تاريخ الدخول، ثم حدد يوم المغادرة من التقويم أو اختر عدد الليالي مباشرة بالأسفل.',
      changeAptCta: 'تغيير الشقة',
      yearLabel: 'السنة',
      monthLabel: 'الشهر',
      legendAvailable: 'متاح',
      legendBooked: 'محجوز',
      legendSelected: 'اختيارك',
      hintPickCheckIn: 'اضغط على يوم أخضر متاح لتحديد تاريخ الدخول.',
      hintPickCheckOut: 'اختر تاريخ المغادرة من التقويم أو استخدم أزرار عدد الليالي بالأسفل.',
      hintRangeBlocked: 'توجد أيام محجوزة ضمن الفترة المختارة؛ يرجى اختيار فترة متصلة متاحة.',
      hintReady: 'تم تحديد الفترة بنجاح. اضغط «موافق» لإدخال بيانات المستأجر.',
      quickNightsLabel: 'تحديد سريع لعدد الليالي',
      checkInLabel: 'تاريخ الدخول',
      checkOutLabel: 'تاريخ المغادرة',
      nightsLabel: 'عدد الليالي',
      totalLabel: 'الإجمالي التقديري',
      notSelected: 'غير محدد',
      previewNote: 'حالة التوفر الظاهرة استرشادية لحين التأكيد النهائي عبر موظف الاستقبال في واتساب.',
      backCta: 'رجوع للشقق',
      confirmCta: 'موافق',
      clearDatesCta: 'مسح التحديد',
    },
    step3: {
      title: 'بيانات المستأجر',
      subtitle: 'أكمل البيانات الأساسية لإصدار رقم الحجز ومتابعة التحويل البنكي والتأكيد.',
      summaryTitle: 'ملخص اختيارك',
      fields: {
        fullName: 'الاسم الكامل',
        fullNamePlaceholder: 'الاسم الثلاثي كما في الهوية',
        phone: 'رقم الجوال',
        phonePlaceholder: '05xxxxxxxx',
        idNumber: 'رقم الهوية الوطنية أو الإقامة',
        idNumberPlaceholder: 'أدخل رقم الهوية أو الإقامة',
        guests: 'عدد الضيوف',
        arrivalTime: 'وقت الوصول المتوقع',
        notes: 'ملاحظات إضافية (اختياري)',
        notesPlaceholder: 'مثال: طلب سرير أطفال أو وصول متأخر...',
      },
      errors: {
        fullName: 'يرجى كتابة الاسم الكامل للمستأجر.',
        phone: 'يرجى إدخال رقم جوال صحيح (8 أرقام على الأقل).',
        idNumber: 'يرجى إدخال رقم الهوية أو الإقامة بشكل صحيح.',
      },
      maxGuestsHint: (max) => `السعة القصوى لهذه الشقة: ${max} ضيوف`,
      backCta: 'رجوع للتقويم',
      submitCta: 'متابعة للدفع والتأكيد',
      rateLine: 'سعر الليلة التقديري',
      nightsCount: (n) =>
        n === 1 ? 'ليلة واحدة' : n === 2 ? 'ليلتان' : n <= 10 ? `${n} ليالٍ` : `${n} ليلة`,
      totalLabel: 'الإجمالي التقديري',
    },
    step4: {
      title: 'يرجى الانتظار',
      subtitle: 'جاري تسجيل طلب الحجز وإصدار رقم المرجع الخاص بك...',
    },
    step5: {
      kicker: 'الخطوة الأخيرة',
      title: 'تم تسجيل الحجز وتبقى التحويل البنكي',
      subtitle:
        'تم إصدار رقم الحجز الخاص بك بنجاح. اضغط «مواصلة» لعرض رمز QR وبيانات الحساب البنكي والتواصل عبر واتساب لتأكيد الحجز.',
      refLabel: 'رقم الحجز',
      statusLabel: 'بانتظار التحويل والتأكيد',
      continueCta: 'مواصلة للدفع',
    },
    step6: {
      kicker: 'تأكيد الحجز والتحويل البنكي',
      title: 'أكمل التحويل ثم أرسل صورة الإيصال عبر واتساب',
      subtitle:
        'يجب تحويل مبلغ الحجز عبر مسح رمز QR أدناه أو عبر بيانات الحساب البنكي الرسمية، ثم الضغط على زر واتساب لإلصاق صورة إيصال التحويل وتأكيد حجزك.',
      refTitle: 'رقم الحجز المرجعي',
      copyRefCta: 'نسخ رقم الحجز',
      copiedShort: 'تم النسخ',
      statusLabel: 'بانتظار التحويل البنكي',
      qrTitle: 'رمز QR للتحويل السريع',
      qrSubtitle: 'افتح تطبيق البنك لديك وامسح الرمز لإتمام التحويل بسهولة.',
      bankSectionTitle: 'بيانات الحساب البنكي الرسمية',
      accountNumberLabel: 'رقم الحساب',
      ibanLabel: 'رقم الآيبان (IBAN)',
      copyLabel: 'نسخ',
      summaryTitle: 'ملخص الحجز',
      labels: {
        apartment: 'الشقة',
        guestName: 'اسم الضيف',
        checkIn: 'تاريخ الدخول',
        checkOut: 'تاريخ المغادرة',
        nights: 'عدد الليالي',
        total: 'المبلغ المطلوب تحويله',
      },
      whatsappCta: 'تواصل واتساب لتأكيد الحجز',
      attachHint:
        'عند الضغط على زر واتساب ستفتح المحادثة برسالة جاهزة تحتوي رقم الحجز — قم بإلصاق وإرسال صورة إيصال التحويل ليتم التأكيد فوراً.',
      newBookingCta: 'حجز شقة أخرى',
      whatsappMessage: (r) => {
        const aptsLine =
          r.apartmentsList && r.apartmentsList.length > 1
            ? `الشقق المختارة (${r.apartmentsList.length}): ${r.apartmentsList
                .map((a) => `${a.name} (${a.categoryLabel})`)
                .join('، ')}`
            : `الشقة: ${r.apartmentName} (${r.categoryLabel})`;
        return [
          'السلام عليكم، أريد تأكيد حجزي في برام للشقق الفندقية.',
          `رقم الحجز: ${r.reference}`,
          aptsLine,
          `تاريخ الدخول: ${r.checkInIso}`,
          `تاريخ المغادرة: ${r.checkOutIso}`,
          `عدد الليالي: ${r.nights}`,
          `المبلغ الإجمالي: ${r.totalPrice} ر.س`,
          `اسم الضيف: ${r.guestName}`,
          '',
          'سأقوم الآن بإلصاق وإرسال صورة إيصال التحويل البنكي لتأكيد الحجز.',
        ].join('\n');
      },
    },
  },
  en: {
    dir: 'ltr',
    currency: 'SAR',
    perNight: 'night',
    kicker: 'Bram Hotel & Suites · Jeddah',
    pageTitle: 'Book Your Apartment',
    steps: [
      { id: 'apartment', label: 'Select Apartment' },
      { id: 'calendar', label: 'Availability' },
      { id: 'details', label: 'Guest Details' },
      { id: 'receipt', label: 'Payment & Confirm' },
    ],
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    arrivalTimes: [
      '2:00 PM',
      '3:00 PM',
      '4:00 PM',
      'Evening (after 6:00 PM)',
      'Late arrival (after 10:00 PM)',
    ],
    step1: {
      title: 'Choose your apartments',
      subtitle: 'Pick how many apartments you need, then select them to continue to availability.',
      countTitle: 'Number of Apartments',
      countSubtitle: 'Book a single apartment or multiple units together under one booking reference.',
      continueMultiCta: (count) =>
        count === 1
          ? 'Continue to Dates'
          : `Continue to Dates (${count} Apartments)`,
    },
    step2: {
      title: 'Apartment Availability Calendar',
      subtitle: 'Select your check-in date, then tap a check-out date or pick the number of nights directly below.',
      changeAptCta: 'Change Apartment',
      yearLabel: 'Year',
      monthLabel: 'Month',
      legendAvailable: 'Available',
      legendBooked: 'Booked',
      legendSelected: 'Your Stay',
      hintPickCheckIn: 'Select an available green day for check-in.',
      hintPickCheckOut: 'Pick a check-out day or use the quick nights selector below.',
      hintRangeBlocked: 'One or more days in that range are booked. Please choose a continuous open period.',
      hintReady: 'Dates selected. Tap Confirm to enter guest details.',
      quickNightsLabel: 'Quick Nights Selector',
      checkInLabel: 'Check-in',
      checkOutLabel: 'Check-out',
      nightsLabel: 'Nights',
      totalLabel: 'Estimated Total',
      notSelected: 'Not selected',
      previewNote: 'Calendar availability is indicative until final confirmation by reception on WhatsApp.',
      backCta: 'Back to Apartments',
      confirmCta: 'Confirm',
      clearDatesCta: 'Clear Dates',
    },
    step3: {
      title: 'Guest Details',
      subtitle: 'Provide your details to generate your booking reference and proceed to bank transfer confirmation.',
      summaryTitle: 'Booking Summary',
      fields: {
        fullName: 'Full Name',
        fullNamePlaceholder: 'Name as shown on ID',
        phone: 'Mobile Number',
        phonePlaceholder: '05xxxxxxxx',
        idNumber: 'National ID / Iqama Number',
        idNumberPlaceholder: 'Enter ID or Iqama number',
        guests: 'Number of Guests',
        arrivalTime: 'Expected Arrival Time',
        notes: 'Additional Notes (Optional)',
        notesPlaceholder: 'e.g. baby crib or late check-in...',
      },
      errors: {
        fullName: 'Please enter the guest full name.',
        phone: 'Please enter a valid mobile number (at least 8 digits).',
        idNumber: 'Please enter a valid ID or Iqama number.',
      },
      maxGuestsHint: (max) => `Maximum capacity for this apartment: ${max} guests`,
      backCta: 'Back to Calendar',
      submitCta: 'Continue to Payment',
      rateLine: 'Indicative nightly rate',
      nightsCount: (n) => (n === 1 ? '1 night' : `${n} nights`),
      totalLabel: 'Estimated Total',
    },
    step4: {
      title: 'Please wait',
      subtitle: 'Registering your reservation request and generating your reference number...',
    },
    step5: {
      kicker: 'Final Step',
      title: 'Reservation registered — bank transfer pending',
      subtitle:
        'Your booking reference is ready. Tap Continue to view the QR code and bank details, then confirm via WhatsApp.',
      refLabel: 'Booking Reference',
      statusLabel: 'Awaiting Bank Transfer',
      continueCta: 'Continue to Payment',
    },
    step6: {
      kicker: 'Payment & Confirmation',
      title: 'Transfer via QR or Bank Account, then confirm on WhatsApp',
      subtitle:
        'Please transfer the total amount using the QR code below or our official bank account details, then tap WhatsApp to attach your transfer receipt image.',
      refTitle: 'Booking Reference',
      copyRefCta: 'Copy Reference',
      copiedShort: 'Copied',
      statusLabel: 'Awaiting Transfer',
      qrTitle: 'Quick Transfer QR Code',
      qrSubtitle: 'Open your banking app and scan the code to complete the transfer.',
      bankSectionTitle: 'Official Bank Account Details',
      accountNumberLabel: 'Account Number',
      ibanLabel: 'IBAN',
      copyLabel: 'Copy',
      summaryTitle: 'Booking Summary',
      labels: {
        apartment: 'Apartment',
        guestName: 'Guest Name',
        checkIn: 'Check-in',
        checkOut: 'Check-out',
        nights: 'Nights',
        total: 'Total Amount Due',
      },
      whatsappCta: 'Confirm Booking on WhatsApp',
      attachHint:
        'WhatsApp opens with a pre-filled message containing your booking reference — simply attach your bank transfer receipt image to finalize confirmation.',
      newBookingCta: 'Book Another Apartment',
      whatsappMessage: (r) => {
        const aptsLine =
          r.apartmentsList && r.apartmentsList.length > 1
            ? `Apartments (${r.apartmentsList.length}): ${r.apartmentsList
                .map((a) => `${a.name} (${a.categoryLabel})`)
                .join(', ')}`
            : `Apartment: ${r.apartmentName} (${r.categoryLabel})`;
        return [
          'Hello, I would like to confirm my reservation at Bram Hotel & Suites.',
          `Booking Reference: ${r.reference}`,
          aptsLine,
          `Check-in: ${r.checkInIso}`,
          `Check-out: ${r.checkOutIso}`,
          `Nights: ${r.nights}`,
          `Total Amount: ${r.totalPrice} SAR`,
          `Guest Name: ${r.guestName}`,
          '',
          'I will now attach the bank transfer receipt image to confirm my booking.',
        ].join('\n');
      },
    },
  },
};
