import { useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LineChart,
  TrendingUp,
} from 'lucide-react';
import {
  ADMIN_KPI_COUNTS,
  CHANNEL_BREAKDOWN,
  FINANCIAL_SERIES_BY_PERIOD,
  REVENUE_SERIES,
  type AdminLang,
  type FinancialPeriod,
  type FinancialPoint,
} from '../../data/adminMockData';

interface ChartCommonProps {
  lang: AdminLang;
}

type FinancialMetric = 'revenue' | 'profit' | 'expenses' | 'occupancy';
type ChartViewMode = 'line' | 'bar';

const METRIC_CONFIG: Record<
  FinancialMetric,
  {
    ar: string;
    en: string;
    stroke: string;
    strokeLight: string;
    dotBg: string;
    badgeBg: string;
    badgeText: string;
    unitType: 'sar' | 'pct';
    barGradient: string;
    valueColor: string;
  }
> = {
  revenue: {
    ar: 'الإيرادات',
    en: 'Revenue',
    stroke: '#9E6D08',
    strokeLight: '#E6BF5A',
    dotBg: '#FBF3DC',
    badgeBg: 'border-[#C89119] bg-[#FBF3DC]',
    badgeText: 'text-[#8F6309]',
    unitType: 'sar',
    barGradient: 'linear-gradient(180deg,#F2D785 0%,#C89119 54%,#946303 100%)',
    valueColor: 'text-[#8F6309]',
  },
  profit: {
    ar: 'صافي الربح',
    en: 'Net Profit',
    stroke: '#1E6B3A',
    strokeLight: '#59B476',
    dotBg: '#EBF7EE',
    badgeBg: 'border-[#79BE8C] bg-[#EBF7EE]',
    badgeText: 'text-[#165528]',
    unitType: 'sar',
    barGradient: 'linear-gradient(180deg,#79BE8C 0%,#2F8046 58%,#165528 100%)',
    valueColor: 'text-[#165528]',
  },
  expenses: {
    ar: 'المصروفات',
    en: 'Expenses',
    stroke: '#3A3B3F',
    strokeLight: '#7D7E86',
    dotBg: '#F2EFE7',
    badgeBg: 'border-[#8D8980] bg-[#F2EFE7]',
    badgeText: 'text-[#3A3B3F]',
    unitType: 'sar',
    barGradient: 'linear-gradient(180deg,#7C7D84 0%,#414145 58%,#232427 100%)',
    valueColor: 'text-[#3A3B3F]',
  },
  occupancy: {
    ar: 'نسبة الإشغال',
    en: 'Occupancy',
    stroke: '#8F6309',
    strokeLight: '#D8A430',
    dotBg: '#FBF3DC',
    badgeBg: 'border-[#A87B1F] bg-[#414145]',
    badgeText: 'text-[#EBC35F]',
    unitType: 'pct',
    barGradient: 'linear-gradient(180deg,#EBC35F 0%,#C89119 55%,#414145 100%)',
    valueColor: 'text-[#8F6309]',
  },
};

function formatCompactValue(value: number, unitType: 'sar' | 'pct'): string {
  if (unitType === 'pct') return `${value}%`;
  if (value >= 1000) {
    const k = value / 1000;
    return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return String(value);
}

function formatFullValue(value: number, unitType: 'sar' | 'pct', isAr: boolean): string {
  if (unitType === 'pct') return `${value}%`;
  return `${value.toLocaleString()} ${isAr ? 'ر.س' : 'SAR'}`;
}

/** Smooth cubic bezier path in normalized 0..1000 x 0..100 coordinate space */
function buildNormalizedCurve(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function RevenueAreaChart({ lang }: ChartCommonProps) {
  const isAr = lang === 'ar';
  const [period, setPeriod] = useState<FinancialPeriod>('month');
  const [metric, setMetric] = useState<FinancialMetric>('revenue');
  const [viewMode, setViewMode] = useState<ChartViewMode>('line');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const periodData = FINANCIAL_SERIES_BY_PERIOD[period];
  const pointsRaw = periodData.points;
  const activeCfg = METRIC_CONFIG[metric];

  const activeIndex =
    selectedIndex !== null && selectedIndex < pointsRaw.length
      ? selectedIndex
      : pointsRaw.length - 1;

  const activePoint: FinancialPoint = pointsRaw[activeIndex];

  const stats = useMemo(() => {
    const values = pointsRaw.map((p) => p[metric]);
    const total = values.reduce((acc, v) => acc + v, 0);
    const avg = Math.round(total / values.length);
    const maxVal = Math.max(...values);
    const peakPoint = pointsRaw[values.indexOf(maxVal)];
    return { total, avg, maxVal, peakPoint };
  }, [pointsRaw, metric]);

  const scaleMax =
    activeCfg.unitType === 'pct'
      ? 100
      : Math.max(
          1000,
          Math.ceil((stats.maxVal * 1.15) / (stats.maxVal > 100000 ? 50000 : stats.maxVal > 10000 ? 5000 : 1000)) *
            (stats.maxVal > 100000 ? 50000 : stats.maxVal > 10000 ? 5000 : 1000)
        );

  // Normalized geometry (for crisp stretchable curve without shrinking any HTML text!)
  const normPts = pointsRaw.map((item, idx) => {
    const xPct =
      pointsRaw.length === 1 ? 50 : 6 + (idx / (pointsRaw.length - 1)) * 88;
    const val = item[metric];
    const yPct = 92 - (val / scaleMax) * 78; // leaves clean room top (14%) & bottom (8%)
    return { ...item, value: val, xPct, yPct, x: xPct * 10, y: yPct };
  });

  const linePath = buildNormalizedCurve(normPts);
  const areaPath = `${linePath} L ${normPts[normPts.length - 1].x.toFixed(1)} 92 L ${normPts[0].x.toFixed(1)} 92 Z`;
  const activeNorm = normPts[activeIndex];
  const yTicks = [1, 0.75, 0.5, 0.25, 0];

  function handlePeriodChange(next: FinancialPeriod) {
    setPeriod(next);
    setSelectedIndex(null);
  }

  function stepPoint(delta: number) {
    const next = Math.max(0, Math.min(pointsRaw.length - 1, activeIndex + delta));
    setSelectedIndex(next);
  }

  const PrevIcon = isAr ? ChevronRight : ChevronLeft;
  const NextIcon = isAr ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-4">
      {/* Row 1: Period Switcher + Labeled Chart Type Toggle */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label={isAr ? 'الفترة الزمنية' : 'Time period'}
          className="grid w-full grid-cols-3 rounded-full border-2 border-[#D4CEC2] bg-[#FAF9F6] p-1 md:inline-flex md:w-auto"
        >
          {(
            [
              { id: 'week', ar: 'أسبوعي', en: 'Weekly' },
              { id: 'month', ar: 'شهري', en: 'Monthly' },
              { id: 'year', ar: 'سنوي', en: 'Yearly' },
            ] as const
          ).map((p) => {
            const active = period === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handlePeriodChange(p.id)}
                className={`cursor-pointer rounded-full px-3 py-2 text-[12.5px] font-bold whitespace-nowrap transition-all duration-150 md:px-5 ${
                  active
                    ? 'bg-[#414145] text-[#EBC35F] shadow-xs'
                    : 'text-[#55565C] hover:text-[#232427]'
                }`}
              >
                {isAr ? p.ar : p.en}
              </button>
            );
          })}
        </div>

        {/* Clear Labeled View Mode Switcher + Growth Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 md:justify-end">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#79BE8C] bg-[#EBF7EE] px-3 py-1 text-[11.5px] font-extrabold text-[#165528]">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
            <span>{isAr ? periodData.deltaLabelAr : periodData.deltaLabelEn}</span>
          </span>

          <div className="inline-flex rounded-full border-2 border-[#D4CEC2] bg-[#FAF9F6] p-1">
            <button
              type="button"
              onClick={() => setViewMode('line')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold whitespace-nowrap transition-colors ${
                viewMode === 'line'
                  ? 'bg-[#C89119] text-[#1B1B1D] shadow-xs'
                  : 'text-[#55565C] hover:text-[#232427]'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" strokeWidth={2.4} />
              <span>{isAr ? 'منحنى' : 'Line'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('bar')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold whitespace-nowrap transition-colors ${
                viewMode === 'bar'
                  ? 'bg-[#C89119] text-[#1B1B1D] shadow-xs'
                  : 'text-[#55565C] hover:text-[#232427]'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" strokeWidth={2.4} />
              <span>{isAr ? 'أعمدة' : 'Bars'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Metric Filter Pills — 2×2 clean grid on mobile, inline flex on desktop */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {(['revenue', 'profit', 'expenses', 'occupancy'] as const).map((m) => {
          const cfg = METRIC_CONFIG[m];
          const active = metric === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-3 py-1.5 text-[12.5px] font-bold transition-all duration-150 sm:rounded-full sm:px-4 ${
                active
                  ? `${cfg.badgeBg} ${cfg.badgeText} shadow-xs`
                  : 'border-[#DDD7CB] bg-white text-[#55565C] hover:border-[#C6C0B4] hover:text-[#232427]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: active && m === 'occupancy' ? '#EBC35F' : cfg.stroke }}
                aria-hidden="true"
              />
              <span className="truncate">{isAr ? cfg.ar : cfg.en}</span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Compact KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        <div className="rounded-2xl border border-[#DDD7CB] bg-[#FAF9F6] px-3.5 py-2.5">
          <p className="text-[11px] font-bold text-[#64656B]">
            {activeCfg.unitType === 'pct'
              ? isAr
                ? 'متوسط الفترة'
                : 'Period Avg'
              : isAr
                ? `إجمالي ${activeCfg.ar}`
                : `Total ${activeCfg.en}`}
          </p>
          <p className={`mt-0.5 text-[15px] font-extrabold tabular-nums sm:text-[17px] ${activeCfg.valueColor}`}>
            {formatFullValue(
              activeCfg.unitType === 'pct' ? stats.avg : stats.total,
              activeCfg.unitType,
              isAr
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-[#DDD7CB] bg-[#FAF9F6] px-3.5 py-2.5">
          <p className="text-[11px] font-bold text-[#64656B]">
            {isAr ? 'أعلى فترة' : 'Peak Period'}
          </p>
          <p className="mt-0.5 text-[15px] font-extrabold text-[#232427] sm:text-[17px]">
            {isAr ? stats.peakPoint.labelAr : stats.peakPoint.labelEn}
          </p>
        </div>
        <div className="col-span-2 rounded-2xl border border-[#DDD7CB] bg-[#FAF9F6] px-3.5 py-2.5 sm:col-span-1">
          <p className="text-[11px] font-bold text-[#64656B]">
            {isAr ? 'أعلى قيمة مسجلة' : 'Peak Value'}
          </p>
          <p className="mt-0.5 text-[15px] font-extrabold text-[#232427] tabular-nums sm:text-[17px]">
            {formatFullValue(stats.maxVal, activeCfg.unitType, isAr)}
          </p>
        </div>
      </div>

      {/* Row 4: Razor-Sharp Responsive Chart Container (Zero Shrunk Text!) */}
      <div className="overflow-hidden rounded-2xl border-2 border-[#DDD7CB] bg-[#FCFBF8]">
        {/* Mobile Swipe Hint Bar */}
        <div className="flex items-center justify-between border-b border-[#EAE5DC] bg-[#FAF9F6] px-3.5 py-2 sm:hidden">
          <span className="text-[11px] font-bold text-[#64656B]">
            {isAr ? 'اسحب المخطط يميناً أو يساراً' : 'Swipe chart sideways'}
          </span>
          <span className="text-[11px] font-extrabold text-[#8F6309]">
            {isAr ? activePoint.labelAr : activePoint.labelEn}
          </span>
        </div>

        <div className="overflow-x-auto px-3 pt-4 pb-3 sm:px-5 sm:pt-5">
          {/* Guarantees generous, readable typography on all phones without shrinking! */}
          <div dir="ltr" className="min-w-[500px] w-full">
            {viewMode === 'line' ? (
              <div>
                {/* Plot Area: Y-axis ticks + SVG curve + HTML dots & tooltip */}
                <div className="flex gap-2.5">
                  {/* Crisp HTML Y-Axis aligned to exact 14%..92% plot range */}
                  <div className="relative h-[228px] w-[42px] shrink-0 text-end text-[11px] font-bold text-[#64656B] tabular-nums">
                    {yTicks.map((ratio) => (
                      <span
                        key={ratio}
                        className="absolute right-0 -translate-y-1/2 leading-none"
                        style={{ top: `${92 - ratio * 78}%` }}
                      >
                        {formatCompactValue(Math.round(scaleMax * ratio), activeCfg.unitType)}
                      </span>
                    ))}
                  </div>

                  {/* Interactive Plot Frame */}
                  <div className="relative h-[228px] flex-1">
                    {/* Horizontal Gridlines aligned to exact 14%..92% plot range */}
                    {yTicks.map((ratio) => (
                      <div
                        key={ratio}
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 ${
                          ratio === 0
                            ? 'border-b-2 border-[#D4CEC2]'
                            : 'border-b border-dashed border-[#E6E1D6]'
                        }`}
                        style={{ top: `${92 - ratio * 78}%` }}
                      />
                    ))}

                    {/* Pure Geometry SVG Curve (NO text inside SVG!) */}
                    <svg
                      viewBox="0 0 1000 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="bramHtmlChartArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={activeCfg.strokeLight} stopOpacity="0.38" />
                          <stop offset="70%" stopColor={activeCfg.strokeLight} stopOpacity="0.09" />
                          <stop offset="100%" stopColor={activeCfg.strokeLight} stopOpacity="0.01" />
                        </linearGradient>
                        <linearGradient id="bramHtmlChartStroke" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor={activeCfg.stroke} />
                          <stop offset="100%" stopColor={activeCfg.strokeLight} />
                        </linearGradient>
                      </defs>
                      <path d={areaPath} fill="url(#bramHtmlChartArea)" />
                      <path
                        d={linePath}
                        fill="none"
                        stroke="url(#bramHtmlChartStroke)"
                        strokeWidth="3.2"
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    {/* Active Vertical Hairline */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 border-l-2 border-dashed transition-all duration-200"
                      style={{
                        left: `${activeNorm.xPct}%`,
                        borderColor: `${activeCfg.stroke}66`,
                      }}
                    />

                    {/* Crisp HTML Floating Tooltip */}
                    <div
                      className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-xl border-2 border-[#EBC35F] bg-[#414145] px-3 py-1.5 text-center shadow-lg transition-all duration-200"
                      style={{
                        left: `${Math.max(11, Math.min(89, activeNorm.xPct))}%`,
                        top: activeNorm.yPct < 30 ? `calc(${activeNorm.yPct}% + 16px)` : `calc(${activeNorm.yPct}% - 52px)`,
                      }}
                    >
                      <p className="text-[10.5px] font-bold leading-tight text-[#F2D785] whitespace-nowrap">
                        {isAr ? activeNorm.labelAr : activeNorm.labelEn}
                      </p>
                      <p
                        dir={isAr ? 'rtl' : 'ltr'}
                        className="mt-0.5 text-[12.5px] font-extrabold leading-tight text-white whitespace-nowrap tabular-nums"
                      >
                        {formatFullValue(activeNorm.value, activeCfg.unitType, isAr)}
                      </p>
                    </div>

                    {/* Perfectly Round HTML Interactive Data Points */}
                    {normPts.map((p, idx) => {
                      const isSelected = idx === activeIndex;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => setSelectedIndex(idx)}
                          aria-label={`${isAr ? p.labelAr : p.labelEn}: ${formatFullValue(
                            p.value,
                            activeCfg.unitType,
                            isAr
                          )}`}
                          className="absolute z-10 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#C89119]"
                          style={{
                            left: `${p.xPct}%`,
                            top: `${p.yPct}%`,
                          }}
                        >
                          {isSelected && (
                            <span
                              className="absolute h-7 w-7 rounded-full opacity-30"
                              style={{ backgroundColor: activeCfg.strokeLight }}
                            />
                          )}
                          <span
                            className={`relative rounded-full border-[3px] transition-all duration-150 ${
                              isSelected ? 'h-4 w-4 scale-110' : 'h-3 w-3 bg-white hover:scale-125'
                            }`}
                            style={{
                              borderColor: activeCfg.stroke,
                              backgroundColor: isSelected ? activeCfg.dotBg : '#FFFFFF',
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Crisp HTML X-Axis Labels */}
                <div className="mt-3 flex gap-2.5">
                  <div className="w-[42px] shrink-0" />
                  <div className="relative h-6 flex-1">
                    {normPts.map((p, idx) => {
                      const isSelected = idx === activeIndex;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => setSelectedIndex(idx)}
                          className={`absolute top-0 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11.5px] transition-colors ${
                            isSelected
                              ? 'bg-[#414145] font-extrabold text-[#F2D785]'
                              : 'font-bold text-[#5D5E64] hover:text-[#232427]'
                          }`}
                          style={{ left: `${p.xPct}%` }}
                        >
                          {isAr ? p.labelAr : p.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Spacious Interactive Bar View (Never Truncates!) */
              <div className="flex h-[256px] items-end justify-between gap-2.5 pt-2">
                {normPts.map((p, idx) => {
                  const isSelected = idx === activeIndex;
                  const hPct = Math.max(10, Math.round((p.value / scaleMax) * 100));
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => setSelectedIndex(idx)}
                      className="group flex flex-1 cursor-pointer flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#C89119]"
                    >
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11.5px] font-extrabold whitespace-nowrap tabular-nums transition-all ${
                          isSelected
                            ? 'bg-[#414145] text-[#F2D785]'
                            : 'text-[#5D5E64] group-hover:text-[#232427]'
                        }`}
                      >
                        {formatCompactValue(p.value, activeCfg.unitType)}
                      </span>
                      <div
                        className={`flex h-[180px] w-full max-w-[52px] items-end overflow-hidden rounded-2xl border-2 bg-[#FAF9F6] p-[3px] transition-all duration-200 ${
                          isSelected
                            ? 'border-[#8F6309] shadow-[0_10px_20px_-10px_rgba(143,99,9,0.5)]'
                            : 'border-[#DDD7CB] group-hover:border-[#C6C0B4]'
                        }`}
                      >
                        <div
                          className="w-full rounded-xl transition-all duration-300"
                          style={{
                            height: `${hPct}%`,
                            background: isSelected
                              ? activeCfg.barGradient
                              : 'linear-gradient(180deg,#8A8B92 0%,#56575E 58%,#3A3B3F 100%)',
                            opacity: isSelected ? 1 : 0.78,
                          }}
                        />
                      </div>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11.5px] whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'bg-[#FBF3DC] font-extrabold text-[#8F6309]'
                            : 'font-bold text-[#5D5E64]'
                        }`}
                      >
                        {isAr ? p.labelAr : p.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 5: Live Selected Period Breakdown Card with Thumb-Friendly Prev / Next Arrows */}
      <div className="rounded-2xl border-2 border-[#C89119]/60 bg-[#FAF9F6] p-3.5 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-[#C89119]"
              aria-hidden="true"
            />
            <p className="truncate text-[13px] font-extrabold text-[#232427] sm:text-[14px]">
              {isAr ? 'بيانات:' : 'Period:'}{' '}
              <span className="text-[#8F6309]">
                {isAr ? activePoint.labelAr : activePoint.labelEn}
              </span>
            </p>
          </div>

          {/* Step Between Periods Easily on Mobile & Desktop */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepPoint(-1)}
              disabled={activeIndex === 0}
              aria-label={isAr ? 'الفترة السابقة' : 'Previous period'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#232427] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <PrevIcon className="h-4 w-4" strokeWidth={2.4} />
            </button>
            <span className="min-w-[42px] text-center text-[11.5px] font-extrabold text-[#5D5E64] tabular-nums">
              {activeIndex + 1} / {pointsRaw.length}
            </span>
            <button
              type="button"
              onClick={() => stepPoint(1)}
              disabled={activeIndex === pointsRaw.length - 1}
              aria-label={isAr ? 'الفترة التالية' : 'Next period'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#232427] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <NextIcon className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
          <div className="rounded-xl border border-[#DDD7CB] bg-white px-3 py-2.5">
            <p className="text-[11px] font-bold text-[#64656B]">
              {isAr ? 'الإيرادات' : 'Revenue'}
            </p>
            <p className="mt-0.5 text-[14px] font-extrabold text-[#8F6309] tabular-nums">
              {activePoint.revenue.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
            </p>
          </div>
          <div className="rounded-xl border border-[#DDD7CB] bg-white px-3 py-2.5">
            <p className="text-[11px] font-bold text-[#64656B]">
              {isAr ? 'صافي الربح' : 'Net Profit'}
            </p>
            <p className="mt-0.5 text-[14px] font-extrabold text-[#165528] tabular-nums">
              {activePoint.profit.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
            </p>
          </div>
          <div className="rounded-xl border border-[#DDD7CB] bg-white px-3 py-2.5">
            <p className="text-[11px] font-bold text-[#64656B]">
              {isAr ? 'المصروفات' : 'Expenses'}
            </p>
            <p className="mt-0.5 text-[14px] font-extrabold text-[#3A3B3F] tabular-nums">
              {activePoint.expenses.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
            </p>
          </div>
          <div className="rounded-xl border border-[#DDD7CB] bg-white px-3 py-2.5">
            <p className="text-[11px] font-bold text-[#64656B]">
              {isAr ? 'الحجوزات / الإشغال' : 'Bookings / Occ.'}
            </p>
            <p className="mt-0.5 text-[14px] font-extrabold text-[#232427] tabular-nums">
              {activePoint.bookings} · {activePoint.occupancy}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OccupancyDonutChart({
  pct,
  lang,
}: ChartCommonProps & { pct: number }) {
  const isAr = lang === 'ar';
  const [activeSlice, setActiveSlice] = useState<string | null>(null);

  const total = ADMIN_KPI_COUNTS.totalUnits || 77;
  const slices = [
    {
      id: 'occupied',
      ar: 'مقيمة',
      en: 'Occupied',
      count: ADMIN_KPI_COUNTS.occupiedUnits,
      color: '#C89119',
      chip: 'border-[#C89119]/60 bg-[#FBF3DC] text-[#8F6309]',
    },
    {
      id: 'reserved',
      ar: 'محجوزة',
      en: 'Reserved',
      count: ADMIN_KPI_COUNTS.reservedUnits,
      color: '#414145',
      chip: 'border-[#A87B1F]/60 bg-[#414145] text-[#EBC35F]',
    },
    {
      id: 'available',
      ar: 'متاحة',
      en: 'Available',
      count: ADMIN_KPI_COUNTS.availableUnits,
      color: '#4C9A63',
      chip: 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]',
    },
    {
      id: 'other',
      ar: 'تنظيف وصيانة',
      en: 'Care & Maint.',
      count: ADMIN_KPI_COUNTS.cleaningUnits + ADMIN_KPI_COUNTS.maintenanceUnits,
      color: '#B5A88C',
      chip: 'border-[#C6C0B4] bg-[#F2EFE7] text-[#4E4F54]',
    },
  ];

  const size = 188;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  let cumulativeOffset = 0;
  const renderedSlices = slices.map((s) => {
    const fraction = s.count / total;
    const length = fraction * c;
    const offset = cumulativeOffset;
    cumulativeOffset += length;
    return { ...s, length, offset, pctVal: Math.round(fraction * 100) };
  });

  const focused = renderedSlices.find((s) => s.id === activeSlice);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative mx-auto flex h-[188px] w-[188px] items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r + stroke / 2 - 1}
            fill="none"
            stroke="#C6C0B4"
            strokeWidth="1.2"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#ECE7DC"
            strokeWidth={stroke}
          />
          {renderedSlices.map((s) => {
            const isDimmed = activeSlice !== null && activeSlice !== s.id;
            return (
              <circle
                key={s.id}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={activeSlice === s.id ? stroke + 4 : stroke}
                strokeDasharray={`${Math.max(0, s.length - 2)} ${c}`}
                strokeDashoffset={-s.offset}
                className="cursor-pointer transition-all duration-200"
                style={{ opacity: isDimmed ? 0.3 : 1 }}
                onMouseEnter={() => setActiveSlice(s.id)}
                onMouseLeave={() => setActiveSlice(null)}
                onClick={() => setActiveSlice((prev) => (prev === s.id ? null : s.id))}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[31px] font-extrabold leading-none tracking-tight text-[#232427] tabular-nums">
            {focused ? `${focused.pctVal}%` : `${pct}%`}
          </span>
          <span className="mt-1.5 h-[2px] w-8 rounded-full bg-gradient-to-r from-transparent via-[#BD7F01] to-transparent" />
          <span className="mt-1.5 text-[11.5px] font-bold text-[#8F6309]">
            {focused
              ? `${isAr ? focused.ar : focused.en} (${focused.count})`
              : isAr
                ? 'نسبة الإشغال'
                : 'Occupancy'}
          </span>
        </div>
      </div>

      {/* Interactive Slice Legend */}
      <div className="grid w-full grid-cols-2 gap-2 text-center text-[11.5px] font-bold sm:text-[12px]">
        {renderedSlices.map((s) => {
          const isSelected = activeSlice === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onMouseEnter={() => setActiveSlice(s.id)}
              onMouseLeave={() => setActiveSlice(null)}
              onClick={() => setActiveSlice((prev) => (prev === s.id ? null : s.id))}
              className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-xl border-2 px-2.5 py-2 tabular-nums transition-all duration-150 ${
                s.chip
              } ${isSelected ? 'scale-[1.03] shadow-sm' : ''}`}
            >
              <span className="truncate">{isAr ? s.ar : s.en}</span>
              <span className="font-extrabold">{s.count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const BRAM_CHANNEL_COLORS = ['#C89119', '#414145', '#4C9A63', '#7C7D84', '#B5A88C'];

export function ChannelBreakdownBars({ lang }: ChartCommonProps) {
  const isAr = lang === 'ar';
  const [activeIdx, setActiveIdx] = useState<number>(0);

  return (
    <div className="space-y-3">
      {CHANNEL_BREAKDOWN.map((ch, idx) => {
        const isSelected = idx === activeIdx;
        return (
          <button
            key={ch.nameEn}
            type="button"
            onMouseEnter={() => setActiveIdx(idx)}
            onClick={() => setActiveIdx(idx)}
            className={`block w-full cursor-pointer rounded-2xl border-2 p-3 text-start transition-all duration-150 ${
              isSelected
                ? 'border-[#C89119] bg-[#FAF9F6] shadow-xs'
                : 'border-transparent bg-transparent hover:border-[#E4E0D7] hover:bg-[#FCFBF8]'
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px] font-bold">
              <span className="flex items-center gap-2 text-[#232427]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: BRAM_CHANNEL_COLORS[idx % BRAM_CHANNEL_COLORS.length],
                  }}
                />
                {isAr ? ch.nameAr : ch.nameEn}
              </span>
              <span className="rounded-full border border-[#C89119]/50 bg-[#FBF3DC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#8F6309] tabular-nums">
                {ch.pct}%
              </span>
            </div>
            <div className="h-[10px] w-full overflow-hidden rounded-full border border-[#D4CEC2] bg-[#ECE7DC]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${ch.pct}%`,
                  backgroundColor: BRAM_CHANNEL_COLORS[idx % BRAM_CHANNEL_COLORS.length],
                }}
              />
            </div>
            {isSelected && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E1D6] pt-2 text-[11.5px] font-bold text-[#55565C] tabular-nums">
                <span>
                  {isAr ? 'الإيراد المسجل:' : 'Revenue:'}{' '}
                  <strong className="text-[#8F6309]">
                    {ch.revenue.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
                  </strong>
                </span>
                <span>
                  {isAr ? 'عدد الطلبات:' : 'Bookings:'}{' '}
                  <strong className="text-[#232427]">{ch.bookings}</strong>
                </span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function MonthlyBarsChart({ lang }: ChartCommonProps) {
  const isAr = lang === 'ar';
  const maxVal = 280000;
  const [selectedIdx, setSelectedIdx] = useState<number>(REVENUE_SERIES.length - 1);
  const current = REVENUE_SERIES[selectedIdx];

  return (
    <div className="space-y-4">
      <div className="flex h-[228px] items-end justify-between gap-2 px-1 pt-6 sm:gap-4 sm:px-2">
        {REVENUE_SERIES.map((item, idx) => {
          const hPct = Math.round((item.value / maxVal) * 100);
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={item.labelEn}
              type="button"
              onMouseEnter={() => setSelectedIdx(idx)}
              onClick={() => setSelectedIdx(idx)}
              className="flex flex-1 cursor-pointer flex-col items-center gap-2"
            >
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-extrabold tabular-nums sm:text-[11px] ${
                  isSelected ? 'bg-[#414145] text-[#F2D785]' : 'text-[#5D5E64]'
                }`}
              >
                {Math.round(item.value / 1000)}k
              </span>
              <div
                className={`flex h-[156px] w-full max-w-[48px] items-end overflow-hidden rounded-2xl border-2 bg-[#FAF9F6] p-[3px] transition-all ${
                  isSelected ? 'border-[#8F6309]' : 'border-[#DDD7CB]'
                }`}
              >
                <div
                  className={`w-full rounded-xl transition-all duration-300 ${
                    isSelected
                      ? 'border border-[#8F6309] bg-[linear-gradient(180deg,#F2D785_0%,#C89119_54%,#946303_100%)]'
                      : 'bg-[linear-gradient(180deg,#5C5D63_0%,#414145_65%,#2D2E32_100%)]'
                  }`}
                  style={{ height: `${hPct}%` }}
                />
              </div>
              <span
                className={`text-[11px] font-bold sm:text-[11.5px] ${
                  isSelected ? 'text-[#232427]' : 'text-[#5D5E64]'
                }`}
              >
                {isAr ? item.labelAr : item.labelEn}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-[#DDD7CB] bg-[#FAF9F6] px-4 py-2.5 text-[12.5px] font-bold">
        <span className="text-[#55565C]">
          {isAr ? `إيراد شهر ${current.labelAr}` : `${current.labelEn} Revenue`}
        </span>
        <span className="text-[15px] font-extrabold text-[#8F6309] tabular-nums">
          {current.value.toLocaleString()} {isAr ? 'ر.س' : 'SAR'}
        </span>
      </div>
    </div>
  );
}
