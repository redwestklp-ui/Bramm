import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  ArrowRightLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Lock,
  Plus,
  Search,
  Tag,
  User,
  X,
} from 'lucide-react';
import {
  type AdminLang,
  type AdminReservation,
  type PaymentStatus,
  type ReservationStatus,
} from '../../data/adminMockData';
import {
  CATEGORY_BADGE_TONES,
  useApartments,
  type ManagedApartment,
} from '../../context/ApartmentsContext';
import { usePeriodRules } from '../../context/PeriodRulesContext';
import {
  BookingDetailsModal,
  EditBookingModal,
  PAYMENT_STATUS_META,
  RES_STATUS_META,
  calcNights,
  toLocalDateStr,
} from './AdminReservationModals';

export interface AdminBookingCalendarViewProps {
  reservations: AdminReservation[];
  lang: AdminLang;
  onUpdateStatus: (ref: string, status: ReservationStatus) => void;
  onUpdatePayment: (ref: string, payment: PaymentStatus) => void;
  onSaveReservation: (saved: AdminReservation) => void;
}

const ARABIC_DAYS_SHORT = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const ENGLISH_DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];
const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const ENGLISH_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const GOLD_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-1.5 text-[12.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50';

const WHITE_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#C6C0B4] bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FBF3DC]/60 disabled:cursor-not-allowed disabled:opacity-45';

const LANE_HEIGHT = 38;
const LANE_GAP = 6;
const ROW_PAD_Y = 7;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function parseLocalIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function diffDays(fromIso: string, toIso: string): number {
  const a = parseLocalIso(fromIso).getTime();
  const b = parseLocalIso(toIso).getTime();
  return Math.round((b - a) / 86_400_000);
}

function formatIso(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

interface PlacedBooking {
  booking: AdminReservation;
  lane: number;
  startPos: number;
  effectiveSpan: number;
  continuesFromPrev: boolean;
  continuesToNext: boolean;
  isCheckoutOnly: boolean;
}

/**
 * Packs month-visible bookings for a single apartment into non-overlapping
 * horizontal lanes using half-cell check-in / check-out boundaries so
 * same-day turnarounds share one clean row with zero overlap.
 */
function layoutApartmentBookings(
  bookings: AdminReservation[],
  monthStartIso: string,
  monthEndExclusiveIso: string,
  daysInMonth: number
): { placed: PlacedBooking[]; laneCount: number } {
  const candidates: Omit<PlacedBooking, 'lane'>[] = [];

  for (const booking of bookings) {
    if (!booking.checkIn || !booking.checkOut) continue;
    const isCheckoutOnly = booking.checkOut === monthStartIso;
    const rawStart = diffDays(monthStartIso, booking.checkIn);
    const rawEnd = diffDays(monthStartIso, booking.checkOut) - 1;
    const clampedStart = Math.max(0, rawStart);
    const clampedEnd = Math.min(daysInMonth - 1, rawEnd);

    let spanDays: number;
    if (isCheckoutOnly) {
      spanDays = 0;
    } else {
      spanDays = clampedEnd - clampedStart + 1;
      if (spanDays <= 0) continue;
    }

    const continuesFromPrev = rawStart < 0 || isCheckoutOnly;
    const continuesToNext = booking.checkOut >= monthEndExclusiveIso;
    const startOffset = continuesFromPrev ? 0 : 0.5;
    const endOffset = continuesToNext ? 0 : 0.5;
    const effectiveSpan = isCheckoutOnly
      ? 0.5
      : Math.max(0.5, spanDays - startOffset + endOffset);
    const startPos = isCheckoutOnly ? 0 : clampedStart + startOffset;

    candidates.push({
      booking,
      startPos,
      effectiveSpan,
      continuesFromPrev,
      continuesToNext,
      isCheckoutOnly,
    });
  }

  candidates.sort((a, b) => {
    const aCancelled = a.booking.status === 'cancelled' ? 1 : 0;
    const bCancelled = b.booking.status === 'cancelled' ? 1 : 0;
    if (aCancelled !== bCancelled) return aCancelled - bCancelled;
    return a.startPos - b.startPos || b.effectiveSpan - a.effectiveSpan;
  });

  const laneEnds: number[] = [];
  const placed: PlacedBooking[] = [];

  for (const item of candidates) {
    const endPos = item.startPos + item.effectiveSpan;
    let chosenLane = -1;
    for (let i = 0; i < laneEnds.length; i += 1) {
      if (laneEnds[i] <= item.startPos + 0.001) {
        chosenLane = i;
        break;
      }
    }
    if (chosenLane === -1) {
      chosenLane = laneEnds.length;
      laneEnds.push(endPos);
    } else {
      laneEnds[chosenLane] = endPos;
    }
    placed.push({ ...item, lane: chosenLane });
  }

  return { placed, laneCount: Math.max(1, laneEnds.length) };
}

/* ======================= ERROR BOUNDARY ======================= */
interface BoundaryState {
  hasError: boolean;
  message: string;
}

class CalendarErrorBoundary extends Component<
  { children: ReactNode; isAr: boolean },
  BoundaryState
> {
  constructor(props: { children: ReactNode; isAr: boolean }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, message: error.message || '' };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled gracefully by fallback UI
  }

  render(): ReactNode {
    if (this.state.hasError) {
      const { isAr } = this.props;
      return (
        <div className="rounded-3xl border-2 border-[#DA8A91] bg-[#FAF9F6] p-8 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-[18px] font-extrabold text-[#232427]">
            {isAr ? 'تعذر عرض تقويم الحجوزات' : 'Unable to display booking calendar'}
          </h3>
          {this.state.message && (
            <p className="mx-auto mt-1.5 max-w-md text-[13px] font-medium text-[#5D5E64]">
              {this.state.message}
            </p>
          )}
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className={`${GOLD_BTN} mt-5`}
          >
            {isAr ? 'المحاولة مرة أخرى' : 'Try Again'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ======================= BOOKING TRANSFER MODAL ======================= */
function TransferBookingsModal({
  isOpen,
  lang,
  reservations,
  apartments,
  onClose,
  onMoveBooking,
}: {
  isOpen: boolean;
  lang: AdminLang;
  reservations: AdminReservation[];
  apartments: ManagedApartment[];
  onClose: () => void;
  onMoveBooking: (booking: AdminReservation, targetApt: ManagedApartment) => void;
}) {
  const isAr = lang === 'ar';
  const { categories } = useApartments();
  const { hasClosureInRange } = usePeriodRules();
  const [search, setSearch] = useState('');
  const [selectedTargets, setSelectedTargets] = useState<Record<string, number>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSearch('');
      setErrorMsg(null);
      setSelectedTargets({});
      return;
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const movableBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations
      .filter((b) => b.status !== 'cancelled')
      .filter((b) => {
        if (!q) return true;
        return (
          b.ref.toLowerCase().includes(q) ||
          b.guestAr.toLowerCase().includes(q) ||
          b.guestEn.toLowerCase().includes(q) ||
          b.apt.toLowerCase().includes(q) ||
          b.aptEn.toLowerCase().includes(q) ||
          String(b.aptNumber).includes(q)
        );
      })
      .slice()
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  }, [reservations, search]);

  const findConflictBooking = useCallback(
    (aptNumber: number, checkIn: string, checkOut: string, excludeRef: string) =>
      reservations.find(
        (other) =>
          other.ref !== excludeRef &&
          other.status !== 'cancelled' &&
          other.aptNumber === aptNumber &&
          other.checkIn < checkOut &&
          checkIn < other.checkOut
      ) ?? null,
    [reservations]
  );

  const groupedApts = useMemo(() => {
    return categories
      .map((cat) => ({
        cat,
        items: apartments
          .filter((a) => a.category === cat.id)
          .slice()
          .sort((a, b) => a.number - b.number),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, apartments]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#232427]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'نقل الحجوزات بين الشقق' : 'Transfer Bookings'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border-2 border-[#C89119] bg-[#FAF9F6] shadow-2xl sm:max-h-[86vh] sm:max-w-2xl sm:rounded-[28px]">
        {/* Header */}
        <div className="border-b-2 border-[#E4E0D7] bg-white px-4 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] text-[#8F6309]">
                <ArrowRightLeft className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <h2 className="text-[17px] font-extrabold text-[#232427] sm:text-[19px]">
                  {isAr ? 'نقل الحجوزات بين الشقق' : 'Transfer Bookings'}
                </h2>
                <p className="mt-0.5 text-[12px] font-semibold text-[#5D5E64]">
                  {isAr
                    ? `${movableBookings.length} حجز نشط · فحص تلقائي للتعارض والإغلاق`
                    : `${movableBookings.length} active bookings · live conflict & closure check`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? 'إغلاق' : 'Close'}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FBF3DC]"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6309]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setErrorMsg(null);
              }}
              placeholder={
                isAr
                  ? 'ابحث باسم الضيف أو رقم الحجز أو رقم الشقة...'
                  : 'Search by guest name, ref, or apartment number...'
              }
              className="h-[42px] w-full rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] pe-9 ps-10 text-[12.5px] font-semibold text-[#232427] placeholder:text-[#7D786F] focus:border-[#8F6309] focus:bg-white focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#5D5E64] hover:bg-[#E4E0D7]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 py-2.5 text-[12px] font-bold text-[#8F212B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {movableBookings.length === 0 ? (
            <div className="rounded-2xl border-2 border-[#D4CEC2] bg-white px-4 py-10 text-center">
              <p className="text-[14px] font-extrabold text-[#232427]">
                {isAr ? 'لا توجد حجوزات مطابقة للبحث' : 'No matching bookings found'}
              </p>
              <p className="mt-1 text-[12px] font-semibold text-[#5D5E64]">
                {isAr
                  ? 'تظهر هنا جميع الحجوزات النشطة القابلة للنقل (غير الملغاة).'
                  : 'All active non-cancelled bookings appear here for transfer.'}
              </p>
            </div>
          ) : (
            movableBookings.map((booking) => {
              const stMeta = RES_STATUS_META[booking.status];
              const currentApt = apartments.find((a) => a.number === booking.aptNumber);
              const chosenNum = selectedTargets[booking.ref] ?? 0;
              const targetApt = chosenNum
                ? apartments.find((a) => a.number === chosenNum) ?? null
                : null;
              const isSameApt = targetApt ? targetApt.number === booking.aptNumber : false;
              const conflictBooking =
                targetApt && !isSameApt
                  ? findConflictBooking(
                      targetApt.number,
                      booking.checkIn,
                      booking.checkOut,
                      booking.ref
                    )
                  : null;
              const closedConflict =
                targetApt && !isSameApt
                  ? hasClosureInRange(
                      targetApt.number,
                      targetApt.category,
                      booking.checkIn,
                      booking.checkOut
                    )
                  : false;
              const canTransfer = Boolean(
                targetApt && !isSameApt && !conflictBooking && !closedConflict
              );

              return (
                <div
                  key={booking.ref}
                  className="rounded-2xl border-2 border-[#C6C0B4] bg-white p-3.5 sm:p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[14.5px] font-extrabold text-[#232427]">
                          {isAr ? booking.guestAr : booking.guestEn}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stMeta.badge}`}
                        >
                          {isAr ? stMeta.ar : stMeta.en}
                        </span>
                        <span
                          dir="ltr"
                          className="text-[11px] font-extrabold text-[#8F6309] tabular-nums"
                        >
                          {booking.ref}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold text-[#5D5E64]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <CalendarDays className="h-3.5 w-3.5 text-[#8F6309]" />
                          <span dir="ltr">
                            {booking.checkIn} → {booking.checkOut}
                          </span>
                          <span>
                            ({booking.nights || Math.max(1, calcNights(booking.checkIn, booking.checkOut))}{' '}
                            {isAr ? 'ليالٍ' : 'n'})
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-[#8F6309]" />
                          <span>
                            {booking.guestCount} {isAr ? 'ضيف' : 'guests'}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-end">
                      <p className="text-[10px] font-bold text-[#7D786F]">
                        {isAr ? 'الشقة الحالية' : 'Current'}
                      </p>
                      <span className="mt-0.5 inline-flex items-center rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-2.5 py-0.5 text-[11.5px] font-extrabold text-[#5C4005] tabular-nums">
                        {currentApt
                          ? isAr
                            ? currentApt.ar.name
                            : currentApt.en.name
                          : isAr
                            ? `شقة ${booking.aptNumber}`
                            : `Apt ${booking.aptNumber}`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 border-t border-[#E4E0D7] pt-3 sm:flex-row sm:items-center">
                    <select
                      value={chosenNum || ''}
                      onChange={(e) => {
                        setErrorMsg(null);
                        setSelectedTargets((prev) => ({
                          ...prev,
                          [booking.ref]: Number(e.target.value) || 0,
                        }));
                      }}
                      aria-label={isAr ? 'اختيار الشقة الجديدة' : 'Select target apartment'}
                      className="h-[42px] min-w-0 flex-1 cursor-pointer rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] px-3.5 text-[12px] font-bold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                    >
                      <option value="">
                        {isAr ? 'اختر الشقة المستهدفة...' : 'Choose target apartment...'}
                      </option>
                      {groupedApts.map(({ cat, items }) => (
                        <optgroup key={cat.id} label={isAr ? cat.ar : cat.en}>
                          {items.map((apt) => {
                            if (apt.number === booking.aptNumber) return null;
                            const clash = findConflictBooking(
                              apt.number,
                              booking.checkIn,
                              booking.checkOut,
                              booking.ref
                            );
                            const closed = hasClosureInRange(
                              apt.number,
                              apt.category,
                              booking.checkIn,
                              booking.checkOut
                            );
                            const suffix = closed
                              ? isAr
                                ? ' — مغلقة'
                                : ' — Closed'
                              : clash
                                ? isAr
                                  ? ' — محجوزة'
                                  : ' — Occupied'
                                : isAr
                                  ? ' — متاحة'
                                  : ' — Available';
                            return (
                              <option key={apt.id} value={apt.number}>
                                {isAr ? apt.ar.name : apt.en.name}
                                {suffix}
                              </option>
                            );
                          })}
                        </optgroup>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={!canTransfer}
                      onClick={() => {
                        if (!targetApt) return;
                        if (closedConflict) {
                          setErrorMsg(
                            isAr
                              ? `تعذر النقل: ${targetApt.ar.name} مغلقة خلال فترة هذا الحجز.`
                              : `Cannot transfer: ${targetApt.en.name} is closed during these dates.`
                          );
                          return;
                        }
                        if (conflictBooking) {
                          setErrorMsg(
                            isAr
                              ? `تعذر النقل: ${targetApt.ar.name} محجوزة للضيف ${conflictBooking.guestAr} (${conflictBooking.ref}).`
                              : `Cannot transfer: ${targetApt.en.name} is booked by ${conflictBooking.guestEn} (${conflictBooking.ref}).`
                          );
                          return;
                        }
                        setErrorMsg(null);
                        onMoveBooking(booking, targetApt);
                        setSelectedTargets((prev) => {
                          const next = { ...prev };
                          delete next[booking.ref];
                          return next;
                        });
                      }}
                      className={`${GOLD_BTN} sm:min-w-[148px]`}
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      <span>
                        {targetApt
                          ? isAr
                            ? `نقل إلى ${targetApt.number}`
                            : `Move to ${targetApt.number}`
                          : isAr
                            ? 'نقل الحجز'
                            : 'Move'}
                      </span>
                    </button>
                  </div>

                  {targetApt && (closedConflict || conflictBooking) && (
                    <p className="mt-2 flex items-center gap-1.5 rounded-xl border border-[#DA8A91] bg-[#FDEAEB] px-3 py-1.5 text-[11.5px] font-bold text-[#8F212B]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {closedConflict
                          ? isAr
                            ? `${targetApt.ar.name} مغلقة خلال فترة هذا الحجز.`
                            : `${targetApt.en.name} is closed during these dates.`
                          : isAr
                            ? `يوجد تعارض مع حجز ${conflictBooking?.guestAr} (${conflictBooking?.ref}).`
                            : `Conflicts with ${conflictBooking?.guestEn} (${conflictBooking?.ref}).`}
                      </span>
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="border-t-2 border-[#E4E0D7] bg-white px-4 py-3 sm:px-6">
          <button type="button" onClick={onClose} className={`${WHITE_BTN} w-full`}>
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======================= MAIN GANTT BOOKING CALENDAR ======================= */
export function AdminBookingCalendarView({
  reservations,
  lang,
  onUpdateStatus,
  onUpdatePayment,
  onSaveReservation,
}: AdminBookingCalendarViewProps) {
  const isAr = lang === 'ar';
  const { apartments, categories } = useApartments();
  const { getClosureForApartmentDate, getNightlyPriceRule } = usePeriodRules();

  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => toLocalDateStr(today), [today]);
  const availableYears = useMemo(() => {
    const base = today.getFullYear();
    return Array.from({ length: 7 }, (_, i) => base - 1 + i);
  }, [today]);

  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());
  const [openDropdown, setOpenDropdown] = useState<'month' | 'year' | null>(null);

  const [onlyActiveApts, setOnlyActiveApts] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showCancelled, setShowCancelled] = useState<boolean>(true);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const [showTransferModal, setShowTransferModal] = useState<boolean>(false);
  const [detailsBooking, setDetailsBooking] = useState<AdminReservation | null>(null);
  const [editModal, setEditModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    booking: AdminReservation | null;
  }>({ open: false, mode: 'create', booking: null });

  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'warn' } | null>(
    null
  );

  const selectorRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dayHeaderRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const initialScrolledRef = useRef<boolean>(false);

  const showToast = useCallback((text: string, tone: 'success' | 'warn' = 'success') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  }, []);

  // Close month/year dropdowns on outside click or Escape
  useEffect(() => {
    if (!openDropdown) return;
    function onDocClick(e: MouseEvent) {
      if (selectorRef.current && !selectorRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenDropdown(null);
    }
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [openDropdown]);

  // Month bounds & day columns
  const daysInMonth = useMemo(
    () => getDaysInMonth(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const monthStartIso = useMemo(
    () => formatIso(selectedYear, selectedMonth, 1),
    [selectedYear, selectedMonth]
  );

  const monthEndIso = useMemo(
    () => formatIso(selectedYear, selectedMonth, daysInMonth),
    [selectedYear, selectedMonth, daysInMonth]
  );

  const monthEndExclusiveIso = useMemo(() => {
    const nextMonth = new Date(selectedYear, selectedMonth + 1, 1);
    return toLocalDateStr(nextMonth);
  }, [selectedYear, selectedMonth]);

  const monthDays = useMemo(() => {
    const names = isAr ? ARABIC_DAYS_SHORT : ENGLISH_DAYS_SHORT;
    const monthShort = isAr
      ? ARABIC_MONTHS[selectedMonth]
      : ENGLISH_MONTHS_SHORT[selectedMonth];

    return Array.from({ length: daysInMonth }, (_, i) => {
      const dayNumber = i + 1;
      const iso = formatIso(selectedYear, selectedMonth, dayNumber);
      const weekdayIdx = new Date(selectedYear, selectedMonth, dayNumber).getDay();
      return {
        dayNumber,
        iso,
        weekday: names[weekdayIdx],
        monthShort,
        isWeekend: weekdayIdx === 5 || weekdayIdx === 6,
        isToday: iso === todayStr,
      };
    });
  }, [daysInMonth, isAr, selectedMonth, selectedYear, todayStr]);

  // Scroll horizontally to Today cleanly without moving the window vertically
  const scrollToDay = useCallback((dayNum: number) => {
    const container = scrollContainerRef.current;
    const target = dayHeaderRefs.current[dayNum];
    if (!container || !target) return;
    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const currentOffset = tRect.left - cRect.left + container.scrollLeft;
    const desiredLeft = currentOffset - cRect.width / 2 + tRect.width / 2;
    container.scrollTo({ left: desiredLeft, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (
      !initialScrolledRef.current &&
      selectedMonth === today.getMonth() &&
      selectedYear === today.getFullYear()
    ) {
      initialScrolledRef.current = true;
      window.requestAnimationFrame(() => {
        scrollToDay(today.getDate());
      });
    }
  }, [scrollToDay, selectedMonth, selectedYear, today]);

  const handleJumpToday = useCallback(() => {
    const now = new Date();
    setSelectedMonth(now.getMonth());
    setSelectedYear(now.getFullYear());
    setOpenDropdown(null);
    window.setTimeout(() => scrollToDay(now.getDate()), 80);
  }, [scrollToDay]);

  const isAtMinBound =
    selectedYear === availableYears[0] && selectedMonth === 0;
  const isAtMaxBound =
    selectedYear === availableYears[availableYears.length - 1] &&
    selectedMonth === 11;

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      if (selectedYear > availableYears[0]) {
        setSelectedYear((y) => y - 1);
        setSelectedMonth(11);
      }
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      if (selectedYear < availableYears[availableYears.length - 1]) {
        setSelectedYear((y) => y + 1);
        setSelectedMonth(0);
      }
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  // Visible reservations overlapping the selected month
  const monthBookings = useMemo(() => {
    return reservations.filter((b) => {
      if (!b.checkIn || !b.checkOut) return false;
      if (!showCancelled && b.status === 'cancelled') return false;
      return b.checkOut >= monthStartIso && b.checkIn < monthEndExclusiveIso;
    });
  }, [reservations, monthStartIso, monthEndExclusiveIso, showCancelled]);

  // Group month bookings by apartment number
  const bookingsByApt = useMemo(() => {
    const map = new Map<number, AdminReservation[]>();
    for (const b of monthBookings) {
      const list = map.get(b.aptNumber);
      if (list) list.push(b);
      else map.set(b.aptNumber, [b]);
    }
    return map;
  }, [monthBookings]);

  // Determine which apartments have any active booking OR closure in the visible month
  const activeAptNumbers = useMemo(() => {
    const set = new Set<number>();
    for (const b of monthBookings) set.add(b.aptNumber);
    for (const apt of apartments) {
      if (set.has(apt.number)) continue;
      for (let d = 1; d <= daysInMonth; d += 1) {
        const iso = formatIso(selectedYear, selectedMonth, d);
        if (getClosureForApartmentDate(apt.number, apt.category, iso)) {
          set.add(apt.number);
          break;
        }
      }
    }
    return set;
  }, [apartments, daysInMonth, getClosureForApartmentDate, monthBookings, selectedMonth, selectedYear]);

  // Filtered apartments grouped by dynamic categories
  const groupedApartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = apartments
      .filter((apt) => {
        if (selectedCategory !== 'all' && apt.category !== selectedCategory) return false;
        if (onlyActiveApts && !q && !activeAptNumbers.has(apt.number)) return false;
        if (q) {
          const aptBookings = bookingsByApt.get(apt.number) ?? [];
          const matchesApt =
            String(apt.number).includes(q) ||
            apt.ar.name.toLowerCase().includes(q) ||
            apt.en.name.toLowerCase().includes(q) ||
            apt.ar.categoryLabel.toLowerCase().includes(q) ||
            apt.en.categoryLabel.toLowerCase().includes(q);
          const matchesGuest = aptBookings.some(
            (b) =>
              b.guestAr.toLowerCase().includes(q) ||
              b.guestEn.toLowerCase().includes(q) ||
              b.ref.toLowerCase().includes(q)
          );
          if (!matchesApt && !matchesGuest) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => a.number - b.number);

    const groups: {
      id: string;
      label: string;
      dot: string;
      apartments: ManagedApartment[];
    }[] = [];

    const seen = new Set<string>();
    for (const cat of categories) {
      const items = filtered.filter((a) => a.category === cat.id);
      if (items.length > 0) {
        seen.add(cat.id);
        const tone = CATEGORY_BADGE_TONES[cat.tone] ?? CATEGORY_BADGE_TONES.gold;
        groups.push({
          id: cat.id,
          label: isAr ? cat.ar : cat.en,
          dot: tone.dot,
          apartments: items,
        });
      }
    }

    const leftovers = filtered.filter((a) => !seen.has(a.category));
    if (leftovers.length > 0) {
      groups.push({
        id: '__other__',
        label: isAr ? 'شقق أخرى' : 'Other Apartments',
        dot: 'bg-[#C89119]',
        apartments: leftovers,
      });
    }

    return { groups, totalShown: filtered.length };
  }, [
    apartments,
    categories,
    selectedCategory,
    onlyActiveApts,
    searchQuery,
    activeAptNumbers,
    bookingsByApt,
    isAr,
  ]);

  // Monthly KPI stats (all bookings intersecting the visible month)
  const monthStats = useMemo(() => {
    const overlapping = reservations.filter(
      (b) => b.checkIn && b.checkOut && b.checkOut > monthStartIso && b.checkIn <= monthEndIso
    );
    return {
      confirmed: overlapping.filter((b) => b.status === 'confirmed').length,
      pending: overlapping.filter((b) => b.status === 'pending').length,
      checkedIn: overlapping.filter((b) => b.status === 'checked_in').length,
      checkedOut: overlapping.filter((b) => b.status === 'checked_out').length,
      cancelled: overlapping.filter((b) => b.status === 'cancelled').length,
      revenue: overlapping
        .filter((b) => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.total, 0),
    };
  }, [reservations, monthStartIso, monthEndIso]);

  const allCollapsed =
    groupedApartments.groups.length > 0 &&
    groupedApartments.groups.every((g) => Boolean(collapsedGroups[g.id]));

  const toggleAllGroups = () => {
    if (allCollapsed) {
      setCollapsedGroups({});
    } else {
      const next: Record<string, boolean> = {};
      for (const g of groupedApartments.groups) next[g.id] = true;
      setCollapsedGroups(next);
    }
  };

  const syncedDetails = detailsBooking
    ? reservations.find((r) => r.ref === detailsBooking.ref) ?? null
    : null;

  const PrevIcon = isAr ? ChevronRight : ChevronLeft;
  const NextIcon = isAr ? ChevronLeft : ChevronRight;
  const tableWidth = `calc(var(--unit-w) + (${daysInMonth} * var(--col-w)))`;

  return (
    <CalendarErrorBoundary isAr={isAr}>
      <div className="space-y-4">
        {/* Toast feedback */}
        {toast && (
          <div
            role="status"
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-[13px] font-bold shadow-sm ${
              toast.tone === 'warn'
                ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                : 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
            }`}
          >
            {toast.tone === 'warn' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* 1. Compact Header Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#232427] sm:text-[23px]">
              {isAr ? 'تقويم الحجوزات' : 'Booking Calendar'}
            </h2>
            <div className="mt-1 h-[3px] w-12 rounded-full bg-[#C89119]" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTransferModal(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-4 py-1.5 text-[12.5px] font-bold text-[#5C4005] transition-colors hover:bg-[#F4E3B6]"
            >
              <ArrowRightLeft className="h-3.5 w-3.5 text-[#8F6309]" strokeWidth={2.3} />
              <span>{isAr ? 'نقل الحجوزات' : 'Transfer'}</span>
            </button>

            <button
              type="button"
              onClick={handleJumpToday}
              className={WHITE_BTN}
            >
              <CalendarDays className="h-3.5 w-3.5 text-[#8F6309]" strokeWidth={2.3} />
              <span>{isAr ? 'اليوم' : 'Today'}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditModal({ open: true, mode: 'create', booking: null })}
              className={GOLD_BTN}
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span>{isAr ? 'حجز جديد' : 'New Booking'}</span>
            </button>
          </div>
        </div>

        {/* 2. Sleek Custom Month & Year Selector Strip */}
        <section
          ref={selectorRef}
          aria-label={isAr ? 'اختيار الشهر والسنة' : 'Select month and year'}
          className="relative z-20 rounded-2xl border-2 border-[#C6C0B4] bg-white p-2.5 shadow-[0_8px_24px_-18px_rgba(35,36,39,0.2)] sm:p-3"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={isAtMinBound}
              aria-label={isAr ? 'الشهر السابق' : 'Previous month'}
              className="inline-flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FBF3DC] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <PrevIcon className="h-4.5 w-4.5" strokeWidth={2.4} />
            </button>

            {/* Custom Month Dropdown */}
            <div className="relative min-w-0 flex-1">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={openDropdown === 'month'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'month' ? null : 'month'))
                }
                className={`flex h-[42px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3.5 text-start transition-colors ${
                  openDropdown === 'month'
                    ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                    : 'border-[#C6C0B4] bg-[#FAF9F6] text-[#232427] hover:border-[#8F6309]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="rounded-md bg-[#E6BF5A]/30 px-1.5 py-0.5 text-[10.5px] font-extrabold text-[#8F6309] tabular-nums">
                    {pad2(selectedMonth + 1)}
                  </span>
                  <span className="truncate text-[13.5px] font-extrabold">
                    {isAr ? ARABIC_MONTHS[selectedMonth] : ENGLISH_MONTHS[selectedMonth]}
                  </span>
                  <span className="hidden text-[11px] font-bold text-[#7D786F] tabular-nums sm:inline">
                    · {daysInMonth} {isAr ? 'يوم' : 'days'}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#8F6309] transition-transform duration-150 ${
                    openDropdown === 'month' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdown === 'month' && (
                <div
                  role="listbox"
                  aria-label={isAr ? 'قائمة الشهور' : 'Months list'}
                  className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-2xl border-2 border-[#C89119] bg-white shadow-xl"
                >
                  <div className="max-h-[268px] divide-y divide-[#ECE7DC] overflow-y-auto">
                    {(isAr ? ARABIC_MONTHS : ENGLISH_MONTHS).map((monthName, idx) => {
                      const isSelected = selectedMonth === idx;
                      const exactDays = getDaysInMonth(selectedYear, idx);
                      return (
                        <button
                          key={monthName}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedMonth(idx);
                            setOpenDropdown(null);
                          }}
                          className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-start transition-colors ${
                            isSelected
                              ? 'bg-[#FBF3DC] text-[#5C4005]'
                              : 'text-[#232427] hover:bg-[#FAF9F6]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`w-5 shrink-0 text-[11px] font-extrabold tabular-nums ${
                                isSelected ? 'text-[#8F6309]' : 'text-[#7D786F]'
                              }`}
                            >
                              {pad2(idx + 1)}
                            </span>
                            <span className="truncate text-[13px] font-bold">
                              {monthName}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-[#7D786F] tabular-nums">
                              {exactDays} {isAr ? 'يوم' : 'd'}
                            </span>
                            {isSelected && (
                              <Check className="h-4 w-4 text-[#8F6309]" strokeWidth={2.6} />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Custom Year Dropdown */}
            <div className="relative w-[102px] shrink-0 sm:w-[122px]">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={openDropdown === 'year'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'year' ? null : 'year'))
                }
                className={`flex h-[42px] w-full cursor-pointer items-center justify-between gap-1.5 rounded-xl border-2 px-3 transition-colors ${
                  openDropdown === 'year'
                    ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                    : 'border-[#C6C0B4] bg-[#FAF9F6] text-[#232427] hover:border-[#8F6309]'
                }`}
              >
                <span className="text-[13.5px] font-extrabold tabular-nums">
                  {selectedYear}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#8F6309] transition-transform duration-150 ${
                    openDropdown === 'year' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdown === 'year' && (
                <div
                  role="listbox"
                  aria-label={isAr ? 'قائمة السنوات' : 'Years list'}
                  className="absolute inset-x-0 top-full z-40 mt-1.5 divide-y divide-[#ECE7DC] overflow-hidden rounded-2xl border-2 border-[#C89119] bg-white shadow-xl"
                >
                  {availableYears.map((year) => {
                    const isSelected = selectedYear === year;
                    return (
                      <button
                        key={year}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedYear(year);
                          setOpenDropdown(null);
                        }}
                        className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-1 px-3 py-1.5 transition-colors ${
                          isSelected
                            ? 'bg-[#FBF3DC] text-[#5C4005]'
                            : 'text-[#232427] hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <span className="text-[13px] font-extrabold tabular-nums">
                          {year}
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-[#8F6309]" strokeWidth={2.6} />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={isAtMaxBound}
              aria-label={isAr ? 'الشهر التالي' : 'Next month'}
              className="inline-flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FBF3DC] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <NextIcon className="h-4.5 w-4.5" strokeWidth={2.4} />
            </button>
          </div>
        </section>

        {/* 3. Smart Filter & Compact Monthly Stats Strip */}
        <div className="rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-3 sm:p-4">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6309]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr
                    ? 'ابحث برقم الشقة أو اسم الضيف أو الحجز...'
                    : 'Search apartment, guest, or booking ref...'
                }
                className="h-[40px] w-full rounded-full border-2 border-[#C6C0B4] bg-white pe-9 ps-10 text-[12.5px] font-semibold text-[#232427] placeholder:text-[#7D786F] focus:border-[#8F6309] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                  className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#5D5E64] hover:bg-[#ECE7DC]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Scope + Utility Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border-2 border-[#C6C0B4] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setOnlyActiveApts(true)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-colors ${
                    onlyActiveApts
                      ? 'bg-[#FBF3DC] text-[#5C4005] shadow-[inset_0_0_0_1px_#C89119]'
                      : 'text-[#5D5E64] hover:text-[#232427]'
                  }`}
                >
                  {isAr
                    ? `النشطة (${activeAptNumbers.size})`
                    : `Active (${activeAptNumbers.size})`}
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyActiveApts(false)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-colors ${
                    !onlyActiveApts
                      ? 'bg-[#FBF3DC] text-[#5C4005] shadow-[inset_0_0_0_1px_#C89119]'
                      : 'text-[#5D5E64] hover:text-[#232427]'
                  }`}
                >
                  {isAr
                    ? `الكل (${apartments.length})`
                    : `All (${apartments.length})`}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowCancelled((prev) => !prev)}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3 py-1 text-[11.5px] font-bold transition-colors ${
                  showCancelled
                    ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                    : 'border-[#C6C0B4] bg-white text-[#5D5E64]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    showCancelled ? 'bg-[#C4505B]' : 'bg-[#B2ACA0]'
                  }`}
                />
                <span>{isAr ? 'الملغاة' : 'Cancelled'}</span>
              </button>

              <button
                type="button"
                onClick={toggleAllGroups}
                disabled={groupedApartments.groups.length === 0}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border-2 border-[#C6C0B4] bg-white px-3 py-1 text-[11.5px] font-bold text-[#232427] transition-colors hover:border-[#8F6309] disabled:opacity-45"
              >
                {allCollapsed ? (
                  <ChevronsUpDown className="h-3.5 w-3.5 text-[#8F6309]" />
                ) : (
                  <ChevronsDownUp className="h-3.5 w-3.5 text-[#8F6309]" />
                )}
                <span>
                  {allCollapsed
                    ? isAr
                      ? 'توسيع الكل'
                      : 'Expand'
                    : isAr
                      ? 'طيّ الكل'
                      : 'Collapse'}
                </span>
              </button>
            </div>
          </div>

          {/* Category filter pills + quick KPI counters */}
          <div className="mt-3 flex flex-col gap-2.5 border-t border-[#E4E0D7] pt-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-[11.5px] font-bold transition-colors ${
                  selectedCategory === 'all'
                    ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                    : 'border-[#D4CEC2] bg-white text-[#5D5E64] hover:border-[#8F6309]'
                }`}
              >
                {isAr ? 'جميع الفئات' : 'All Categories'}
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.id;
                const tone = CATEGORY_BADGE_TONES[cat.tone] ?? CATEGORY_BADGE_TONES.gold;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[11.5px] font-bold transition-colors ${
                      active
                        ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                        : 'border-[#D4CEC2] bg-white text-[#5D5E64] hover:border-[#8F6309]'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${tone.dot}`} />
                    <span>{isAr ? cat.ar : cat.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold tabular-nums">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2.5 py-0.5 text-[#165528]">
                <span>{isAr ? 'مؤكد' : 'Confirmed'}</span>
                <strong className="font-extrabold">{monthStats.confirmed}</strong>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C89119] bg-[#FBF3DC] px-2.5 py-0.5 text-[#6B4A06]">
                <span>{isAr ? 'انتظار' : 'Pending'}</span>
                <strong className="font-extrabold">{monthStats.pending}</strong>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#7BA3C9] bg-[#EEF5FB] px-2.5 py-0.5 text-[#1E4B73]">
                <span>{isAr ? 'مقيم' : 'In'}</span>
                <strong className="font-extrabold">{monthStats.checkedIn}</strong>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C89119] bg-white px-2.5 py-0.5 text-[#232427]">
                <span className="text-[#8F6309]">{isAr ? 'الإيراد' : 'Rev.'}</span>
                <strong className="font-extrabold">
                  {monthStats.revenue.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* 4. Horizontal Gantt / Tape-Chart Calendar */}
        <section
          aria-label={isAr ? 'جدول تقويم الحجوزات' : 'Booking timeline chart'}
          className="overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-white shadow-[0_14px_34px_-24px_rgba(35,36,39,0.28)]"
        >
          {groupedApartments.totalShown === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] text-[#8F6309]">
                <CalendarDays className="h-7 w-7" />
              </div>
              <h3 className="text-[17px] font-extrabold text-[#232427]">
                {onlyActiveApts && !searchQuery
                  ? isAr
                    ? `لا توجد حجوزات أو إغلاقات في ${ARABIC_MONTHS[selectedMonth]} ${selectedYear}`
                    : `No bookings or closures in ${ENGLISH_MONTHS[selectedMonth]} ${selectedYear}`
                  : isAr
                    ? 'لا توجد شقق مطابقة للبحث'
                    : 'No matching apartments'}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-[13px] font-semibold text-[#5D5E64]">
                {isAr
                  ? 'يمكنك عرض جميع الشقق لتصفح الجدول الكامل أو إضافة حجز جديد مباشرة.'
                  : 'Switch to show all apartments to browse the full chart, or create a new booking.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {onlyActiveApts && (
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyActiveApts(false);
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className={WHITE_BTN}
                  >
                    {isAr
                      ? `عرض جميع الشقق (${apartments.length})`
                      : `Show All (${apartments.length})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setEditModal({ open: true, mode: 'create', booking: null })
                  }
                  className={GOLD_BTN}
                >
                  <Plus className="h-4 w-4" />
                  <span>{isAr ? 'حجز جديد' : 'New Booking'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              ref={scrollContainerRef}
              className="relative overflow-x-auto [--col-w:54px] [--unit-w:120px] sm:[--col-w:64px] sm:[--unit-w:160px] md:[--col-w:72px]"
            >
              <div style={{ width: tableWidth }} className="flex flex-col">
                {/* Sticky Top Header Row: Apartment + Days 1..N */}
                <div className="flex items-stretch border-b-2 border-[#C6C0B4] bg-[#FAF9F6]">
                  <div
                    style={{ width: 'var(--unit-w)' }}
                    className="sticky start-0 z-30 flex shrink-0 items-center justify-center border-e-2 border-[#C89119]/60 bg-[#FBF3DC] px-2 py-2.5 shadow-[4px_0_10px_-8px_rgba(35,36,39,0.2)]"
                  >
                    <span className="text-[12px] font-extrabold text-[#5C4005] sm:text-[13px]">
                      {isAr ? 'الشقة' : 'Apartment'}
                    </span>
                  </div>

                  <div className="flex">
                    {monthDays.map((day) => (
                      <div
                        key={day.iso}
                        ref={(el) => {
                          dayHeaderRefs.current[day.dayNumber] = el;
                        }}
                        style={{ width: 'var(--col-w)' }}
                        className={`flex shrink-0 flex-col items-center justify-center gap-0.5 border-e border-[#DDD7CB] px-0.5 py-2 text-center ${
                          day.isToday
                            ? 'bg-[#FBF3DC]'
                            : day.isWeekend
                              ? 'bg-[#F2ECE1]'
                              : 'bg-[#FAF9F6]'
                        }`}
                      >
                        <span
                          className={`max-w-full truncate text-[9.5px] leading-tight sm:text-[10.5px] ${
                            day.isToday
                              ? 'font-extrabold text-[#8F6309]'
                              : 'font-semibold text-[#6C6A64]'
                          }`}
                        >
                          {day.weekday}
                        </span>
                        <span
                          className={`inline-flex min-w-[26px] items-center justify-center rounded-lg px-1.5 py-0.5 text-[11.5px] font-extrabold leading-none tabular-nums sm:text-[12.5px] ${
                            day.isToday
                              ? 'border border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D] shadow-xs'
                              : 'text-[#232427]'
                          }`}
                        >
                          {day.dayNumber}
                        </span>
                        <span className="text-[8.5px] font-semibold leading-none text-[#7D786F] sm:text-[9.5px]">
                          {day.monthShort}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Collapsible Category Groups & Apartment Rows */}
                {groupedApartments.groups.map((group) => {
                  const isExpanded = !collapsedGroups[group.id];
                  return (
                    <div key={group.id} className="flex flex-col">
                      {/* Group Header */}
                      <div className="flex items-stretch border-b border-[#D4CEC2] bg-[#F5F1E8]">
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedGroups((prev) => ({
                              ...prev,
                              [group.id]: !prev[group.id],
                            }))
                          }
                          style={{ width: 'var(--unit-w)' }}
                          className="sticky start-0 z-20 flex shrink-0 cursor-pointer items-center justify-between gap-1.5 border-e-2 border-[#C89119]/50 bg-[#F2ECE1] px-2.5 py-2 text-start transition-colors hover:bg-[#EBE2D2]"
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${group.dot}`}
                            />
                            <span className="truncate text-[11px] font-extrabold text-[#232427] sm:text-[12px]">
                              {group.label}
                            </span>
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[#8F6309]" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8F6309]" />
                          )}
                        </button>

                        <div className="flex flex-1 items-center gap-2 px-3 text-[11px] font-bold text-[#6C6A64] tabular-nums">
                          <span>
                            {group.apartments.length}{' '}
                            {isAr ? 'شقة' : group.apartments.length === 1 ? 'apt' : 'apts'}
                          </span>
                          <span className="text-[#C6C0B4]">·</span>
                          <span>
                            {isAr
                              ? `${ARABIC_MONTHS[selectedMonth]} ${selectedYear} (${daysInMonth} يوماً)`
                              : `${ENGLISH_MONTHS[selectedMonth]} ${selectedYear} (${daysInMonth} days)`}
                          </span>
                        </div>
                      </div>

                      {/* Apartment Rows */}
                      {isExpanded &&
                        group.apartments.map((apt) => {
                          const aptBookings = bookingsByApt.get(apt.number) ?? [];
                          const { placed, laneCount } = layoutApartmentBookings(
                            aptBookings,
                            monthStartIso,
                            monthEndExclusiveIso,
                            daysInMonth
                          );
                          const rowHeight = Math.max(
                            56,
                            laneCount * LANE_HEIGHT +
                              Math.max(0, laneCount - 1) * LANE_GAP +
                              ROW_PAD_Y * 2
                          );

                          return (
                            <div
                              key={apt.id}
                              style={{ minHeight: `${rowHeight}px` }}
                              className="flex items-stretch border-b border-[#DDD7CB] transition-colors hover:bg-[#FAF9F6]/60"
                            >
                              {/* Sticky Apartment Cell */}
                              <div
                                style={{ width: 'var(--unit-w)' }}
                                className="sticky start-0 z-20 flex shrink-0 flex-col justify-center border-e-2 border-[#C89119]/45 bg-white px-2.5 py-2 shadow-[4px_0_10px_-8px_rgba(35,36,39,0.14)] sm:px-3"
                              >
                                <span className="truncate text-[12px] font-extrabold text-[#232427] sm:text-[13px]">
                                  {isAr ? apt.ar.name : apt.en.name}
                                </span>
                                <span className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-[#7D786F] tabular-nums">
                                  <span>
                                    {apt.nightlyPrice} {isAr ? 'ر.س' : 'SAR'}
                                  </span>
                                  <span className="text-[#D4CEC2]">·</span>
                                  <span>
                                    {isAr ? `دور ${apt.floor}` : `F${apt.floor}`}
                                  </span>
                                </span>
                              </div>

                              {/* Timeline Grid Row */}
                              <div
                                style={{
                                  width: `calc(var(--col-w) * ${daysInMonth})`,
                                  minHeight: `${rowHeight}px`,
                                }}
                                className="relative flex items-stretch"
                              >
                                {/* Background Day Cells (Closures & Period Prices) */}
                                {monthDays.map((day) => {
                                  const closure = getClosureForApartmentDate(
                                    apt.number,
                                    apt.category,
                                    day.iso
                                  );
                                  const priceRule = closure
                                    ? null
                                    : getNightlyPriceRule(
                                        apt.number,
                                        apt.category,
                                        day.iso
                                      );

                                  return (
                                    <div
                                      key={day.iso}
                                      style={{
                                        width: 'var(--col-w)',
                                        ...(closure
                                          ? {
                                              backgroundImage:
                                                'repeating-linear-gradient(-45deg, rgba(196,80,91,0.10), rgba(196,80,91,0.10) 6px, rgba(253,234,235,0.92) 6px, rgba(253,234,235,0.92) 12px)',
                                            }
                                          : {}),
                                      }}
                                      onClick={() => {
                                        if (closure) {
                                          showToast(
                                            isAr
                                              ? `${apt.ar.name} مغلقة يوم ${day.iso}${
                                                  closure.label ? ` — ${closure.label}` : ''
                                                }`
                                              : `${apt.en.name} is closed on ${day.iso}${
                                                  closure.label ? ` — ${closure.label}` : ''
                                                }`,
                                            'warn'
                                          );
                                        }
                                      }}
                                      title={
                                        closure
                                          ? `${isAr ? 'مغلق' : 'Closed'}${
                                              closure.label ? `: ${closure.label}` : ''
                                            }`
                                          : priceRule
                                            ? `${
                                                priceRule.label ||
                                                (isAr ? 'سعر فترة مخصص' : 'Custom rate')
                                              }: ${priceRule.nightlyRate} ${
                                                isAr ? 'ر.س' : 'SAR'
                                              }`
                                            : undefined
                                      }
                                      className={`relative flex shrink-0 flex-col items-center justify-end border-e border-[#E4E0D7] pb-1 pt-1 ${
                                        closure
                                          ? 'cursor-pointer'
                                          : day.isToday
                                            ? 'bg-[#FBF3DC]/45'
                                            : day.isWeekend
                                              ? 'bg-[#F6F2EA]/75'
                                              : 'bg-white'
                                      }`}
                                    >
                                      {closure && (
                                        <span className="inline-flex items-center gap-0.5 rounded-md border border-[#DA8A91] bg-[#FDEAEB]/95 px-1 py-0.5 text-[9px] font-extrabold text-[#8F212B]">
                                          <Lock className="h-2.5 w-2.5 shrink-0" />
                                          <span className="hidden sm:inline">
                                            {isAr ? 'مغلق' : 'Off'}
                                          </span>
                                        </span>
                                      )}
                                      {priceRule && (
                                        <span className="inline-flex items-center gap-0.5 rounded-md border border-[#C89119]/65 bg-[#FBF3DC]/95 px-1 py-0.5 text-[9px] font-extrabold text-[#6B4A06] tabular-nums">
                                          {priceRule.nightlyRate}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}

                                {/* Half-Cell Continuous Booking Bars */}
                                <div className="pointer-events-none absolute inset-0">
                                  {placed.map((item) => {
                                    const { booking, lane } = item;
                                    const meta = RES_STATUS_META[booking.status];
                                    const isCancelled = booking.status === 'cancelled';
                                    const topPx =
                                      ROW_PAD_Y + lane * (LANE_HEIGHT + LANE_GAP);
                                    const roundClass = `${
                                      item.continuesFromPrev
                                        ? 'rounded-s-[2px]'
                                        : 'rounded-s-lg'
                                    } ${
                                      item.continuesToNext
                                        ? 'rounded-e-[2px]'
                                        : 'rounded-e-lg'
                                    }`;

                                    return (
                                      <button
                                        key={`${apt.id}-${booking.ref}`}
                                        type="button"
                                        onClick={() => setDetailsBooking(booking)}
                                        style={{
                                          insetInlineStart: `calc(${item.startPos} * var(--col-w) + 2px)`,
                                          width: `calc(${item.effectiveSpan} * var(--col-w) - 4px)`,
                                          top: `${topPx}px`,
                                          height: `${LANE_HEIGHT}px`,
                                        }}
                                        title={`${
                                          isAr ? booking.guestAr : booking.guestEn
                                        } · ${booking.checkIn} → ${booking.checkOut} · ${
                                          isAr ? meta.ar : meta.en
                                        } (${booking.ref})`}
                                        className={`pointer-events-auto absolute flex cursor-pointer items-center justify-between gap-1.5 overflow-hidden border-[1.5px] px-2 text-start shadow-xs transition-transform duration-100 hover:z-10 hover:brightness-[0.97] active:scale-[0.99] ${meta.bar} ${roundClass} ${
                                          isCancelled
                                            ? 'border-dashed opacity-75'
                                            : ''
                                        }`}
                                      >
                                        <span className="flex min-w-0 items-center gap-1.5">
                                          <span
                                            className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`}
                                          />
                                          <span
                                            className={`truncate text-[10.5px] font-extrabold leading-tight sm:text-[11.5px] ${
                                              isCancelled ? 'line-through' : ''
                                            }`}
                                          >
                                            {isAr ? booking.guestAr : booking.guestEn}
                                          </span>
                                        </span>
                                        {item.effectiveSpan >= 2.2 && (
                                          <span className="hidden shrink-0 text-[9.5px] font-bold opacity-80 tabular-nums sm:inline">
                                            {booking.nights ||
                                              Math.max(
                                                1,
                                                calcNights(
                                                  booking.checkIn,
                                                  booking.checkOut
                                                )
                                              )}
                                            {isAr ? 'ل' : 'n'}
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Color Legend Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#E4E0D7] bg-[#FAF9F6] px-4 py-2.5 text-[11px] font-bold text-[#4E4F54]">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
              {(Object.keys(RES_STATUS_META) as ReservationStatus[]).map((st) => (
                <div key={st} className="inline-flex items-center gap-1.5">
                  <span
                    className={`inline-block h-3 w-3 rounded-[4px] border-[1.5px] ${RES_STATUS_META[st].bar}`}
                  />
                  <span>{isAr ? RES_STATUS_META[st].ar : RES_STATUS_META[st].en}</span>
                </div>
              ))}
              <div className="inline-flex items-center gap-1.5">
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[4px] border border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]">
                  <Lock className="h-2.5 w-2.5" />
                </span>
                <span>{isAr ? 'مغلق' : 'Closed'}</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[4px] border border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]">
                  <Tag className="h-2.5 w-2.5" />
                </span>
                <span>{isAr ? 'سعر فترة' : 'Period Rate'}</span>
              </div>
            </div>

            <span className="text-[10.5px] font-semibold text-[#7D786F]">
              {isAr
                ? 'دخول منتصف اليوم · مغادرة منتصف اليوم · اضغط على الحجز للتفاصيل'
                : 'Midday check-in / check-out · Click any booking for details'}
            </span>
          </div>
        </section>

        {/* Transfer Bookings Modal */}
        <TransferBookingsModal
          isOpen={showTransferModal}
          lang={lang}
          reservations={reservations}
          apartments={apartments}
          onClose={() => setShowTransferModal(false)}
          onMoveBooking={(booking, targetApt) => {
            onSaveReservation({
              ...booking,
              aptNumber: targetApt.number,
              apt: targetApt.ar.name,
              aptEn: targetApt.en.name,
            });
            showToast(
              isAr
                ? `تم نقل حجز ${booking.guestAr} (${booking.ref}) إلى ${targetApt.ar.name}`
                : `Moved ${booking.guestEn} (${booking.ref}) to ${targetApt.en.name}`
            );
          }}
        />

        {/* Existing Booking Details & Edit Modals */}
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
                ? isAr
                  ? `تم حفظ تعديلات الحجز ${saved.ref}`
                  : `Saved changes to ${saved.ref}`
                : isAr
                  ? `تمت إضافة الحجز ${saved.ref}`
                  : `Created booking ${saved.ref}`
            );
          }}
        />
      </div>
    </CalendarErrorBoundary>
  );
}
