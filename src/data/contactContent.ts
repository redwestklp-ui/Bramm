export type ContactLang = 'ar' | 'en';

export const BRAM_PHONE_LOCAL = '0556993366';
export const BRAM_WHATSAPP_INTL = '+966556993366';
export const BRAM_PHONE_SECONDARY_LOCAL = '0590666613';
export const BRAM_WHATSAPP_SECONDARY_INTL = '+966590666613';
export const BRAM_EMAIL = 'bramsuites@gmail.com';

export interface PhoneLineItem {
  id: string;
  label: string;
  local: string;
  intl: string;
}

export interface BranchItem {
  id: string;
  image?: string;
}

export interface ContactTipItem {
  number: string;
  title: string;
  description: string;
}

export interface ContactDictionary {
  dir: 'rtl' | 'ltr';
  hero: {
    kicker: string;
    title: string;
    description: string;
    whatsappCta: string;
    callCta: string;
  };
  channels: {
    kicker: string;
    title: string;
    subtitle: string;
    whatsappCta: string;
    callCta: string;
    copyCta: string;
    copiedLabel: string;
    emailLabel: string;
    emailCta: string;
    copyEmailCta: string;
    emailCopiedLabel: string;
    socialTitle: string;
    phones: PhoneLineItem[];
  };
  reception: {
    hoursKicker: string;
    hoursTitle: string;
    hoursValue: string;
    hoursDesc: string;
  };
  tips: {
    kicker: string;
    heading: string;
    items: ContactTipItem[];
  };
  whatsappMessage: string;
  /** Kept empty (no branches) so shared preloader compatibility stays intact */
  branches: {
    items: BranchItem[];
  };
}

export const CONTACT_CONTENT: Record<ContactLang, ContactDictionary> = {
  ar: {
    dir: 'rtl',
    hero: {
      kicker: 'برام للشقق الفندقية · جدة',
      title: 'تواصل مباشر مع مكتب الاستقبال',
      description:
        'فريق الاستقبال في برام جاهز للرد على استفساراتك حول الشقق المتاحة، تأكيد الحجوزات، وتنظيم تفاصيل وصولك في أي وقت على مدار اليوم.',
      whatsappCta: 'مراسلة عبر واتساب',
      callCta: 'اتصال مباشر',
    },
    channels: {
      kicker: 'أرقامنا وبريدنا الإلكتروني',
      title: 'قنوات التواصل الرسمية',
      subtitle: 'تواصل معنا اتصالاً أو عبر واتساب على أي من الرقمين، أو أرسل رسالة إلى بريدنا الإلكتروني.',
      whatsappCta: 'واتساب',
      callCta: 'اتصال',
      copyCta: 'نسخ',
      copiedLabel: 'تم النسخ',
      emailLabel: 'البريد الإلكتروني',
      emailCta: 'إرسال بريد',
      copyEmailCta: 'نسخ البريد',
      emailCopiedLabel: 'تم نسخ البريد',
      socialTitle: 'تابعنا على المنصات الاجتماعية',
      phones: [
        {
          id: 'primary',
          label: 'رقم التواصل الأول',
          local: BRAM_PHONE_LOCAL,
          intl: BRAM_WHATSAPP_INTL,
        },
        {
          id: 'secondary',
          label: 'رقم التواصل الثاني',
          local: BRAM_PHONE_SECONDARY_LOCAL,
          intl: BRAM_WHATSAPP_SECONDARY_INTL,
        },
      ],
    },
    reception: {
      hoursKicker: 'ساعات الخدمة',
      hoursTitle: 'مكتب الاستقبال يعمل بلا انقطاع',
      hoursValue: '٢٤ ساعة · طوال أيام الأسبوع',
      hoursDesc:
        'استقبال الضيوف، الرد على المكالمات ورسائل واتساب، وخدمة صف السيارات متاحة في جميع الأوقات.',
    },
    tips: {
      kicker: 'لتسريع خدمتك',
      heading: 'ما يُفضّل إرساله عند التواصل',
      items: [
        {
          number: '01',
          title: 'تاريخ الوصول والمغادرة',
          description: 'تحديد الليالي المطلوبة يساعدنا في تأكيد التوفر وأفضل خيار مناسب لك فوراً.',
        },
        {
          number: '02',
          title: 'عدد الضيوف ونوع الشقة',
          description: 'سواء كنت تبحث عن استوديو هادئ، جناح غرفة وصالة، أو شقة عائلية رحبة.',
        },
        {
          number: '03',
          title: 'الطلبات الإضافية',
          description: 'أخبرنا مسبقاً بأي ملاحظة تتعلق بموعد الوصول أو ترتيبات الإقامة الخاصة.',
        },
      ],
    },
    whatsappMessage: 'السلام عليكم، أرغب في الاستفسار عن الحجز والإقامة في برام للشقق الفندقية.',
    branches: {
      items: [],
    },
  },
  en: {
    dir: 'ltr',
    hero: {
      kicker: 'Bram Hotel & Suites · Jeddah',
      title: 'Speak directly with our front desk',
      description:
        'Our reception team at Bram is ready to help with apartment availability, direct bookings, and arrival details at any hour of the day.',
      whatsappCta: 'Message on WhatsApp',
      callCta: 'Call Directly',
    },
    channels: {
      kicker: 'Phones & Email',
      title: 'Official Contact Channels',
      subtitle: 'Call or message us on WhatsApp using either line, or write directly to our email.',
      whatsappCta: 'WhatsApp',
      callCta: 'Call',
      copyCta: 'Copy',
      copiedLabel: 'Copied',
      emailLabel: 'Email Address',
      emailCta: 'Send Email',
      copyEmailCta: 'Copy Email',
      emailCopiedLabel: 'Email Copied',
      socialTitle: 'Follow Us on Social Media',
      phones: [
        {
          id: 'primary',
          label: 'Primary Contact Line',
          local: BRAM_PHONE_LOCAL,
          intl: BRAM_WHATSAPP_INTL,
        },
        {
          id: 'secondary',
          label: 'Secondary Contact Line',
          local: BRAM_PHONE_SECONDARY_LOCAL,
          intl: BRAM_WHATSAPP_SECONDARY_INTL,
        },
      ],
    },
    reception: {
      hoursKicker: 'Service Hours',
      hoursTitle: 'Front desk open around the clock',
      hoursValue: '24 Hours · Every Day',
      hoursDesc:
        'Guest check-in support, phone calls, WhatsApp inquiries, and valet parking operate continuously.',
    },
    tips: {
      kicker: 'For Faster Assistance',
      heading: 'Helpful details to share when you write',
      items: [
        {
          number: '01',
          title: 'Check-in & Check-out Dates',
          description: 'Sharing your preferred nights lets us confirm real availability immediately.',
        },
        {
          number: '02',
          title: 'Guests & Preferred Suite',
          description: 'Let us know whether you need a studio, one-bedroom suite, or family apartment.',
        },
        {
          number: '03',
          title: 'Special Requests',
          description: 'Mention your expected arrival time or any specific stay preferences upfront.',
        },
      ],
    },
    whatsappMessage: 'Hello, I would like to inquire about booking and stays at Bram Hotel & Suites.',
    branches: {
      items: [],
    },
  },
};
