import bramKidsPlayroomImg from '../assets/images/bram_kids_playroom_1798218709455.jpg';
import bramSpaMassageImg from '../assets/images/bram_spa_massage_1798218710347.jpg';
import bramMensSalonImg from '../assets/images/bram_mens_salon_1798218710154.jpg';
import bramWomensSalonImg from '../assets/images/bram_womens_salon_1798218710282.jpg';
import bramIndoorPoolImg from '../assets/images/bram_indoor_pool_1798218723797.jpg';
import bramRestaurantImg from '../assets/images/bram_restaurant_1798218709337.jpg';
import type { ApartmentLang } from './apartmentsContent';

export interface FacilityItem {
  id: string;
  categoryLabel: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  specs: string[];
}

export interface FacilitiesDictionary {
  tabs: {
    apartments: string;
    facilities: string;
  };
  notice: {
    title: string;
    description: string;
  };
  previewNote: string;
  items: FacilityItem[];
}

export const FACILITIES_CONTENT: Record<ApartmentLang, FacilitiesDictionary> = {
  ar: {
    tabs: {
      apartments: 'الشقق',
      facilities: 'المرافق والخدمات',
    },
    notice: {
      title: 'تنويه: جميع المرافق والخدمات ليست مشمولة بالحجز',
      description:
        'تتوفر المرافق والخدمات التالية بشكل مستقل عن قيمة حجز الشقة. للاستفسار عن التوفر أو التنسيق المسبق، يسعد فريق الاستقبال بخدمتك على مدار الساعة.',
    },
    previewNote: 'صور ومواصفات المرافق للعرض التعريفي المؤقت — بدون أي تسعير داخل الموقع.',
    items: [
      {
        id: 'indoor-pool',
        categoryLabel: 'استجمام وخصوصية',
        title: 'المسبح الداخلي',
        description:
          'مسبح داخلي هادئ ومجهز بالكامل داخل الفندق، يمنح الضيوف أجواء مريحة وخصوصية عالية للاستجمام في أي وقت.',
        image: bramIndoorPoolImg,
        imageAlt: 'المسبح الداخلي في برام للشقق الفندقية',
        specs: [
          'مسبح داخلي مغطى بتصميم هادئ ومشرق',
          'مقاعد استرخاء ومناشف مخصصة للضيوف',
          'درجة حرارة متوازنة طوال العام',
        ],
      },
      {
        id: 'restaurant',
        categoryLabel: 'ضيافة ومأكولات',
        title: 'مطعم برام',
        description:
          'قاعة طعام راقية بإضاءة طبيعية وجلسات مريحة، تقدّم تشكيلة مختارة من الأطباق اليومية والمشروبات الساخنة والباردة.',
        image: bramRestaurantImg,
        imageAlt: 'مطعم برام للشقق الفندقية',
        specs: [
          'أجواء هادئة مناسبة للعائلات والأفراد',
          'قائمة متنوعة للإفطار والوجبات اليومية',
          'خدمة ضيافة مرتّبة وتنسيق مسبق للجلسات',
        ],
      },
      {
        id: 'spa-massage',
        categoryLabel: 'عناية واسترخاء',
        title: 'السبا والمساج',
        description:
          'أجنحة مخصصة لجلسات المساج والعناية والاسترخاء وسط إضاءة دافئة وبيئة هادئة تساعد على تجديد النشاط.',
        image: bramSpaMassageImg,
        imageAlt: 'جناح السبا والمساج في برام للشقق الفندقية',
        specs: [
          'غرف خاصة ومجهزة بهدوء وخصوصية',
          'جلسات استرخاء ومساج متنوع عند التنسيق',
          'بيئة معقمة ومستلزمات عناية فندقية',
        ],
      },
      {
        id: 'mens-salon',
        categoryLabel: 'عناية شخصية · رجالي',
        title: 'صالون الحلاقة الرجالي',
        description:
          'صالون حلاقة عصري للرجال داخل الفندق مجهز بكراسي مريحة وأدوات عناية متكاملة بتجربة مرتّبة وسريعة.',
        image: bramMensSalonImg,
        imageAlt: 'صالون الحلاقة الرجالي في برام للشقق الفندقية',
        specs: [
          'قص وتصفيف الشعر والعناية باللحية',
          'أدوات معقمة وتجهيزات عناية راقية',
          'جلسات انتظار مريحة وخصوصية كاملة',
        ],
      },
      {
        id: 'womens-salon',
        categoryLabel: 'عناية شخصية · نسائي',
        title: 'صالون الحلاقة والتجميل النسائي',
        description:
          'مساحة نسائية مستقلة بتصميم أنيق ومشرق تقدّم خدمات تصفيف الشعر والعناية والتجميل في خصوصية تامة.',
        image: bramWomensSalonImg,
        imageAlt: 'صالون الحلاقة والتجميل النسائي في برام للشقق الفندقية',
        specs: [
          'قسم نسائي مستقل بخصوصية كاملة',
          'خدمات قص وتصفيف الشعر والعناية',
          'إضاءة مخصصة وتجهيزات عصرية أنيقة',
        ],
      },
      {
        id: 'kids-playroom',
        categoryLabel: 'عائلات وأطفال',
        title: 'غرفة ألعاب الأطفال',
        description:
          'ركن آمن ومبهج مخصص للأطفال بأرضيات مبطّنة وألعاب خشبية وحركية، يمنح العائلة راحة أكبر طوال فترة الإقامة.',
        image: bramKidsPlayroomImg,
        imageAlt: 'غرفة ألعاب الأطفال في برام للشقق الفندقية',
        specs: [
          'أرضيات آمنة ومبطّنة ومناسبة للصغار',
          'ألعاب تعليمية وحركية ومنطقة قراءة',
          'إضاءة طبيعية وتصميم منظم وهادئ',
        ],
      },
    ],
  },
  en: {
    tabs: {
      apartments: 'Apartments',
      facilities: 'Facilities & Services',
    },
    notice: {
      title: 'Note: All facilities and services are not included in the reservation',
      description:
        'The following facilities and services are offered separately from the apartment stay rate. Please coordinate with our 24-hour front desk for availability and scheduling.',
    },
    previewNote: 'Temporary showcase photos and overview details — no pricing is displayed here.',
    items: [
      {
        id: 'indoor-pool',
        categoryLabel: 'Leisure & Privacy',
        title: 'Indoor Pool',
        description:
          'A serene, fully enclosed indoor swimming pool offering comfortable privacy and calm relaxation throughout the day.',
        image: bramIndoorPoolImg,
        imageAlt: 'Indoor pool at Bram Hotel & Suites',
        specs: [
          'Covered indoor pool with calm daylight',
          'Dedicated loungers and guest towels',
          'Balanced water temperature year-round',
        ],
      },
      {
        id: 'restaurant',
        categoryLabel: 'Dining & Hospitality',
        title: 'Bram Restaurant',
        description:
          'A bright, refined dining room serving curated daily dishes along with warm and chilled beverages in a calm atmosphere.',
        image: bramRestaurantImg,
        imageAlt: 'Bram Restaurant dining room',
        specs: [
          'Family-friendly and serene seating',
          'Curated breakfast and daily menu options',
          'Attentive service and table coordination',
        ],
      },
      {
        id: 'spa-massage',
        categoryLabel: 'Wellness & Relaxation',
        title: 'Spa & Massage',
        description:
          'Private treatment suites lit with warm sconces, designed for restful massage and soothing wellness sessions.',
        image: bramSpaMassageImg,
        imageAlt: 'Spa and massage suite at Bram Hotel & Suites',
        specs: [
          'Private, quiet treatment rooms',
          'Relaxation and massage sessions by request',
          'Sanitized space with hotel-grade amenities',
        ],
      },
      {
        id: 'mens-salon',
        categoryLabel: 'Personal Care · Men',
        title: 'Men’s Grooming Salon',
        description:
          'An upscale on-site barbershop featuring classic leather chairs, polished grooming stations, and neat efficient service.',
        image: bramMensSalonImg,
        imageAlt: 'Men’s grooming salon at Bram Hotel & Suites',
        specs: [
          'Haircuts, styling, and beard care',
          'Sanitized tools and refined care products',
          'Comfortable waiting lounge inside',
        ],
      },
      {
        id: 'womens-salon',
        categoryLabel: 'Personal Care · Women',
        title: 'Women’s Beauty & Hair Salon',
        description:
          'An independent, sunlit beauty salon offering hair styling and personal care services in complete privacy.',
        image: bramWomensSalonImg,
        imageAlt: 'Women’s beauty salon at Bram Hotel & Suites',
        specs: [
          'Dedicated private women-only section',
          'Hair styling, cuts, and beauty care',
          'Soft daylight and modern vanity stations',
        ],
      },
      {
        id: 'kids-playroom',
        categoryLabel: 'Families & Kids',
        title: 'Kids Playroom',
        description:
          'A bright, safe playroom outfitted with cushioned flooring and wooden activity toys so families can relax with peace of mind.',
        image: bramKidsPlayroomImg,
        imageAlt: 'Kids playroom at Bram Hotel & Suites',
        specs: [
          'Cushioned, child-safe flooring throughout',
          'Wooden educational and activity toys',
          'Natural daylight and tidy layout',
        ],
      },
    ],
  },
};
