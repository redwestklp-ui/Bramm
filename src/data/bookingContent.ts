export type BookingLang = 'ar' | 'en';

export interface BookingAddon {
  id: 'full-insurance' | 'unlimited-km' | 'child-seat' | 'extra-driver' | 'delivery';
  title: string;
  desc: string;
  price: number;
  billing: 'per-day' | 'flat';
}

export interface BookingDictionary {
  dir: 'rtl' | 'ltr';
  currencyLabel: string;
  header: {
    title: string;
    subtitle: string;
    closeAria: string;
    previewBadge: string;
  };
  steps: {
    vehicle: string;
    details: string;
    confirm: string;
  };
  step1: {
    branchLabel: string;
    pickupDateLabel: string;
    returnDateLabel: string;
    pickupTimeLabel: string;
    categoryLabel: string;
    chooseCarTitle: string;
    chooseCarHint: string;
    unavailableText: string;
    selectedText: string;
    selectText: string;
    perDay: string;
    dateError: string;
    carError: string;
    nextCta: string;
  };
  step2: {
    addonsTitle: string;
    addonsSubtitle: string;
    perDayLabel: string;
    flatLabel: string;
    customerTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailOptional: string;
    idLabel: string;
    idPlaceholder: string;
    idOptional: string;
    notesLabel: string;
    notesPlaceholder: string;
    licenseConfirmLabel: string;
    validationError: string;
    licenseError: string;
    backCta: string;
    submitCta: string;
  };
  summary: {
    title: string;
    daysLabel: (days: number) => string;
    baseRental: string;
    tierBreakdown: (months: number, weeks: number, days: number) => string;
    addonsLabel: string;
    subtotalLabel: string;
    vatLabel: string;
    totalLabel: string;
    previewNote: string;
  };
  step3: {
    title: string;
    subtitle: string;
    refLabel: string;
    vehicleLabel: string;
    branchLabel: string;
    scheduleLabel: string;
    customerLabel: string;
    addonsLabel: string;
    noAddons: string;
    copyCta: string;
    copiedNotice: string;
    newBookingCta: string;
    closeCta: string;
  };
  addons: BookingAddon[];
  times: string[];
}

export const BOOKING_CONTENT: Record<BookingLang, BookingDictionary> = {
  ar: {
    dir: 'rtl',
    currencyLabel: 'ر.س',
    header: {
      title: 'احجز سيارتك مع الصدارة',
      subtitle: 'جهّز ملخص حجزك بالكامل في ثلاث خطوات بسيطة وواضحة.',
      closeAria: 'إغلاق نافذة الحجز',
      previewBadge: 'معاينة واجهة — لا يتم خصم أو إرسال بيانات فعلية',
    },
    steps: {
      vehicle: 'السيارة والمدة',
      details: 'الإضافات والبيانات',
      confirm: 'الملخص والتأكيد',
    },
    step1: {
      branchLabel: 'فرع الاستلام',
      pickupDateLabel: 'تاريخ الاستلام',
      returnDateLabel: 'تاريخ الإرجاع',
      pickupTimeLabel: 'وقت الاستلام',
      categoryLabel: 'تصفية حسب الفئة',
      chooseCarTitle: 'اختر السيارة المناسبة',
      chooseCarHint: 'يتم حساب أفضل تسعيرة تلقائياً عند الحجز الأسبوعي أو الشهري.',
      unavailableText: 'محجوزة حالياً',
      selectedText: 'مختارة',
      selectText: 'اختيار',
      perDay: 'يومياً',
      dateError: 'يرجى اختيار تاريخ إرجاع بعد تاريخ الاستلام.',
      carError: 'يرجى اختيار سيارة متاحة للمتابعة.',
      nextCta: 'متابعة للإضافات والبيانات',
    },
    step2: {
      addonsTitle: 'إضافات اختيارية لراحتك',
      addonsSubtitle: 'خصّص رحلتك بما تحتاجه قبل إتمام الملخص.',
      perDayLabel: 'يومياً',
      flatLabel: 'مرة واحدة',
      customerTitle: 'بيانات المستأجر',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'أدخل الاسم كما في الهوية',
      phoneLabel: 'رقم الجوال',
      phonePlaceholder: '05X XXX XXXX',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'example@domain.com',
      emailOptional: '(اختياري)',
      idLabel: 'رقم الهوية / الإقامة',
      idPlaceholder: '10XXXXXXXX',
      idOptional: '(اختياري في المعاينة)',
      notesLabel: 'ملاحظات إضافية',
      notesPlaceholder: 'مثل: طلب تجهيز معيّن أو وقت استلام مرن',
      licenseConfirmLabel: 'أقر بامتلاك رخصة قيادة سارية المفعول وقت استلام السيارة.',
      validationError: 'يرجى إدخال الاسم الكامل ورقم جوال صحيح للمتابعة.',
      licenseError: 'يرجى تأكيد امتلاك رخصة قيادة سارية للمتابعة.',
      backCta: 'رجوع لاختيار السيارة',
      submitCta: 'عرض ملخص وتأكيد الحجز',
    },
    summary: {
      title: 'ملخص التكلفة التقديرية',
      daysLabel: (days) =>
        days === 1 ? 'يوم واحد' : days === 2 ? 'يومان' : days <= 10 ? `${days} أيام` : `${days} يوماً`,
      baseRental: 'قيمة الإيجار الأساسي',
      tierBreakdown: (months, weeks, days) => {
        const parts: string[] = [];
        if (months > 0) parts.push(months === 1 ? 'شهر' : `${months} أشهر`);
        if (weeks > 0) parts.push(weeks === 1 ? 'أسبوع' : `${weeks} أسابيع`);
        if (days > 0) parts.push(days === 1 ? 'يوم' : days === 2 ? 'يومان' : `${days} أيام`);
        return parts.join(' + ');
      },
      addonsLabel: 'الإضافات الاختيارية',
      subtotalLabel: 'المجموع قبل الضريبة',
      vatLabel: 'ضريبة القيمة المضافة التقديرية (15%)',
      totalLabel: 'الإجمالي التقديري',
      previewNote: 'الأسعار والضريبة أمثلة تصميمية وتُعتمد القيمة النهائية عند توقيع العقد.',
    },
    step3: {
      title: 'تم تجهيز طلب الحجز بنجاح',
      subtitle: 'هذا ملخص حجز تجريبي للمعاينة فقط — لم يتم إرسال أي بيانات أو تنفيذ حجز فعلي.',
      refLabel: 'الرقم المرجعي',
      vehicleLabel: 'السيارة',
      branchLabel: 'فرع الاستلام',
      scheduleLabel: 'الفترة ووقت الاستلام',
      customerLabel: 'المستأجر',
      addonsLabel: 'الإضافات المختارة',
      noAddons: 'بدون إضافات',
      copyCta: 'نسخ ملخص الحجز',
      copiedNotice: 'تم نسخ ملخص الحجز التجريبي',
      newBookingCta: 'حجز سيارة أخرى',
      closeCta: 'إغلاق والعودة',
    },
    addons: [
      {
        id: 'full-insurance',
        title: 'تغطية تأمينية شاملة',
        desc: 'تقليل نسبة التحمل وراحة بال إضافية طوال الرحلة',
        price: 45,
        billing: 'per-day',
      },
      {
        id: 'unlimited-km',
        title: 'كيلومترات مفتوحة',
        desc: 'مثالية للسفر بين المدن والمشاوير الطويلة',
        price: 35,
        billing: 'per-day',
      },
      {
        id: 'child-seat',
        title: 'مقعد أطفال معتمد',
        desc: 'مجهّز ونظيف لسلامة الأطفال في المقاعد الخلفية',
        price: 25,
        billing: 'per-day',
      },
      {
        id: 'extra-driver',
        title: 'إضافة سائق ثانٍ',
        desc: 'تغطية رسمية لسائق إضافي على نفس العقد',
        price: 30,
        billing: 'per-day',
      },
      {
        id: 'delivery',
        title: 'توصيل السيارة لموقعك',
        desc: 'تسليم داخل نطاق مدينة جدة بالتنسيق مع الفرع',
        price: 120,
        billing: 'flat',
      },
    ],
    times: ['09:00', '10:30', '12:00', '14:00', '16:00', '18:00', '20:00', '21:30'],
  },
  en: {
    dir: 'ltr',
    currencyLabel: 'SAR',
    header: {
      title: 'Book Your Car with AL SADARA',
      subtitle: 'Build your complete reservation summary in three clear steps.',
      closeAria: 'Close booking window',
      previewBadge: 'UI preview only — no live payment or external submission',
    },
    steps: {
      vehicle: 'Vehicle & Dates',
      details: 'Add-ons & Info',
      confirm: 'Summary & Confirm',
    },
    step1: {
      branchLabel: 'Pickup Branch',
      pickupDateLabel: 'Pickup Date',
      returnDateLabel: 'Return Date',
      pickupTimeLabel: 'Pickup Time',
      categoryLabel: 'Filter by Class',
      chooseCarTitle: 'Choose Your Vehicle',
      chooseCarHint: 'Smart weekly and monthly rates are applied automatically.',
      unavailableText: 'Currently booked',
      selectedText: 'Selected',
      selectText: 'Select',
      perDay: '/ day',
      dateError: 'Please choose a return date after the pickup date.',
      carError: 'Please select an available vehicle to continue.',
      nextCta: 'Continue to Add-ons & Info',
    },
    step2: {
      addonsTitle: 'Optional Extras',
      addonsSubtitle: 'Customize your drive before reviewing the final summary.',
      perDayLabel: '/ day',
      flatLabel: 'one-time',
      customerTitle: 'Driver Details',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter full name as on ID',
      phoneLabel: 'Mobile Number',
      phonePlaceholder: '05X XXX XXXX',
      emailLabel: 'Email Address',
      emailPlaceholder: 'example@domain.com',
      emailOptional: '(Optional)',
      idLabel: 'National ID / Iqama',
      idPlaceholder: '10XXXXXXXX',
      idOptional: '(Optional in preview)',
      notesLabel: 'Additional Notes',
      notesPlaceholder: 'e.g. Specific prep request or arrival note',
      licenseConfirmLabel: 'I confirm holding a valid driving license at pickup.',
      validationError: 'Please enter your full name and a valid mobile number.',
      licenseError: 'Please confirm holding a valid driving license to continue.',
      backCta: 'Back to Vehicles',
      submitCta: 'Review & Confirm Preview',
    },
    summary: {
      title: 'Estimated Price Summary',
      daysLabel: (days) => (days === 1 ? '1 day' : `${days} days`),
      baseRental: 'Base rental',
      tierBreakdown: (months, weeks, days) => {
        const parts: string[] = [];
        if (months > 0) parts.push(`${months} mo`);
        if (weeks > 0) parts.push(`${weeks} wk`);
        if (days > 0) parts.push(`${days} d`);
        return parts.join(' + ');
      },
      addonsLabel: 'Selected extras',
      subtotalLabel: 'Subtotal before VAT',
      vatLabel: 'Estimated VAT (15%)',
      totalLabel: 'Estimated Total',
      previewNote: 'Illustrative preview rates; final contract total is confirmed at pickup.',
    },
    step3: {
      title: 'Booking Preview Ready',
      subtitle: 'This is a UI preview receipt only — no live reservation was submitted.',
      refLabel: 'Reference',
      vehicleLabel: 'Vehicle',
      branchLabel: 'Pickup Branch',
      scheduleLabel: 'Dates & Pickup Time',
      customerLabel: 'Driver',
      addonsLabel: 'Selected Extras',
      noAddons: 'None',
      copyCta: 'Copy Summary',
      copiedNotice: 'Preview booking summary copied',
      newBookingCta: 'Book Another Car',
      closeCta: 'Close & Return',
    },
    addons: [
      {
        id: 'full-insurance',
        title: 'Comprehensive Coverage',
        desc: 'Reduced deductible for extra peace of mind',
        price: 45,
        billing: 'per-day',
      },
      {
        id: 'unlimited-km',
        title: 'Unlimited Mileage',
        desc: 'Ideal for intercity travel and long trips',
        price: 35,
        billing: 'per-day',
      },
      {
        id: 'child-seat',
        title: 'Certified Child Seat',
        desc: 'Sanitized and fitted for rear-seat safety',
        price: 25,
        billing: 'per-day',
      },
      {
        id: 'extra-driver',
        title: 'Additional Driver',
        desc: 'Authorized second driver on the same contract',
        price: 30,
        billing: 'per-day',
      },
      {
        id: 'delivery',
        title: 'Vehicle Delivery',
        desc: 'Direct drop-off within Jeddah coordinated with branch',
        price: 120,
        billing: 'flat',
      },
    ],
    times: ['09:00', '10:30', '12:00', '14:00', '16:00', '18:00', '20:00', '21:30'],
  },
};
