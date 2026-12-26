import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Landmark,
  Loader2,
  Minus,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import type { ApartmentItem } from '../data/apartmentsContent';
import {
  addDaysIso,
  BOOKING_PAGE_CONTENT,
  BRAM_BANK_INFO,
  diffDaysIso,
  formatIsoDate,
  generateBookingReference,
  hasBookedDayInRange,
  isApartmentDateBooked,
  type BookingPageLang,
  type BookingStepId,
  type ReceiptData,
} from '../data/bookingPageContent';
import { useSiteContent } from '../context/SiteContentContext';
import { useApartments } from '../context/ApartmentsContext';
import { usePeriodRules } from '../context/PeriodRulesContext';
import {
  formatOfferDiscount,
  useOffers,
  validateOfferForBooking,
  type ManagedOffer,
} from '../context/OffersContext';
import { BramFooter } from './BramFooter';

export interface BookingPageProps {
  lang: BookingPageLang;
  initialApartmentId?: string | null;
  onActionNotice: (message: string) => void;
}

const QUICK_NIGHT_PRESETS = [1, 2, 3, 5, 7];
const QUICK_APT_COUNT_PRESETS = [1, 2, 3, 4, 5];
const MAX_TARGET_APARTMENTS = 10;
const LAST_BOOKABLE_YEAR = 2035;

function buildWhatsAppUrl(message: string, intlPhone: string): string {
  const digits = intlPhone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

function copyWithTextareaFallback(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);

  const selection = document.getSelection();
  const prevRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }

  document.body.removeChild(textarea);
  if (prevRange && selection) {
    selection.removeAllRanges();
    selection.addRange(prevRange);
  }
  return ok;
}

function formatAptCountLabel(count: number, isArabic: boolean): string {
  if (!isArabic) return count === 1 ? '1 apartment' : `${count} apartments`;
  if (count === 1) return 'شقة واحدة';
  if (count === 2) return 'شقتان';
  if (count <= 10) return `${count} شقق`;
  return `${count} شقة`;
}

export function BookingPage({
  lang,
  initialApartmentId = null,
  onActionNotice,
}: BookingPageProps) {
  const { content } = useSiteContent();
  const { getLocalizedApartments } = useApartments();
  const {
    isApartmentClosedOnDate,
    hasClosureInRange,
    getClosureForApartmentDate,
    getNightlyPriceRule,
    calculateStayPricing,
  } = usePeriodRules();
  const { findCouponByCode, findBestAutoOffer, recordOfferUsage } = useOffers();
  const baseT = BOOKING_PAGE_CONTENT[lang];
  const liveB = content[lang].booking;
  const liveAccount = content.shared.bankAccount || BRAM_BANK_INFO.accountNumber;
  const liveIban = content.shared.bankIban || BRAM_BANK_INFO.iban;
  const liveWhatsappIntl = content.shared.phone1Intl;
  const isArabic = lang === 'ar';
  const t = {
    ...baseT,
    currency: liveB.currency,
    perNight: liveB.perNight,
    kicker: liveB.kicker,
    pageTitle: liveB.pageTitle,
    steps: baseT.steps.map((s, idx) => ({
      ...s,
      label: liveB.stepLabels[idx] ?? s.label,
    })),
    step1: {
      ...baseT.step1,
      ...liveB.step1,
    },
    step2: { ...baseT.step2, ...liveB.step2 },
    step3: {
      ...baseT.step3,
      title: liveB.step3.title,
      subtitle: liveB.step3.subtitle,
      summaryTitle: liveB.step3.summaryTitle,
      fields: liveB.step3.fields,
      errors: liveB.step3.errors,
      backCta: liveB.step3.backCta,
      submitCta: liveB.step3.submitCta,
      rateLine: liveB.step3.rateLine,
      totalLabel: liveB.step3.totalLabel,
    },
    step4: liveB.step4,
    step5: liveB.step5,
    step6: {
      ...baseT.step6,
      kicker: liveB.step6.kicker,
      title: liveB.step6.title,
      subtitle: liveB.step6.subtitle,
      refTitle: liveB.step6.refTitle,
      copyRefCta: liveB.step6.copyRefCta,
      copiedShort: liveB.step6.copiedShort,
      statusLabel: liveB.step6.statusLabel,
      qrTitle: liveB.step6.qrTitle,
      qrSubtitle: liveB.step6.qrSubtitle,
      bankSectionTitle: liveB.step6.bankSectionTitle,
      accountNumberLabel: liveB.step6.accountNumberLabel,
      ibanLabel: liveB.step6.ibanLabel,
      copyLabel: liveB.step6.copyLabel,
      summaryTitle: liveB.step6.summaryTitle,
      labels: liveB.step6.labels,
      whatsappCta: liveB.step6.whatsappCta,
      attachHint: liveB.step6.attachHint,
      newBookingCta: liveB.step6.newBookingCta,
      whatsappMessage: (r: ReceiptData) => {
        const aptsLine =
          r.apartmentsList && r.apartmentsList.length > 1
            ? isArabic
              ? `الشقق المختارة (${r.apartmentsList.length}): ${r.apartmentsList
                  .map((a) => `${a.name} (${a.categoryLabel})`)
                  .join('، ')}`
              : `Apartments (${r.apartmentsList.length}): ${r.apartmentsList
                  .map((a) => `${a.name} (${a.categoryLabel})`)
                  .join(', ')}`
            : isArabic
              ? `الشقة: ${r.apartmentName} (${r.categoryLabel})`
              : `Apartment: ${r.apartmentName} (${r.categoryLabel})`;
        const discountLinesAr =
          r.discountAmount && r.discountAmount > 0
            ? [
                `الإجمالي قبل الخصم: ${r.originalTotal ?? r.totalPrice + r.discountAmount} ${liveB.currency}`,
                `الخصم${r.appliedOfferCode ? ` (${r.appliedOfferCode})` : r.appliedOfferTitle ? ` (${r.appliedOfferTitle})` : ''}: -${r.discountAmount} ${liveB.currency}`,
              ]
            : [];
        const discountLinesEn =
          r.discountAmount && r.discountAmount > 0
            ? [
                `Subtotal: ${r.originalTotal ?? r.totalPrice + r.discountAmount} ${liveB.currency}`,
                `Discount${r.appliedOfferCode ? ` (${r.appliedOfferCode})` : r.appliedOfferTitle ? ` (${r.appliedOfferTitle})` : ''}: -${r.discountAmount} ${liveB.currency}`,
              ]
            : [];
        return isArabic
          ? [
              liveB.step6.whatsappHeader,
              `رقم الحجز: ${r.reference}`,
              aptsLine,
              `تاريخ الدخول: ${r.checkInIso}`,
              `تاريخ المغادرة: ${r.checkOutIso}`,
              `عدد الليالي: ${r.nights}`,
              ...discountLinesAr,
              `المبلغ الإجمالي: ${r.totalPrice} ${liveB.currency}`,
              `اسم الضيف: ${r.guestName}`,
              '',
              liveB.step6.whatsappFooter,
            ].join('\n')
          : [
              liveB.step6.whatsappHeader,
              `Booking Reference: ${r.reference}`,
              aptsLine,
              `Check-in: ${r.checkInIso}`,
              `Check-out: ${r.checkOutIso}`,
              `Nights: ${r.nights}`,
              ...discountLinesEn,
              `Total Amount: ${r.totalPrice} ${liveB.currency}`,
              `Guest Name: ${r.guestName}`,
              '',
              liveB.step6.whatsappFooter,
            ].join('\n');
      },
    },
  };
  const apartments = useMemo(
    () => getLocalizedApartments(lang, { onlyEnabled: true }),
    [getLocalizedApartments, lang]
  );
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;
  const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;
  const PrevIcon = isArabic ? ChevronRight : ChevronLeft;
  const NextIcon = isArabic ? ChevronLeft : ChevronRight;

  const todayInfo = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      iso: formatIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    };
  }, []);

  // Years dropdown from current year up to 2035
  const availableYears = useMemo(() => {
    const end = Math.max(todayInfo.year, LAST_BOOKABLE_YEAR);
    const list: number[] = [];
    for (let y = todayInfo.year; y <= end; y++) list.push(y);
    return list;
  }, [todayInfo.year]);

  const [step, setStep] = useState<BookingStepId>(() =>
    initialApartmentId ? 'calendar' : 'apartment'
  );
  const [targetAptCount, setTargetAptCount] = useState<number>(1);
  const [selectedAptIds, setSelectedAptIds] = useState<string[]>(() =>
    initialApartmentId ? [initialApartmentId] : []
  );

  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [step1Query, setStep1Query] = useState('');
  const [step1VisibleCount, setStep1VisibleCount] = useState(12);

  const filteredBookingApartments = useMemo(() => {
    const q = step1Query.trim().toLowerCase();
    if (!q) return apartments;
    return apartments.filter(
      (apt) => apt.name.toLowerCase().includes(q) || String(apt.number).includes(q)
    );
  }, [apartments, step1Query]);

  const visibleBookingApartments = useMemo(
    () => filteredBookingApartments.slice(0, step1VisibleCount),
    [filteredBookingApartments, step1VisibleCount]
  );
  const bookingRemainingCount = Math.max(
    0,
    filteredBookingApartments.length - visibleBookingApartments.length
  );

  const [calYear, setCalYear] = useState<number>(todayInfo.year);
  const [calMonth, setCalMonth] = useState<number>(todayInfo.month);
  const [isYearMenuOpen, setIsYearMenuOpen] = useState(false);
  const yearDropdownRef = useRef<HTMLDivElement>(null);

  const [checkInIso, setCheckInIso] = useState<string | null>(null);
  const [checkOutIso, setCheckOutIso] = useState<string | null>(null);
  const [rangeWarning, setRangeWarning] = useState(false);

  // Guest details form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [guestsCount, setGuestsCount] = useState(2);
  const [arrivalTime, setArrivalTime] = useState(t.arrivalTimes[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{
    fullName?: string;
    phone?: string;
    idNumber?: string;
  }>({});

  // Promo / Discount code state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Payment confirmation state
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [copiedField, setCopiedField] = useState<'ref' | 'account' | 'iban' | null>(null);
  const [qrImgError, setQrImgError] = useState(false);
  const processingTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialApartmentId) {
      setTargetAptCount(1);
      setSelectedAptIds([initialApartmentId]);
      setStep('calendar');
      setCheckInIso(null);
      setCheckOutIso(null);
      setRangeWarning(false);
    }
  }, [initialApartmentId]);

  useEffect(() => {
    setArrivalTime(t.arrivalTimes[0]);
  }, [t.arrivalTimes]);

  // Close year dropdown on outside click or Escape
  useEffect(() => {
    if (!isYearMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (yearDropdownRef.current && !yearDropdownRef.current.contains(e.target as Node)) {
        setIsYearMenuOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsYearMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isYearMenuOpen]);

  useEffect(() => {
    return () => {
      if (processingTimerRef.current !== null) {
        window.clearTimeout(processingTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const selectedApartments: ApartmentItem[] = useMemo(() => {
    return selectedAptIds
      .map((id) => apartments.find((a) => a.id === id))
      .filter((a): a is ApartmentItem => Boolean(a));
  }, [selectedAptIds, apartments]);

  const primaryApt = selectedApartments[0] ?? null;
  const totalNightlyPrice = useMemo(
    () => selectedApartments.reduce((sum, a) => sum + a.nightlyPrice, 0),
    [selectedApartments]
  );
  const maxTotalGuests = useMemo(
    () => selectedApartments.reduce((sum, a) => sum + a.guests, 0),
    [selectedApartments]
  );

  useEffect(() => {
    if (maxTotalGuests > 0 && guestsCount > maxTotalGuests) {
      setGuestsCount(maxTotalGuests);
    }
  }, [maxTotalGuests, guestsCount]);

  const nights = useMemo(() => {
    if (!checkInIso || !checkOutIso) return 0;
    return Math.max(0, diffDaysIso(checkInIso, checkOutIso));
  }, [checkInIso, checkOutIso]);

  const periodPricing = useMemo(
    () => calculateStayPricing(selectedApartments, checkInIso, checkOutIso),
    [calculateStayPricing, selectedApartments, checkInIso, checkOutIso]
  );

  const subtotalBeforeDiscount = periodPricing.subtotal;

  const activePromo = useMemo<{
    offer: ManagedOffer;
    discountAmount: number;
    source: 'coupon' | 'auto';
  } | null>(() => {
    if (subtotalBeforeDiscount <= 0 || selectedApartments.length === 0) return null;
    const ctx = {
      apartments: selectedApartments,
      nights,
      checkInIso: checkInIso ?? '',
      subtotal: subtotalBeforeDiscount,
    };
    if (appliedCouponCode) {
      const found = findCouponByCode(appliedCouponCode);
      if (found) {
        const check = validateOfferForBooking(found, ctx);
        if (check.ok) {
          return { offer: found, discountAmount: check.discountAmount, source: 'coupon' };
        }
      }
    }
    const auto = findBestAutoOffer(ctx);
    if (auto) {
      return { offer: auto.offer, discountAmount: auto.discountAmount, source: 'auto' };
    }
    return null;
  }, [
    subtotalBeforeDiscount,
    selectedApartments,
    nights,
    checkInIso,
    appliedCouponCode,
    findCouponByCode,
    findBestAutoOffer,
  ]);

  const discountAmount = activePromo?.discountAmount ?? 0;
  const estimatedTotal = Math.max(0, subtotalBeforeDiscount - discountAmount);

  function handleApplyCoupon() {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setCouponError(isArabic ? 'أدخل كود الخصم أولاً.' : 'Enter a discount code first.');
      return;
    }
    const found = findCouponByCode(clean);
    if (!found) {
      setCouponError(isArabic ? 'كود الخصم غير موجود.' : 'Discount code not found.');
      return;
    }
    const res = validateOfferForBooking(found, {
      apartments: selectedApartments,
      nights,
      checkInIso: checkInIso ?? '',
      subtotal: subtotalBeforeDiscount,
    });
    if (!res.ok) {
      setCouponError(isArabic ? res.reasonAr ?? 'الكود غير صالح.' : res.reasonEn ?? 'Invalid code.');
      return;
    }
    setAppliedCouponCode(found.code);
    setCouponError(null);
    onActionNotice(
      isArabic
        ? `تم تطبيق الكود ${found.code} بنجاح`
        : `Code ${found.code} applied successfully`
    );
  }

  function handleRemoveCoupon() {
    setAppliedCouponCode(null);
    setCouponInput('');
    setCouponError(null);
  }

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: formatIsoDate(calYear, calMonth, d) });
    }
    return cells;
  }, [calYear, calMonth]);

  const activeStepperIndex =
    step === 'apartment'
      ? 0
      : step === 'calendar'
        ? 1
        : step === 'details'
          ? 2
          : 3;

  function scrollTopSmooth() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function isAnySelectedClosedOnIso(dateIso: string): boolean {
    if (selectedApartments.length === 0) return false;
    return selectedApartments.some((apt) =>
      isApartmentClosedOnDate(apt.number, apt.category, dateIso)
    );
  }

  function isAnySelectedBookedOnDay(year: number, month: number, day: number): boolean {
    if (selectedApartments.length === 0) return false;
    const iso = formatIsoDate(year, month, day);
    return selectedApartments.some(
      (apt) =>
        isApartmentDateBooked(apt.number, year, month, day) ||
        isApartmentClosedOnDate(apt.number, apt.category, iso)
    );
  }

  function hasAnyBookedInRange(startIso: string, endIso: string): boolean {
    if (selectedApartments.length === 0) return true;
    return selectedApartments.some(
      (apt) =>
        hasBookedDayInRange(apt.number, startIso, endIso) ||
        hasClosureInRange(apt.number, apt.category, startIso, endIso)
    );
  }

  function handleChangeTargetCount(nextCount: number) {
    const clamped = Math.max(1, Math.min(MAX_TARGET_APARTMENTS, nextCount));
    setTargetAptCount(clamped);
    if (selectedAptIds.length > clamped) {
      setSelectedAptIds((prev) => prev.slice(0, clamped));
      onActionNotice(
        isArabic
          ? `تم تحديث عدد الشقق المطلوبة إلى ${formatAptCountLabel(clamped, true)}`
          : `Updated required apartments to ${clamped}`
      );
    }
  }

  function handleToggleApartment(apt: ApartmentItem) {
    // Fast single-apartment flow when target is 1
    if (targetAptCount === 1) {
      setSelectedAptIds([apt.id]);
      setCheckInIso(null);
      setCheckOutIso(null);
      setRangeWarning(false);
      setGuestsCount(Math.min(2, apt.guests));
      setStep('calendar');
      scrollTopSmooth();
      return;
    }

    // Multi-apartment toggle selection
    if (selectedAptIds.includes(apt.id)) {
      setSelectedAptIds((prev) => prev.filter((id) => id !== apt.id));
      return;
    }

    if (selectedAptIds.length >= targetAptCount) {
      onActionNotice(
        isArabic
          ? `لقد حددت العدد المطلوب بالفعل (${selectedAptIds.length} من ${targetAptCount}). يمكنك إزالة شقة أو زيادة العدد بالأعلى.`
          : `You already selected ${selectedAptIds.length} of ${targetAptCount} apartments. Remove one or increase the count above.`
      );
      return;
    }

    const nextIds = [...selectedAptIds, apt.id];
    setSelectedAptIds(nextIds);

    if (nextIds.length === targetAptCount) {
      onActionNotice(
        isArabic
          ? `اكتمل اختيار الشقق (${targetAptCount} من ${targetAptCount}) — اضغط متابعة لاختيار التواريخ`
          : `All ${targetAptCount} apartments selected — tap Continue to Dates`
      );
    }
  }

  function handleProceedMultiSelection() {
    if (selectedAptIds.length !== targetAptCount) return;
    setCheckInIso(null);
    setCheckOutIso(null);
    setRangeWarning(false);
    setStep('calendar');
    scrollTopSmooth();
  }

  function handleSelectYear(yr: number) {
    setCalYear(yr);
    if (yr === todayInfo.year && calMonth < todayInfo.month) {
      setCalMonth(todayInfo.month);
    }
    setIsYearMenuOpen(false);
  }

  function shiftMonth(delta: -1 | 1) {
    let nextMonth = calMonth + delta;
    let nextYear = calYear;
    if (nextMonth < 0) {
      if (availableYears.includes(calYear - 1)) {
        nextMonth = 11;
        nextYear = calYear - 1;
      } else {
        return;
      }
    } else if (nextMonth > 11) {
      if (availableYears.includes(calYear + 1)) {
        nextMonth = 0;
        nextYear = calYear + 1;
      } else {
        return;
      }
    }
    if (nextYear === todayInfo.year && nextMonth < todayInfo.month) return;
    setCalYear(nextYear);
    setCalMonth(nextMonth);
  }

  function applyQuickNights(targetNights: number) {
    if (selectedApartments.length === 0 || !checkInIso) return;
    const clamped = Math.max(1, Math.min(30, targetNights));
    const candidateOut = addDaysIso(checkInIso, clamped);
    if (hasAnyBookedInRange(checkInIso, candidateOut)) {
      setRangeWarning(true);
      onActionNotice(
        isArabic
          ? 'توجد أيام محجوزة ضمن هذا العدد من الليالي؛ اختر مدة أقصر أو تاريخ دخول آخر.'
          : 'Some dates in that range are booked. Please choose fewer nights or another check-in.'
      );
      return;
    }
    setRangeWarning(false);
    setCheckOutIso(candidateOut);
  }

  function handleDayClick(_day: number, iso: string) {
    if (selectedApartments.length === 0) return;
    setRangeWarning(false);

    if (!checkInIso || (checkInIso && checkOutIso)) {
      setCheckInIso(iso);
      setCheckOutIso(null);
      return;
    }

    if (iso <= checkInIso) {
      setCheckInIso(iso);
      setCheckOutIso(null);
      return;
    }

    if (hasAnyBookedInRange(checkInIso, iso)) {
      setRangeWarning(true);
      setCheckInIso(iso);
      setCheckOutIso(null);
      return;
    }

    setCheckOutIso(iso);
  }

  function handleConfirmCalendar() {
    if (selectedApartments.length === 0 || !checkInIso || !checkOutIso || nights < 1) return;
    setStep('details');
    scrollTopSmooth();
  }

  function handleSubmitDetails(e: FormEvent) {
    e.preventDefault();
    if (!primaryApt || !checkInIso || !checkOutIso) return;

    const nextErrors: { fullName?: string; phone?: string; idNumber?: string } = {};
    if (fullName.trim().length < 3) nextErrors.fullName = t.step3.errors.fullName;
    if (phone.replace(/\D/g, '').length < 8) nextErrors.phone = t.step3.errors.phone;
    if (idNumber.replace(/\D/g, '').length < 6) nextErrors.idNumber = t.step3.errors.idNumber;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const now = new Date();
    const issuedLabel = formatIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    const nextReceipt: ReceiptData = {
      reference: generateBookingReference(now.getFullYear()),
      apartmentName:
        selectedApartments.length > 1
          ? selectedApartments.map((a) => a.name).join('، ')
          : primaryApt.name,
      apartmentNumber: primaryApt.number,
      categoryLabel:
        selectedApartments.length > 1
          ? formatAptCountLabel(selectedApartments.length, isArabic)
          : primaryApt.categoryLabel,
      apartmentsList: selectedApartments.map((a) => ({
        number: a.number,
        name: a.name,
        categoryLabel: a.categoryLabel,
        nightlyPrice: a.nightlyPrice,
      })),
      checkInIso,
      checkOutIso,
      nights,
      nightlyPrice:
        periodPricing.overriddenNightsCount > 0 && nights > 0
          ? periodPricing.avgNightlyTotal
          : totalNightlyPrice,
      originalTotal: subtotalBeforeDiscount,
      discountAmount,
      appliedOfferCode: activePromo?.offer.code || undefined,
      appliedOfferTitle: activePromo
        ? isArabic
          ? activePromo.offer.titleAr
          : activePromo.offer.titleEn
        : undefined,
      totalPrice: estimatedTotal,
      guestName: fullName.trim(),
      guestPhone: phone.trim(),
      guestIdNumber: idNumber.trim(),
      guestsCount,
      arrivalTime,
      notes: notes.trim(),
      createdAtLabel: issuedLabel,
    };

    if (activePromo) {
      recordOfferUsage(activePromo.offer.id);
    }

    setReceipt(nextReceipt);
    setCopiedField(null);
    setStep('processing');
    scrollTopSmooth();

    if (processingTimerRef.current !== null) {
      window.clearTimeout(processingTimerRef.current);
    }
    processingTimerRef.current = window.setTimeout(() => {
      setStep('pending');
      processingTimerRef.current = null;
    }, 1700);
  }

  async function handleCopyValue(
    value: string,
    field: 'ref' | 'account' | 'iban',
    noticeText: string
  ) {
    let ok = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      ok = copyWithTextareaFallback(value);
    }
    if (ok) {
      setCopiedField(field);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedField(null);
        copyTimerRef.current = null;
      }, 2200);
      onActionNotice(noticeText);
    }
  }

  function handleStartOver() {
    setTargetAptCount(1);
    setSelectedAptIds([]);
    setCheckInIso(null);
    setCheckOutIso(null);
    setRangeWarning(false);
    setFullName('');
    setPhone('');
    setIdNumber('');
    setNotes('');
    setErrors({});
    setCouponInput('');
    setAppliedCouponCode(null);
    setCouponError(null);
    setReceipt(null);
    setCopiedField(null);
    setStep('apartment');
    scrollTopSmooth();
  }

  const calendarHint = rangeWarning
    ? t.step2.hintRangeBlocked
    : !checkInIso
      ? t.step2.hintPickCheckIn
      : !checkOutIso
        ? t.step2.hintPickCheckOut
        : t.step2.hintReady;

  const selectedPct = Math.min(
    100,
    Math.round((selectedAptIds.length / Math.max(1, targetAptCount)) * 100)
  );
  const isSelectionComplete = selectedAptIds.length === targetAptCount;
  const remainingAptsToPick = Math.max(0, targetAptCount - selectedAptIds.length);

  return (
    <div
      id="booking-page"
      dir={t.dir}
      className="w-full overflow-x-clip bg-white text-[#232427]"
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      <section className="bg-white px-3 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-14 lg:px-8 lg:pt-14">
        <div className="mx-auto max-w-[1200px]">
          {/* PAGE HEADER */}
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309] sm:text-[13.5px]">
              {t.kicker}
            </p>
            <h1
              className="mt-3 font-bold tracking-tight text-[#232427]"
              style={{
                fontSize: 'clamp(1.9rem, 3.8vw, 3.1rem)',
                lineHeight: isArabic ? 1.28 : 1.15,
              }}
            >
              {t.pageTitle}
            </h1>
            <span
              aria-hidden="true"
              className="mt-5 h-[2px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#BD7F01] to-transparent sm:w-24"
            />
          </div>

          {/* CLEAN LIGHT STEPPER BAR */}
          <nav
            aria-label={t.pageTitle}
            className="mx-auto mt-7 max-w-3xl rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-3 py-3.5 sm:mt-9 sm:rounded-3xl sm:px-6 sm:py-4"
          >
            <ol className="grid grid-cols-4 gap-1.5 sm:gap-3">
              {t.steps.map((s, idx) => {
                const isDone = idx < activeStepperIndex;
                const isCurrent = idx === activeStepperIndex;
                return (
                  <li key={s.id} className="flex flex-col items-center text-center">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 text-[13px] font-bold tabular-nums sm:h-9 sm:w-9 ${
                        isCurrent
                          ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                          : isDone
                            ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                            : 'border-[#C6C0B4] bg-white text-[#6E6F75]'
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4" strokeWidth={2.8} /> : idx + 1}
                    </span>
                    <span
                      className={`mt-1.5 text-[11px] font-bold leading-snug sm:text-[12.5px] ${
                        isCurrent || isDone ? 'text-[#232427]' : 'text-[#6E6F75]'
                      }`}
                    >
                      {s.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* STEP 1 — SELECT NUMBER OF APARTMENTS + PICK APARTMENTS */}
          {step === 'apartment' && (
            <div className={`mt-8 sm:mt-10 ${targetAptCount > 1 ? 'pb-24 sm:pb-20' : ''}`}>
              <div className="text-center">
                <h2 className="text-[21px] font-bold text-[#232427] sm:text-[26px]">
                  {t.step1.title}
                </h2>
                <p className="mx-auto mt-2 max-w-[56ch] text-[14px] font-medium leading-[1.85] text-[#4E4F54] sm:text-[15.5px]">
                  {t.step1.subtitle}
                </p>
              </div>

              {/* INTERACTIVE APARTMENT COUNT SELECTOR */}
              <div className="mx-auto mt-6 max-w-3xl rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:rounded-3xl sm:p-6">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div className="flex items-center gap-3 text-center sm:text-start">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#A87B1F] bg-[#414145] text-[#EBC35F]">
                      <Building2 className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <div>
                      <h3 className="text-[15.5px] font-extrabold text-[#232427] sm:text-[16.5px]">
                        {t.step1.countTitle}
                      </h3>
                      <p className="mt-0.5 text-[12.5px] font-medium text-[#55565C]">
                        {t.step1.countSubtitle}
                      </p>
                    </div>
                  </div>

                  {/* Stepper Control */}
                  <div className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-[#C6C0B4] bg-white p-1.5 shadow-xs">
                    <button
                      type="button"
                      onClick={() => handleChangeTargetCount(targetAptCount - 1)}
                      disabled={targetAptCount <= 1}
                      aria-label={isArabic ? 'تقليل عدد الشقق' : 'Decrease apartments'}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white text-[#232427] transition-colors hover:border-[#8F6309] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Minus className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                    <span className="min-w-[54px] text-center text-[18px] font-extrabold text-[#232427] tabular-nums">
                      {targetAptCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleChangeTargetCount(targetAptCount + 1)}
                      disabled={targetAptCount >= MAX_TARGET_APARTMENTS}
                      aria-label={isArabic ? 'زيادة عدد الشقق' : 'Increase apartments'}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_100%)] text-[#1B1B1D] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                {/* Quick Count Preset Pills */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t-2 border-[#E4E0D7] pt-4 sm:justify-start">
                  {QUICK_APT_COUNT_PRESETS.map((num) => {
                    const active = targetAptCount === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleChangeTargetCount(num)}
                        className={`min-h-[38px] cursor-pointer rounded-full border-2 px-4 py-1 text-[13px] font-bold tabular-nums transition-colors ${
                          active
                            ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                            : 'border-[#C6C0B4] bg-white text-[#2B2C30] hover:border-[#8F6309]'
                        }`}
                      >
                        {formatAptCountLabel(num, isArabic)}
                      </button>
                    );
                  })}
                </div>

                {/* LIVE MULTI-APARTMENT PROGRESS COUNTER (visible when choosing > 1 unit) */}
                {targetAptCount > 1 && (
                  <div className="mt-4 rounded-2xl border-2 border-[#C89119] bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-7 items-center rounded-full border-2 px-3 text-[12.5px] font-extrabold tabular-nums ${
                            isSelectionComplete
                              ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                              : 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                          }`}
                        >
                          {isArabic
                            ? `${selectedAptIds.length} من ${targetAptCount}`
                            : `${selectedAptIds.length} of ${targetAptCount}`}
                        </span>
                        <span className="text-[13.5px] font-bold text-[#232427]">
                          {isSelectionComplete
                            ? isArabic
                              ? 'اكتمل اختيار الشقق المطلوبة ✓'
                              : 'All required apartments selected ✓'
                            : isArabic
                              ? `متبقي اختيار ${formatAptCountLabel(remainingAptsToPick, true)}`
                              : `${remainingAptsToPick} more to select`}
                        </span>
                      </div>

                      {selectedApartments.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedAptIds([])}
                          className="cursor-pointer text-[12px] font-bold text-[#8F212B] hover:underline"
                        >
                          {liveB.step1.clearAllCta}
                        </button>
                      )}
                    </div>

                    {/* Progress Track */}
                    <div className="mt-3 h-[9px] w-full overflow-hidden rounded-full border border-[#D4CEC2] bg-[#ECE7DC]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ease-out ${
                          isSelectionComplete
                            ? 'bg-[linear-gradient(90deg,#2F8046_0%,#5BAA72_100%)]'
                            : 'bg-[linear-gradient(90deg,#A27008_0%,#C89119_55%,#E6BF5A_100%)]'
                        } ${isArabic ? 'ms-auto' : 'me-auto'}`}
                        style={{ width: `${selectedPct}%` }}
                      />
                    </div>

                    {/* Selected Apartment Chips */}
                    {selectedApartments.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {selectedApartments.map((apt) => (
                          <button
                            key={apt.id}
                            type="button"
                            onClick={() =>
                              setSelectedAptIds((prev) => prev.filter((id) => id !== apt.id))
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#A87B1F] bg-[#414145] px-3 py-1 text-[12px] font-bold text-[#EBC35F] transition-opacity hover:opacity-90"
                          >
                            <span>{apt.name}</span>
                            <X className="h-3.5 w-3.5" strokeWidth={2.6} />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Continue CTA inside header bar */}
                    <div className="mt-4 flex justify-center sm:justify-end">
                      <button
                        type="button"
                        disabled={!isSelectionComplete}
                        onClick={handleProceedMultiSelection}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-6 py-2 text-[14px] font-bold text-[#1B1B1D] transition-transform hover:-translate-y-0.5 active:scale-[0.985] enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <span>{t.step1.continueMultiCta(targetAptCount)}</span>
                        <ForwardArrow className="h-4 w-4" strokeWidth={2.4} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick apartment number search */}
              <div className="mx-auto mt-5 flex max-w-md flex-col items-center gap-2">
                <div className="relative w-full">
                  <Search
                    className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5E64]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={step1Query}
                    onChange={(e) => {
                      setStep1Query(e.target.value);
                      setStep1VisibleCount(12);
                    }}
                    placeholder={liveB.step1.searchPlaceholder}
                    className="h-[46px] w-full rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] ps-10 pe-9 text-[13.5px] font-semibold text-[#232427] placeholder:text-[#6E6F75] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                  />
                  {step1Query && (
                    <button
                      type="button"
                      onClick={() => {
                        setStep1Query('');
                        setStep1VisibleCount(12);
                      }}
                      aria-label={isArabic ? 'مسح البحث' : 'Clear search'}
                      className="absolute top-1/2 end-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#535459] hover:bg-[#EFECE4]"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.4} />
                    </button>
                  )}
                </div>
              </div>

              {visibleBookingApartments.length > 0 ? (
                <>
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {visibleBookingApartments.map((apt) => {
                      const hasErr = imgErrors[apt.id];
                      const isSelected = targetAptCount > 1 && selectedAptIds.includes(apt.id);
                      const selectionOrder = isSelected ? selectedAptIds.indexOf(apt.id) + 1 : 0;

                      return (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => handleToggleApartment(apt)}
                          aria-pressed={targetAptCount > 1 ? isSelected : undefined}
                          className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 text-center transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01] ${
                            isSelected
                              ? 'border-[#8F6309] bg-[#FBF3DC] shadow-[0_14px_28px_-14px_rgba(143,99,9,0.45)]'
                              : 'border-[#C6C0B4] bg-white hover:border-[#8F6309] hover:shadow-[0_14px_28px_-18px_rgba(35,36,39,0.22)]'
                          }`}
                        >
                          {isSelected && (
                            <span className="absolute top-2.5 end-2.5 z-10 inline-flex h-8 items-center gap-1 rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_100%)] px-2.5 text-[11.5px] font-extrabold text-[#1B1B1D] shadow-sm">
                              <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                              <span className="tabular-nums">{selectionOrder}</span>
                            </span>
                          )}

                          <div
                            className={`aspect-[11/10] w-full overflow-hidden border-b-2 bg-[#F4F2ED] sm:aspect-[4/3] ${
                              isSelected ? 'border-[#C89119]' : 'border-[#E4E0D7]'
                            }`}
                          >
                            {!hasErr ? (
                              <img
                                src={apt.image}
                                alt={apt.name}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setImgErrors((prev) => ({ ...prev, [apt.id]: true }))
                                }
                                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#F6F4EF] text-[#BD7F01]">
                                <BedDouble className="h-8 w-8" strokeWidth={1.6} />
                              </div>
                            )}
                          </div>

                          <div className="flex w-full flex-col items-center justify-center px-3 py-3 sm:py-4">
                            <span
                              className={`text-[17px] font-bold tabular-nums transition-colors sm:text-[20px] ${
                                isSelected
                                  ? 'text-[#8F6309]'
                                  : 'text-[#232427] group-hover:text-[#8F6309]'
                              }`}
                            >
                              {apt.name}
                            </span>
                            {targetAptCount > 1 && (
                              <span
                                className={`mt-0.5 text-[11.5px] font-bold ${
                                  isSelected ? 'text-[#5C4005]' : 'text-[#6E6F75]'
                                }`}
                              >
                                {apt.nightlyPrice} {t.currency} / {t.perNight}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Polished Apartment Navigator — STRICTLY inside Step 1 */}
                  {filteredBookingApartments.length > 12 && (
                    <div className="mx-auto mt-9 max-w-[680px] rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-5 py-5 shadow-[0_14px_30px_-22px_rgba(35,36,39,0.24)] sm:px-7 sm:py-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-bold sm:text-[13.5px]">
                        <span className="text-[#232427]">
                          {liveB.step1.browseTitle}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-[#C89119]/50 bg-[#FBF3DC] px-3 py-0.5 text-[12px] font-bold text-[#8F6309] tabular-nums">
                          {isArabic
                            ? `${visibleBookingApartments.length} / ${filteredBookingApartments.length} شقة`
                            : `${visibleBookingApartments.length} / ${filteredBookingApartments.length}`}
                        </span>
                      </div>

                      <div className="mt-3 h-[8px] w-full overflow-hidden rounded-full border border-[#D4CEC2] bg-[#EAE5D9]">
                        <div
                          className={`h-full rounded-full bg-[linear-gradient(90deg,#A27008_0%,#C89119_50%,#E6BF5A_100%)] transition-[width] duration-300 ease-out ${
                            isArabic ? 'ms-auto' : 'me-auto'
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                (visibleBookingApartments.length /
                                  filteredBookingApartments.length) *
                                  100
                              )
                            )}%`,
                          }}
                        />
                      </div>

                      {bookingRemainingCount > 0 ? (
                        <div className="mt-4 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
                          <button
                            type="button"
                            onClick={() =>
                              setStep1VisibleCount((prev) =>
                                Math.min(filteredBookingApartments.length, prev + 12)
                              )
                            }
                            className="inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-6 py-2 text-[14px] font-bold text-[#1B1B1D] shadow-[0_6px_16px_-8px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]"
                          >
                            {isArabic
                              ? `عرض المزيد (المتبقي ${bookingRemainingCount})`
                              : `Show More (${bookingRemainingCount} left)`}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setStep1VisibleCount(filteredBookingApartments.length)
                            }
                            className="inline-flex min-h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-6 py-2 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#F3F0E8] sm:min-w-[140px]"
                          >
                            {isArabic
                              ? `عرض الكل (${filteredBookingApartments.length})`
                              : `Show All (${filteredBookingApartments.length})`}
                          </button>
                        </div>
                      ) : (
                        <div className="mt-4 flex justify-center">
                          <button
                            type="button"
                            onClick={() => {
                              setStep1VisibleCount(12);
                              scrollTopSmooth();
                            }}
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white px-6 py-2 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#F3F0E8]"
                          >
                            {liveB.step1.backToFirstLabel}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-7 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-8 text-center">
                  <p className="text-[15.5px] font-bold text-[#232427]">
                    {liveB.step1.emptyTitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStep1Query('');
                      setStep1VisibleCount(12);
                    }}
                    className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white px-5 py-1.5 text-[13px] font-bold text-[#232427]"
                  >
                    {liveB.step1.emptyCta}
                  </button>
                </div>
              )}

              {/* Floating Live Selection Pill when picking multiple apartments */}
              {targetAptCount > 1 && (
                <div className="pointer-events-none fixed inset-x-0 bottom-[78px] z-40 flex justify-center px-3 md:bottom-[88px] lg:bottom-[98px]">
                  <div className="pointer-events-auto flex w-full max-w-[540px] items-center justify-between gap-3 rounded-full border-2 border-[#9E731A] bg-[linear-gradient(180deg,rgba(78,79,84,0.97)_0%,rgba(48,49,53,0.99)_100%)] px-4 py-2.5 text-white shadow-[0_14px_30px_-8px_rgba(24,24,26,0.52)] backdrop-blur-md">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`inline-flex h-8 shrink-0 items-center rounded-full px-3 text-[12.5px] font-extrabold tabular-nums ${
                          isSelectionComplete
                            ? 'bg-[#4C9A63] text-white'
                            : 'bg-[#E6BF5A] text-[#1B1B1D]'
                        }`}
                      >
                        {selectedAptIds.length} / {targetAptCount}
                      </span>
                      <span className="truncate text-[13px] font-bold text-[#F4EFE6]">
                        {isSelectionComplete
                          ? isArabic
                            ? 'جاهز للمتابعة!'
                            : 'Ready!'
                          : isArabic
                            ? `اختر ${formatAptCountLabel(remainingAptsToPick, true)} أخرى`
                            : `Pick ${remainingAptsToPick} more`}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={!isSelectionComplete}
                      onClick={handleProceedMultiSelection}
                      className="inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full border-2 border-[#F3D88B] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 text-[12.5px] font-extrabold text-[#1B1B1D] enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <span>{liveB.step1.continueCta}</span>
                      <ForwardArrow className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2 — INTERACTIVE AVAILABILITY CALENDAR WITH YEAR DROPDOWN UP TO 2035 */}
          {step === 'calendar' && primaryApt && (
            <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
              {/* Selected Apartment(s) Compact Header */}
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:flex-row sm:rounded-3xl sm:p-5">
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center">
                  <img
                    src={primaryApt.image}
                    alt={primaryApt.name}
                    referrerPolicy="no-referrer"
                    className="h-16 w-20 shrink-0 rounded-xl border-2 border-[#C6C0B4] object-cover sm:h-18 sm:w-24"
                  />
                  <div className="text-center sm:text-start">
                    <p className="text-[12px] font-bold text-[#8F6309]">
                      {selectedApartments.length > 1
                        ? isArabic
                          ? `حجز جماعي (${formatAptCountLabel(selectedApartments.length, true)})`
                          : `Multi-unit (${selectedApartments.length} apartments)`
                        : primaryApt.categoryLabel}
                    </p>
                    <h2 className="text-[18px] font-bold text-[#232427] tabular-nums sm:text-[21px]">
                      {selectedApartments.length > 1
                        ? selectedApartments.map((a) => a.name).join(' · ')
                        : primaryApt.name}
                    </h2>
                    <p className="text-[13px] font-semibold text-[#55565C] tabular-nums">
                      {totalNightlyPrice} {t.currency} / {t.perNight}
                      {selectedApartments.length > 1
                        ? isArabic
                          ? ' (إجمالي الشقق معاً)'
                          : ' (combined rate)'
                        : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStep('apartment');
                    scrollTopSmooth();
                  }}
                  className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white px-5 py-1.5 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#F3F1EC]"
                >
                  {selectedApartments.length > 1
                    ? isArabic
                      ? 'تغيير الشقق'
                      : 'Change Apartments'
                    : t.step2.changeAptCta}
                </button>
              </div>

              {/* Calendar Main Panel */}
              <div className="mt-5 rounded-2xl border-2 border-[#C6C0B4] bg-white p-4 sm:rounded-3xl sm:p-6 md:p-7">
                <div className="text-center">
                  <h3 className="inline-flex items-center justify-center gap-2 text-[20px] font-bold text-[#232427] sm:text-[24px]">
                    <Calendar className="h-5 w-5 text-[#BD7F01]" strokeWidth={2.2} />
                    <span>{t.step2.title}</span>
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[56ch] text-[13.5px] font-medium leading-[1.8] text-[#4E4F54] sm:text-[14.5px]">
                    {t.step2.subtitle}
                  </p>
                </div>

                {/* YEAR DROPDOWN SELECTOR (current year → 2035) */}
                <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t-2 border-[#E4E0D7] pt-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[13px] font-bold text-[#232427]">{t.step2.yearLabel}</p>
                    <p className="text-[12px] font-medium text-[#64656B]">
                      {isArabic
                        ? `اضغط لاختيار السنة (${todayInfo.year} – ${LAST_BOOKABLE_YEAR})`
                        : `Click to choose a year (${todayInfo.year} – ${LAST_BOOKABLE_YEAR})`}
                    </p>
                  </div>

                  <div ref={yearDropdownRef} className="relative w-full sm:w-[190px]">
                    <button
                      type="button"
                      onClick={() => setIsYearMenuOpen((prev) => !prev)}
                      aria-haspopup="listbox"
                      aria-expanded={isYearMenuOpen}
                      className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-full border-2 px-5 py-2 text-[15px] font-extrabold tabular-nums transition-colors ${
                        isYearMenuOpen
                          ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                          : 'border-[#C6C0B4] bg-[#FAF9F6] text-[#232427] hover:border-[#8F6309]'
                      }`}
                    >
                      <span>{calYear}</span>
                      <ChevronDown
                        className={`h-4.5 w-4.5 text-[#8F6309] transition-transform duration-150 ${
                          isYearMenuOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={2.5}
                      />
                    </button>

                    {isYearMenuOpen && (
                      <ul
                        role="listbox"
                        aria-label={t.step2.yearLabel}
                        className="absolute inset-x-0 top-[calc(100%+8px)] z-30 max-h-[248px] overflow-y-auto rounded-2xl border-2 border-[#C6C0B4] bg-white p-1.5 shadow-[0_18px_38px_-14px_rgba(35,36,39,0.28)]"
                      >
                        {availableYears.map((yr) => {
                          const active = yr === calYear;
                          return (
                            <li key={yr}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => handleSelectYear(yr)}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-[14.5px] font-bold tabular-nums transition-colors ${
                                  active
                                    ? 'bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_100%)] text-[#1B1B1D]'
                                    : 'text-[#232427] hover:bg-[#FAF9F6] hover:text-[#8F6309]'
                                }`}
                              >
                                <span>{yr}</span>
                                {active && <Check className="h-4 w-4" strokeWidth={2.8} />}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Month Name Selector Grid */}
                <div className="mt-5">
                  <p className="text-[12.5px] font-bold text-[#5D5E64]">
                    {t.step2.monthLabel}
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                    {t.months.map((mName, idx) => {
                      const active = calMonth === idx;
                      const isPastMonth =
                        calYear === todayInfo.year && idx < todayInfo.month;
                      return (
                        <button
                          key={mName}
                          type="button"
                          disabled={isPastMonth}
                          onClick={() => setCalMonth(idx)}
                          className={`min-h-[38px] rounded-xl border-2 px-2 py-1.5 text-[12.5px] font-bold transition-colors sm:text-[13px] ${
                            active
                              ? 'cursor-pointer border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                              : isPastMonth
                                ? 'cursor-not-allowed border-[#EAE6DE] bg-[#F7F6F3] text-[#B0AFA9]'
                                : 'cursor-pointer border-[#D7D1C5] bg-white text-[#2B2C30] hover:border-[#8F6309]'
                          }`}
                        >
                          {mName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Month Bar + Legend */}
                <div className="mt-6 flex flex-col items-center justify-between gap-3 border-y-2 border-[#C6C0B4] py-3.5 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => shiftMonth(-1)}
                      aria-label={isArabic ? 'الشهر السابق' : 'Previous month'}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#232427] hover:border-[#8F6309]"
                    >
                      <PrevIcon className="h-4.5 w-4.5" strokeWidth={2.4} />
                    </button>
                    <span className="min-w-[140px] text-center text-[17px] font-bold text-[#232427] tabular-nums">
                      {t.months[calMonth]} {calYear}
                    </span>
                    <button
                      type="button"
                      onClick={() => shiftMonth(1)}
                      aria-label={isArabic ? 'الشهر التالي' : 'Next month'}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#232427] hover:border-[#8F6309]"
                    >
                      <NextIcon className="h-4.5 w-4.5" strokeWidth={2.4} />
                    </button>
                  </div>

                  {/* Color Legend */}
                  <div className="flex flex-wrap items-center justify-center gap-4 text-[12.5px] font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#1A5A2B]">
                      <span className="h-3.5 w-3.5 rounded-md border-2 border-[#5BAA72] bg-[#E3F5E8]" />
                      {t.step2.legendAvailable}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#8E222B]">
                      <span className="h-3.5 w-3.5 rounded-md border-2 border-[#D77E86] bg-[#FDE6E8]" />
                      {t.step2.legendBooked}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#8F6309]">
                      <span className="h-3.5 w-3.5 rounded-md border-2 border-[#8F6309] bg-[#E6BF5A]" />
                      {t.step2.legendSelected}
                    </span>
                  </div>
                </div>

                {/* Weekday Header */}
                <div className="mt-4 grid grid-cols-7 gap-1 text-center sm:gap-2">
                  {t.weekdays.map((wd) => (
                    <div
                      key={wd}
                      className="truncate py-1.5 text-[9.5px] font-bold text-[#5D5E64] min-[390px]:text-[11px] sm:text-[13px]"
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
                  {calendarCells.map((cell, idx) => {
                    if (cell.day === null || !cell.iso) {
                      return <div key={`empty-${idx}`} aria-hidden="true" />;
                    }
                    const isPast = cell.iso < todayInfo.iso;
                    const isClosed = !isPast && isAnySelectedClosedOnIso(cell.iso);
                    const isBooked = isAnySelectedBookedOnDay(calYear, calMonth, cell.day);
                    const isCheckIn = cell.iso === checkInIso;
                    const isCheckOut = cell.iso === checkOutIso;
                    const isInRange =
                      !!checkInIso &&
                      !!checkOutIso &&
                      cell.iso > checkInIso &&
                      cell.iso < checkOutIso;

                    const isDisabled = isPast || isBooked;

                    const singleDayPrice =
                      !isPast && !isBooked && selectedApartments.length === 1
                        ? getNightlyPriceRule(
                            selectedApartments[0].number,
                            selectedApartments[0].category,
                            cell.iso
                          )
                        : null;
                    const closureNote =
                      isClosed && selectedApartments.length > 0
                        ? selectedApartments
                            .map((apt) =>
                              getClosureForApartmentDate(apt.number, apt.category, cell.iso as string)
                            )
                            .find(Boolean)?.label
                        : undefined;

                    let cellClasses =
                      'border-[#79BE8C] bg-[#EBF7EE] text-[#165528] hover:border-[#2F8046] hover:bg-[#DCF1E1] cursor-pointer';
                    if (isPast) {
                      cellClasses =
                        'border-[#E7E3DA] bg-[#F5F4F0] text-[#ABA9A2] cursor-not-allowed';
                    } else if (isBooked) {
                      cellClasses =
                        'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B] cursor-not-allowed line-through';
                    } else if (isCheckIn || isCheckOut) {
                      cellClasses =
                        'border-[#8F6309] bg-[linear-gradient(180deg,#F5DD96_0%,#D9A52E_100%)] text-[#1B1B1D] shadow-[0_4px_12px_-6px_rgba(143,99,9,0.55)] cursor-pointer';
                    } else if (isInRange) {
                      cellClasses =
                        'border-[#D4AE4E] bg-[#FBF2D6] text-[#5F4105] cursor-pointer';
                    }

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handleDayClick(cell.day as number, cell.iso as string)}
                        title={
                          closureNote
                            ? isArabic
                              ? `مغلق: ${closureNote}`
                              : `Closed: ${closureNote}`
                            : singleDayPrice
                              ? `${singleDayPrice.nightlyRate} ${t.currency}${singleDayPrice.label ? ` · ${singleDayPrice.label}` : ''}`
                              : undefined
                        }
                        aria-label={`${cell.iso} — ${
                          isClosed
                            ? isArabic ? 'مغلق غير قابل للحجز' : 'Closed'
                            : isBooked
                              ? t.step2.legendBooked
                              : isPast
                                ? ''
                                : t.step2.legendAvailable
                        }`}
                        className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl border-2 text-[13.5px] font-bold tabular-nums transition-colors sm:min-h-[54px] sm:text-[15px] ${cellClasses}`}
                      >
                        <span>{cell.day}</span>
                        {singleDayPrice && (
                          <span
                            className={`mt-0.5 text-[9px] font-extrabold leading-none tabular-nums sm:text-[10px] ${
                              isCheckIn || isCheckOut ? 'text-[#3D2902]' : 'text-[#8F6309]'
                            }`}
                          >
                            {singleDayPrice.nightlyRate}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Live Selection Hint */}
                <p
                  className={`mt-5 rounded-xl border-2 px-4 py-2.5 text-center text-[13.5px] font-bold ${
                    rangeWarning
                      ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                      : 'border-[#E0DAD0] bg-[#FAF9F6] text-[#3A3B3F]'
                  }`}
                >
                  {calendarHint}
                </p>

                {/* Quick Multi-Night Selector */}
                {checkInIso && (
                  <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-[#D7D1C5] bg-[#FAF9F6] px-4 py-3.5 sm:flex-row sm:px-5">
                    <span className="text-[13px] font-bold text-[#232427]">
                      {t.step2.quickNightsLabel}:
                    </span>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => applyQuickNights(Math.max(1, (nights || 2) - 1))}
                        disabled={nights <= 1}
                        aria-label={isArabic ? 'تقليل الليالي' : 'Decrease nights'}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white text-[#232427] transition-colors hover:border-[#8F6309] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" strokeWidth={2.5} />
                      </button>

                      {QUICK_NIGHT_PRESETS.map((preset) => {
                        const isActive = nights === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => applyQuickNights(preset)}
                            className={`min-h-[36px] min-w-[40px] cursor-pointer rounded-full border-2 px-3 py-1 text-[13px] font-bold tabular-nums transition-colors ${
                              isActive
                                ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                                : 'border-[#C6C0B4] bg-white text-[#232427] hover:border-[#8F6309]'
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => applyQuickNights((nights || 0) + 1)}
                        aria-label={isArabic ? 'زيادة الليالي' : 'Increase nights'}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white text-[#232427] transition-colors hover:border-[#8F6309]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Selection Summary Strip */}
                <div className="mt-5 grid grid-cols-2 gap-3 border-t-2 border-[#C6C0B4] pt-5 sm:grid-cols-4">
                  <div className="rounded-xl border-2 border-[#E0DAD0] bg-[#FAF9F6] p-3 text-center">
                    <p className="text-[11.5px] font-semibold text-[#5D5E64]">
                      {t.step2.checkInLabel}
                    </p>
                    <p dir="ltr" className="mt-1 text-[13.5px] font-bold text-[#232427] tabular-nums sm:text-[14.5px]">
                      {checkInIso ?? t.step2.notSelected}
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#E0DAD0] bg-[#FAF9F6] p-3 text-center">
                    <p className="text-[11.5px] font-semibold text-[#5D5E64]">
                      {t.step2.checkOutLabel}
                    </p>
                    <p dir="ltr" className="mt-1 text-[13.5px] font-bold text-[#232427] tabular-nums sm:text-[14.5px]">
                      {checkOutIso ?? t.step2.notSelected}
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#E0DAD0] bg-[#FAF9F6] p-3 text-center">
                    <p className="text-[11.5px] font-semibold text-[#5D5E64]">
                      {t.step2.nightsLabel}
                    </p>
                    <p className="mt-1 text-[14.5px] font-bold text-[#232427] tabular-nums">
                      {nights > 0 ? t.step3.nightsCount(nights) : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#C89119] bg-[#FBF3DC] p-3 text-center">
                    <p className="text-[11.5px] font-semibold text-[#7A5407]">
                      {t.step2.totalLabel}
                    </p>
                    <p className="mt-1 text-[14.5px] font-bold text-[#232427] tabular-nums">
                      {estimatedTotal > 0 ? `${estimatedTotal} ${t.currency}` : '—'}
                    </p>
                  </div>
                </div>

                {periodPricing.overriddenNightsCount > 0 && nights > 0 && (
                  <p className="mt-3 rounded-xl border border-[#C89119] bg-[#FBF3DC] px-3.5 py-2 text-center text-[12px] font-bold text-[#6B4A06]">
                    {isArabic
                      ? `تم تطبيق تسعيرة الفترة على ${periodPricing.overriddenNightsCount} من أصل ${nights} ليلة${periodPricing.appliedLabels.length > 0 ? ` (${periodPricing.appliedLabels.join(' · ')})` : ''}.`
                      : `Custom period rate applied to ${periodPricing.overriddenNightsCount} of ${nights} night(s)${periodPricing.appliedLabels.length > 0 ? ` (${periodPricing.appliedLabels.join(' · ')})` : ''}.`}
                  </p>
                )}

                <p className="mt-3 text-center text-[12px] font-medium text-[#64656B]">
                  {t.step2.previewNote}
                </p>

                {/* Action Buttons */}
                <div className="mt-6 flex flex-col-reverse items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('apartment');
                      scrollTopSmooth();
                    }}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#3A3B3F] bg-white px-6 py-2 text-[14px] font-bold text-[#232427] hover:bg-[#FAF9F6]"
                  >
                    <BackArrow className="h-4 w-4" strokeWidth={2.2} />
                    <span>{t.step2.backCta}</span>
                  </button>

                  {(checkInIso || checkOutIso) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCheckInIso(null);
                        setCheckOutIso(null);
                        setRangeWarning(false);
                      }}
                      className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] px-5 py-2 text-[13.5px] font-bold text-[#4E4F54] hover:border-[#3A3B3F]"
                    >
                      {t.step2.clearDatesCta}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!checkInIso || !checkOutIso || nights < 1}
                    onClick={handleConfirmCalendar}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-10 py-2.5 text-[15px] font-bold text-[#1B1B1D] transition-transform hover:-translate-y-0.5 active:scale-[0.985] enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {t.step2.confirmCta}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 — GUEST DETAILS FORM */}
          {step === 'details' && primaryApt && checkInIso && checkOutIso && (
            <form
              onSubmit={handleSubmitDetails}
              noValidate
              className="mx-auto mt-8 max-w-5xl sm:mt-10"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                <div className="rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 sm:rounded-3xl sm:p-7 lg:col-span-7">
                  <h2 className="text-[22px] font-bold text-[#232427] sm:text-[25px]">
                    {t.step3.title}
                  </h2>
                  <p className="mt-1.5 text-[14px] font-medium leading-[1.8] text-[#4E4F54]">
                    {t.step3.subtitle}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-4 border-t-2 border-[#E4E0D7] pt-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="booking-full-name"
                        className="mb-1.5 block text-[13.5px] font-bold text-[#232427]"
                      >
                        {t.step3.fields.fullName}
                      </label>
                      <input
                        id="booking-full-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }}
                        placeholder={t.step3.fields.fullNamePlaceholder}
                        className="h-[46px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 text-[14px] font-semibold text-[#232427] placeholder:text-[#787980] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-[12.5px] font-bold text-[#9C232D]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="mb-1.5 block text-[13.5px] font-bold text-[#232427]"
                      >
                        {t.step3.fields.phone}
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder={t.step3.fields.phonePlaceholder}
                        className="h-[46px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 text-start text-[14px] font-semibold text-[#232427] tabular-nums placeholder:text-[#787980] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-[12.5px] font-bold text-[#9C232D]">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-id-number"
                        className="mb-1.5 block text-[13.5px] font-bold text-[#232427]"
                      >
                        {t.step3.fields.idNumber}
                      </label>
                      <input
                        id="booking-id-number"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        value={idNumber}
                        onChange={(e) => {
                          setIdNumber(e.target.value);
                          setErrors((prev) => ({ ...prev, idNumber: undefined }));
                        }}
                        placeholder={t.step3.fields.idNumberPlaceholder}
                        className="h-[46px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 text-start text-[14px] font-semibold text-[#232427] tabular-nums placeholder:text-[#787980] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      />
                      {errors.idNumber && (
                        <p className="mt-1 text-[12.5px] font-bold text-[#9C232D]">
                          {errors.idNumber}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-guests"
                        className="mb-1.5 block text-[13.5px] font-bold text-[#232427]"
                      >
                        {t.step3.fields.guests}
                      </label>
                      <select
                        id="booking-guests"
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(Number(e.target.value))}
                        className="h-[46px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-3.5 text-[14px] font-bold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      >
                        {Array.from({ length: Math.max(1, maxTotalGuests) }, (_, i) => i + 1).map(
                          (count) => (
                            <option key={count} value={count}>
                              {count}
                            </option>
                          )
                        )}
                      </select>
                      <p className="mt-1 text-[12px] font-medium text-[#5D5E64]">
                        {t.step3.maxGuestsHint(maxTotalGuests)}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-arrival"
                        className="mb-1.5 block text-[13.5px] font-bold text-[#232427]"
                      >
                        {t.step3.fields.arrivalTime}
                      </label>
                      <select
                        id="booking-arrival"
                        value={arrivalTime}
                        onChange={(e) => setArrivalTime(e.target.value)}
                        className="h-[46px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-3.5 text-[14px] font-bold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      >
                        {t.arrivalTimes.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="booking-notes"
                        className="mb-1.5 block text-[13.5px] font-bold text-[#232427]"
                      >
                        {t.step3.fields.notes}
                      </label>
                      <textarea
                        id="booking-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t.step3.fields.notesPlaceholder}
                        className="w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 py-3 text-[14px] font-semibold text-[#232427] placeholder:text-[#787980] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Booking Summary Sidebar */}
                <aside className="rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-5 sm:rounded-3xl sm:p-6 lg:col-span-5">
                  <h3 className="text-[17px] font-bold text-[#232427]">
                    {t.step3.summaryTitle}
                  </h3>

                  <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#D7D1C5] bg-white">
                    <img
                      src={primaryApt.image}
                      alt={primaryApt.name}
                      referrerPolicy="no-referrer"
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <div className="p-3.5">
                      <p className="text-[12px] font-bold text-[#8F6309]">
                        {selectedApartments.length > 1
                          ? formatAptCountLabel(selectedApartments.length, isArabic)
                          : primaryApt.categoryLabel}
                      </p>
                      <p className="text-[17px] font-bold text-[#232427] tabular-nums">
                        {selectedApartments.map((a) => a.name).join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* Clean Check-in / Check-out Paired Tiles */}
                  <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl border-2 border-[#D7D1C5] bg-white p-3">
                    <div className="text-center">
                      <p className="text-[11px] font-bold text-[#8F6309]">
                        {t.step2.checkInLabel}
                      </p>
                      <p dir="ltr" className="mt-0.5 text-[13.5px] font-extrabold text-[#232427] tabular-nums">
                        {checkInIso}
                      </p>
                    </div>
                    <ForwardArrow className="h-4 w-4 text-[#C89119]" strokeWidth={2.5} />
                    <div className="text-center">
                      <p className="text-[11px] font-bold text-[#8F6309]">
                        {t.step2.checkOutLabel}
                      </p>
                      <p dir="ltr" className="mt-0.5 text-[13.5px] font-extrabold text-[#232427] tabular-nums">
                        {checkOutIso}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-3 divide-y divide-[#D7D1C5] text-[13.5px]">
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="font-semibold text-[#5D5E64]">
                        {t.step2.nightsLabel}
                      </dt>
                      <dd className="font-bold text-[#232427] tabular-nums">
                        {t.step3.nightsCount(nights)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="font-semibold text-[#5D5E64]">{t.step3.rateLine}</dt>
                      <dd className="font-bold text-[#232427] tabular-nums">
                        {totalNightlyPrice} {t.currency}
                      </dd>
                    </div>
                  </dl>

                  {/* Coupon Code Input & Live Auto Offer */}
                  <div className="mt-3 rounded-2xl border-2 border-[#D7D1C5] bg-white p-3">
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold text-[#3A3B3F]">
                      <Tag className="h-3.5 w-3.5 text-[#8F6309]" />
                      <span>{isArabic ? 'هل لديك كود خصم؟' : 'Have a discount code?'}</span>
                    </label>

                    {activePromo?.source === 'coupon' ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#79BE8C] bg-[#EBF7EE] px-3 py-2 text-[12px] font-bold text-[#165528]">
                        <span className="truncate">
                          {activePromo.offer.code} · −{formatOfferDiscount(activePromo.offer, isArabic)}
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          aria-label={isArabic ? 'إزالة الكود' : 'Remove code'}
                          className="cursor-pointer rounded-full p-0.5 hover:bg-[#D4EEDA]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          dir="ltr"
                          value={couponInput}
                          onChange={(e) => {
                            setCouponInput(e.target.value.toUpperCase());
                            if (couponError) setCouponError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleApplyCoupon();
                            }
                          }}
                          placeholder="BRAM15"
                          className="h-9 min-w-0 flex-1 rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] px-3 text-[12.5px] font-bold uppercase text-[#232427] placeholder:text-[#8B8C92] focus:border-[#8F6309] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[#FBF3DC] px-3.5 text-[12px] font-extrabold text-[#5C4005] hover:bg-[#F5E6BC]"
                        >
                          {isArabic ? 'تطبيق' : 'Apply'}
                        </button>
                      </div>
                    )}

                    {couponError && (
                      <p className="mt-1.5 text-[11px] font-bold text-[#9E2A2B]">
                        {couponError}
                      </p>
                    )}

                    {activePromo?.source === 'auto' && (
                      <p className="mt-2 rounded-lg border border-[#D4C396] bg-[#FBF3DC] px-2.5 py-1.5 text-[11px] font-bold text-[#5C4005]">
                        {isArabic ? 'عرض تلقائي مطبّق: ' : 'Auto offer applied: '}
                        {isArabic ? activePromo.offer.titleAr : activePromo.offer.titleEn} (
                        {formatOfferDiscount(activePromo.offer, isArabic)})
                      </p>
                    )}
                  </div>

                  {periodPricing.overriddenNightsCount > 0 && nights > 0 && (
                    <div className="mt-2.5 rounded-xl border border-[#C89119] bg-[#FBF3DC] px-3 py-2 text-[11.5px] font-bold text-[#5C4005]">
                      {isArabic
                        ? `تسعيرة فترة مطبّقة على ${periodPricing.overriddenNightsCount} ليلة${periodPricing.appliedLabels.length > 0 ? ` (${periodPricing.appliedLabels.join(' · ')})` : ''}`
                        : `Period rate applied to ${periodPricing.overriddenNightsCount} night(s)`}
                    </div>
                  )}

                  {discountAmount > 0 && (
                    <div className="mt-2.5 space-y-1 px-1 text-[12.5px] font-bold">
                      <div className="flex items-center justify-between text-[#5D5E64]">
                        <span>{isArabic ? 'الإجمالي قبل الخصم' : 'Subtotal'}</span>
                        <span className="tabular-nums line-through">
                          {subtotalBeforeDiscount} {t.currency}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[#165528]">
                        <span>
                          {isArabic ? 'قيمة الخصم' : 'Discount'}
                          {activePromo?.offer.code ? ` (${activePromo.offer.code})` : ''}
                        </span>
                        <span className="tabular-nums">
                          −{discountAmount} {t.currency}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between rounded-xl border-2 border-[#C89119] bg-[#FBF3DC] px-4 py-3.5">
                    <span className="text-[14px] font-bold text-[#5C4005]">
                      {t.step3.totalLabel}
                    </span>
                    <span className="text-[20px] font-bold text-[#232427] tabular-nums">
                      {estimatedTotal} {t.currency}
                    </span>
                  </div>
                </aside>
              </div>

              <div className="mt-8 flex flex-col items-center justify-center gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-[54px] w-full max-w-[320px] cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-8 py-3 text-[16px] font-bold text-[#1B1B1D] shadow-[0_10px_24px_-10px_rgba(166,114,10,0.48)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]"
                >
                  {t.step3.submitCta}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep('calendar');
                    scrollTopSmooth();
                  }}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#3A3B3F] bg-white px-6 py-1.5 text-[13.5px] font-bold text-[#232427] hover:bg-[#FAF9F6]"
                >
                  <BackArrow className="h-4 w-4" strokeWidth={2.2} />
                  <span>{t.step3.backCta}</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 4 — SPINNING LOADER */}
          {step === 'processing' && (
            <div className="mx-auto mt-10 flex max-w-xl flex-col items-center justify-center rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-6 py-16 text-center sm:py-20">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#EAE3D2] bg-white shadow-sm">
                <Loader2
                  className="h-10 w-10 animate-spin text-[#BD7F01]"
                  strokeWidth={2.4}
                />
              </div>
              <h2 className="mt-6 text-[23px] font-bold text-[#232427] sm:text-[26px]">
                {t.step4.title}
              </h2>
              <p className="mt-2 max-w-[40ch] text-[14.5px] font-medium leading-[1.85] text-[#55565C]">
                {t.step4.subtitle}
              </p>
            </div>
          )}

          {/* STEP 5 — RESERVATION REGISTERED */}
          {step === 'pending' && receipt && (
            <div className="mx-auto mt-10 flex max-w-xl flex-col items-center rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-6 py-12 text-center sm:px-10 sm:py-14">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#C89119] bg-[#FBF3DC] text-[#8F6309]">
                <CheckCircle2 className="h-8 w-8" strokeWidth={2.2} />
              </div>

              <p className="mt-4 text-[13px] font-bold text-[#8F6309]">
                {t.step5.kicker}
              </p>
              <h2 className="mt-2 text-[23px] font-bold leading-snug text-[#232427] sm:text-[28px]">
                {t.step5.title}
              </h2>
              <p className="mt-3 max-w-[46ch] text-[14.5px] font-medium leading-[1.85] text-[#4E4F54]">
                {t.step5.subtitle}
              </p>

              <div className="mt-6 w-full max-w-sm rounded-2xl border-2 border-[#C6C0B4] bg-white p-4">
                <p className="text-[12px] font-semibold text-[#5D5E64]">
                  {t.step5.refLabel}
                </p>
                <p
                  dir="ltr"
                  className="mt-1 text-[22px] font-bold tracking-wider text-[#232427] tabular-nums"
                >
                  {receipt.reference}
                </p>
                <span className="mt-2 inline-flex rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-3.5 py-0.5 text-[12px] font-bold text-[#8F6309]">
                  {t.step5.statusLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('receipt');
                  scrollTopSmooth();
                }}
                className="mt-8 inline-flex min-h-[52px] w-full max-w-[260px] cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-8 py-2.5 text-[15.5px] font-bold text-[#1B1B1D] transition-transform hover:-translate-y-0.5 active:scale-[0.985]"
              >
                {t.step5.continueCta}
              </button>
            </div>
          )}

          {/* STEP 6 — BANK TRANSFER QR + ACCOUNT DETAILS + PERFECTLY ALIGNED BOOKING SUMMARY + WHATSAPP */}
          {step === 'receipt' && receipt && (
            <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
              <div className="text-center">
                <p className="text-[13px] font-bold text-[#8F6309]">
                  {t.step6.kicker}
                </p>
                <h2 className="mt-1.5 text-[22px] font-bold text-[#232427] sm:text-[28px]">
                  {t.step6.title}
                </h2>
                <p className="mx-auto mt-2.5 max-w-[60ch] text-[14px] font-medium leading-[1.85] text-[#4E4F54] sm:text-[15px]">
                  {t.step6.subtitle}
                </p>
              </div>

              <div className="mt-7 rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:p-7">
                {/* 1. Prominent Booking Reference Card */}
                <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-[#C89119] bg-white p-5 sm:flex-row sm:px-6">
                  <div className="text-center sm:text-start">
                    <p className="text-[12px] font-bold text-[#8F6309]">
                      {t.step6.refTitle}
                    </p>
                    <p
                      dir="ltr"
                      className="mt-1 text-[24px] font-extrabold tracking-wider text-[#232427] tabular-nums sm:text-[28px]"
                    >
                      {receipt.reference}
                    </p>
                    <span className="mt-1.5 inline-flex rounded-full border border-[#C89119]/60 bg-[#FBF3DC] px-3 py-0.5 text-[11.5px] font-bold text-[#8F6309]">
                      {t.step6.statusLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyValue(
                        receipt.reference,
                        'ref',
                        isArabic ? 'تم نسخ رقم الحجز' : 'Booking reference copied'
                      )
                    }
                    className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-5 py-2 text-[13.5px] font-bold transition-colors ${
                      copiedField === 'ref'
                        ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                        : 'border-[#3A3B3F] bg-white text-[#232427] hover:bg-[#FAF9F6]'
                    }`}
                  >
                    {copiedField === 'ref' ? (
                      <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    ) : (
                      <Copy className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                    )}
                    <span>
                      {copiedField === 'ref' ? t.step6.copiedShort : t.step6.copyRefCta}
                    </span>
                  </button>
                </div>

                {/* 2. QR Code + Official Bank Details + Redesigned Summary Grid */}
                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
                  {/* QR Transfer Card */}
                  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 text-center lg:col-span-5">
                    <div className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#232427]">
                      <QrCode className="h-4.5 w-4.5 text-[#BD7F01]" strokeWidth={2.3} />
                      <span>{t.step6.qrTitle}</span>
                    </div>
                    <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-[#5D5E64]">
                      {t.step6.qrSubtitle}
                    </p>

                    <div className="mt-4 w-full max-w-[230px] overflow-hidden rounded-2xl border-2 border-[#D7D1C5] bg-white p-3 shadow-xs">
                      {!qrImgError ? (
                        <img
                          src={BRAM_BANK_INFO.qrImagePath}
                          alt={t.step6.qrTitle}
                          onError={() => setQrImgError(true)}
                          className="aspect-square w-full object-contain"
                        />
                      ) : (
                        <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 bg-[#FAF9F6] text-[#8F6309]">
                          <QrCode className="h-12 w-12" strokeWidth={1.6} />
                          <span className="text-[12px] font-bold">
                            {liveB.step6.qrBadge}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Official Bank Details & Perfectly Aligned Summary */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-7">
                    <div className="rounded-2xl border-2 border-[#C6C0B4] bg-white p-5">
                      <div className="flex items-center gap-2 border-b-2 border-[#EAE5DC] pb-3">
                        <Landmark className="h-5 w-5 text-[#BD7F01]" strokeWidth={2.2} />
                        <h3 className="text-[16px] font-bold text-[#232427]">
                          {t.step6.bankSectionTitle}
                        </h3>
                      </div>

                      <div className="mt-4 space-y-3.5">
                        {/* Account Number */}
                        <div className="flex flex-col justify-between gap-2.5 rounded-xl border-2 border-[#D7D1C5] bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center">
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-[#5D5E64]">
                              {t.step6.accountNumberLabel}
                            </p>
                            <p
                              dir="ltr"
                              className="mt-0.5 break-all text-start text-[15px] font-extrabold tracking-wide text-[#232427] tabular-nums sm:text-[16px]"
                            >
                              {liveAccount}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyValue(
                                liveAccount,
                                'account',
                                isArabic ? 'تم نسخ رقم الحساب' : 'Account number copied'
                              )
                            }
                            className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-[12.5px] font-bold transition-colors ${
                              copiedField === 'account'
                                ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                                : 'border-[#3A3B3F] bg-white text-[#232427] hover:bg-[#F3F0E8]'
                            }`}
                          >
                            {copiedField === 'account' ? (
                              <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                            ) : (
                              <Copy className="h-3.5 w-3.5" strokeWidth={2.2} />
                            )}
                            <span>
                              {copiedField === 'account'
                                ? t.step6.copiedShort
                                : t.step6.copyLabel}
                            </span>
                          </button>
                        </div>

                        {/* IBAN */}
                        <div className="flex flex-col justify-between gap-2.5 rounded-xl border-2 border-[#D7D1C5] bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center">
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-[#5D5E64]">
                              {t.step6.ibanLabel}
                            </p>
                            <p
                              dir="ltr"
                              className="mt-0.5 break-all text-start text-[15px] font-extrabold tracking-wide text-[#232427] tabular-nums sm:text-[16px]"
                            >
                              {liveIban}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyValue(
                                liveIban,
                                'iban',
                                isArabic ? 'تم نسخ رقم الآيبان' : 'IBAN copied'
                              )
                            }
                            className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-[12.5px] font-bold transition-colors ${
                              copiedField === 'iban'
                                ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                                : 'border-[#3A3B3F] bg-white text-[#232427] hover:bg-[#F3F0E8]'
                            }`}
                          >
                            {copiedField === 'iban' ? (
                              <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                            ) : (
                              <Copy className="h-3.5 w-3.5" strokeWidth={2.2} />
                            )}
                            <span>
                              {copiedField === 'iban'
                                ? t.step6.copiedShort
                                : t.step6.copyLabel}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* REDESIGNED ARCHITECTURAL BOOKING SUMMARY — Fixed Check-in / Check-out Placement */}
                    <div className="rounded-2xl border-2 border-[#C6C0B4] bg-white p-5">
                      <div className="flex items-center justify-between gap-2 border-b-2 border-[#EAE5DC] pb-3">
                        <h3 className="text-[15px] font-bold text-[#232427]">
                          {t.step6.summaryTitle}
                        </h3>
                        <span className="rounded-full border border-[#C89119]/60 bg-[#FBF3DC] px-3 py-0.5 text-[11.5px] font-bold text-[#8F6309] tabular-nums">
                          {t.step3.nightsCount(receipt.nights)}
                        </span>
                      </div>

                      {/* Side-by-side Check-in → Check-out Timeline Strip (100% aligned in RTL & LTR) */}
                      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 rounded-2xl border-2 border-[#D7D1C5] bg-[#FAF9F6] px-3 py-3.5 sm:px-4">
                        <div className="text-center">
                          <p className="text-[11.5px] font-bold text-[#8F6309]">
                            {t.step6.labels.checkIn}
                          </p>
                          <p
                            dir="ltr"
                            className="mt-1 inline-block text-[14px] font-extrabold tracking-wide text-[#232427] tabular-nums sm:text-[15.5px]"
                          >
                            {receipt.checkInIso}
                          </p>
                        </div>

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#C89119]/60 bg-white text-[#8F6309]">
                          <ForwardArrow className="h-4 w-4" strokeWidth={2.5} />
                        </div>

                        <div className="text-center">
                          <p className="text-[11.5px] font-bold text-[#8F6309]">
                            {t.step6.labels.checkOut}
                          </p>
                          <p
                            dir="ltr"
                            className="mt-1 inline-block text-[14px] font-extrabold tracking-wide text-[#232427] tabular-nums sm:text-[15.5px]"
                          >
                            {receipt.checkOutIso}
                          </p>
                        </div>
                      </div>

                      {/* Clean Key-Value Rows */}
                      <dl className="mt-3 divide-y divide-[#EFECE4] text-[13.5px]">
                        <div className="flex items-start justify-between gap-3 py-2.5">
                          <dt className="shrink-0 font-semibold text-[#5D5E64]">
                            {receipt.apartmentsList.length > 1
                              ? isArabic
                                ? `الشقق (${receipt.apartmentsList.length})`
                                : `Apartments (${receipt.apartmentsList.length})`
                              : t.step6.labels.apartment}
                          </dt>
                          <dd className="text-end font-bold text-[#232427] tabular-nums">
                            {receipt.apartmentName}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3 py-2.5">
                          <dt className="shrink-0 font-semibold text-[#5D5E64]">
                            {t.step6.labels.guestName}
                          </dt>
                          <dd className="truncate text-end font-bold text-[#232427]">
                            {receipt.guestName}
                          </dd>
                        </div>
                        {receipt.discountAmount && receipt.discountAmount > 0 ? (
                          <>
                            <div className="flex items-center justify-between gap-3 py-2.5">
                              <dt className="shrink-0 font-semibold text-[#5D5E64]">
                                {isArabic ? 'الإجمالي قبل الخصم' : 'Subtotal'}
                              </dt>
                              <dd className="text-end font-semibold text-[#5D5E64] line-through tabular-nums">
                                {receipt.originalTotal ?? receipt.totalPrice + receipt.discountAmount}{' '}
                                {t.currency}
                              </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3 py-2.5">
                              <dt className="shrink-0 font-semibold text-[#165528]">
                                {isArabic ? 'الخصم المطبّق' : 'Discount Applied'}
                                {receipt.appliedOfferCode
                                  ? ` (${receipt.appliedOfferCode})`
                                  : receipt.appliedOfferTitle
                                    ? ` (${receipt.appliedOfferTitle})`
                                    : ''}
                              </dt>
                              <dd className="text-end font-extrabold text-[#165528] tabular-nums">
                                −{receipt.discountAmount} {t.currency}
                              </dd>
                            </div>
                          </>
                        ) : null}
                      </dl>

                      <div className="mt-3 flex items-center justify-between rounded-xl border-2 border-[#C89119] bg-[#FBF3DC] px-4 py-3.5">
                        <span className="text-[13.5px] font-bold text-[#5C4005]">
                          {t.step6.labels.total}
                        </span>
                        <span className="text-[20px] font-extrabold text-[#232427] tabular-nums sm:text-[22px]">
                          {receipt.totalPrice} {t.currency}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Prominent WhatsApp Confirmation Button */}
                <div className="mt-6 flex flex-col items-center rounded-2xl border-2 border-[#D7D1C5] bg-white p-5 text-center sm:p-6">
                  <a
                    href={buildWhatsAppUrl(t.step6.whatsappMessage(receipt), liveWhatsappIntl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[54px] w-full max-w-[380px] items-center justify-center gap-2.5 rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-7 py-3 text-[15.5px] font-extrabold text-[#1B1B1D] shadow-[0_10px_24px_-10px_rgba(166,114,10,0.48)] transition-transform hover:-translate-y-0.5 active:scale-[0.985]"
                  >
                    <WhatsAppIcon className="h-5 w-5 shrink-0" />
                    <span>{t.step6.whatsappCta}</span>
                  </a>

                  <p className="mt-3 max-w-[54ch] text-[12.5px] font-medium leading-[1.85] text-[#55565C]">
                    {t.step6.attachHint}
                  </p>

                  <button
                    type="button"
                    onClick={handleStartOver}
                    className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] px-5 py-1.5 text-[13px] font-bold text-[#3A3B3F] transition-colors hover:border-[#3A3B3F] hover:bg-white"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                    <span>{t.step6.newBookingCta}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <BramFooter lang={lang} />
    </div>
  );
}

export default BookingPage;
