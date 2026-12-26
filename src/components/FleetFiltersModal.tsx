import { useEffect, useState } from 'react';
import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { CarCategory, CarItem, CarsLang, CarSortKey } from '../data/carsContent';

export interface FleetFilterState {
  category: CarCategory;
  brands: string[];
  minPrice: number;
  maxPrice: number;
  seats: 'all' | 5 | 7;
  fuel: string; // 'all' or value
  transmission: string; // 'all' or value
  drive: 'all' | 'fwd' | 'rwd' | 'awd';
  year: 'all' | 2025 | 2026;
  availableOnly: boolean;
  sortBy: CarSortKey;
}

export const FLEET_PRICE_MIN = 0;
export const FLEET_PRICE_MAX = 1000;

export const DEFAULT_FLEET_FILTERS: FleetFilterState = {
  category: 'all',
  brands: [],
  minPrice: FLEET_PRICE_MIN,
  maxPrice: FLEET_PRICE_MAX,
  seats: 'all',
  fuel: 'all',
  transmission: 'all',
  drive: 'all',
  year: 'all',
  availableOnly: false,
  sortBy: 'featured',
};

export function countActiveFleetFilters(f: FleetFilterState): number {
  let n = 0;
  if (f.category !== 'all') n += 1;
  if (f.brands.length > 0) n += 1;
  if (f.minPrice > FLEET_PRICE_MIN || f.maxPrice < FLEET_PRICE_MAX) n += 1;
  if (f.seats !== 'all') n += 1;
  if (f.fuel !== 'all') n += 1;
  if (f.transmission !== 'all') n += 1;
  if (f.drive !== 'all') n += 1;
  if (f.year !== 'all') n += 1;
  if (f.availableOnly) n += 1;
  if (f.sortBy !== 'featured') n += 1;
  return n;
}

function matchesDrive(carDrive: string, filterDrive: FleetFilterState['drive']): boolean {
  if (filterDrive === 'all') return true;
  const d = carDrive.toLowerCase();
  if (filterDrive === 'fwd') return d.includes('أمامي') || d.includes('fwd');
  if (filterDrive === 'rwd') return d.includes('خلفي') || d.includes('rwd');
  return d.includes('رباعي') || d.includes('awd') || d.includes('4wd');
}

export function filterAndSortCars(
  cars: CarItem[],
  f: FleetFilterState,
  searchQuery = ''
): CarItem[] {
  const q = searchQuery.trim().toLowerCase();
  const filtered = cars.filter((car) => {
    if (f.category !== 'all' && car.category !== f.category) return false;
    if (f.brands.length > 0 && !f.brands.includes(car.brand)) return false;
    if (car.dailyPrice < f.minPrice || car.dailyPrice > f.maxPrice) return false;
    if (f.seats !== 'all' && car.seats !== f.seats) return false;
    if (f.fuel !== 'all' && car.fuel !== f.fuel) return false;
    if (f.transmission !== 'all' && car.transmission !== f.transmission) return false;
    if (!matchesDrive(car.drive, f.drive)) return false;
    if (f.year !== 'all' && car.year !== f.year) return false;
    if (f.availableOnly && !car.available) return false;
    if (q) {
      const hay = `${car.name} ${car.brand} ${car.trim} ${car.categoryLabel} ${car.color} ${car.year} ${car.fuel} ${car.transmission}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (f.sortBy === 'price-asc') {
    sorted.sort((a, b) => a.dailyPrice - b.dailyPrice);
  } else if (f.sortBy === 'price-desc') {
    sorted.sort((a, b) => b.dailyPrice - a.dailyPrice);
  } else if (f.sortBy === 'year-desc') {
    sorted.sort((a, b) => b.year - a.year || a.featuredRank - b.featuredRank);
  } else {
    sorted.sort((a, b) => a.featuredRank - b.featuredRank);
  }
  return sorted;
}

export interface FleetFiltersModalProps {
  isOpen: boolean;
  lang: CarsLang;
  cars: CarItem[];
  categories: { id: CarCategory; label: string }[];
  value: FleetFilterState;
  onApply: (next: FleetFilterState) => void;
  onClose: () => void;
}

export function FleetFiltersModal({
  isOpen,
  lang,
  cars,
  categories,
  value,
  onApply,
  onClose,
}: FleetFiltersModalProps) {
  const isArabic = lang === 'ar';
  const currency = isArabic ? 'ر.س' : 'SAR';

  const [draft, setDraft] = useState<FleetFilterState>(value);

  useEffect(() => {
    if (isOpen) {
      setDraft(value);
    }
  }, [isOpen, value]);

  if (!isOpen) return null;

  const uniqueBrands = Array.from(new Set(cars.map((c) => c.brand)));
  const uniqueFuels = Array.from(new Set(cars.map((c) => c.fuel)));
  const uniqueTransmissions = Array.from(new Set(cars.map((c) => c.transmission)));

  const matchedCount = filterAndSortCars(cars, draft).length;

  function toggleBrand(brand: string) {
    setDraft((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((b) => b !== brand)
        : [...prev.brands, brand],
    }));
  }

  function handleClear() {
    setDraft(DEFAULT_FLEET_FILTERS);
  }

  function handleApply() {
    onApply(draft);
    onClose();
  }

  const copy = isArabic
    ? {
        title: 'تخصيص وفلاتر السيارات',
        subtitle: 'اختر الفئة، الشركة، نطاق السعر، والمواصفات لتظهر لك السيارات الأنسب بدقة.',
        matched: (n: number) =>
          n === 0 ? 'لا توجد سيارات مطابقة حالياً' : n === 1 ? 'سيارة واحدة مطابقة' : n === 2 ? 'سيارتان مطابقتان' : `${n} سيارات مطابقة`,
        category: 'فئة السيارة',
        brand: 'الشركة / الماركة',
        allBrands: 'جميع الشركات',
        priceRange: 'السعر اليومي',
        from: 'من',
        to: 'إلى',
        seats: 'عدد المقاعد',
        allSeats: 'الكل',
        seatsOption: (n: number) => `${n} مقاعد`,
        fuel: 'نوع الوقود',
        transmission: 'ناقل الحركة',
        drive: 'نظام الدفع',
        driveOptions: [
          { id: 'all' as const, label: 'الكل' },
          { id: 'fwd' as const, label: 'دفع أمامي' },
          { id: 'rwd' as const, label: 'دفع خلفي' },
          { id: 'awd' as const, label: 'دفع رباعي' },
        ],
        year: 'سنة الموديل',
        allLabel: 'الكل',
        availability: 'حالة التوافر',
        availableAll: 'كل السيارات',
        availableOnly: 'المتاحة للحجز فقط',
        sortBy: 'ترتيب النتائج',
        sortOptions: [
          { id: 'featured' as CarSortKey, label: 'الأكثر طلباً' },
          { id: 'price-asc' as CarSortKey, label: 'السعر: من الأقل' },
          { id: 'price-desc' as CarSortKey, label: 'السعر: من الأعلى' },
          { id: 'year-desc' as CarSortKey, label: 'الأحدث موديلاً' },
        ],
        clearBtn: 'مسح',
        applyBtn: 'تطبيق',
      }
    : {
        title: 'Customize & Filter Vehicles',
        subtitle: 'Filter by class, brand, daily budget, and specifications to refine your results.',
        matched: (n: number) =>
          n === 0 ? 'No matching vehicles' : n === 1 ? '1 matching vehicle' : `${n} matching vehicles`,
        category: 'Vehicle Class',
        brand: 'Brand / Make',
        allBrands: 'All Brands',
        priceRange: 'Daily Rate',
        from: 'Min',
        to: 'Max',
        seats: 'Seating Capacity',
        allSeats: 'All',
        seatsOption: (n: number) => `${n} seats`,
        fuel: 'Fuel Type',
        transmission: 'Transmission',
        drive: 'Drivetrain',
        driveOptions: [
          { id: 'all' as const, label: 'All' },
          { id: 'fwd' as const, label: 'FWD' },
          { id: 'rwd' as const, label: 'RWD' },
          { id: 'awd' as const, label: 'AWD / 4WD' },
        ],
        year: 'Model Year',
        allLabel: 'All',
        availability: 'Availability',
        availableAll: 'All vehicles',
        availableOnly: 'Available now only',
        sortBy: 'Sort Results',
        sortOptions: [
          { id: 'featured' as CarSortKey, label: 'Most Popular' },
          { id: 'price-asc' as CarSortKey, label: 'Price: Low to High' },
          { id: 'price-desc' as CarSortKey, label: 'Price: High to Low' },
          { id: 'year-desc' as CarSortKey, label: 'Newest Model' },
        ],
        clearBtn: 'Clear',
        applyBtn: 'Apply',
      };

  const chipClass = (active: boolean) =>
    `inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-3.5 py-1.5 text-[13px] font-bold transition-colors duration-150 ${
      active
        ? 'border-[#4B8A00] bg-[#6EC704] text-[#012B53]'
        : 'border-[#DCE4EF] bg-[#F5F7FA] text-[#012B53] hover:border-[#012B53]/55 hover:bg-white'
    }`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="alsadara-filters-title"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-[#012B53]/68 p-5 backdrop-blur-sm sm:p-8"
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Floating centered panel — intentionally NO X button (only Apply & Clear at bottom) */}
      <div className="flex max-h-[86dvh] w-full max-w-[780px] flex-col overflow-hidden rounded-[24px] border border-[#DCE4EF] bg-white shadow-[0_32px_72px_-18px_rgba(1,43,83,0.52)]">
        {/* Clean Header without X */}
        <div className="shrink-0 border-b border-[#EDF2F7] bg-[#F8FAFF] px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#012B53] text-white">
                <SlidersHorizontal className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2
                  id="alsadara-filters-title"
                  className="text-[18px] font-extrabold text-[#012B53] sm:text-[20px]"
                >
                  {copy.title}
                </h2>
                <p className="text-[12px] font-medium text-[#182230]/65 sm:text-[13px]">
                  {copy.subtitle}
                </p>
              </div>
            </div>
            <span className="text-[12.5px] font-extrabold tabular-nums text-[#4B8A00]">
              {copy.matched(matchedCount)}
            </span>
          </div>
        </div>

        {/* Scrollable Filter Sections */}
        <div className="alsadara-modal-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {/* 1. Category */}
          <div>
            <p className="mb-2.5 text-[13.5px] font-extrabold text-[#012B53]">{copy.category}</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, category: cat.id }))}
                  className={chipClass(draft.category === cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Brand / Make */}
          <div className="border-t border-[#EDF2F7] pt-5">
            <p className="mb-2.5 text-[13.5px] font-extrabold text-[#012B53]">{copy.brand}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, brands: [] }))}
                className={chipClass(draft.brands.length === 0)}
              >
                {copy.allBrands}
              </button>
              {uniqueBrands.map((brand) => {
                const active = draft.brands.includes(brand);
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => toggleBrand(brand)}
                    className={chipClass(active)}
                  >
                    {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.8} />}
                    <span>{brand}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Daily Price Range */}
          <div className="border-t border-[#EDF2F7] pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13.5px] font-extrabold text-[#012B53]">{copy.priceRange}</p>
              <span dir="ltr" className="text-[13px] font-extrabold tabular-nums text-[#4B8A00]">
                {draft.minPrice} – {draft.maxPrice} {currency}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 rounded-xl bg-[#F5F7FA] p-3">
                <span className="text-[11.5px] font-bold text-[#012B53]/70">{copy.from}</span>
                <input
                  type="range"
                  min={FLEET_PRICE_MIN}
                  max={FLEET_PRICE_MAX - 50}
                  step={25}
                  value={draft.minPrice}
                  onChange={(e) => {
                    const nextMin = Number(e.target.value);
                    setDraft((p) => ({
                      ...p,
                      minPrice: nextMin,
                      maxPrice: Math.max(p.maxPrice, nextMin + 50),
                    }));
                  }}
                  className="w-full accent-[#012B53]"
                />
                <span dir="ltr" className="text-[12.5px] font-extrabold tabular-nums text-[#012B53]">
                  {draft.minPrice} {currency}
                </span>
              </label>

              <label className="flex flex-col gap-1.5 rounded-xl bg-[#F5F7FA] p-3">
                <span className="text-[11.5px] font-bold text-[#012B53]/70">{copy.to}</span>
                <input
                  type="range"
                  min={FLEET_PRICE_MIN + 50}
                  max={FLEET_PRICE_MAX}
                  step={25}
                  value={draft.maxPrice}
                  onChange={(e) => {
                    const nextMax = Number(e.target.value);
                    setDraft((p) => ({
                      ...p,
                      maxPrice: nextMax,
                      minPrice: Math.min(p.minPrice, nextMax - 50),
                    }));
                  }}
                  className="w-full accent-[#6EC704]"
                />
                <span dir="ltr" className="text-[12.5px] font-extrabold tabular-nums text-[#012B53]">
                  {draft.maxPrice} {currency}
                </span>
              </label>
            </div>
          </div>

          {/* 4. Specs Row: Seats, Fuel, Transmission */}
          <div className="grid grid-cols-1 gap-5 border-t border-[#EDF2F7] pt-5 sm:grid-cols-3">
            <div>
              <p className="mb-2 text-[13px] font-extrabold text-[#012B53]">{copy.seats}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, seats: 'all' }))}
                  className={chipClass(draft.seats === 'all')}
                >
                  {copy.allSeats}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, seats: 5 }))}
                  className={chipClass(draft.seats === 5)}
                >
                  {copy.seatsOption(5)}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, seats: 7 }))}
                  className={chipClass(draft.seats === 7)}
                >
                  {copy.seatsOption(7)}
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-extrabold text-[#012B53]">{copy.fuel}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, fuel: 'all' }))}
                  className={chipClass(draft.fuel === 'all')}
                >
                  {copy.allLabel}
                </button>
                {uniqueFuels.map((fuel) => (
                  <button
                    key={fuel}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, fuel }))}
                    className={chipClass(draft.fuel === fuel)}
                  >
                    {fuel}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-extrabold text-[#012B53]">{copy.transmission}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, transmission: 'all' }))}
                  className={chipClass(draft.transmission === 'all')}
                >
                  {copy.allLabel}
                </button>
                {uniqueTransmissions.map((tr) => (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, transmission: tr }))}
                    className={chipClass(draft.transmission === tr)}
                  >
                    {tr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Drivetrain & Model Year */}
          <div className="grid grid-cols-1 gap-5 border-t border-[#EDF2F7] pt-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[13px] font-extrabold text-[#012B53]">{copy.drive}</p>
              <div className="flex flex-wrap gap-2">
                {copy.driveOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, drive: opt.id }))}
                    className={chipClass(draft.drive === opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-extrabold text-[#012B53]">{copy.year}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, year: 'all' }))}
                  className={chipClass(draft.year === 'all')}
                >
                  {copy.allLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, year: 2026 }))}
                  className={chipClass(draft.year === 2026)}
                >
                  2026
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, year: 2025 }))}
                  className={chipClass(draft.year === 2025)}
                >
                  2025
                </button>
              </div>
            </div>
          </div>

          {/* 6. Availability & Sort */}
          <div className="grid grid-cols-1 gap-5 border-t border-[#EDF2F7] pt-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[13px] font-extrabold text-[#012B53]">{copy.availability}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, availableOnly: false }))}
                  className={chipClass(!draft.availableOnly)}
                >
                  {copy.availableAll}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, availableOnly: true }))}
                  className={chipClass(draft.availableOnly)}
                >
                  {copy.availableOnly}
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-extrabold text-[#012B53]">{copy.sortBy}</p>
              <select
                value={draft.sortBy}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, sortBy: e.target.value as CarSortKey }))
                }
                className="h-[42px] w-full rounded-xl border-2 border-[#DCE4EF] bg-[#F5F7FA] px-3.5 text-[13.5px] font-bold text-[#012B53] focus:border-[#012B53] focus:bg-white focus:outline-none"
              >
                {copy.sortOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Sticky Footer — ONLY Clear & Apply buttons (NO X anywhere!) */}
        <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-[#DCE4EF] bg-[#F8FAFF] px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#012B53] bg-white px-5 text-[14.5px] font-bold text-[#012B53] transition-colors hover:bg-[#012B53] hover:text-white active:scale-[0.985]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={2.4} />
            <span>{copy.clearBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#4B8A00] bg-[#6EC704] px-5 text-[15px] font-bold text-[#012B53] transition-colors hover:bg-[#62B303] active:scale-[0.985]"
          >
            <Check className="h-4 w-4 shrink-0" strokeWidth={2.8} />
            <span>{copy.applyBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default FleetFiltersModal;
