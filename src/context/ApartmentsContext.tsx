import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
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
import {
  APARTMENTS_CONTENT,
  type ApartmentCategory,
  type ApartmentItem,
  type ApartmentLang,
  type ApartmentPhoto,
} from '../data/apartmentsContent';
import {
  ADMIN_APARTMENTS,
  type AdminApartmentRow,
  type UnitStatus,
} from '../data/adminMockData';

export type ApartmentCategoryId = Exclude<ApartmentCategory, 'all'>;
export type CategoryBadgeTone = 'gold' | 'sky' | 'emerald' | 'violet' | 'rose' | 'stone';

export interface ManagedCategory {
  id: string;
  ar: string;
  en: string;
  tone: CategoryBadgeTone;
  defaultImage: string;
  defaultGallery: ApartmentPhoto[];
  isDefault?: boolean;
}

export interface LocalizedApartmentText {
  name: string;
  categoryLabel: string;
  shortSpec: string;
  secondarySpec: string;
  bedsLabel: string;
  kitchenLabel: string;
  description: string;
  imageAlt: string;
  features: string[];
}

export interface ManagedApartment {
  id: string;
  number: number;
  category: string;
  floor: number;
  areaSqm: number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  nightlyPrice: number;
  status: UnitStatus;
  enabled: boolean;
  notes: string;
  image: string;
  gallery: ApartmentPhoto[];
  customImages?: boolean;
  ar: LocalizedApartmentText;
  en: LocalizedApartmentText;
}

export interface ApartmentsKpiCounts {
  total: number;
  visible: number;
  hidden: number;
  available: number;
  occupied: number;
  reserved: number;
  cleaning: number;
  maintenance: number;
  occupancyPct: number;
  avgNightlyPrice: number;
}

export interface BulkAdjustOptions {
  scope: 'all' | string;
  mode: 'percent' | 'fixed';
  delta: number;
}

export const CATEGORY_BADGE_TONES: Record<
  CategoryBadgeTone,
  { ar: string; en: string; badge: string; dot: string; swatch: string }
> = {
  gold: {
    ar: 'ذهبي',
    en: 'Gold',
    badge: 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]',
    dot: 'bg-[#C89119]',
    swatch: 'bg-[#E6BF5A] border-[#A27008]',
  },
  sky: {
    ar: 'سماوي',
    en: 'Sky',
    badge: 'border-[#7BA3C9] bg-[#EEF5FB] text-[#1E4B73]',
    dot: 'bg-[#2C6BA0]',
    swatch: 'bg-[#7BA3C9] border-[#2C6BA0]',
  },
  emerald: {
    ar: 'زمردي',
    en: 'Emerald',
    badge: 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]',
    dot: 'bg-[#2F8046]',
    swatch: 'bg-[#79BE8C] border-[#2F8046]',
  },
  violet: {
    ar: 'ليلكي',
    en: 'Violet',
    badge: 'border-[#B6A7D6] bg-[#F4F0FA] text-[#4E3A7A]',
    dot: 'bg-[#7559AE]',
    swatch: 'bg-[#B6A7D6] border-[#7559AE]',
  },
  rose: {
    ar: 'وردي',
    en: 'Rose',
    badge: 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]',
    dot: 'bg-[#B93A46]',
    swatch: 'bg-[#DA8A91] border-[#B93A46]',
  },
  stone: {
    ar: 'حجري',
    en: 'Stone',
    badge: 'border-[#C6C0B4] bg-[#F2EFE7] text-[#4E4F54]',
    dot: 'bg-[#8A8376]',
    swatch: 'bg-[#C6C0B4] border-[#757066]',
  },
};

export interface BramLibraryPhoto {
  id: string;
  src: string;
  labelAr: string;
  labelEn: string;
}

export const BRAM_IMAGE_LIBRARY: BramLibraryPhoto[] = [
  { id: 'lib-studio', src: bramAptStudioImg, labelAr: 'استوديو فندقي', labelEn: 'Hotel Studio' },
  { id: 'lib-hero', src: bramHeroSuiteImg, labelAr: 'جناح رئيسي فاخر', labelEn: 'Executive Suite' },
  { id: 'lib-bedroom', src: bramSuiteBedroomImg, labelAr: 'غرفة نوم رئيسية', labelEn: 'Master Bedroom' },
  { id: 'lib-twin', src: bramAptTwinBedroomImg, labelAr: 'غرفة أسرّة مزدوجة', labelEn: 'Twin Bedroom' },
  { id: 'lib-living', src: bramAptLivingCornerImg, labelAr: 'صالة معيشة أنيقة', labelEn: 'Living Corner' },
  { id: 'lib-family', src: bramAptFamilySalonImg, labelAr: 'مجلس عائلي واسع', labelEn: 'Family Salon' },
  { id: 'lib-kitchen', src: bramAptKitchenImg, labelAr: 'مطبخ مجهز بالكامل', labelEn: 'Equipped Kitchen' },
  { id: 'lib-bath', src: bramAptBathroomImg, labelAr: 'دورة مياه رخامية', labelEn: 'Marble Bathroom' },
  { id: 'lib-lounge', src: bramLoungeCafeImg, labelAr: 'لاونج ومقهى برام', labelEn: 'Bram Lounge Cafe' },
  { id: 'lib-pool', src: bramRooftopPoolImg, labelAr: 'المسبح الداخلي', labelEn: 'Indoor Pool' },
];

export const DEFAULT_CATEGORIES: ManagedCategory[] = [
  {
    id: 'studio',
    ar: 'استوديو',
    en: 'Studio',
    tone: 'gold',
    defaultImage: bramAptStudioImg,
    defaultGallery: [
      { src: bramAptStudioImg, alt: 'استوديو فندقي في برام' },
      { src: bramAptKitchenImg, alt: 'مطبخ مجهز داخل شقق برام الفندقية' },
      { src: bramAptBathroomImg, alt: 'دورة مياه رخامية بتجهيزات نحاسية' },
    ],
    isDefault: true,
  },
  {
    id: 'one-br',
    ar: 'غرفة وصالة',
    en: '1 Bedroom',
    tone: 'sky',
    defaultImage: bramAptLivingCornerImg,
    defaultGallery: [
      { src: bramAptLivingCornerImg, alt: 'صالة معيشة في شقة غرفة وصالة ببرام' },
      { src: bramSuiteBedroomImg, alt: 'غرفة نوم فندقية هادئة في برام' },
      { src: bramAptBathroomImg, alt: 'دورة مياه رخامية بتجهيزات نحاسية' },
    ],
    isDefault: true,
  },
  {
    id: 'two-br',
    ar: 'غرفتان وصالة',
    en: '2 Bedrooms',
    tone: 'emerald',
    defaultImage: bramAptTwinBedroomImg,
    defaultGallery: [
      { src: bramAptTwinBedroomImg, alt: 'غرفة نوم واسعة في شقة غرفتين وصالة ببرام' },
      { src: bramAptKitchenImg, alt: 'مطبخ مجهز داخل شقق برام الفندقية' },
      { src: bramAptBathroomImg, alt: 'دورة مياه رخامية بتجهيزات نحاسية' },
    ],
    isDefault: true,
  },
  {
    id: 'family',
    ar: 'عائلية',
    en: 'Family',
    tone: 'violet',
    defaultImage: bramAptFamilySalonImg,
    defaultGallery: [
      { src: bramAptFamilySalonImg, alt: 'مجلس عائلي رحب في شقق برام' },
      { src: bramSuiteBedroomImg, alt: 'غرفة نوم رئيسية فاخرة في برام' },
      { src: bramAptKitchenImg, alt: 'مطبخ عائلي مجهز في برام' },
    ],
    isDefault: true,
  },
];

/* Legacy alias kept for safe backwards references */
export const APARTMENT_CATEGORY_META: Record<
  string,
  { ar: string; en: string; badge: string; defaultImage: string; defaultGallery: ApartmentPhoto[] }
> = Object.fromEntries(
  DEFAULT_CATEGORIES.map((c) => [
    c.id,
    {
      ar: c.ar,
      en: c.en,
      badge: CATEGORY_BADGE_TONES[c.tone].badge,
      defaultImage: c.defaultImage,
      defaultGallery: c.defaultGallery,
    },
  ])
);

/* Soft, elegant Bram palettes — strictly NO black backgrounds inside sections */
export const APARTMENT_STATUS_META: Record<
  UnitStatus,
  { ar: string; en: string; badge: string; select: string; dot: string }
> = {
  available: {
    ar: 'متاحة',
    en: 'Available',
    badge: 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]',
    select: 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]',
    dot: 'bg-[#2F8046]',
  },
  occupied: {
    ar: 'مقيمة',
    en: 'Occupied',
    badge: 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]',
    select: 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]',
    dot: 'bg-[#C89119]',
  },
  reserved: {
    ar: 'محجوزة',
    en: 'Reserved',
    badge: 'border-[#7BA3C9] bg-[#EEF5FB] text-[#1E4B73]',
    select: 'border-[#7BA3C9] bg-[#EEF5FB] text-[#1E4B73]',
    dot: 'bg-[#2C6BA0]',
  },
  cleaning: {
    ar: 'تنظيف',
    en: 'Cleaning',
    badge: 'border-[#C6C0B4] bg-[#F2EFE7] text-[#4E4F54]',
    select: 'border-[#C6C0B4] bg-[#F2EFE7] text-[#4E4F54]',
    dot: 'bg-[#8A8376]',
  },
  maintenance: {
    ar: 'صيانة',
    en: 'Maintenance',
    badge: 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]',
    select: 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]',
    dot: 'bg-[#B93A46]',
  },
};

const STORAGE_KEY = 'bram_managed_apartments_v1';
const CATEGORIES_STORAGE_KEY = 'bram_managed_categories_v1';

function isPersistentUserSrc(src: unknown): src is string {
  return (
    typeof src === 'string' &&
    (src.startsWith('data:image/') || src.startsWith('https://') || src.startsWith('http://'))
  );
}

function hydrateCategories(): ManagedCategory[] {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  try {
    const raw = window.localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_CATEGORIES;
    const defaultById = new Map(DEFAULT_CATEGORIES.map((d) => [d.id, d]));
    const cleaned = parsed
      .filter((c): c is Partial<ManagedCategory> & { id: string } => Boolean(c && typeof c.id === 'string' && c.id.trim().length > 0))
      .map((c): ManagedCategory => {
        const fallback = defaultById.get(c.id);
        const tone: CategoryBadgeTone =
          c.tone && c.tone in CATEGORY_BADGE_TONES ? c.tone : fallback?.tone ?? 'gold';
        const defaultImage = isPersistentUserSrc(c.defaultImage)
          ? c.defaultImage
          : fallback?.defaultImage ?? bramAptStudioImg;
        const defaultGallery =
          Array.isArray(c.defaultGallery) && c.defaultGallery.length > 0
            ? c.defaultGallery.filter((g) => g && typeof g.src === 'string' && g.src.length > 0)
            : fallback?.defaultGallery ?? [{ src: defaultImage, alt: c.ar || c.en || 'شقة برام' }];
        return {
          id: c.id.trim(),
          ar: typeof c.ar === 'string' && c.ar.trim() ? c.ar.trim() : fallback?.ar ?? c.id,
          en: typeof c.en === 'string' && c.en.trim() ? c.en.trim() : fallback?.en ?? c.id,
          tone,
          defaultImage,
          defaultGallery,
          isDefault: Boolean(fallback),
        };
      });
    return cleaned.length > 0 ? cleaned : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

function buildSeedApartments(): ManagedApartment[] {
  const adminById = new Map(ADMIN_APARTMENTS.map((row) => [row.id, row]));
  const enById = new Map(APARTMENTS_CONTENT.en.items.map((item) => [item.id, item]));
  const catById = new Map(DEFAULT_CATEGORIES.map((c) => [c.id, c]));

  return APARTMENTS_CONTENT.ar.items.map((arItem, idx) => {
    const enItem = enById.get(arItem.id) ?? APARTMENTS_CONTENT.en.items[idx] ?? arItem;
    const adminRow = adminById.get(arItem.id);
    const meta = catById.get(arItem.category) ?? DEFAULT_CATEGORIES[0];
    return {
      id: arItem.id,
      number: arItem.number,
      category: arItem.category,
      floor: arItem.floor,
      areaSqm: arItem.areaSqm,
      guests: arItem.guests,
      bedrooms: arItem.bedrooms,
      bathrooms: arItem.bathrooms,
      nightlyPrice: arItem.nightlyPrice,
      status: adminRow?.status ?? 'available',
      enabled: true,
      notes: '',
      image: arItem.image || meta.defaultImage,
      gallery: arItem.gallery?.length ? arItem.gallery : meta.defaultGallery,
      customImages: false,
      ar: {
        name: arItem.name,
        categoryLabel: arItem.categoryLabel,
        shortSpec: arItem.shortSpec,
        secondarySpec: arItem.secondarySpec,
        bedsLabel: arItem.bedsLabel,
        kitchenLabel: arItem.kitchenLabel,
        description: arItem.description,
        imageAlt: arItem.imageAlt,
        features: [...arItem.features],
      },
      en: {
        name: enItem.name,
        categoryLabel: enItem.categoryLabel,
        shortSpec: enItem.shortSpec,
        secondarySpec: enItem.secondarySpec,
        bedsLabel: enItem.bedsLabel,
        kitchenLabel: enItem.kitchenLabel,
        description: enItem.description,
        imageAlt: enItem.imageAlt,
        features: [...enItem.features],
      },
    };
  });
}

function hydrateApartments(): ManagedApartment[] {
  const seed = buildSeedApartments();
  if (typeof window === 'undefined') return seed;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seed;
    const seedById = new Map(seed.map((s) => [s.id, s]));
    const libSrcSet = new Set(BRAM_IMAGE_LIBRARY.map((p) => p.src));

    return parsed
      .filter(
        (item): item is ManagedApartment =>
          Boolean(item && typeof item.id === 'string' && typeof item.number === 'number')
      )
      .map((item) => {
        const fallback = seedById.get(item.id);
        const cat =
          typeof item.category === 'string' && item.category.trim().length > 0
            ? item.category.trim()
            : fallback?.category ?? 'studio';
        const catMeta = DEFAULT_CATEGORIES.find((c) => c.id === cat) ?? DEFAULT_CATEGORIES[0];

        const keepCustom = Boolean(item.customImages);
        const resolvedImage =
          keepCustom && typeof item.image === 'string' && item.image.length > 0
            ? item.image
            : isPersistentUserSrc(item.image) || libSrcSet.has(item.image)
              ? item.image
              : fallback?.image || catMeta.defaultImage;

        const hasValidSavedGallery =
          Array.isArray(item.gallery) &&
          item.gallery.length > 0 &&
          item.gallery.every((g) => g && typeof g.src === 'string' && g.src.length > 0);

        const resolvedGallery =
          keepCustom && hasValidSavedGallery
            ? item.gallery
            : hasValidSavedGallery &&
                item.gallery.some((g) => isPersistentUserSrc(g.src))
              ? item.gallery
              : fallback?.gallery?.length
                ? fallback.gallery
                : catMeta.defaultGallery;

        return {
          ...item,
          category: cat,
          enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
          notes: typeof item.notes === 'string' ? item.notes : '',
          image: resolvedImage,
          gallery: resolvedGallery,
          customImages: keepCustom,
          ar: {
            ...(fallback?.ar ?? item.ar),
            ...item.ar,
            features: Array.isArray(item.ar?.features)
              ? item.ar.features
              : fallback?.ar.features ?? [],
          },
          en: {
            ...(fallback?.en ?? item.en),
            ...item.en,
            features: Array.isArray(item.en?.features)
              ? item.en.features
              : fallback?.en.features ?? [],
          },
        };
      });
  } catch {
    return seed;
  }
}

function toLocalizedItem(
  apt: ManagedApartment,
  lang: ApartmentLang,
  categoriesMap: Map<string, ManagedCategory>
): ApartmentItem {
  const txt = apt[lang];
  const meta = categoriesMap.get(apt.category) ?? DEFAULT_CATEGORIES[0];
  const coverSrc = apt.image || apt.gallery?.[0]?.src || meta.defaultImage;
  const normalizedGallery: ApartmentPhoto[] =
    apt.gallery && apt.gallery.length > 0
      ? apt.gallery
      : [{ src: coverSrc, alt: txt.imageAlt || txt.name }];

  return {
    id: apt.id,
    number: apt.number,
    name: txt.name || (lang === 'ar' ? `الشقة ${apt.number}` : `Apartment ${apt.number}`),
    category: apt.category,
    categoryLabel: meta[lang] || txt.categoryLabel,
    shortSpec:
      txt.shortSpec ||
      (lang === 'ar'
        ? `${apt.guests} ضيوف · ${apt.areaSqm} م²`
        : `${apt.guests} guests · ${apt.areaSqm} sqm`),
    secondarySpec: txt.secondarySpec || `${txt.bedsLabel} · ${txt.kitchenLabel}`.trim(),
    areaSqm: apt.areaSqm,
    floor: apt.floor,
    guests: apt.guests,
    bedrooms: apt.bedrooms,
    bathrooms: apt.bathrooms,
    bedsLabel: txt.bedsLabel,
    kitchenLabel: txt.kitchenLabel,
    nightlyPrice: apt.nightlyPrice,
    description: txt.description,
    image: coverSrc,
    imageAlt: txt.imageAlt || txt.name,
    gallery: normalizedGallery,
    features: txt.features,
  };
}

interface ApartmentsContextValue {
  apartments: ManagedApartment[];
  categories: ManagedCategory[];
  adminRows: AdminApartmentRow[];
  kpiCounts: ApartmentsKpiCounts;
  getCategoryMeta: (categoryId: string) => {
    id: string;
    ar: string;
    en: string;
    tone: CategoryBadgeTone;
    badge: string;
    dot: string;
    defaultImage: string;
    defaultGallery: ApartmentPhoto[];
  };
  getLocalizedApartments: (lang: ApartmentLang, options?: { onlyEnabled?: boolean }) => ApartmentItem[];
  saveApartment: (saved: ManagedApartment) => void;
  deleteApartment: (id: string) => void;
  updateApartmentStatus: (id: string, status: UnitStatus) => void;
  toggleApartmentEnabled: (id: string) => void;
  bulkAdjustPrices: (options: BulkAdjustOptions) => number;
  resetApartments: () => void;
  saveCategory: (cat: ManagedCategory) => void;
  deleteCategory: (id: string, fallbackCategoryId: string) => void;
  resetCategories: () => void;
}

const ApartmentsContext = createContext<ApartmentsContextValue | null>(null);

export function ApartmentsProvider({ children }: { children: ReactNode }) {
  const [apartments, setApartments] = useState<ManagedApartment[]>(hydrateApartments);
  const [categories, setCategories] = useState<ManagedCategory[]>(hydrateCategories);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(apartments));
    } catch {
      // ignore quota errors gracefully
    }
  }, [apartments]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch {
      // ignore quota errors gracefully
    }
  }, [categories]);

  const categoriesMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const getCategoryMeta = useCallback(
    (categoryId: string) => {
      const found = categoriesMap.get(categoryId) ?? categories[0] ?? DEFAULT_CATEGORIES[0];
      const toneMeta = CATEGORY_BADGE_TONES[found.tone] ?? CATEGORY_BADGE_TONES.gold;
      return {
        id: found.id,
        ar: found.ar,
        en: found.en,
        tone: found.tone,
        badge: toneMeta.badge,
        dot: toneMeta.dot,
        defaultImage: found.defaultImage,
        defaultGallery: found.defaultGallery,
      };
    },
    [categoriesMap, categories]
  );

  const sortedApartments = useMemo(
    () => [...apartments].sort((a, b) => a.number - b.number),
    [apartments]
  );

  const adminRows = useMemo<AdminApartmentRow[]>(
    () =>
      sortedApartments.map((apt) => {
        const meta = getCategoryMeta(apt.category);
        return {
          id: apt.id,
          number: apt.number,
          nameAr: apt.ar.name,
          nameEn: apt.en.name,
          categoryAr: meta.ar,
          categoryEn: meta.en,
          floor: apt.floor,
          areaSqm: apt.areaSqm,
          guests: apt.guests,
          nightlyPrice: apt.nightlyPrice,
          status: apt.status,
          housekeeper: '',
        };
      }),
    [sortedApartments, getCategoryMeta]
  );

  const kpiCounts = useMemo<ApartmentsKpiCounts>(() => {
    const total = sortedApartments.length;
    const visible = sortedApartments.filter((a) => a.enabled).length;
    const hidden = total - visible;
    const available = sortedApartments.filter((a) => a.status === 'available').length;
    const occupied = sortedApartments.filter((a) => a.status === 'occupied').length;
    const reserved = sortedApartments.filter((a) => a.status === 'reserved').length;
    const cleaning = sortedApartments.filter((a) => a.status === 'cleaning').length;
    const maintenance = sortedApartments.filter((a) => a.status === 'maintenance').length;
    const occupancyPct = total > 0 ? Math.round(((occupied + reserved) / total) * 100) : 0;
    const avgNightlyPrice =
      total > 0
        ? Math.round(sortedApartments.reduce((sum, a) => sum + a.nightlyPrice, 0) / total)
        : 0;
    return {
      total,
      visible,
      hidden,
      available,
      occupied,
      reserved,
      cleaning,
      maintenance,
      occupancyPct,
      avgNightlyPrice,
    };
  }, [sortedApartments]);

  const getLocalizedApartments = useCallback(
    (lang: ApartmentLang, options?: { onlyEnabled?: boolean }): ApartmentItem[] => {
      const list = options?.onlyEnabled
        ? sortedApartments.filter((a) => a.enabled)
        : sortedApartments;
      return list.map((apt) => toLocalizedItem(apt, lang, categoriesMap));
    },
    [sortedApartments, categoriesMap]
  );

  const saveApartment = useCallback(
    (saved: ManagedApartment) => {
      const meta = getCategoryMeta(saved.category);
      const cover = saved.image || saved.gallery?.[0]?.src || meta.defaultImage;
      const gallery =
        saved.gallery && saved.gallery.length > 0
          ? saved.gallery
          : [{ src: cover, alt: saved.ar.name || `الشقة ${saved.number}` }];

      const normalized: ManagedApartment = {
        ...saved,
        image: cover,
        gallery,
        customImages: true,
        ar: {
          ...saved.ar,
          categoryLabel: meta.ar,
          shortSpec: `${saved.guests} ضيوف · ${saved.areaSqm} م²`,
          secondarySpec: [saved.ar.bedsLabel, saved.ar.kitchenLabel].filter(Boolean).join(' · '),
          imageAlt: saved.ar.imageAlt || saved.ar.name,
        },
        en: {
          ...saved.en,
          categoryLabel: meta.en,
          shortSpec: `${saved.guests} guests · ${saved.areaSqm} sqm`,
          secondarySpec: [saved.en.bedsLabel, saved.en.kitchenLabel].filter(Boolean).join(' · '),
          imageAlt: saved.en.imageAlt || saved.en.name,
        },
      };

      setApartments((prev) => {
        const idx = prev.findIndex((a) => a.id === normalized.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = normalized;
          return next;
        }
        return [...prev, normalized];
      });
    },
    [getCategoryMeta]
  );

  const deleteApartment = useCallback((id: string) => {
    setApartments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const updateApartmentStatus = useCallback((id: string, status: UnitStatus) => {
    setApartments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  const toggleApartmentEnabled = useCallback((id: string) => {
    setApartments((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  }, []);

  const bulkAdjustPrices = useCallback((options: BulkAdjustOptions): number => {
    let affected = 0;
    setApartments((prev) =>
      prev.map((a) => {
        if (options.scope !== 'all' && a.category !== options.scope) return a;
        const nextPrice =
          options.mode === 'percent'
            ? Math.round(a.nightlyPrice * (1 + options.delta / 100))
            : Math.round(a.nightlyPrice + options.delta);
        affected += 1;
        return {
          ...a,
          nightlyPrice: Math.max(50, nextPrice),
        };
      })
    );
    return affected;
  }, []);

  const resetApartments = useCallback(() => {
    setApartments(buildSeedApartments());
  }, []);

  const saveCategory = useCallback((cat: ManagedCategory) => {
    const clean: ManagedCategory = {
      ...cat,
      id: cat.id.trim(),
      ar: cat.ar.trim(),
      en: cat.en.trim() || cat.ar.trim(),
    };
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === clean.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = clean;
        return next;
      }
      return [...prev, clean];
    });
    // Sync category labels on matching apartments immediately
    setApartments((prev) =>
      prev.map((a) =>
        a.category === clean.id
          ? {
              ...a,
              ar: { ...a.ar, categoryLabel: clean.ar },
              en: { ...a.en, categoryLabel: clean.en },
            }
          : a
      )
    );
  }, []);

  const deleteCategory = useCallback(
    (id: string, fallbackCategoryId: string) => {
      setCategories((prev) => {
        if (prev.length <= 1) return prev;
        return prev.filter((c) => c.id !== id);
      });
      const fallback = categories.find((c) => c.id === fallbackCategoryId);
      if (fallback) {
        setApartments((prev) =>
          prev.map((a) =>
            a.category === id
              ? {
                  ...a,
                  category: fallback.id,
                  ar: { ...a.ar, categoryLabel: fallback.ar },
                  en: { ...a.en, categoryLabel: fallback.en },
                }
              : a
          )
        );
      }
    },
    [categories]
  );

  const resetCategories = useCallback(() => {
    setCategories(DEFAULT_CATEGORIES);
  }, []);

  const value = useMemo<ApartmentsContextValue>(
    () => ({
      apartments: sortedApartments,
      categories,
      adminRows,
      kpiCounts,
      getCategoryMeta,
      getLocalizedApartments,
      saveApartment,
      deleteApartment,
      updateApartmentStatus,
      toggleApartmentEnabled,
      bulkAdjustPrices,
      resetApartments,
      saveCategory,
      deleteCategory,
      resetCategories,
    }),
    [
      sortedApartments,
      categories,
      adminRows,
      kpiCounts,
      getCategoryMeta,
      getLocalizedApartments,
      saveApartment,
      deleteApartment,
      updateApartmentStatus,
      toggleApartmentEnabled,
      bulkAdjustPrices,
      resetApartments,
      saveCategory,
      deleteCategory,
      resetCategories,
    ]
  );

  return <ApartmentsContext.Provider value={value}>{children}</ApartmentsContext.Provider>;
}

export function useApartments(): ApartmentsContextValue {
  const ctx = useContext(ApartmentsContext);
  if (!ctx) {
    throw new Error('useApartments must be used within an ApartmentsProvider');
  }
  return ctx;
}
