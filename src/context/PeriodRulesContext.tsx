import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type RuleScopeType = 'all' | 'category' | 'apartments';

export interface ApartmentClosureRule {
  id: string;
  label: string;
  scope: RuleScopeType;
  categoryId?: string;
  apartmentNumbers: number[];
  fromDate: string; // YYYY-MM-DD (inclusive)
  toDate: string;   // YYYY-MM-DD (inclusive)
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PeriodPriceRule {
  id: string;
  label: string;
  scope: RuleScopeType;
  categoryId?: string;
  apartmentNumbers: number[];
  fromDate: string; // YYYY-MM-DD (inclusive)
  toDate: string;   // YYYY-MM-DD (inclusive)
  nightlyRate: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY_CLOSURES = 'bram_period_closures_v1';
const STORAGE_KEY_PRICES = 'bram_period_prices_v1';

export function todayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function inclusiveDaysBetween(fromIso: string, toIso: string): number {
  if (!fromIso || !toIso || toIso < fromIso) return 0;
  const start = new Date(`${fromIso}T00:00:00`).getTime();
  const end = new Date(`${toIso}T00:00:00`).getTime();
  return Math.max(1, Math.round((end - start) / 86_400_000) + 1);
}

export function doesRuleMatchApartment(
  rule: { scope: RuleScopeType; categoryId?: string; apartmentNumbers: number[] },
  aptNumber: number,
  aptCategory: string
): boolean {
  if (rule.scope === 'all') return true;
  if (rule.scope === 'category') {
    return Boolean(rule.categoryId && rule.categoryId === aptCategory);
  }
  return rule.apartmentNumbers.includes(aptNumber);
}

function isValidIso(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function loadClosures(): ApartmentClosureRule[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CLOSURES);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => {
        const scope: RuleScopeType =
          item.scope === 'all' || item.scope === 'category' || item.scope === 'apartments'
            ? item.scope
            : 'apartments';
        const fromDate = isValidIso(item.fromDate) ? item.fromDate : todayLocalIso();
        const toDate = isValidIso(item.toDate) && item.toDate >= fromDate ? item.toDate : fromDate;
        const aptNums = Array.isArray(item.apartmentNumbers)
          ? item.apartmentNumbers.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
          : [];
        const stamp = typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString();
        return {
          id: typeof item.id === 'string' && item.id ? item.id : `cl-${Math.random().toString(36).slice(2, 8)}`,
          label: typeof item.label === 'string' ? item.label : '',
          scope,
          categoryId: typeof item.categoryId === 'string' ? item.categoryId : undefined,
          apartmentNumbers: aptNums,
          fromDate,
          toDate,
          enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : stamp,
          updatedAt: stamp,
        };
      });
  } catch {
    return [];
  }
}

function loadPriceRules(): PeriodPriceRule[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PRICES);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => {
        const scope: RuleScopeType =
          item.scope === 'all' || item.scope === 'category' || item.scope === 'apartments'
            ? item.scope
            : 'apartments';
        const fromDate = isValidIso(item.fromDate) ? item.fromDate : todayLocalIso();
        const toDate = isValidIso(item.toDate) && item.toDate >= fromDate ? item.toDate : fromDate;
        const aptNums = Array.isArray(item.apartmentNumbers)
          ? item.apartmentNumbers.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
          : [];
        const rate = typeof item.nightlyRate === 'number' && item.nightlyRate > 0 ? Math.round(item.nightlyRate) : 100;
        const stamp = typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString();
        return {
          id: typeof item.id === 'string' && item.id ? item.id : `pr-${Math.random().toString(36).slice(2, 8)}`,
          label: typeof item.label === 'string' ? item.label : '',
          scope,
          categoryId: typeof item.categoryId === 'string' ? item.categoryId : undefined,
          apartmentNumbers: aptNums,
          fromDate,
          toDate,
          nightlyRate: rate,
          enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : stamp,
          updatedAt: stamp,
        };
      });
  } catch {
    return [];
  }
}

export interface StayPricingBreakdown {
  subtotal: number;
  baseSubtotal: number;
  nights: number;
  overriddenNightsCount: number;
  appliedLabels: string[];
  avgNightlyTotal: number;
}

export interface PeriodRulesContextValue {
  closures: ApartmentClosureRule[];
  priceRules: PeriodPriceRule[];
  saveClosure: (rule: Omit<ApartmentClosureRule, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => ApartmentClosureRule;
  deleteClosure: (id: string) => void;
  toggleClosure: (id: string) => void;
  savePriceRule: (rule: Omit<PeriodPriceRule, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => PeriodPriceRule;
  deletePriceRule: (id: string) => void;
  togglePriceRule: (id: string) => void;
  getClosureForApartmentDate: (aptNumber: number, aptCategory: string, dateIso: string) => ApartmentClosureRule | null;
  getClosuresOnDate: (dateIso: string) => ApartmentClosureRule[];
  isApartmentClosedOnDate: (aptNumber: number, aptCategory: string, dateIso: string) => boolean;
  hasClosureInRange: (aptNumber: number, aptCategory: string, checkInIso: string, checkOutIso: string) => boolean;
  getNightlyPriceRule: (aptNumber: number, aptCategory: string, dateIso: string) => PeriodPriceRule | null;
  getEffectiveNightlyRate: (aptNumber: number, aptCategory: string, baseRate: number, dateIso: string) => number;
  calculateStayPricing: (
    apartments: { number: number; category: string; nightlyPrice: number }[],
    checkInIso: string | null,
    checkOutIso: string | null
  ) => StayPricingBreakdown;
}

const PeriodRulesContext = createContext<PeriodRulesContextValue | null>(null);

export function PeriodRulesProvider({ children }: { children: ReactNode }) {
  const [closures, setClosures] = useState<ApartmentClosureRule[]>(() => loadClosures());
  const [priceRules, setPriceRules] = useState<PeriodPriceRule[]>(() => loadPriceRules());

  const persistClosures = useCallback((next: ApartmentClosureRule[]) => {
    setClosures(next);
    try {
      window.localStorage.setItem(STORAGE_KEY_CLOSURES, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const persistPriceRules = useCallback((next: PeriodPriceRule[]) => {
    setPriceRules(next);
    try {
      window.localStorage.setItem(STORAGE_KEY_PRICES, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const saveClosure = useCallback<PeriodRulesContextValue['saveClosure']>(
    (input) => {
      const now = new Date().toISOString();
      const existing = input.id ? closures.find((c) => c.id === input.id) : undefined;
      const saved: ApartmentClosureRule = {
        id: existing?.id ?? `cl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        label: input.label.trim(),
        scope: input.scope,
        categoryId: input.scope === 'category' ? input.categoryId : undefined,
        apartmentNumbers: input.scope === 'apartments' ? Array.from(new Set(input.apartmentNumbers)).sort((a, b) => a - b) : [],
        fromDate: input.fromDate,
        toDate: input.toDate >= input.fromDate ? input.toDate : input.fromDate,
        enabled: input.enabled,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      const next = existing
        ? closures.map((c) => (c.id === saved.id ? saved : c))
        : [saved, ...closures];
      persistClosures(next);
      return saved;
    },
    [closures, persistClosures]
  );

  const deleteClosure = useCallback(
    (id: string) => {
      persistClosures(closures.filter((c) => c.id !== id));
    },
    [closures, persistClosures]
  );

  const toggleClosure = useCallback(
    (id: string) => {
      persistClosures(
        closures.map((c) =>
          c.id === id ? { ...c, enabled: !c.enabled, updatedAt: new Date().toISOString() } : c
        )
      );
    },
    [closures, persistClosures]
  );

  const savePriceRule = useCallback<PeriodRulesContextValue['savePriceRule']>(
    (input) => {
      const now = new Date().toISOString();
      const existing = input.id ? priceRules.find((p) => p.id === input.id) : undefined;
      const saved: PeriodPriceRule = {
        id: existing?.id ?? `pr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        label: input.label.trim(),
        scope: input.scope,
        categoryId: input.scope === 'category' ? input.categoryId : undefined,
        apartmentNumbers: input.scope === 'apartments' ? Array.from(new Set(input.apartmentNumbers)).sort((a, b) => a - b) : [],
        fromDate: input.fromDate,
        toDate: input.toDate >= input.fromDate ? input.toDate : input.fromDate,
        nightlyRate: Math.max(1, Math.round(input.nightlyRate)),
        enabled: input.enabled,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      const next = existing
        ? priceRules.map((p) => (p.id === saved.id ? saved : p))
        : [saved, ...priceRules];
      persistPriceRules(next);
      return saved;
    },
    [priceRules, persistPriceRules]
  );

  const deletePriceRule = useCallback(
    (id: string) => {
      persistPriceRules(priceRules.filter((p) => p.id !== id));
    },
    [priceRules, persistPriceRules]
  );

  const togglePriceRule = useCallback(
    (id: string) => {
      persistPriceRules(
        priceRules.map((p) =>
          p.id === id ? { ...p, enabled: !p.enabled, updatedAt: new Date().toISOString() } : p
        )
      );
    },
    [priceRules, persistPriceRules]
  );

  // Most recently updated active rules take precedence
  const sortedActiveClosures = useMemo(
    () =>
      closures
        .filter((c) => c.enabled)
        .slice()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [closures]
  );

  const sortedActivePriceRules = useMemo(
    () =>
      priceRules
        .filter((p) => p.enabled)
        .slice()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [priceRules]
  );

  const getClosureForApartmentDate = useCallback(
    (aptNumber: number, aptCategory: string, dateIso: string): ApartmentClosureRule | null => {
      for (const rule of sortedActiveClosures) {
        if (dateIso >= rule.fromDate && dateIso <= rule.toDate) {
          if (doesRuleMatchApartment(rule, aptNumber, aptCategory)) {
            return rule;
          }
        }
      }
      return null;
    },
    [sortedActiveClosures]
  );

  const getClosuresOnDate = useCallback(
    (dateIso: string): ApartmentClosureRule[] =>
      sortedActiveClosures.filter((rule) => dateIso >= rule.fromDate && dateIso <= rule.toDate),
    [sortedActiveClosures]
  );

  const isApartmentClosedOnDate = useCallback(
    (aptNumber: number, aptCategory: string, dateIso: string): boolean =>
      Boolean(getClosureForApartmentDate(aptNumber, aptCategory, dateIso)),
    [getClosureForApartmentDate]
  );

  const hasClosureInRange = useCallback(
    (aptNumber: number, aptCategory: string, checkInIso: string, checkOutIso: string): boolean => {
      if (!checkInIso || !checkOutIso || checkOutIso <= checkInIso) return false;
      let cursor = checkInIso;
      let guard = 0;
      while (cursor < checkOutIso && guard < 366) {
        if (isApartmentClosedOnDate(aptNumber, aptCategory, cursor)) {
          return true;
        }
        cursor = addDaysToIso(cursor, 1);
        guard += 1;
      }
      return false;
    },
    [isApartmentClosedOnDate]
  );

  const getNightlyPriceRule = useCallback(
    (aptNumber: number, aptCategory: string, dateIso: string): PeriodPriceRule | null => {
      for (const rule of sortedActivePriceRules) {
        if (dateIso >= rule.fromDate && dateIso <= rule.toDate) {
          if (doesRuleMatchApartment(rule, aptNumber, aptCategory)) {
            return rule;
          }
        }
      }
      return null;
    },
    [sortedActivePriceRules]
  );

  const getEffectiveNightlyRate = useCallback(
    (aptNumber: number, aptCategory: string, baseRate: number, dateIso: string): number => {
      const rule = getNightlyPriceRule(aptNumber, aptCategory, dateIso);
      return rule ? rule.nightlyRate : baseRate;
    },
    [getNightlyPriceRule]
  );

  const calculateStayPricing = useCallback(
    (
      apartments: { number: number; category: string; nightlyPrice: number }[],
      checkInIso: string | null,
      checkOutIso: string | null
    ): StayPricingBreakdown => {
      if (apartments.length === 0 || !checkInIso || !checkOutIso || checkOutIso <= checkInIso) {
        const base = apartments.reduce((sum, a) => sum + a.nightlyPrice, 0);
        return {
          subtotal: 0,
          baseSubtotal: 0,
          nights: 0,
          overriddenNightsCount: 0,
          appliedLabels: [],
          avgNightlyTotal: base,
        };
      }

      let subtotal = 0;
      let baseSubtotal = 0;
      let nights = 0;
      let overriddenNightsCount = 0;
      const labelsSet = new Set<string>();

      let cursor = checkInIso;
      while (cursor < checkOutIso && nights < 366) {
        let nightHadOverride = false;
        for (const apt of apartments) {
          baseSubtotal += apt.nightlyPrice;
          const rule = getNightlyPriceRule(apt.number, apt.category, cursor);
          if (rule) {
            subtotal += rule.nightlyRate;
            nightHadOverride = true;
            if (rule.label) labelsSet.add(rule.label);
          } else {
            subtotal += apt.nightlyPrice;
          }
        }
        if (nightHadOverride) overriddenNightsCount += 1;
        nights += 1;
        cursor = addDaysToIso(cursor, 1);
      }

      return {
        subtotal,
        baseSubtotal,
        nights,
        overriddenNightsCount,
        appliedLabels: Array.from(labelsSet),
        avgNightlyTotal: nights > 0 ? Math.round(subtotal / nights) : 0,
      };
    },
    [getNightlyPriceRule]
  );

  const value = useMemo<PeriodRulesContextValue>(
    () => ({
      closures,
      priceRules,
      saveClosure,
      deleteClosure,
      toggleClosure,
      savePriceRule,
      deletePriceRule,
      togglePriceRule,
      getClosureForApartmentDate,
      getClosuresOnDate,
      isApartmentClosedOnDate,
      hasClosureInRange,
      getNightlyPriceRule,
      getEffectiveNightlyRate,
      calculateStayPricing,
    }),
    [
      closures,
      priceRules,
      saveClosure,
      deleteClosure,
      toggleClosure,
      savePriceRule,
      deletePriceRule,
      togglePriceRule,
      getClosureForApartmentDate,
      getClosuresOnDate,
      isApartmentClosedOnDate,
      hasClosureInRange,
      getNightlyPriceRule,
      getEffectiveNightlyRate,
      calculateStayPricing,
    ]
  );

  return <PeriodRulesContext.Provider value={value}>{children}</PeriodRulesContext.Provider>;
}

export function usePeriodRules(): PeriodRulesContextValue {
  const ctx = useContext(PeriodRulesContext);
  if (!ctx) {
    return {
      closures: [],
      priceRules: [],
      saveClosure: (input) => ({
        id: 'noop',
        label: input.label,
        scope: input.scope,
        categoryId: input.categoryId,
        apartmentNumbers: input.apartmentNumbers,
        fromDate: input.fromDate,
        toDate: input.toDate,
        enabled: input.enabled,
        createdAt: '',
        updatedAt: '',
      }),
      deleteClosure: () => {},
      toggleClosure: () => {},
      savePriceRule: (input) => ({
        id: 'noop',
        label: input.label,
        scope: input.scope,
        categoryId: input.categoryId,
        apartmentNumbers: input.apartmentNumbers,
        fromDate: input.fromDate,
        toDate: input.toDate,
        nightlyRate: input.nightlyRate,
        enabled: input.enabled,
        createdAt: '',
        updatedAt: '',
      }),
      deletePriceRule: () => {},
      togglePriceRule: () => {},
      getClosureForApartmentDate: () => null,
      getClosuresOnDate: () => [],
      isApartmentClosedOnDate: () => false,
      hasClosureInRange: () => false,
      getNightlyPriceRule: () => null,
      getEffectiveNightlyRate: (_n, _c, base) => base,
      calculateStayPricing: (apts, checkIn, checkOut) => {
        const base = apts.reduce((s, a) => s + a.nightlyPrice, 0);
        if (!checkIn || !checkOut || checkOut <= checkIn) {
          return {
            subtotal: 0,
            baseSubtotal: 0,
            nights: 0,
            overriddenNightsCount: 0,
            appliedLabels: [],
            avgNightlyTotal: base,
          };
        }
        const nights = Math.max(
          0,
          Math.round(
            (new Date(`${checkOut}T00:00:00`).getTime() -
              new Date(`${checkIn}T00:00:00`).getTime()) /
              86_400_000
          )
        );
        return {
          subtotal: base * nights,
          baseSubtotal: base * nights,
          nights,
          overriddenNightsCount: 0,
          appliedLabels: [],
          avgNightlyTotal: base,
        };
      },
    };
  }
  return ctx;
}
