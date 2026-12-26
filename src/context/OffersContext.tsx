import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ApartmentCategory, ApartmentItem } from '../data/apartmentsContent';
import { ADMIN_OFFERS } from '../data/adminMockData';

export type OfferKind = 'coupon' | 'offer';
export type OfferDiscountType = 'percent' | 'fixed';
export type OfferScope = 'all' | 'categories' | 'apartments';
export type OfferTargetCategory = Exclude<ApartmentCategory, 'all'>;

export interface ManagedOffer {
  id: string;
  kind: OfferKind;
  code: string;
  titleAr: string;
  titleEn: string;
  discountType: OfferDiscountType;
  discountValue: number;
  scope: OfferScope;
  categories: OfferTargetCategory[];
  apartmentIds: string[];
  applyInBooking: boolean;
  showBadgeOnCards: boolean;
  validFrom: string;
  validTo: string;
  minNights: number;
  used: number;
  limit: number;
  active: boolean;
}

export interface OfferValidationContext {
  apartments: Pick<ApartmentItem, 'id' | 'category'>[];
  nights: number;
  checkInIso: string;
  subtotal: number;
}

export interface OfferValidationResult {
  ok: boolean;
  discountAmount: number;
  reasonAr?: string;
  reasonEn?: string;
}

const STORAGE_KEY = 'bram_managed_offers_v1';

function parseLegacyDiscount(raw: string): { type: OfferDiscountType; value: number } {
  const num = parseFloat(raw.replace(/[^\d.]/g, ''));
  if (raw.includes('%')) {
    return { type: 'percent', value: Number.isFinite(num) ? num : 10 };
  }
  return { type: 'fixed', value: Number.isFinite(num) ? num : 50 };
}

export const DEFAULT_MANAGED_OFFERS: ManagedOffer[] = ADMIN_OFFERS.map((o, idx) => {
  const parsed = parseLegacyDiscount(o.discount);
  return {
    id: `offer-${o.code.toLowerCase()}`,
    kind: 'coupon',
    code: o.code.toUpperCase(),
    titleAr: o.titleAr,
    titleEn: o.titleEn,
    discountType: parsed.type,
    discountValue: parsed.value,
    scope: 'all',
    categories: [],
    apartmentIds: [],
    applyInBooking: true,
    showBadgeOnCards: idx === 1,
    validFrom: '2026-01-01',
    validTo: o.validTo,
    minNights: idx === 0 ? 5 : 1,
    used: o.used,
    limit: o.limit,
    active: o.active,
  };
});

function loadInitialOffers(): ManagedOffer[] {
  if (typeof window === 'undefined') return DEFAULT_MANAGED_OFFERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MANAGED_OFFERS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_MANAGED_OFFERS;
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => ({
        id: typeof item.id === 'string' && item.id ? item.id : `offer-${idx + 1}`,
        kind: item.kind === 'offer' ? 'offer' : 'coupon',
        code: typeof item.code === 'string' ? item.code.toUpperCase().trim() : '',
        titleAr: typeof item.titleAr === 'string' ? item.titleAr : '',
        titleEn: typeof item.titleEn === 'string' ? item.titleEn : '',
        discountType: item.discountType === 'fixed' ? 'fixed' : 'percent',
        discountValue: Math.max(0, Number(item.discountValue) || 0),
        scope:
          item.scope === 'categories' || item.scope === 'apartments'
            ? item.scope
            : 'all',
        categories: Array.isArray(item.categories)
          ? item.categories.filter(
              (c): c is OfferTargetCategory =>
                c === 'studio' || c === 'one-br' || c === 'two-br' || c === 'family'
            )
          : [],
        apartmentIds: Array.isArray(item.apartmentIds)
          ? item.apartmentIds.filter((a): a is string => typeof a === 'string')
          : [],
        applyInBooking: typeof item.applyInBooking === 'boolean' ? item.applyInBooking : true,
        showBadgeOnCards: typeof item.showBadgeOnCards === 'boolean' ? item.showBadgeOnCards : false,
        validFrom: typeof item.validFrom === 'string' ? item.validFrom : '',
        validTo: typeof item.validTo === 'string' ? item.validTo : '',
        minNights: Math.max(1, Number(item.minNights) || 1),
        used: Math.max(0, Number(item.used) || 0),
        limit: Math.max(0, Number(item.limit) || 0),
        active: typeof item.active === 'boolean' ? item.active : true,
      }));
  } catch {
    return DEFAULT_MANAGED_OFFERS;
  }
}

export function formatOfferDiscount(offer: ManagedOffer, isAr: boolean): string {
  if (offer.discountType === 'percent') {
    return `${offer.discountValue}%`;
  }
  return `${offer.discountValue} ${isAr ? 'ر.س' : 'SAR'}`;
}

export function calculateOfferDiscountAmount(offer: ManagedOffer, subtotal: number): number {
  if (subtotal <= 0 || offer.discountValue <= 0) return 0;
  if (offer.discountType === 'percent') {
    const pct = Math.min(100, Math.max(0, offer.discountValue));
    return Math.min(subtotal, Math.round((subtotal * pct) / 100));
  }
  return Math.min(subtotal, Math.round(offer.discountValue));
}

export function doesOfferMatchApartments(
  offer: ManagedOffer,
  apartments: Pick<ApartmentItem, 'id' | 'category'>[]
): boolean {
  if (apartments.length === 0) return false;
  if (offer.scope === 'all') return true;
  if (offer.scope === 'categories') {
    if (offer.categories.length === 0) return false;
    return apartments.some((apt) => offer.categories.includes(apt.category));
  }
  if (offer.scope === 'apartments') {
    if (offer.apartmentIds.length === 0) return false;
    return apartments.some((apt) => offer.apartmentIds.includes(apt.id));
  }
  return true;
}

export function validateOfferForBooking(
  offer: ManagedOffer,
  ctx: OfferValidationContext
): OfferValidationResult {
  if (!offer.active) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: 'هذا العرض أو الكود متوقف حالياً.',
      reasonEn: 'This offer or code is currently paused.',
    };
  }
  if (!offer.applyInBooking) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: 'هذا العرض غير مفعّل للتطبيق في صفحة الحجز.',
      reasonEn: 'This offer is not enabled for checkout.',
    };
  }
  if (offer.limit > 0 && offer.used >= offer.limit) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: 'تم استنفاد الحد الأقصى لاستخدام هذا الكود.',
      reasonEn: 'Usage limit reached for this code.',
    };
  }
  const refDate = ctx.checkInIso || new Date().toISOString().slice(0, 10);
  if (offer.validFrom && refDate < offer.validFrom) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: `يبدأ هذا العرض في ${offer.validFrom}.`,
      reasonEn: `This offer starts on ${offer.validFrom}.`,
    };
  }
  if (offer.validTo && refDate > offer.validTo) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: 'انتهت صلاحية هذا العرض أو الكود.',
      reasonEn: 'This offer or code has expired.',
    };
  }
  if (ctx.nights < offer.minNights) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: `الحد الأدنى للاستفادة هو ${offer.minNights} ليالٍ.`,
      reasonEn: `Minimum stay required is ${offer.minNights} nights.`,
    };
  }
  if (!doesOfferMatchApartments(offer, ctx.apartments)) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: 'هذا العرض غير مخصص للشقة أو الفئة المختارة.',
      reasonEn: 'This offer does not apply to the selected apartment.',
    };
  }
  const discountAmount = calculateOfferDiscountAmount(offer, ctx.subtotal);
  if (discountAmount <= 0) {
    return {
      ok: false,
      discountAmount: 0,
      reasonAr: 'لا يوجد خصم متاح لهذا الحجز.',
      reasonEn: 'No discount available for this booking.',
    };
  }
  return { ok: true, discountAmount };
}

export interface OffersContextValue {
  offers: ManagedOffer[];
  saveOffer: (offer: ManagedOffer) => void;
  deleteOffer: (id: string) => void;
  toggleOfferActive: (id: string) => void;
  recordOfferUsage: (id: string) => void;
  resetOffers: () => void;
  findCouponByCode: (rawCode: string) => ManagedOffer | null;
  findBestAutoOffer: (ctx: OfferValidationContext) => { offer: ManagedOffer; discountAmount: number } | null;
  getCardOfferForApartment: (apt: Pick<ApartmentItem, 'id' | 'category'>) => ManagedOffer | null;
}

const OffersContext = createContext<OffersContextValue | null>(null);

export function OffersProvider({ children }: { children: ReactNode }) {
  const [offers, setOffers] = useState<ManagedOffer[]>(() => loadInitialOffers());

  const persist = useCallback((next: ManagedOffer[]) => {
    setOffers(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, []);

  const saveOffer = useCallback(
    (offer: ManagedOffer) => {
      const normalized: ManagedOffer = {
        ...offer,
        code: offer.code.trim().toUpperCase(),
        discountValue: Math.max(0, Number(offer.discountValue) || 0),
        minNights: Math.max(1, Number(offer.minNights) || 1),
        limit: Math.max(0, Number(offer.limit) || 0),
        used: Math.max(0, Number(offer.used) || 0),
      };
      const exists = offers.some((o) => o.id === normalized.id);
      const next = exists
        ? offers.map((o) => (o.id === normalized.id ? normalized : o))
        : [normalized, ...offers];
      persist(next);
    },
    [offers, persist]
  );

  const deleteOffer = useCallback(
    (id: string) => {
      persist(offers.filter((o) => o.id !== id));
    },
    [offers, persist]
  );

  const toggleOfferActive = useCallback(
    (id: string) => {
      persist(offers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)));
    },
    [offers, persist]
  );

  const recordOfferUsage = useCallback(
    (id: string) => {
      persist(offers.map((o) => (o.id === id ? { ...o, used: o.used + 1 } : o)));
    },
    [offers, persist]
  );

  const resetOffers = useCallback(() => {
    setOffers(DEFAULT_MANAGED_OFFERS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const findCouponByCode = useCallback(
    (rawCode: string) => {
      const clean = rawCode.trim().toUpperCase();
      if (!clean) return null;
      return offers.find((o) => o.kind === 'coupon' && o.code.toUpperCase() === clean) ?? null;
    },
    [offers]
  );

  const findBestAutoOffer = useCallback(
    (ctx: OfferValidationContext) => {
      let best: { offer: ManagedOffer; discountAmount: number } | null = null;
      for (const offer of offers) {
        if (offer.kind !== 'offer') continue;
        const res = validateOfferForBooking(offer, ctx);
        if (res.ok && (!best || res.discountAmount > best.discountAmount)) {
          best = { offer, discountAmount: res.discountAmount };
        }
      }
      return best;
    },
    [offers]
  );

  const getCardOfferForApartment = useCallback(
    (apt: Pick<ApartmentItem, 'id' | 'category'>) => {
      const todayIso = new Date().toISOString().slice(0, 10);
      for (const offer of offers) {
        if (!offer.active || !offer.showBadgeOnCards) continue;
        if (offer.limit > 0 && offer.used >= offer.limit) continue;
        if (offer.validTo && todayIso > offer.validTo) continue;
        if (doesOfferMatchApartments(offer, [apt])) {
          return offer;
        }
      }
      return null;
    },
    [offers]
  );

  const value = useMemo<OffersContextValue>(
    () => ({
      offers,
      saveOffer,
      deleteOffer,
      toggleOfferActive,
      recordOfferUsage,
      resetOffers,
      findCouponByCode,
      findBestAutoOffer,
      getCardOfferForApartment,
    }),
    [
      offers,
      saveOffer,
      deleteOffer,
      toggleOfferActive,
      recordOfferUsage,
      resetOffers,
      findCouponByCode,
      findBestAutoOffer,
      getCardOfferForApartment,
    ]
  );

  return <OffersContext.Provider value={value}>{children}</OffersContext.Provider>;
}

export function useOffers(): OffersContextValue {
  const ctx = useContext(OffersContext);
  if (!ctx) {
    return {
      offers: DEFAULT_MANAGED_OFFERS,
      saveOffer: () => {},
      deleteOffer: () => {},
      toggleOfferActive: () => {},
      recordOfferUsage: () => {},
      resetOffers: () => {},
      findCouponByCode: () => null,
      findBestAutoOffer: () => null,
      getCardOfferForApartment: () => null,
    };
  }
  return ctx;
}
