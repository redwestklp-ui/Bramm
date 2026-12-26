import { useMemo, useState } from 'react';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
  Plus,
} from 'lucide-react';
import {
  ADMIN_APARTMENTS,
  type AdminLang,
  type AdminReservation,
  type PaymentStatus,
  type ReservationStatus,
} from '../../data/adminMockData';
import {
  BookingDetailsModal,
  EditBookingModal,
  PAYMENT_STATUS_META,
  RES_STATUS_META,
  buildWhatsAppHref,
  toLocalDateStr,
} from './AdminReservationModals';

export interface AdminBookingCalendarViewProps {
  reservations: AdminReservation[];
  lang: AdminLang;
  onUpdateStatus: (ref: string, status: ReservationStatus) => void;
  onUpdatePayment: (ref: string, payment: PaymentStatus) => void;
  onSaveReservation: (saved: AdminReservation) => void;
}

const ARABIC_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const ARABIC_DAYS_SHORT = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const ENGLISH_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const ENGLISH_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const OUTER_BOX =
  'rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-3.5 sm:rounded-3xl sm:p-6';
const INNER_CARD = 'rounded-2xl border-2 border-[#C6C0B4] bg-white';
const GOLD_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-1 text-[12.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]';

export function AdminBookingCalendarView({
  reservations,
  lang,
  onUpdateStatus,
  onUpdatePayment,
  onSaveReservation,
}: AdminBookingCalendarViewProps) {
  const isAr = lang === 'ar';

  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => toLocalDateStr(today), [today]);

  const [selectedApt, setSelectedApt] = useState<'all' | number>('all');
  const [monthView, setMonthView] = useState<number>(today.getMonth());
  const [yearView, setYearView] = useState<number>(today.getFullYear());
  const [selectedDayStr, setSelectedDayStr] = useState<string>(todayStr);
  const [toast, setToast] = useState<string | null>(null);

  const [detailsBooking, setDetailsBooking] = useState<AdminReservation | null>(null);
  const [editModal, setEditModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    booking: AdminReservation | null;
  }>({ open: false, mode: 'create', booking: null });

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }

  // Build list of apartments that have bookings first, plus option for all 77
  const apartmentOptions = useMemo(() => {
    const withBookings = new Set(reservations.map((r) => r.aptNumber));
    const list = [...ADMIN_APARTMENTS];
    list.sort((a, b) => {
      const aHas = withBookings.has(a.number) ? 0 : 1;
      const bHas = withBookings.has(b.number) ? 0 : 1;
      return aHas - bHas || a.number - b.number;
    });
    return { list, withBookings };
  }, [reservations]);

  // Filter reservations by selected apartment
  const scopedReservations = useMemo(() => {
    if (selectedApt === 'all') return reservations;
    return reservations.filter((r) => r.aptNumber === selectedApt);
  }, [reservations, selectedApt]);

  // Calendar grid dates (timezone-safe local YYYY-MM-DD!)
  const gridDates = useMemo(() => {
    const firstOfMonth = new Date(yearView, monthView, 1);
    const daysInMonth = new Date(yearView, monthView + 1, 0).getDate();
    const firstWeekday = firstOfMonth.getDay(); // 0 = Sunday

    const cells: string[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push('');
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(toLocalDateStr(new Date(yearView, monthView, day)));
    }
    while (cells.length % 7 !== 0) cells.push('');
    return cells;
  }, [yearView, monthView]);

  // Map dateStr -> reservations active on that night (checkIn <= date < checkOut)
  const bookingsByDate = useMemo(() => {
    const map: Record<string, AdminReservation[]> = {};
    const monthStart = toLocalDateStr(new Date(yearView, monthView, 1));
    const monthEnd = toLocalDateStr(new Date(yearView, monthView + 1, 0));

    scopedReservations.forEach((b) => {
      if (!b.checkIn || !b.checkOut) return;
      // Quick bounds check
      if (b.checkOut <= monthStart || b.checkIn > monthEnd) return;

      const cur = new Date(`${b.checkIn}T00:00:00`);
      const end = new Date(`${b.checkOut}T00:00:00`);
      // Show at least checkIn day if checkOut == checkIn edge case
      let guard = 0;
      while (cur < end && guard < 120) {
        const ds = toLocalDateStr(cur);
        if (ds >= monthStart && ds <= monthEnd) {
          if (!map[ds]) map[ds] = [];
          map[ds].push(b);
        }
        cur.setDate(cur.getDate() + 1);
        guard += 1;
      }
    });
    return map;
  }, [scopedReservations, yearView, monthView]);

  // Monthly KPI stats derived strictly from bookings overlapping the visible month
  const monthBookings = useMemo(() => {
    const monthStart = toLocalDateStr(new Date(yearView, monthView, 1));
    const monthEnd = toLocalDateStr(new Date(yearView, monthView + 1, 0));
    return scopedReservations.filter(
      (b) => b.checkOut > monthStart && b.checkIn <= monthEnd
    );
  }, [scopedReservations, yearView, monthView]);

  const monthStats = useMemo(() => {
    const confirmed = monthBookings.filter((b) => b.status === 'confirmed').length;
    const pending = monthBookings.filter((b) => b.status === 'pending').length;
    const checkedIn = monthBookings.filter((b) => b.status === 'checked_in').length;
    const cancelled = monthBookings.filter((b) => b.status === 'cancelled').length;
    const expectedRevenue = monthBookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.total, 0);
    return { confirmed, pending, checkedIn, cancelled, expectedRevenue };
  }, [monthBookings]);

  // Proper month navigation (fixed bug from old code!)
  function handlePrevMonth() {
    if (monthView === 0) {
      setMonthView(11);
      setYearView((y) => y - 1);
    } else {
      setMonthView((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (monthView === 11) {
      setMonthView(0);
      setYearView((y) => y + 1);
    } else {
      setMonthView((m) => m + 1);
    }
  }

  function handleGoToday() {
    const now = new Date();
    setMonthView(now.getMonth());
    setYearView(now.getFullYear());
    setSelectedDayStr(toLocalDateStr(now));
  }

  const syncedDetails = detailsBooking
    ? reservations.find((r) => r.ref === detailsBooking.ref) ?? null
    : null;

  const selectedDayBookings = selectedDayStr ? bookingsByDate[selectedDayStr] ?? [] : [];
  const monthLabel = isAr
    ? `${ARABIC_MONTHS[monthView]} ${yearView}`
    : `${ENGLISH_MONTHS[monthView]} ${yearView}`;

  const yearChoices = useMemo(() => {
    const base = today.getFullYear();
    return Array.from({ length: 6 }, (_, i) => base - 1 + i);
  }, [today]);

  const PrevIcon = isAr ? ChevronRight : ChevronLeft;
  const NextIcon = isAr ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-4 sm:space-y-6">
      {toast && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#79BE8C] bg-[#EBF7EE] px-4 py-2.5 text-[13px] font-bold text-[#165528] shadow-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. Calendar Controls Header (Bram Theme) */}
      <div className={OUTER_BOX}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#A87B1F] bg-[#414145] text-[#EBC35F]">
              <CalendarDays className="h-5.5 w-5.5" strokeWidth={2.2} />
            </span>
            <div>
              <p className="text-[12px] font-bold text-[#8F6309]">
                {isAr ? 'تقويم الحجوزات الشهري' : 'Monthly Booking Calendar'}
              </p>
              <h2 className="text-[18px] font-extrabold text-[#232427] sm:text-[21px]">
                {monthLabel}
              </h2>
            </div>
          </div>

          {/* Month / Year / Today Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={isAr ? 'الشهر السابق' : 'Previous month'}
              className="inline-flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FBF3DC]"
            >
              <PrevIcon className="h-4.5 w-4.5" strokeWidth={2.4} />
            </button>

            <select
              value={monthView}
              onChange={(e) => setMonthView(Number(e.target.value))}
              aria-label={isAr ? 'اختيار الشهر' : 'Select month'}
              className="h-[40px] cursor-pointer rounded-full border-2 border-[#C6C0B4] bg-white px-3.5 text-[12.5px] font-bold text-[#232427] focus:border-[#8F6309] focus:outline-none"
            >
              {(isAr ? ARABIC_MONTHS : ENGLISH_MONTHS).map((m, idx) => (
                <option key={m} value={idx}>
                  {m}
                </option>
              ))}
            </select>

            <select
              value={yearView}
              onChange={(e) => setYearView(Number(e.target.value))}
              aria-label={isAr ? 'اختيار السنة' : 'Select year'}
              className="h-[40px] cursor-pointer rounded-full border-2 border-[#C6C0B4] bg-white px-3.5 text-[12.5px] font-bold text-[#232427] tabular-nums focus:border-[#8F6309] focus:outline-none"
            >
              {yearChoices.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={isAr ? 'الشهر التالي' : 'Next month'}
              className="inline-flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FBF3DC]"
            >
              <NextIcon className="h-4.5 w-4.5" strokeWidth={2.4} />
            </button>

            <button type="button" onClick={handleGoToday} className={GOLD_BTN}>
              {isAr ? 'اليوم' : 'Today'}
            </button>

            <button
              type="button"
              onClick={() => setEditModal({ open: true, mode: 'create', booking: null })}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-[#414145] px-4 py-1 text-[12.5px] font-bold text-[#EBC35F] transition-opacity hover:opacity-92"
            >
              <Plus className="h-4 w-4" strokeWidth={2.4} />
              <span>{isAr ? 'حجز جديد' : 'Add'}</span>
            </button>
          </div>
        </div>

        {/* Apartment Selector Bar */}
        <div className="mt-4 flex flex-col gap-2.5 border-t-2 border-[#E4E0D7] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <Building2 className="h-4.5 w-4.5 shrink-0 text-[#8F6309]" />
            <label htmlFor="bram-cal-apt" className="shrink-0 text-[12.5px] font-bold text-[#4E4F54]">
              {isAr ? 'عرض الشقة:' : 'Apartment:'}
            </label>
            <select
              id="bram-cal-apt"
              value={selectedApt}
              onChange={(e) => setSelectedApt(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="h-[40px] w-full max-w-[320px] cursor-pointer rounded-full border-2 border-[#C6C0B4] bg-white px-3.5 text-[12.5px] font-bold text-[#232427] focus:border-[#8F6309] focus:outline-none"
            >
              <option value="all">
                {isAr
                  ? `جميع الشقق (${reservations.length} حجوزات)`
                  : `All Apartments (${reservations.length} bookings)`}
              </option>
              {apartmentOptions.list.map((apt) => {
                const count = reservations.filter((r) => r.aptNumber === apt.number).length;
                return (
                  <option key={apt.id} value={apt.number}>
                    {isAr ? apt.nameAr : apt.nameEn}
                    {count > 0 ? (isAr ? ` — (${count} حجز)` : ` — (${count})`) : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Color Key Legend */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            {(Object.keys(RES_STATUS_META) as ReservationStatus[]).map((st) => (
              <span
                key={st}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 ${RES_STATUS_META[st].badge}`}
              >
                <span className={`h-2 w-2 rounded-full ${RES_STATUS_META[st].dot}`} />
                <span>{isAr ? RES_STATUS_META[st].ar : RES_STATUS_META[st].en}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Monthly Calendar Grid (Crisp & Responsive!) */}
      <div className={OUTER_BOX}>
        <div className={`${INNER_CARD} overflow-hidden`}>
          {/* Weekday Headers (FIXED compact height!) */}
          <div className="grid grid-cols-7 border-b-2 border-[#C6C0B4] bg-[#414145] text-center text-[#F2D785]">
            {(isAr ? ARABIC_DAYS : ENGLISH_DAYS).map((day, idx) => (
              <div key={day} className="px-1 py-2.5 text-[11px] font-bold sm:py-3 sm:text-[12.5px]">
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{isAr ? ARABIC_DAYS_SHORT[idx] : day}</span>
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-[#E4E0D7]">
            {gridDates.map((dateStr, idx) => {
              if (!dateStr) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[68px] bg-[#FAF9F6]/70 sm:min-h-[104px] lg:min-h-[120px]"
                  />
                );
              }

              const dayNum = Number(dateStr.slice(8, 10));
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDayStr;
              const dayBookings = bookingsByDate[dateStr] ?? [];

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDayStr(dateStr)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDayStr(dateStr);
                    }
                  }}
                  className={`flex min-h-[68px] cursor-pointer flex-col p-1 text-start transition-colors sm:min-h-[104px] sm:p-2 lg:min-h-[120px] ${
                    isSelected
                      ? 'bg-[#FBF3DC]/70 ring-2 ring-inset ring-[#C89119]'
                      : isToday
                        ? 'bg-[#FAF7F0]'
                        : 'bg-white hover:bg-[#FAF9F6]'
                  }`}
                >
                  {/* Day Number */}
                  <div className="mb-1 flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1 text-[11px] font-extrabold tabular-nums sm:h-6.5 sm:min-w-[26px] sm:text-[12px] ${
                        isToday
                          ? 'border border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                          : 'text-[#232427]'
                      }`}
                    >
                      {dayNum}
                    </span>
                    {dayBookings.length > 0 && (
                      <span className="hidden rounded-full bg-[#FAF9F6] px-1.5 text-[10px] font-extrabold text-[#8F6309] tabular-nums sm:inline">
                        {dayBookings.length}
                      </span>
                    )}
                  </div>

                  {/* Mobile: crisp status dots */}
                  <div className="mt-auto flex flex-wrap gap-1 sm:hidden">
                    {dayBookings.slice(0, 4).map((b) => (
                      <span
                        key={`${dateStr}-${b.ref}`}
                        className={`h-2.5 w-2.5 rounded-full ${RES_STATUS_META[b.status].dot}`}
                        title={`${isAr ? b.guestAr : b.guestEn} — ${isAr ? b.apt : b.aptEn}`}
                      />
                    ))}
                    {dayBookings.length > 4 && (
                      <span className="text-[9px] font-extrabold text-[#8F6309]">+{dayBookings.length - 4}</span>
                    )}
                  </div>

                  {/* Tablet/Desktop: clickable booking bars */}
                  <div className="hidden space-y-1 sm:block">
                    {dayBookings.slice(0, 3).map((b) => {
                      const meta = RES_STATUS_META[b.status];
                      return (
                        <button
                          key={`${dateStr}-${b.ref}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDayStr(dateStr);
                            setDetailsBooking(b);
                          }}
                          className={`block w-full cursor-pointer truncate rounded-lg border px-1.5 py-1 text-start text-[10.5px] font-bold leading-tight transition-opacity hover:opacity-85 ${meta.bar}`}
                          title={`${isAr ? b.guestAr : b.guestEn} · ${isAr ? b.apt : b.aptEn} (${b.ref})`}
                        >
                          <span className="block truncate">
                            {isAr ? b.guestAr : b.guestEn}
                          </span>
                          <span className="hidden text-[9.5px] opacity-85 lg:block truncate">
                            {isAr ? b.apt : b.aptEn} · {b.total.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
                          </span>
                        </button>
                      );
                    })}
                    {dayBookings.length > 3 && (
                      <span className="block px-1 text-[10px] font-extrabold text-[#8F6309]">
                        {isAr ? `+${dayBookings.length - 3} أخرى` : `+${dayBookings.length - 3} more`}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Bookings Drawer (especially great on mobile & tablet!) */}
        <div className="mt-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[14px] font-extrabold text-[#232427]">
              {isAr ? `حجوزات يوم ${selectedDayStr}` : `Bookings on ${selectedDayStr}`}
            </h3>
            <span className="rounded-full border border-[#C89119]/55 bg-[#FBF3DC] px-2.5 py-0.5 text-[11px] font-bold text-[#8F6309] tabular-nums">
              {selectedDayBookings.length} {isAr ? 'حجز' : 'booking(s)'}
            </span>
          </div>

          {selectedDayBookings.length === 0 ? (
            <div className={`${INNER_CARD} px-4 py-6 text-center text-[12.5px] font-semibold text-[#5D5E64]`}>
              {isAr
                ? 'لا توجد حجوزات مسجّلة في هذا اليوم.'
                : 'No bookings recorded for this date.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {selectedDayBookings.map((b) => {
                const stMeta = RES_STATUS_META[b.status];
                const payMeta = PAYMENT_STATUS_META[b.payment];
                return (
                  <div key={b.ref} className={`${INNER_CARD} flex flex-col justify-between p-3.5 sm:p-4`}>
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span dir="ltr" className="text-[12px] font-extrabold text-[#8F6309] tabular-nums">
                          {b.ref}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`rounded-full border-2 px-2 py-0.5 text-[10px] font-bold ${stMeta.badge}`}>
                            {isAr ? stMeta.ar : stMeta.en}
                          </span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${payMeta.badge}`}>
                            {isAr ? payMeta.ar : payMeta.en}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-[14.5px] font-extrabold text-[#232427]">
                        {isAr ? b.guestAr : b.guestEn}
                      </p>
                      <p className="mt-0.5 text-[12px] font-bold text-[#4E4F54]">
                        {isAr ? b.apt : b.aptEn} ·{' '}
                        <span dir="ltr" className="tabular-nums">{b.checkIn} → {b.checkOut}</span>
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E0D7] pt-3">
                      <span className="text-[14px] font-extrabold text-[#232427] tabular-nums">
                        {b.total.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={buildWhatsAppHref(b, isAr)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#166534] bg-[#EBF7EE] text-[#165528] transition-colors hover:bg-[#d8f1de]"
                          title={isAr ? 'واتساب' : 'WhatsApp'}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setDetailsBooking(b)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border-2 border-[#3A3B3F] bg-[#414145] px-3 text-[11px] font-bold text-[#EBC35F] transition-opacity hover:opacity-90"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{isAr ? 'التفاصيل والتعديل' : 'Details'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. Monthly Summary KPI Strip */}
      <div className={OUTER_BOX}>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 sm:gap-3">
          {[
            { label: isAr ? 'مؤكد' : 'Confirmed', val: monthStats.confirmed, cls: 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]' },
            { label: isAr ? 'بانتظار التأكيد' : 'Pending', val: monthStats.pending, cls: 'border-[#C89119] bg-[#FBF3DC] text-[#8F6309]' },
            { label: isAr ? 'مقيم حالياً' : 'Checked In', val: monthStats.checkedIn, cls: 'border-[#A87B1F] bg-[#414145] text-[#EBC35F]' },
            { label: isAr ? 'ملغى' : 'Cancelled', val: monthStats.cancelled, cls: 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]' },
            {
              label: isAr ? 'إيرادات متوقعة' : 'Expected Rev.',
              val: `${monthStats.expectedRevenue.toLocaleString()} ${isAr ? 'ر.س' : 'SAR'}`,
              cls: 'border-[#C89119] bg-white text-[#232427] col-span-2 sm:col-span-1',
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border-2 px-3 py-3.5 text-center ${item.cls}`}
            >
              <p className="text-[18px] font-extrabold leading-tight tabular-nums sm:text-[21px]">
                {item.val}
              </p>
              <p className="mt-1 text-[11px] font-bold opacity-90">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <BookingDetailsModal
        booking={syncedDetails}
        lang={lang}
        onClose={() => setDetailsBooking(null)}
        onEdit={(b) => setEditModal({ open: true, mode: 'edit', booking: b })}
        onStatusChange={(ref, next) => {
          onUpdateStatus(ref, next);
          showToast(
            isAr
              ? `تم تحديث حالة ${ref} إلى "${RES_STATUS_META[next].ar}"`
              : `Updated ${ref} to "${RES_STATUS_META[next].en}"`
          );
        }}
        onPaymentChange={(ref, next) => {
          onUpdatePayment(ref, next);
          showToast(
            isAr
              ? `تم تحديث الدفع للحجز ${ref} إلى "${PAYMENT_STATUS_META[next].ar}"`
              : `Updated payment for ${ref} to "${PAYMENT_STATUS_META[next].en}"`
          );
        }}
      />

      <EditBookingModal
        isOpen={editModal.open}
        mode={editModal.mode}
        booking={editModal.booking}
        lang={lang}
        onClose={() => setEditModal({ open: false, mode: 'create', booking: null })}
        onSave={(saved) => {
          onSaveReservation(saved);
          showToast(
            editModal.mode === 'edit'
              ? isAr ? `تم حفظ تعديلات الحجز ${saved.ref}` : `Saved changes to ${saved.ref}`
              : isAr ? `تمت إضافة الحجز ${saved.ref}` : `Created booking ${saved.ref}`
          );
        }}
      />
    </div>
  );
}
