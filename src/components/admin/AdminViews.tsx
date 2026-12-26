import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BedDouble,
  Building2,
  ClipboardCheck,
  CreditCard,
  Landmark,
  Search,
  TrendingUp,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useApartments } from '../../context/ApartmentsContext';
import {
  ADMIN_TICKETS,
  CATEGORY_PERFORMANCE_REPORT,
  type AdminLang,
  type AdminReservation,
  type AdminSectionId,
  type PaymentStatus,
  type ReservationStatus,
} from '../../data/adminMockData';
import {
  OccupancyDonutChart,
  RevenueAreaChart,
} from './AdminCharts';
import { AdminBookingCalendarView } from './AdminBookingCalendarView';
import {
  AdminContentManagerView,
  type ContentPreviewTarget,
} from './AdminContentManagerView';
import { AdminReservationsView } from './AdminReservationsView';
import { AdminOffersView } from './AdminOffersView';
import { AdminApartmentsView } from './AdminApartmentsView';
import { AdminPeriodPricingView } from './AdminPeriodPricingView';
import { AdminServicesView } from './AdminServicesView';
import {
  ReportDateRangePicker,
  getRangeDaysCount,
  type DateRangeValue,
} from './ReportDateRangePicker';

export interface AdminViewsProps {
  section: AdminSectionId;
  lang: AdminLang;
  reservations: AdminReservation[];
  onSelectSection: (id: AdminSectionId) => void;
  onPreviewSite?: (target: ContentPreviewTarget) => void;
  onUpdateReservationStatus: (ref: string, status: ReservationStatus) => void;
  onUpdateReservationPayment: (ref: string, payment: PaymentStatus) => void;
  onSaveReservation: (saved: AdminReservation) => void;
  onDeleteReservation: (ref: string) => void;
}

/** Exact Bram architectural palette tokens matching HomePage, CarsPage, and BookingPage */
const OUTER_BOX =
  'rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:rounded-3xl sm:p-6';
const INNER_CARD = 'rounded-2xl border-2 border-[#C6C0B4] bg-white';

function SectionBlockHeader({
  kicker,
  title,
  subtitle,
  action,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="text-[12.5px] font-bold tracking-wide text-[#8F6309]">{kicker}</p>
        <h3 className="mt-0.5 text-[18px] font-bold text-[#232427] sm:text-[21px]">{title}</h3>
        {subtitle && (
          <p className="mt-1 text-[13px] font-medium leading-relaxed text-[#55565C]">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function AdminViews({
  section,
  lang,
  reservations,
  onPreviewSite,
  onUpdateReservationStatus,
  onUpdateReservationPayment,
  onSaveReservation,
  onDeleteReservation,
}: AdminViewsProps) {
  const isAr = lang === 'ar';
  const { kpiCounts: liveAptKpi } = useApartments();
  const [dateRange, setDateRange] = useState<DateRangeValue>(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const lastDay = String(new Date(y, now.getMonth() + 1, 0).getDate()).padStart(2, '0');
    return { from: `${y}-${m}-01`, to: `${y}-${m}-${lastDay}`, presetKey: 'this_month' };
  });

  // 1. DASHBOARD — Complete Executive Hotel PMS Reports
  if (section === 'dashboard') {
    const rangeDays = getRangeDaysCount(dateRange.from, dateRange.to);
    const scale = Math.max(0.05, rangeDays / 30);

    const periodRevenue = Math.round(248900 * scale);
    const periodExpenses = Math.round(64200 * scale);
    const periodProfit = periodRevenue - periodExpenses;
    const profitMarginPct = Math.round((periodProfit / Math.max(1, periodRevenue)) * 100);
    const periodBookings = Math.max(1, Math.round(349 * scale));
    const roomNightsSold = Math.max(1, Math.round(liveAptKpi.total * rangeDays * (liveAptKpi.occupancyPct / 100)));
    const adr = Math.round(periodRevenue / roomNightsSold);
    const revPar = Math.round(periodRevenue / Math.max(1, liveAptKpi.total * rangeDays));

    const kpis = [
      {
        num: '01',
        label: isAr ? 'إجمالي الشقق الفندقية' : 'Total Apartments',
        value: String(liveAptKpi.total),
        sub: isAr ? 'شقة مرقمة بحي الصفا · جدة' : 'Numbered apartments in Al-Safa',
        icon: Building2,
      },
      {
        num: '02',
        label: isAr ? 'نسبة الإشغال العام' : 'Occupancy Rate',
        value: `${liveAptKpi.occupancyPct}%`,
        sub: isAr
          ? `${liveAptKpi.occupied} مقيمة · ${liveAptKpi.reserved} محجوزة`
          : `${liveAptKpi.occupied} occupied · ${liveAptKpi.reserved} reserved`,
        icon: TrendingUp,
      },
      {
        num: '03',
        label: isAr ? 'إيرادات الفترة المحددة' : 'Period Revenue',
        value: `${periodRevenue.toLocaleString()} ${isAr ? 'ر.س' : 'SAR'}`,
        sub: isAr ? `+17.2% خلال ${rangeDays} يوم` : `+17.2% over ${rangeDays} days`,
        icon: CreditCard,
      },
      {
        num: '04',
        label: isAr ? 'الشقق الجاهزة للتسكين' : 'Available Now',
        value: String(liveAptKpi.available),
        sub: isAr
          ? `${liveAptKpi.cleaning} تنظيف · ${liveAptKpi.maintenance} صيانة`
          : `${liveAptKpi.cleaning} cleaning · ${liveAptKpi.maintenance} maint.`,
        icon: BedDouble,
      },
    ];

    const revenueSources = [
      { ar: 'إيرادات الإقامة والشقق', en: 'Room & Suite Revenue', val: Math.round(periodRevenue * 0.84), pct: 84, color: '#C89119' },
      { ar: 'الخدمات والمرافق الإضافية', en: 'Services & Facilities', val: Math.round(periodRevenue * 0.11), pct: 11, color: '#4C9A63' },
      { ar: 'التمديد والخروج المتأخر', en: 'Extensions & Late Out', val: periodRevenue - Math.round(periodRevenue * 0.84) - Math.round(periodRevenue * 0.11), pct: 5, color: '#414145' },
    ];

    const expenseItems = [
      { ar: 'الرواتب والإدارة', en: 'Staff & Management', val: Math.round(periodExpenses * 0.42), pct: 42 },
      { ar: 'التشغيل والكهرباء والمياه', en: 'Utilities & Operations', val: Math.round(periodExpenses * 0.28), pct: 28 },
      { ar: 'النظافة والغسيل والتجهيز', en: 'Housekeeping & Laundry', val: Math.round(periodExpenses * 0.19), pct: 19 },
      { ar: 'الصيانة الدورية', en: 'Routine Maintenance', val: periodExpenses - Math.round(periodExpenses * 0.42) - Math.round(periodExpenses * 0.28) - Math.round(periodExpenses * 0.19), pct: 11 },
    ];

    const confirmedCount = Math.round(periodBookings * 0.42);
    const checkedOutCount = Math.round(periodBookings * 0.36);
    const inHouseCount = Math.round(periodBookings * 0.11);
    const pendingCount = Math.max(1, Math.round(periodBookings * 0.06));
    const cancelledCount = Math.max(0, periodBookings - confirmedCount - checkedOutCount - inHouseCount - pendingCount);
    const cancellationRate = ((cancelledCount / Math.max(1, periodBookings)) * 100).toFixed(1);

    const openTickets = ADMIN_TICKETS.filter((t) => t.state !== 'resolved').length;

    return (
      <div className="space-y-5 sm:space-y-6">
        {/* Report Date Range Filter Bar at Top of Dashboard */}
        <ReportDateRangePicker
          value={dateRange}
          onChange={setDateRange}
          lang={lang}
        />

        {/* 1. Core KPI Showcase — 2 cards side-by-side on mobile, 4 on desktop */}
        <div className={OUTER_BOX}>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
            {kpis.map((k) => {
              const Icon = k.icon;
              return (
                <div
                  key={k.num}
                  className={`${INNER_CARD} flex flex-col justify-between p-3.5 sm:p-5`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11.5px] font-bold text-[#9E731A] tabular-nums sm:text-[13px]">
                      {k.num}
                    </span>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#C89119]/45 bg-[#FBF3DC] text-[#8F6309] sm:h-10 sm:w-10">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />
                    </span>
                  </div>
                  <div className="mt-2.5 sm:mt-3">
                    <p className="text-[11.5px] font-semibold leading-snug text-[#5D5E64] sm:text-[12.5px]">
                      {k.label}
                    </p>
                    <p className="mt-1 text-[17px] font-extrabold leading-tight tracking-tight text-[#232427] tabular-nums sm:text-[24px]">
                      {k.value}
                    </p>
                    <p className="mt-1.5 border-t border-[#EAE5DC] pt-1.5 text-[10.5px] font-medium leading-snug text-[#55565C] sm:pt-2 sm:text-[12px]">
                      {k.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Today Operations Strip — compact 2+1 on mobile, 3-up on tablet/desktop */}
        <div className={OUTER_BOX}>
          <SectionBlockHeader
            kicker={isAr ? 'متابعة اليوم' : "Today's Desk"}
            title={isAr ? 'حركة الوصول والمغادرة والتحويلات' : 'Arrivals, Departures & Transfers'}
          />
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3">
            {[
              {
                label: isAr ? 'وصول اليوم' : "Today's Arrivals",
                val: '11',
                note: isAr ? 'شقة مجدول دخولها' : 'Checking in today',
                icon: ArrowDownLeft,
              },
              {
                label: isAr ? 'مغادرة اليوم' : "Today's Departures",
                val: '8',
                note: isAr ? 'الساعة ١٢:٠٠ ظهراً' : 'Check-out 12:00 PM',
                icon: ArrowUpRight,
              },
              {
                label: isAr ? 'تحويلات بانتظار المراجعة' : 'Pending Transfers',
                val: '3',
                note: isAr ? 'عبر رمز QR والحساب الرسمي' : 'Via QR & official bank',
                icon: Landmark,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`${INNER_CARD} flex items-center justify-between gap-2.5 p-3.5 sm:p-5 ${
                    idx === 2 ? 'col-span-2 md:col-span-1' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-bold leading-snug text-[#5D5E64] sm:text-[12.5px]">
                      {item.label}
                    </p>
                    <p className="mt-1 text-[23px] font-extrabold leading-none text-[#232427] tabular-nums sm:text-[28px]">
                      {item.val}
                    </p>
                    <p className="mt-1.5 text-[10.5px] font-medium text-[#64656B] sm:text-[11.5px]">
                      {item.note}
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#A87B1F] bg-[#414145] text-[#EBC35F] sm:h-12 sm:w-12">
                    <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.2} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Live Interactive Financial Performance — Full Spacious Width */}
        <div className={OUTER_BOX}>
          <div className={`${INNER_CARD} p-4 sm:p-6`}>
            <SectionBlockHeader
              kicker={isAr ? 'الأداء المالي التفاعلي' : 'Interactive Financial Performance'}
              title={isAr ? 'مؤشرات الإيرادات والأرباح والإشغال' : 'Revenue, Profit & Occupancy'}
              subtitle={
                isAr
                  ? 'اختر الفترة ونوع المخطط (منحنى أو أعمدة)، وتنقّل بين المؤشرات لعرض التفاصيل الفورية.'
                  : 'Choose period and chart style (Line or Bars), and switch metrics for instant details.'
              }
            />
            <RevenueAreaChart lang={lang} />
          </div>
        </div>

        {/* 4. Key Hospitality Performance Metrics (ADR / RevPAR / Avg Stay / Net Margin) */}
        <div className={OUTER_BOX}>
          <SectionBlockHeader
            kicker={isAr ? 'مؤشرات الربحية الفندقية' : 'Hospitality Benchmarks'}
            title={isAr ? 'متوسط الأسعار والعائد والربحية' : 'ADR, RevPAR & Profit Margin'}
          />
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
            {[
              {
                label: isAr ? 'متوسط سعر الليلة (ADR)' : 'Avg Daily Rate (ADR)',
                val: `${adr.toLocaleString()} ${isAr ? 'ر.س' : 'SAR'}`,
                sub: isAr ? 'للوحدات المشغولة فعلياً' : 'Per occupied unit night',
              },
              {
                label: isAr ? 'عائد الشقة المتاحة (RevPAR)' : 'RevPAR',
                val: `${revPar.toLocaleString()} ${isAr ? 'ر.س' : 'SAR'}`,
                sub: isAr ? 'إجمالي الإيراد ÷ 77 شقة' : 'Total revenue ÷ 77 units',
              },
              {
                label: isAr ? 'متوسط مدة الإقامة' : 'Avg Length of Stay',
                val: isAr ? '3.4 ليلة' : '3.4 nights',
                sub: isAr ? `${roomNightsSold.toLocaleString()} ليلة مباعة` : `${roomNightsSold.toLocaleString()} nights sold`,
              },
              {
                label: isAr ? 'هامش صافي الربح' : 'Net Profit Margin',
                val: `${profitMarginPct}%`,
                sub: `${periodProfit.toLocaleString()} ${isAr ? 'ر.س صافي' : 'SAR net'}`,
              },
            ].map((m) => (
              <div key={m.label} className={`${INNER_CARD} p-3.5 sm:p-5`}>
                <p className="text-[11px] font-bold leading-snug text-[#8F6309] sm:text-[12px]">
                  {m.label}
                </p>
                <p className="mt-1.5 text-[18px] font-extrabold leading-tight text-[#232427] tabular-nums sm:text-[23px]">
                  {m.val}
                </p>
                <p className="mt-1.5 border-t border-[#EAE5DC] pt-1.5 text-[10.5px] font-medium text-[#5D5E64] sm:text-[11.5px]">
                  {m.sub}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Occupancy Donut & Financial Profit/Loss Report (Channels Revenue removed!) */}
        <div className={OUTER_BOX}>
          <SectionBlockHeader
            kicker={isAr ? 'التقارير المالية والتشغيلية' : 'Financial & Occupancy Reports'}
            title={isAr ? 'توزيع الإشغال وتقرير الإيرادات والمصروفات' : 'Occupancy & Profit/Loss Summary'}
            subtitle={
              isAr
                ? `ملخص شامل للفترة من ${dateRange.from} إلى ${dateRange.to} (${rangeDays} يوم)`
                : `Summary for ${dateRange.from} to ${dateRange.to} (${rangeDays} days)`
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
            {/* Overall Occupancy Donut */}
            <div className={`${INNER_CARD} flex flex-col justify-between p-4 sm:p-5 lg:col-span-5`}>
              <div className="mb-3 text-center">
                <p className="text-[12px] font-bold text-[#8F6309]">
                  {isAr ? 'توزيع الوحدات' : 'Unit Distribution'}
                </p>
                <h3 className="mt-0.5 text-[17px] font-bold text-[#232427]">
                  {isAr ? 'معدل الإشغال العام' : 'Overall Occupancy'}
                </h3>
                <p className="mt-1 text-[11.5px] font-medium text-[#64656B]">
                  {isAr ? 'اضغط على أي حالة لاستعراض نسبتها' : 'Tap any status slice to inspect'}
                </p>
              </div>
              <OccupancyDonutChart pct={liveAptKpi.occupancyPct} lang={lang} />
            </div>

            {/* Profit & Loss Breakdown Report */}
            <div className={`${INNER_CARD} flex flex-col justify-between p-4 sm:p-5 lg:col-span-7`}>
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C89119]/60 bg-[#FBF3DC] text-[#8F6309]">
                      <Wallet className="h-4.5 w-4.5" strokeWidth={2.2} />
                    </span>
                    <div>
                      <h3 className="text-[14.5px] font-extrabold text-[#232427]">
                        {isAr ? 'تقرير الإيرادات والمصروفات وصافي الربح' : 'Revenue, Expenses & Net Profit'}
                      </h3>
                      <p className="text-[11.5px] font-semibold text-[#64656B]">
                        {isAr ? 'تفصيل المصادر والبنود التشغيلية' : 'Breakdown of income & operational costs'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Revenue Sources */}
                <p className="mb-2 text-[12px] font-extrabold text-[#165528]">
                  {isAr ? 'بنود الإيرادات' : 'Revenue Sources'}
                </p>
                <div className="space-y-2.5">
                  {revenueSources.map((src) => (
                    <div key={src.en}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-[12px] font-bold">
                        <span className="text-[#232427]">{isAr ? src.ar : src.en}</span>
                        <span className="text-[#8F6309] tabular-nums">
                          {src.val.toLocaleString()} {isAr ? 'ر.س' : 'SAR'} ({src.pct}%)
                        </span>
                      </div>
                      <div className="h-[8px] w-full overflow-hidden rounded-full border border-[#D4CEC2] bg-[#ECE7DC]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${src.pct}%`, backgroundColor: src.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Expenses */}
                <p className="mt-4 mb-2 text-[12px] font-extrabold text-[#8F212B]">
                  {isAr ? 'بنود المصروفات التشغيلية' : 'Operational Expenses'}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {expenseItems.map((exp) => (
                    <div
                      key={exp.en}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E4E0D7] bg-[#FAF9F6] px-3 py-2 text-[12px] font-bold"
                    >
                      <span className="truncate text-[#4E4F54]">{isAr ? exp.ar : exp.en}</span>
                      <span className="shrink-0 text-[#232427] tabular-nums">
                        {exp.val.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Net Profit Highlight Bar */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] p-3 text-center">
                <div>
                  <p className="text-[10.5px] font-bold text-[#5C4005]">
                    {isAr ? 'الإيرادات' : 'Revenue'}
                  </p>
                  <p className="mt-0.5 text-[13px] font-extrabold text-[#232427] tabular-nums sm:text-[14.5px]">
                    {periodRevenue.toLocaleString()}
                  </p>
                </div>
                <div className="border-x border-[#C89119]/40 px-1">
                  <p className="text-[10.5px] font-bold text-[#8F212B]">
                    {isAr ? 'المصروفات' : 'Expenses'}
                  </p>
                  <p className="mt-0.5 text-[13px] font-extrabold text-[#8F212B] tabular-nums sm:text-[14.5px]">
                    {periodExpenses.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-bold text-[#165528]">
                    {isAr ? 'صافي الربح' : 'Net Profit'}
                  </p>
                  <p className="mt-0.5 text-[13px] font-extrabold text-[#165528] tabular-nums sm:text-[14.5px]">
                    {periodProfit.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Category Performance Report */}
            <div className={`${INNER_CARD} flex flex-col justify-between p-4 sm:p-5 lg:col-span-12`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[14px] font-extrabold text-[#232427]">
                  {isAr ? 'تقرير أداء فئات الشقق (77 وحدة)' : 'Apartment Category Report (77 Units)'}
                </p>
                <span className="rounded-full border border-[#C89119]/55 bg-[#FBF3DC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#8F6309]">
                  {isAr ? `${rangeDays} يوم` : `${rangeDays} days`}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                {CATEGORY_PERFORMANCE_REPORT.map((cat) => {
                  const catRev = Math.round(cat.revenue * scale);
                  return (
                    <div
                      key={cat.nameEn}
                      className="rounded-2xl border border-[#DDD7CB] bg-[#FAF9F6] p-3.5 transition-colors hover:border-[#C89119]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[13.5px] font-extrabold text-[#232427]">
                            {isAr ? cat.nameAr : cat.nameEn}
                          </p>
                          <p className="text-[11px] font-semibold text-[#64656B]">
                            {cat.units} {isAr ? 'وحدة' : 'units'} ·{' '}
                            {isAr ? `متوسط ${cat.avgRate} ر.س` : `Avg ${cat.avgRate} SAR`}
                          </p>
                        </div>
                        <span className="rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2 py-0.5 text-[11px] font-extrabold text-[#165528] tabular-nums">
                          {cat.occupancy}%
                        </span>
                      </div>

                      <div className="mt-2.5 h-[8px] w-full overflow-hidden rounded-full border border-[#D4CEC2] bg-[#ECE7DC]">
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,#946303_0%,#C89119_55%,#E6BF5A_100%)]"
                          style={{ width: `${cat.occupancy}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11.5px] font-bold">
                        <span className="text-[#5D5E64]">
                          {isAr ? 'إيراد الفئة' : 'Category Revenue'}
                        </span>
                        <span className="font-extrabold text-[#8F6309] tabular-nums">
                          {catRev.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 6. Operational Status Reports: Booking Status & Housekeeping Readiness */}
        <div className={OUTER_BOX}>
          <SectionBlockHeader
            kicker={isAr ? 'تقارير مكملة شاملة' : 'Operational Reports'}
            title={isAr ? 'حالات الحجز والجاهزية' : 'Booking Status & Readiness'}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* A. Booking Status & Cancellations Report */}
            <div className={`${INNER_CARD} p-4 sm:p-5`}>
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A87B1F] bg-[#414145] text-[#EBC35F]">
                    <ClipboardCheck className="h-4.5 w-4.5" strokeWidth={2.2} />
                  </span>
                  <h3 className="text-[14px] font-extrabold text-[#232427]">
                    {isAr ? 'تقرير حالات الحجز والإلغاءات' : 'Booking Status & Cancellations'}
                  </h3>
                </div>
                <span className="rounded-full border border-[#DA8A91] bg-[#FDEAEB] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#8F212B] tabular-nums">
                  {isAr ? `إلغاء ${cancellationRate}%` : `${cancellationRate}% cancel`}
                </span>
              </div>
              <div className="space-y-2 text-[12.5px] font-bold">
                {[
                  { ar: 'حجوزات مؤكدة', en: 'Confirmed', count: confirmedCount, tone: 'text-[#165528] bg-[#EBF7EE] border-[#79BE8C]' },
                  { ar: 'إقامات مكتملة (مغادر)', en: 'Checked Out', count: checkedOutCount, tone: 'text-[#4E4F54] bg-[#FAF9F6] border-[#C6C0B4]' },
                  { ar: 'نزلاء مقيمون حالياً', en: 'In-House', count: inHouseCount, tone: 'text-[#EBC35F] bg-[#414145] border-[#A87B1F]' },
                  { ar: 'بانتظار التحويل البنكي', en: 'Pending Payment', count: pendingCount, tone: 'text-[#8F6309] bg-[#FBF3DC] border-[#C89119]' },
                  { ar: 'حجوزات ملغاة', en: 'Cancelled', count: cancelledCount, tone: 'text-[#8F212B] bg-[#FDEAEB] border-[#DA8A91]' },
                ].map((row) => (
                  <div
                    key={row.en}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE5DC] bg-[#FCFBF8] px-3 py-2"
                  >
                    <span className="text-[#3A3B3F]">{isAr ? row.ar : row.en}</span>
                    <span className={`min-w-[42px] rounded-full border px-2 py-0.5 text-center text-[11.5px] font-extrabold tabular-nums ${row.tone}`}>
                      {row.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* B. Housekeeping & Maintenance Readiness Report */}
            <div className={`${INNER_CARD} p-4 sm:p-5`}>
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C89119]/60 bg-[#FBF3DC] text-[#8F6309]">
                    <Wrench className="h-4.5 w-4.5" strokeWidth={2.2} />
                  </span>
                  <h3 className="text-[14px] font-extrabold text-[#232427]">
                    {isAr ? 'تقرير جاهزية الشقق والصيانة' : 'Housekeeping & Maintenance'}
                  </h3>
                </div>
                <span className="rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#165528] tabular-nums">
                  {liveAptKpi.total > 0 ? Math.round(((liveAptKpi.available + liveAptKpi.occupied) / liveAptKpi.total) * 100) : 0}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                {[
                  { ar: 'جاهزة للتسكين', en: 'Ready', val: liveAptKpi.available, cls: 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]' },
                  { ar: 'قيد التنظيف', en: 'Cleaning', val: liveAptKpi.cleaning, cls: 'border-[#C6C0B4] bg-[#F2EFE7] text-[#4E4F54]' },
                  { ar: 'تحت الصيانة', en: 'Maintenance', val: liveAptKpi.maintenance, cls: 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]' },
                  { ar: 'بلاغات مفتوحة', en: 'Open Tickets', val: openTickets, cls: 'border-[#C89119] bg-[#FBF3DC] text-[#8F6309]' },
                ].map((box) => (
                  <div key={box.en} className={`rounded-2xl border-2 p-3 ${box.cls}`}>
                    <p className="text-[22px] font-extrabold leading-none tabular-nums">{box.val}</p>
                    <p className="mt-1.5 text-[11px] font-bold">{isAr ? box.ar : box.en}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 rounded-xl border border-[#DDD7CB] bg-[#FAF9F6] px-3.5 py-2.5 text-[12px] font-bold">
                <div className="flex items-center justify-between">
                  <span className="text-[#5D5E64]">
                    {isAr ? 'متوسط وقت تجهيز الشقة' : 'Avg Turnaround Time'}
                  </span>
                  <span className="font-extrabold text-[#232427]">
                    {isAr ? '38 دقيقة' : '38 mins'}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // 2. RESERVATIONS — Fully Responsive & Editable
  if (section === 'reservations') {
    return (
      <AdminReservationsView
        reservations={reservations}
        lang={lang}
        onUpdateStatus={onUpdateReservationStatus}
        onUpdatePayment={onUpdateReservationPayment}
        onSaveReservation={onSaveReservation}
        onDeleteReservation={onDeleteReservation}
      />
    );
  }

  // 3. BOOKING CALENDAR — Bug-free Monthly Bram Calendar
  if (section === 'calendar') {
    return (
      <AdminBookingCalendarView
        reservations={reservations}
        lang={lang}
        onUpdateStatus={onUpdateReservationStatus}
        onUpdatePayment={onUpdateReservationPayment}
        onSaveReservation={onSaveReservation}
      />
    );
  }

  // 4. APARTMENTS — Full Live CRUD & Site Sync Manager
  if (section === 'apartments') {
    return <AdminApartmentsView lang={lang} />;
  }

  // 5. PERIOD PRICING & CLOSURES (Live synced with BookingPage & AdminBookingCalendarView)
  if (section === 'pricing') {
    return <AdminPeriodPricingView lang={lang} />;
  }

  // 9. OFFERS (Live CRUD, target scoping & checkout sync)
  if (section === 'offers') {
    return <AdminOffersView lang={lang} />;
  }

  // 10. SERVICES & FACILITIES (Unified live manager for cards, photos, highlights & page texts)
  if (section === 'services') {
    return <AdminServicesView lang={lang} />;
  }

  // 13. WEBSITE CONTENT — Full Live CMS Editor
  if (section === 'content') {
    return (
      <AdminContentManagerView
        lang={lang}
        onPreviewSite={onPreviewSite}
      />
    );
  }

  return null;
}
