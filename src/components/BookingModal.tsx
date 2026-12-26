import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { CARS_CONTENT, type CarCategory, type CarItem } from '../data/carsContent';
import { BOOKING_CONTENT, type BookingLang } from '../data/bookingContent';
import {
  countActiveFleetFilters,
  DEFAULT_FLEET_FILTERS,
  filterAndSortCars,
  FleetFiltersModal,
  type FleetFilterState,
} from './FleetFiltersModal';

export interface AppliedOfferPayload {
  id: string;
  title: string;
  carName: string;
  badge: string;
  discountPercent: number;
  discountedPrice: string;
  originalPrice?: string;
  priceUnit: string;
  image: string;
  category: 'daily' | 'weekly' | 'monthly' | 'special';
}

export interface BookingPresetPayload {
  branch?: 'al-rehab' | 'palestine-st';
  pickupDate?: string;
  returnDate?: string;
  category?: CarCategory;
  offer?: AppliedOfferPayload | null;
}

export interface BookingModalProps {
  isOpen: boolean;
  lang: BookingLang;
  preset?: BookingPresetPayload | null;
  onClose: () => void;
  onActionNotice: (message: string) => void;
}

/** Crisp custom geometric emblem & wordmark styled after Al Rajhi Bank identity */
function AlRajhiLogo({ light = false }: { light?: boolean }) {
  const primary = light ? '#FFFFFF' : '#002D72';
  const accent = light ? '#7DA8FF' : '#2563EB';
  return (
    <span className="inline-flex items-center gap-2.5 select-none" dir="ltr">
      <svg
        viewBox="0 0 40 40"
        className="h-9 w-9 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          fill={light ? 'rgba(255,255,255,0.14)' : '#EEF3FC'}
          stroke={light ? 'rgba(255,255,255,0.35)' : '#C7D6F2'}
          strokeWidth="1.5"
        />
        <path
          d="M11 26.5C13.5 21 17.5 14 23 11.5C25.6 10.3 28.4 10.4 30 11.8C26.5 12.2 22.8 14.8 19.6 20.2C18.2 22.6 17.1 24.8 16.3 26.5H11Z"
          fill={primary}
        />
        <path
          d="M17.5 26.5C19.6 22.8 22.6 17.8 27 15.8C28.1 15.3 29.2 15.2 30.2 15.4C27.2 17 24.5 20.2 22.4 24.2L21.2 26.5H17.5Z"
          fill={accent}
        />
      </svg>
      <span className="flex flex-col leading-tight">
        <span
          className="text-[15px] font-extrabold tracking-tight"
          style={{ color: primary }}
        >
          alrajhi bank
        </span>
        <span
          className="text-[12px] font-bold"
          style={{ color: light ? 'rgba(255,255,255,0.85)' : '#33538E' }}
        >
          مصرف الراجحي
        </span>
      </span>
    </span>
  );
}

function getTodayIso(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

function addDaysIso(baseDate: string, days: number): string {
  const d = new Date(`${baseDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return baseDate;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function diffDays(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

function formatPrice(val: number): string {
  return val.toLocaleString('en-US');
}

function calcTieredBase(car: CarItem, totalDays: number) {
  const safeDays = Math.max(1, totalDays);
  const months = Math.floor(safeDays / 30);
  const rem = safeDays % 30;
  const weeks = Math.floor(rem / 7);
  const days = rem % 7;
  const total = months * car.monthlyPrice + weeks * car.weeklyPrice + days * car.dailyPrice;
  return { months, weeks, days, total };
}

function mapOfferToCarId(offer: AppliedOfferPayload): string {
  if (offer.id === 'featured-flagship-suv') return 'suv-fullsize-pearl';
  if (offer.id === 'daily-city-sedan') return 'economy-sedan-gray';
  if (offer.id === 'weekly-midsize-sedan') return 'sedan-business-blue';
  if (offer.id === 'weekly-compact-suv') return 'suv-crossover-navy';
  if (offer.id === 'special-executive-sedan') return 'luxury-flagship-obsidian';
  if (offer.id === 'monthly-family-mpv') return 'family-van-black';
  if (offer.id === 'special-sport-sedan') return 'sedan-midsize-silver';
  return 'economy-hatch-white';
}

export function BookingModal({
  isOpen,
  lang,
  preset,
  onClose,
  onActionNotice,
}: BookingModalProps) {
  const t = BOOKING_CONTENT[lang];
  const fleet = CARS_CONTENT[lang];
  const isArabic = lang === 'ar';
  const NextArrow = isArabic ? ArrowLeft : ArrowRight;
  const PrevArrow = isArabic ? ArrowRight : ArrowLeft;

  // 4 Steps: 1 Vehicle & Dates, 2 Add-ons & Required Info, 3 Al Rajhi Payment, 4 Receipt Confirmation
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [branch, setBranch] = useState<'al-rehab' | 'palestine-st'>('al-rehab');
  const [pickupDate, setPickupDate] = useState<string>(() => getTodayIso());
  const [returnDate, setReturnDate] = useState<string>(() => addDaysIso(getTodayIso(), 3));
  const [pickupTime, setPickupTime] = useState<string>('12:00');
  const [filters, setFilters] = useState<FleetFilterState>(DEFAULT_FLEET_FILTERS);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Empty string means no car selected yet — once selected, all other cars become locked/disabled
  const [selectedCarId, setSelectedCarId] = useState<string>('');
  const [activeOffer, setActiveOffer] = useState<AppliedOfferPayload | null>(null);

  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerIdNum, setCustomerIdNum] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [hasValidLicense, setHasValidLicense] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [bookingRef, setBookingRef] = useState<string>('SDR-1024');

  // Apply preset (including Offer discount!) on open
  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setErrorMsg(null);
    setIsPaying(false);
    setIsFiltersOpen(false);
    setSelectedAddonIds([]);
    const today = getTodayIso();
    setBranch(preset?.branch ?? 'al-rehab');
    setPickupDate(preset?.pickupDate ?? today);
    setReturnDate(preset?.returnDate ?? addDaysIso(today, preset?.offer?.category === 'monthly' ? 30 : preset?.offer?.category === 'weekly' ? 7 : 3));

    const nextFilters: FleetFilterState = {
      ...DEFAULT_FLEET_FILTERS,
      category: preset?.category ?? 'all',
    };
    setFilters(nextFilters);

    if (preset?.offer) {
      setActiveOffer(preset.offer);
      setSelectedCarId(mapOfferToCarId(preset.offer));
    } else {
      setActiveOffer(null);
      setSelectedCarId('');
    }
  }, [isOpen, preset]);

  // Body scroll lock & Escape handler (filters modal intentionally has NO X / Escape exit per requirement)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isFiltersOpen && !isPaying) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isFiltersOpen, isPaying, onClose]);

  const filteredCars = useMemo(
    () => filterAndSortCars(fleet.cars, filters),
    [fleet.cars, filters]
  );

  const activeFilterCount = countActiveFleetFilters(filters);

  const selectedCar = useMemo(
    () => (selectedCarId ? fleet.cars.find((c) => c.id === selectedCarId) ?? null : null),
    [fleet.cars, selectedCarId]
  );

  // Strict real date diff (DO NOT clamp to 1 for validation!)
  const rawDays = diffDays(pickupDate, returnDate);
  const isDateInvalid = !pickupDate || !returnDate || rawDays <= 0;
  const effectiveDays = rawDays > 0 ? rawDays : 1;

  const pricing = useMemo(() => {
    if (!selectedCar) {
      return {
        months: 0,
        weeks: 0,
        days: 0,
        originalBase: 0,
        discountAmount: 0,
        baseAfterDiscount: 0,
        addons: 0,
        subtotal: 0,
        vat: 0,
        total: 0,
      };
    }
    const tiered = calcTieredBase(selectedCar, effectiveDays);
    const discountPct = activeOffer?.discountPercent ?? 0;
    const discountAmount = Math.round((tiered.total * discountPct) / 100);
    const baseAfterDiscount = tiered.total - discountAmount;
    const addonsTotal = selectedAddonIds.reduce((sum, id) => {
      const addon = t.addons.find((a) => a.id === id);
      if (!addon) return sum;
      return sum + (addon.billing === 'flat' ? addon.price : addon.price * effectiveDays);
    }, 0);
    const subtotal = baseAfterDiscount + addonsTotal;
    const vat = Math.round(subtotal * 0.15);
    return {
      months: tiered.months,
      weeks: tiered.weeks,
      days: tiered.days,
      originalBase: tiered.total,
      discountAmount,
      baseAfterDiscount,
      addons: addonsTotal,
      subtotal,
      vat,
      total: subtotal + vat,
    };
  }, [selectedCar, effectiveDays, activeOffer, selectedAddonIds, t.addons]);

  if (!isOpen) return null;

  const branchLabel =
    selectedCar?.branches.find((b) => b.id === branch)?.name ??
    (branch === 'al-rehab'
      ? isArabic
        ? 'فرع حي الرحاب'
        : 'Al-Rehab District Branch'
      : isArabic
        ? 'فرع شارع فلسطين'
        : 'Palestine Street Branch');

  function handleCarCardClick(car: CarItem) {
    if (!car.available) return;
    // Clicking the already selected car deselects it and unlocks all others
    if (selectedCarId === car.id) {
      setSelectedCarId('');
      return;
    }
    // Only allow selecting when nothing else is locked
    if (selectedCarId && selectedCarId !== car.id) return;
    setSelectedCarId(car.id);
    setErrorMsg(null);
  }

  function toggleAddon(addonId: string) {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  }

  function handleNextFromStep1() {
    setErrorMsg(null);
    if (isDateInvalid) {
      setErrorMsg(
        isArabic
          ? 'خطأ في التواريخ: تاريخ الإرجاع لا يمكن أن يكون قبل أو نفس تاريخ الاستلام. يرجى تصحيحه للمتابعة.'
          : 'Invalid dates: Return date cannot be before or equal to pickup date.'
      );
      return;
    }
    if (!selectedCar || !selectedCar.available) {
      setErrorMsg(t.step1.carError);
      return;
    }
    setStep(2);
  }

  function handleGoToPayment(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 3) {
      setErrorMsg(
        isArabic
          ? 'يرجى إدخال الاسم الكامل للمستأجر (مطلوب).'
          : 'Please enter the driver full name (required).'
      );
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 9) {
      setErrorMsg(
        isArabic
          ? 'يرجى إدخال رقم جوال صحيح (مطلوب).'
          : 'Please enter a valid mobile number (required).'
      );
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(customerEmail.trim())) {
      setErrorMsg(
        isArabic
          ? 'يرجى إدخال بريد إلكتروني صحيح (مطلوب).'
          : 'Please enter a valid email address (required).'
      );
      return;
    }
    if (customerIdNum.replace(/\D/g, '').length < 10) {
      setErrorMsg(
        isArabic
          ? 'يرجى إدخال رقم هوية وطنية أو إقامة مكوّن من 10 أرقام (مطلوب).'
          : 'Please enter a valid 10-digit National ID / Iqama (required).'
      );
      return;
    }
    if (!hasValidLicense) {
      setErrorMsg(t.step2.licenseError);
      return;
    }

    setStep(3);
  }

  function handleAlRajhiPayment() {
    if (isPaying) return;
    setIsPaying(true);
    setErrorMsg(null);
    window.setTimeout(() => {
      const hash = Math.abs(
        (selectedCar?.dailyPrice ?? 150) * 11 + effectiveDays * 17 + customerPhone.length * 31
      );
      setBookingRef(`SDR-${String((hash % 9000) + 1000)}`);
      setIsPaying(false);
      setStep(4);
    }, 1150);
  }

  function handleCopySummary() {
    if (!selectedCar) return;
    const lines = [
      `AL SADARA — ${t.step3.refLabel}: ${bookingRef}`,
      `${t.step3.vehicleLabel}: ${selectedCar.name} (${selectedCar.year})`,
      activeOffer
        ? `${isArabic ? 'العرض المطبّق' : 'Applied Offer'}: ${activeOffer.title} (-${activeOffer.discountPercent}%)`
        : null,
      `${t.step3.branchLabel}: ${branchLabel}`,
      `${t.step3.scheduleLabel}: ${pickupDate} → ${returnDate} (${pickupTime})`,
      `${t.step3.customerLabel}: ${customerName} — ${customerPhone}`,
      `${isArabic ? 'طريقة الدفع' : 'Payment Method'}: ${isArabic ? 'مصرف الراجحي (معاينة)' : 'alrajhi bank (Preview)'}`,
      `${t.summary.totalLabel}: ${formatPrice(pricing.total)} ${t.currencyLabel}`,
    ].filter(Boolean);

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join('\n')).then(
        () => onActionNotice(t.step3.copiedNotice),
        () => onActionNotice(t.step3.copiedNotice)
      );
    } else {
      onActionNotice(t.step3.copiedNotice);
    }
  }

  function handleStartFresh() {
    setSelectedAddonIds([]);
    setCustomerNotes('');
    setActiveOffer(null);
    setSelectedCarId('');
    setErrorMsg(null);
    setStep(1);
  }

  const stepItems = [
    { num: 1 as const, label: isArabic ? 'السيارة والمدة' : 'Vehicle & Dates' },
    { num: 2 as const, label: isArabic ? 'البيانات والإضافات' : 'Info & Extras' },
    { num: 3 as const, label: isArabic ? 'الدفع (الراجحي)' : 'Payment' },
    { num: 4 as const, label: isArabic ? 'التأكيد' : 'Confirmed' },
  ];

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="alsadara-booking-title"
        dir={t.dir}
        className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#012B53]/72 p-3 backdrop-blur-xs sm:p-5 lg:p-6"
        style={{
          fontFamily: isArabic
            ? '"Cairo", system-ui, -apple-system, sans-serif'
            : '"Inter", system-ui, -apple-system, sans-serif',
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !isFiltersOpen && !isPaying) onClose();
        }}
      >
        <div className="flex max-h-[92dvh] w-full max-w-[980px] flex-col overflow-hidden rounded-[24px] bg-[#F5F7FA] shadow-[0_32px_72px_-20px_rgba(1,43,83,0.58)]">
          {/* Sticky Header */}
          <div className="shrink-0 border-b border-[#DCE4EF] bg-white px-4 py-4 sm:px-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="alsadara-booking-title"
                  className="text-[19px] font-extrabold text-[#012B53] sm:text-[22px]"
                >
                  {t.header.title}
                </h2>
                <p className="mt-0.5 text-[12.5px] font-medium text-[#182230]/65 sm:text-[13.5px]">
                  {t.header.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isPaying}
                aria-label={t.header.closeAria}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#DCE4EF] bg-[#F5F7FA] text-[#012B53] transition-colors hover:border-[#012B53] hover:bg-[#012B53] hover:text-white disabled:opacity-50"
              >
                <X className="h-5 w-5" strokeWidth={2.4} />
              </button>
            </div>

            {/* 4-Step Progress Bar */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              {stepItems.map((s) => {
                const active = step === s.num;
                const done = step > s.num;
                return (
                  <div key={s.num} className="flex flex-col gap-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        done ? 'bg-[#6EC704]' : active ? 'bg-[#012B53]' : 'bg-[#DCE4EF]'
                      }`}
                    />
                    <span
                      className={`flex items-center gap-1 text-[10.5px] font-bold sm:text-[12px] ${
                        done
                          ? 'text-[#4B8A00]'
                          : active
                            ? 'text-[#012B53]'
                            : 'text-[#182230]/45'
                      }`}
                    >
                      <span dir="ltr" className="tabular-nums">
                        {s.num}.
                      </span>
                      <span className="truncate">{s.label}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="alsadara-modal-scroll flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
            {/* Applied Offer Banner (when opened from OffersPage!) */}
            {activeOffer && step < 4 && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#4B8A00] bg-[#EBF7DA] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#6EC704] text-[#012B53]">
                    <Tag className="h-4.5 w-4.5" strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-[12px] font-bold text-[#4B8A00]">
                      {isArabic ? 'تم تطبيق العرض تلقائياً' : 'Offer Automatically Applied'} ·{' '}
                      <span dir="ltr" className="tabular-nums text-[#DC2626]">
                        -{activeOffer.discountPercent}%
                      </span>
                    </p>
                    <p className="text-[13.5px] font-extrabold text-[#012B53]">
                      {activeOffer.title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveOffer(null)}
                  className="cursor-pointer text-[12px] font-bold text-[#012B53]/70 underline hover:text-[#DC2626]"
                >
                  {isArabic ? 'إزالة العرض' : 'Remove offer'}
                </button>
              </div>
            )}

            <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#DCE4EF] bg-white px-3.5 py-2 text-[12px] font-medium text-[#012B53]/75">
              <Info className="h-4 w-4 shrink-0 text-[#4B8A00]" />
              <span>{t.header.previewBadge}</span>
            </div>

            {/* ================= STEP 1: SCHEDULE + FILTERS BUTTON + LOCKABLE CAR GRID ================= */}
            {step === 1 && (
              <div className="space-y-5">
                {/* Schedule Card with Strict Red Error Alert */}
                <div className="rounded-2xl border border-[#DCE4EF] bg-white p-4">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label
                        htmlFor="bm-branch"
                        className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#012B53]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#4B8A00]" />
                        {t.step1.branchLabel}
                      </label>
                      <select
                        id="bm-branch"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value as 'al-rehab' | 'palestine-st')}
                        className="h-[44px] w-full rounded-xl border border-[#DCE4EF] bg-[#F5F7FA] px-3 text-[13.5px] font-semibold text-[#012B53] focus:border-[#012B53] focus:bg-white focus:outline-none"
                      >
                        <option value="al-rehab">
                          {isArabic ? 'فرع حي الرحاب' : 'Al-Rehab Branch'}
                        </option>
                        <option value="palestine-st">
                          {isArabic ? 'فرع شارع فلسطين' : 'Palestine St. Branch'}
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="bm-pickup"
                        className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#012B53]"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#4B8A00]" />
                        {t.step1.pickupDateLabel}
                      </label>
                      <input
                        id="bm-pickup"
                        type="date"
                        dir="ltr"
                        value={pickupDate}
                        min={getTodayIso()}
                        onChange={(e) => {
                          setPickupDate(e.target.value);
                          setErrorMsg(null);
                        }}
                        className={`h-[44px] w-full rounded-xl border px-3 text-[13px] font-semibold text-[#012B53] focus:outline-none ${
                          isDateInvalid
                            ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                            : 'border-[#DCE4EF] bg-[#F5F7FA] focus:border-[#012B53] focus:bg-white'
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="bm-return"
                        className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#012B53]"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#4B8A00]" />
                        {t.step1.returnDateLabel}
                      </label>
                      <input
                        id="bm-return"
                        type="date"
                        dir="ltr"
                        value={returnDate}
                        onChange={(e) => {
                          setReturnDate(e.target.value);
                          setErrorMsg(null);
                        }}
                        className={`h-[44px] w-full rounded-xl border px-3 text-[13px] font-semibold text-[#012B53] focus:outline-none ${
                          isDateInvalid
                            ? 'border-2 border-[#DC2626] bg-[#FEF2F2]'
                            : 'border-[#DCE4EF] bg-[#F5F7FA] focus:border-[#012B53] focus:bg-white'
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="bm-time"
                        className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-[#012B53]"
                      >
                        <Clock className="h-3.5 w-3.5 text-[#4B8A00]" />
                        {t.step1.pickupTimeLabel}
                      </label>
                      <select
                        id="bm-time"
                        dir="ltr"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="h-[44px] w-full rounded-xl border border-[#DCE4EF] bg-[#F5F7FA] px-3 text-[13.5px] font-semibold tabular-nums text-[#012B53] focus:border-[#012B53] focus:bg-white focus:outline-none"
                      >
                        {t.times.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Immediate bright red warning if Return Date <= Pickup Date */}
                  {isDateInvalid && (
                    <div
                      role="alert"
                      className="mt-3.5 flex items-center gap-2 rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] px-4 py-2.5 text-[13px] font-extrabold text-[#DC2626]"
                    >
                      <Info className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <span>
                        {isArabic
                          ? 'تاريخ الإرجاع لا يمكن أن يكون قبل أو مطابقاً لتاريخ الاستلام — يرجى تعديل التاريخ للمتابعة.'
                          : 'Return date cannot be before or the same as pickup date — please adjust to continue.'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Vehicle Picker Header + Single Professional Filters Button */}
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#DCE4EF] bg-white p-4 text-center sm:p-5">
                  <h3 className="text-[17px] font-extrabold text-[#012B53]">
                    {t.step1.chooseCarTitle}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setIsFiltersOpen(true)}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#012B53] bg-[#012B53] px-7 py-2.5 text-[14.5px] font-bold text-white transition-colors hover:bg-[#083B6F] active:scale-[0.985]"
                  >
                    <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#A7F317]" strokeWidth={2.4} />
                    <span>
                      {isArabic ? 'الفلاتر' : 'Filters'}
                      {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                  </button>

                  <p className="text-[12.5px] font-semibold text-[#182230]/65">
                    {isArabic
                      ? 'اضغط لتخصيص السيارات الظاهرة بالأسفل'
                      : 'Click to customize the vehicles shown below'}
                  </p>

                  {selectedCar && (
                    <p className="text-[12px] font-bold text-[#4B8A00]">
                      {isArabic
                        ? 'تم قفل بقية السيارات — اضغط على السيارة المختارة مرة أخرى لإلغاء التحديد وتغييرها'
                        : 'Other vehicles are locked — click the selected car again to change'}
                    </p>
                  )}
                </div>

                {/* Selectable Vehicle Grid with Lock Behavior */}
                {filteredCars.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredCars.map((car) => {
                      const isSelected = car.id === selectedCarId;
                      const isLockedByOther = Boolean(selectedCarId) && !isSelected;
                      const disabled = !car.available || isLockedByOther;
                      const rawEst = calcTieredBase(car, effectiveDays).total;
                      const finalEst = activeOffer
                        ? rawEst - Math.round((rawEst * activeOffer.discountPercent) / 100)
                        : rawEst;

                      return (
                        <button
                          key={car.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => handleCarCardClick(car)}
                          className={`relative flex flex-col overflow-hidden rounded-2xl border-2 text-start transition-all duration-150 ${
                            isSelected
                              ? 'cursor-pointer border-[#4B8A00] bg-[#EBF7DA]/55 shadow-[0_12px_26px_-14px_rgba(75,138,0,0.5)]'
                              : disabled
                                ? 'cursor-not-allowed border-[#DCE4EF] bg-[#ECEFF4]/70 opacity-45 grayscale-[45%]'
                                : 'cursor-pointer border-[#DCE4EF] bg-white hover:border-[#012B53]/65'
                          }`}
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECEFF4]">
                            <img
                              src={car.image}
                              alt={car.imageAlt}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-center"
                            />
                            {isLockedByOther && car.available && (
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#012B53]/75 text-white absolute top-2.5 end-2.5">
                                <Lock className="h-3.5 w-3.5" />
                              </span>
                            )}
                            {isSelected && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#4B8A00] px-2 py-1 text-[11px] font-bold text-white absolute top-2.5 end-2.5">
                                <Check className="h-3 w-3" strokeWidth={3} />
                                {isArabic ? 'اضغط للإلغاء' : 'Click to deselect'}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col justify-between p-3.5">
                            <div>
                              <div className="flex items-center justify-between gap-2 text-[11.5px] font-bold">
                                <span className="text-[#4B8A00]">
                                  {car.brand} · {car.categoryLabel}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[#012B53]/65">
                                  <Users className="h-3 w-3" />
                                  {car.seats}
                                </span>
                              </div>
                              <p className="mt-1 text-[14.5px] font-extrabold text-[#012B53]">
                                {car.name}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-[#DCE4EF]/70 pt-2.5">
                              <div className="flex items-baseline gap-1.5">
                                <span dir="ltr" className="text-[14px] font-extrabold tabular-nums text-[#012B53]">
                                  {formatPrice(finalEst)} {t.currencyLabel}
                                </span>
                                {activeOffer && (
                                  <span dir="ltr" className="text-[11px] font-semibold tabular-nums text-[#182230]/45 line-through">
                                    {formatPrice(rawEst)}
                                  </span>
                                )}
                              </div>
                              <span
                                className={`text-[11.5px] font-bold ${
                                  !car.available
                                    ? 'text-[#182230]/50'
                                    : isSelected
                                      ? 'text-[#4B8A00]'
                                      : 'text-[#012B53]/70'
                                }`}
                              >
                                {!car.available
                                  ? t.step1.unavailableText
                                  : isSelected
                                    ? t.step1.selectedText
                                    : t.step1.selectText}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#DCE4EF] bg-white p-8 text-center">
                    <p className="text-[15px] font-bold text-[#012B53]">
                      {isArabic
                        ? 'لا توجد سيارات تطابق الفلاتر الحالية'
                        : 'No vehicles match the active filters'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setFilters(DEFAULT_FLEET_FILTERS)}
                      className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-xl border-2 border-[#012B53] bg-[#F5F7FA] px-5 text-[13.5px] font-bold text-[#012B53] hover:bg-[#012B53] hover:text-white"
                    >
                      {isArabic ? 'مسح الفلاتر' : 'Clear filters'}
                    </button>
                  </div>
                )}

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] px-4 py-2.5 text-center text-[13px] font-extrabold text-[#DC2626]"
                  >
                    {errorMsg}
                  </p>
                )}

                {/* Centered Step 1 Action Bar (Car name + Price + Continue Button centered!) */}
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#DCE4EF] bg-white p-5 text-center">
                  <p className="text-[13px] font-bold text-[#4B8A00]">
                    {selectedCar
                      ? `${selectedCar.name} · ${isDateInvalid ? '—' : t.summary.daysLabel(effectiveDays)}`
                      : isArabic
                        ? 'اختر سيارة من القائمة أعلاه للمتابعة'
                        : 'Select a vehicle above to continue'}
                  </p>
                  <div className="flex items-baseline justify-center gap-2">
                    <span dir="ltr" className="text-[22px] font-extrabold tabular-nums text-[#012B53]">
                      {selectedCar && !isDateInvalid
                        ? `${formatPrice(pricing.baseAfterDiscount)} ${t.currencyLabel}`
                        : '—'}
                    </span>
                    {selectedCar && !isDateInvalid && activeOffer && pricing.discountAmount > 0 && (
                      <span dir="ltr" className="text-[13px] font-semibold tabular-nums text-[#182230]/45 line-through">
                        {formatPrice(pricing.originalBase)} {t.currencyLabel}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextFromStep1}
                    disabled={isDateInvalid || !selectedCar}
                    className="mt-1 inline-flex min-h-[48px] min-w-[240px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#4B8A00] bg-[#6EC704] px-8 py-2.5 text-[15px] font-bold text-[#012B53] transition-colors hover:bg-[#62B303] active:scale-[0.985] disabled:cursor-not-allowed disabled:border-[#DCE4EF] disabled:bg-[#ECEFF4] disabled:text-[#182230]/40"
                  >
                    <span>{t.step1.nextCta}</span>
                    <NextArrow className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 2: ADD-ONS + ALL REQUIRED RENTER DETAILS ================= */}
            {step === 2 && selectedCar && (
              <form onSubmit={handleGoToPayment} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-7">
                  {/* Optional Extras */}
                  <div className="rounded-2xl border border-[#DCE4EF] bg-white p-5">
                    <h3 className="text-[16px] font-extrabold text-[#012B53]">
                      {t.step2.addonsTitle}
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-[#182230]/65">
                      {t.step2.addonsSubtitle}
                    </p>

                    <div className="mt-4 space-y-2.5">
                      {t.addons.map((addon) => {
                        const active = selectedAddonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleAddon(addon.id)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-2 p-3.5 text-start transition-colors ${
                              active
                                ? 'border-[#4B8A00] bg-[#EBF7DA]/45'
                                : 'border-[#DCE4EF] bg-[#F5F7FA]/60 hover:border-[#012B53]/50'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                                  active
                                    ? 'border-[#4B8A00] bg-[#6EC704] text-[#012B53]'
                                    : 'border-[#012B53]/30 bg-white'
                                }`}
                              >
                                {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                              </span>
                              <div>
                                <p className="text-[14px] font-bold text-[#012B53]">{addon.title}</p>
                                <p className="text-[12px] text-[#182230]/65">{addon.desc}</p>
                              </div>
                            </div>
                            <span dir="ltr" className="shrink-0 text-end text-[13px] font-extrabold tabular-nums text-[#012B53]">
                              +{addon.price} {t.currencyLabel}
                              <span className="block text-[10.5px] font-semibold text-[#182230]/55">
                                {addon.billing === 'flat' ? t.step2.flatLabel : t.step2.perDayLabel}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Driver Information — ALL core renter fields STRICTLY REQUIRED */}
                  <div className="rounded-2xl border border-[#DCE4EF] bg-white p-5">
                    <h3 className="text-[16px] font-extrabold text-[#012B53]">
                      {t.step2.customerTitle}
                    </h3>
                    <p className="mt-0.5 text-[12px] font-semibold text-[#DC2626]">
                      {isArabic ? '* جميع بيانات المستأجر مطلوبة لإتمام الحجز' : '* All driver details are required to complete booking'}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="bm-name" className="mb-1 block text-[12.5px] font-bold text-[#012B53]">
                          {t.step2.nameLabel} <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="bm-name"
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder={t.step2.namePlaceholder}
                          className="h-[44px] w-full rounded-xl border border-[#DCE4EF] bg-[#F5F7FA] px-3.5 text-[13.5px] font-medium text-[#012B53] placeholder:text-[#182230]/40 focus:border-[#012B53] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bm-phone" className="mb-1 block text-[12.5px] font-bold text-[#012B53]">
                          {t.step2.phoneLabel} <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="bm-phone"
                          type="tel"
                          dir="ltr"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder={t.step2.phonePlaceholder}
                          className="h-[44px] w-full rounded-xl border border-[#DCE4EF] bg-[#F5F7FA] px-3.5 text-start text-[13.5px] font-medium text-[#012B53] placeholder:text-[#182230]/40 focus:border-[#012B53] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bm-email" className="mb-1 block text-[12.5px] font-bold text-[#012B53]">
                          {t.step2.emailLabel} <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="bm-email"
                          type="email"
                          dir="ltr"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder={t.step2.emailPlaceholder}
                          className="h-[44px] w-full rounded-xl border border-[#DCE4EF] bg-[#F5F7FA] px-3.5 text-start text-[13.5px] font-medium text-[#012B53] placeholder:text-[#182230]/40 focus:border-[#012B53] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bm-idnum" className="mb-1 block text-[12.5px] font-bold text-[#012B53]">
                          {t.step2.idLabel} <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="bm-idnum"
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          required
                          value={customerIdNum}
                          onChange={(e) => setCustomerIdNum(e.target.value)}
                          placeholder={t.step2.idPlaceholder}
                          className="h-[44px] w-full rounded-xl border border-[#DCE4EF] bg-[#F5F7FA] px-3.5 text-start text-[13.5px] font-medium text-[#012B53] placeholder:text-[#182230]/40 focus:border-[#012B53] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-3.5">
                      <label htmlFor="bm-notes" className="mb-1 block text-[12.5px] font-bold text-[#012B53]">
                        {t.step2.notesLabel}
                      </label>
                      <textarea
                        id="bm-notes"
                        rows={2}
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                        placeholder={t.step2.notesPlaceholder}
                        className="w-full rounded-xl border border-[#DCE4EF] bg-[#F5F7FA] px-3.5 py-2.5 text-[13.5px] font-medium text-[#012B53] placeholder:text-[#182230]/40 focus:border-[#012B53] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[13px] font-semibold text-[#012B53]">
                      <input
                        type="checkbox"
                        checked={hasValidLicense}
                        onChange={(e) => setHasValidLicense(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#6EC704]"
                      />
                      <span>
                        {t.step2.licenseConfirmLabel} <span className="text-[#DC2626]">*</span>
                      </span>
                    </label>
                  </div>
                </div>

                {/* Price Breakdown Summary */}
                <div className="lg:col-span-5">
                  <div className="sticky top-0 rounded-2xl border border-[#DCE4EF] bg-white p-5">
                    <div className="flex items-center gap-3 border-b border-[#EDF2F7] pb-4">
                      <img
                        src={selectedCar.image}
                        alt={selectedCar.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-14 w-20 shrink-0 rounded-xl border border-[#DCE4EF] bg-[#ECEFF4] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-bold text-[#4B8A00]">
                          {selectedCar.brand} · {selectedCar.year}
                        </p>
                        <p className="truncate text-[15px] font-extrabold text-[#012B53]">
                          {selectedCar.name}
                        </p>
                        <p className="text-[12px] font-medium text-[#182230]/65">{branchLabel}</p>
                      </div>
                    </div>

                    <h3 className="mt-4 text-[14.5px] font-extrabold text-[#012B53]">
                      {t.summary.title}
                    </h3>

                    <dl className="mt-3 space-y-2.5 text-[13px]">
                      <div className="flex items-start justify-between gap-2">
                        <dt className="text-[#182230]/75">
                          {t.summary.baseRental}
                          <span className="block text-[11px] font-semibold text-[#4B8A00]">
                            {t.summary.tierBreakdown(pricing.months, pricing.weeks, pricing.days)}
                          </span>
                        </dt>
                        <dd dir="ltr" className="font-bold tabular-nums text-[#012B53]">
                          {formatPrice(pricing.originalBase)} {t.currencyLabel}
                        </dd>
                      </div>

                      {activeOffer && pricing.discountAmount > 0 && (
                        <div className="flex items-center justify-between gap-2 text-[#DC2626]">
                          <dt className="font-bold">
                            {isArabic ? `خصم العرض (-${activeOffer.discountPercent}%)` : `Offer Discount (-${activeOffer.discountPercent}%)`}
                          </dt>
                          <dd dir="ltr" className="font-extrabold tabular-nums">
                            -{formatPrice(pricing.discountAmount)} {t.currencyLabel}
                          </dd>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#182230]/75">{t.summary.addonsLabel}</dt>
                        <dd dir="ltr" className="font-bold tabular-nums text-[#012B53]">
                          {formatPrice(pricing.addons)} {t.currencyLabel}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-[#EDF2F7] pt-2.5">
                        <dt className="text-[#182230]/75">{t.summary.subtotalLabel}</dt>
                        <dd dir="ltr" className="font-bold tabular-nums text-[#012B53]">
                          {formatPrice(pricing.subtotal)} {t.currencyLabel}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#182230]/75">{t.summary.vatLabel}</dt>
                        <dd dir="ltr" className="font-bold tabular-nums text-[#012B53]">
                          {formatPrice(pricing.vat)} {t.currencyLabel}
                        </dd>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 border-t border-[#DCE4EF] pt-3">
                        <dt className="text-[14.5px] font-extrabold text-[#012B53]">
                          {t.summary.totalLabel}
                        </dt>
                        <dd dir="ltr" className="text-[22px] font-extrabold tabular-nums text-[#4B8A00]">
                          {formatPrice(pricing.total)} {t.currencyLabel}
                        </dd>
                      </div>
                    </dl>

                    {errorMsg && (
                      <p
                        role="alert"
                        className="mt-3 rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] px-3.5 py-2 text-[12.5px] font-extrabold text-[#DC2626]"
                      >
                        {errorMsg}
                      </p>
                    )}

                    <div className="mt-5 space-y-2.5">
                      <button
                        type="submit"
                        className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#4B8A00] bg-[#6EC704] px-5 py-2.5 text-[14.5px] font-bold text-[#012B53] transition-colors hover:bg-[#62B303] active:scale-[0.985]"
                      >
                        <span>{isArabic ? 'المتابعة للدفع' : 'Continue to Payment'}</span>
                        <NextArrow className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setStep(1);
                        }}
                        className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#012B53]/30 bg-white px-4 text-[13.5px] font-bold text-[#012B53] transition-colors hover:border-[#012B53]"
                      >
                        <PrevArrow className="h-4 w-4 shrink-0" strokeWidth={2.4} />
                        <span>{t.step2.backCta}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* ================= STEP 3: AL RAJHI BANK PAYMENT STEP ================= */}
            {step === 3 && selectedCar && (
              <div className="mx-auto max-w-[640px] space-y-5">
                <div className="rounded-2xl border border-[#DCE4EF] bg-white p-6 sm:p-8">
                  <div className="flex flex-col items-center text-center">
                    <AlRajhiLogo />
                    <h3 className="mt-5 text-[21px] font-extrabold text-[#012B53] sm:text-[23px]">
                      {isArabic ? 'إتمام الدفع عبر مصرف الراجحي' : 'Complete Payment via alrajhi bank'}
                    </h3>
                    <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-[#182230]/75">
                      {isArabic
                        ? 'راجع المبلغ الإجمالي ثم اضغط زر الدفع لإتمام الحجز (بوابة معاينة تجريبية لا تخصم أي مبلغ).'
                        : 'Review the final total and press pay to confirm your preview booking (no real charge).'}
                    </p>
                  </div>

                  {/* Final Payable Breakdown */}
                  <dl className="mt-6 space-y-2 rounded-2xl border border-[#DCE4EF] bg-[#F5F7FA] p-4 text-[13.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="font-semibold text-[#182230]/70">{t.step3.vehicleLabel}</dt>
                      <dd className="font-bold text-[#012B53]">{selectedCar.name}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="font-semibold text-[#182230]/70">{t.step3.customerLabel}</dt>
                      <dd className="font-bold text-[#012B53]">{customerName}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="font-semibold text-[#182230]/70">{t.step3.branchLabel}</dt>
                      <dd className="font-bold text-[#012B53]">{branchLabel}</dd>
                    </div>
                    {activeOffer && (
                      <div className="flex items-center justify-between gap-2 text-[#DC2626]">
                        <dt className="font-bold">{isArabic ? 'الخصم المطبّق' : 'Applied Discount'}</dt>
                        <dd dir="ltr" className="font-extrabold tabular-nums">
                          -{formatPrice(pricing.discountAmount)} {t.currencyLabel} (-{activeOffer.discountPercent}%)
                        </dd>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between gap-2 border-t border-[#DCE4EF] pt-3">
                      <dt className="text-[15px] font-extrabold text-[#012B53]">
                        {isArabic ? 'المبلغ المستحق للدفع' : 'Total Amount Due'}
                      </dt>
                      <dd dir="ltr" className="text-[24px] font-extrabold tabular-nums text-[#002D72]">
                        {formatPrice(pricing.total)} {t.currencyLabel}
                      </dd>
                    </div>
                  </dl>

                  {/* Branded Al Rajhi Payment Button */}
                  <button
                    type="button"
                    disabled={isPaying}
                    onClick={handleAlRajhiPayment}
                    className="mt-6 flex min-h-[64px] w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-[#002D72] bg-gradient-to-b from-[#0A3D8C] to-[#00255E] px-6 py-3.5 text-white shadow-[0_14px_28px_-12px_rgba(0,45,114,0.55)] transition-all hover:from-[#0C47A3] hover:to-[#002D72] active:scale-[0.985] disabled:cursor-wait disabled:opacity-90"
                  >
                    {isPaying ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin text-white" />
                        <span className="text-[15px] font-extrabold">
                          {isArabic ? 'جارٍ إتمام الدفع عبر الراجحي...' : 'Processing alrajhi payment...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <AlRajhiLogo light />
                        <span className="h-6 w-px bg-white/30" aria-hidden="true" />
                        <span className="text-[15px] font-extrabold">
                          {isArabic ? 'إتمام الدفع مع الراجحي' : 'Pay with alrajhi bank'}
                        </span>
                      </>
                    )}
                  </button>

                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#182230]/60">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#4B8A00]" />
                    <span>
                      {isArabic
                        ? 'وضع معاينة آمن — يتم تأكيد الحجز مباشرة بدون خصم فعلي'
                        : 'Safe preview mode — booking confirms immediately with no live charge'}
                    </span>
                  </p>

                  <div className="mt-5 text-center">
                    <button
                      type="button"
                      disabled={isPaying}
                      onClick={() => setStep(2)}
                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#DCE4EF] bg-white px-5 text-[13.5px] font-bold text-[#012B53] hover:border-[#012B53] disabled:opacity-50"
                    >
                      <PrevArrow className="h-4 w-4 shrink-0" />
                      <span>{isArabic ? 'العودة لتعديل البيانات' : 'Back to edit details'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================= STEP 4: RECEIPT CONFIRMATION ================= */}
            {step === 4 && selectedCar && (
              <div className="mx-auto max-w-[660px] rounded-2xl border border-[#DCE4EF] bg-white p-6 text-center sm:p-8">
                <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF7DA] text-[#4B8A00]">
                  <CheckCircle2 className="h-8 w-8" strokeWidth={2.4} />
                </div>
                <h3 className="mt-4 text-[22px] font-extrabold text-[#012B53]">{t.step3.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#182230]/75">
                  {t.step3.subtitle}
                </p>

                <dl className="mt-6 space-y-2.5 rounded-2xl border border-[#DCE4EF] bg-[#F5F7FA] p-5 text-start text-[13.5px]">
                  <div className="flex items-center justify-between gap-2 border-b border-[#DCE4EF] pb-2.5">
                    <dt className="font-semibold text-[#182230]/65">{t.step3.refLabel}</dt>
                    <dd dir="ltr" className="text-[16px] font-extrabold tabular-nums text-[#012B53]">
                      {bookingRef}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-semibold text-[#182230]/65">{t.step3.vehicleLabel}</dt>
                    <dd className="font-bold text-[#012B53]">
                      {selectedCar.name} ({selectedCar.year})
                    </dd>
                  </div>
                  {activeOffer && (
                    <div className="flex items-center justify-between gap-2 text-[#DC2626]">
                      <dt className="font-bold">{isArabic ? 'العرض المطبّق' : 'Applied Offer'}</dt>
                      <dd className="font-extrabold">
                        {activeOffer.title} (-{activeOffer.discountPercent}%)
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-semibold text-[#182230]/65">{t.step3.branchLabel}</dt>
                    <dd className="font-bold text-[#012B53]">{branchLabel}</dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="font-semibold text-[#182230]/65">{t.step3.scheduleLabel}</dt>
                    <dd dir="ltr" className="font-bold tabular-nums text-[#012B53]">
                      {pickupDate} → {returnDate} · {pickupTime}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="font-semibold text-[#182230]/65">{t.step3.customerLabel}</dt>
                    <dd className="font-bold text-[#012B53]">
                      {customerName} · <span dir="ltr">{customerPhone}</span>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-semibold text-[#182230]/65">
                      {isArabic ? 'وسيلة الدفع' : 'Payment Method'}
                    </dt>
                    <dd className="font-extrabold text-[#002D72]">
                      {isArabic ? 'مصرف الراجحي (معاينة)' : 'alrajhi bank (Preview)'}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 border-t border-[#DCE4EF] pt-3">
                    <dt className="font-extrabold text-[#4B8A00]">{t.summary.totalLabel}</dt>
                    <dd dir="ltr" className="text-[22px] font-extrabold tabular-nums text-[#012B53]">
                      {formatPrice(pricing.total)} {t.currencyLabel}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#012B53] bg-white px-4 text-[13.5px] font-bold text-[#012B53] transition-colors hover:bg-[#012B53] hover:text-white"
                  >
                    <Copy className="h-4 w-4 shrink-0" />
                    <span>{t.step3.copyCta}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartFresh}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border-2 border-[#DCE4EF] bg-[#F5F7FA] px-4 text-[13.5px] font-bold text-[#012B53] transition-colors hover:border-[#012B53]"
                  >
                    {t.step3.newBookingCta}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border-2 border-[#4B8A00] bg-[#6EC704] px-4 text-[13.5px] font-bold text-[#012B53] transition-colors hover:bg-[#62B303]"
                  >
                    {t.step3.closeCta}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Professional Filters Modal (NO X button — ONLY Clear & Apply) */}
      <FleetFiltersModal
        isOpen={isFiltersOpen}
        lang={lang}
        cars={fleet.cars}
        categories={fleet.categories}
        value={filters}
        onApply={(next) => {
          setFilters(next);
          setSelectedCarId('');
        }}
        onClose={() => setIsFiltersOpen(false)}
      />
    </>
  );
}

export default BookingModal;
