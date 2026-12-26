import { useEffect, useState } from 'react';
import { CalendarDays, Check, X } from 'lucide-react';
import type { AdminLang } from '../../data/adminMockData';

export interface DateRangeValue {
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
  presetKey?: string;
}

export interface ReportDateRangePickerProps {
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  lang: AdminLang;
}

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getRangeDaysCount(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00`);
  const b = new Date(`${to}T00:00:00`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 30;
  const diff = Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

function buildPresets() {
  const today = new Date();
  const todayIso = toIso(today);

  const d7 = new Date(today);
  d7.setDate(today.getDate() - 6);

  const d30 = new Date(today);
  d30.setDate(today.getDate() - 29);

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const q3Start = new Date(today);
  q3Start.setDate(today.getDate() - 89);

  const yearStart = new Date(today.getFullYear(), 0, 1);

  return [
    { key: 'today', ar: 'اليوم', en: 'Today', from: todayIso, to: todayIso },
    { key: '7d', ar: 'آخر 7 أيام', en: 'Last 7 days', from: toIso(d7), to: todayIso },
    { key: '30d', ar: 'آخر 30 يوماً', en: 'Last 30 days', from: toIso(d30), to: todayIso },
    {
      key: 'this_month',
      ar: 'هذا الشهر',
      en: 'This month',
      from: toIso(monthStart),
      to: toIso(monthEnd),
    },
    { key: '90d', ar: 'آخر 3 أشهر', en: 'Last 3 months', from: toIso(q3Start), to: todayIso },
    { key: 'ytd', ar: 'هذا العام', en: 'This year', from: toIso(yearStart), to: todayIso },
  ];
}

export function ReportDateRangePicker({
  value,
  onChange,
  lang,
}: ReportDateRangePickerProps) {
  const isAr = lang === 'ar';
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(value.from);
  const [draftTo, setDraftTo] = useState(value.to);
  const [draftPreset, setDraftPreset] = useState<string | undefined>(value.presetKey);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const presets = buildPresets();
  const activeDays = getRangeDaysCount(value.from, value.to);
  const draftDays = getRangeDaysCount(draftFrom, draftTo);

  useEffect(() => {
    if (!open) return;
    setDraftFrom(value.from);
    setDraftTo(value.to);
    setDraftPreset(value.presetKey);
    setErrorMsg(null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, value.from, value.to, value.presetKey]);

  function handleApply() {
    if (!draftFrom || !draftTo) {
      setErrorMsg(isAr ? 'يرجى تحديد تاريخ البداية والنهاية معاً.' : 'Please choose both start and end dates.');
      return;
    }
    if (draftTo < draftFrom) {
      setErrorMsg(
        isAr
          ? 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية أو مطابقاً له.'
          : 'End date must be on or after start date.'
      );
      return;
    }
    onChange({ from: draftFrom, to: draftTo, presetKey: draftPreset });
    setOpen(false);
  }

  return (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:rounded-3xl sm:px-6 sm:py-4">
        <div className="min-w-0">
          <p className="text-[12px] font-bold text-[#8F6309]">
            {isAr ? 'فترة عرض التقارير' : 'Report Date Range'}
          </p>
          <p className="mt-0.5 text-[13px] font-semibold leading-snug text-[#3A3B3F] sm:text-[14px]">
            {isAr
              ? 'اختر المدة الزمنية لعرض كافة تقارير ومؤشرات الأداء بدقة:'
              : 'Select the exact period to display all dashboard reports:'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-[#8F6309] bg-white px-4 py-2.5 text-start shadow-[0_8px_18px_-12px_rgba(143,99,9,0.45)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#FBF3DC]/50 active:scale-[0.99] sm:w-auto sm:min-w-[290px]"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A87B1F] bg-[#414145] text-[#EBC35F]">
              <CalendarDays className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <span className="min-w-0">
              <span
                dir="ltr"
                className="block truncate text-[12.5px] font-extrabold text-[#232427] tabular-nums sm:text-[13px]"
              >
                {value.from} → {value.to}
              </span>
              <span className="block text-[11px] font-bold text-[#8F6309]">
                {isAr
                  ? `عرض بيانات ${activeDays} ${activeDays === 1 ? 'يوم' : activeDays === 2 ? 'يومين' : activeDays <= 10 ? 'أيام' : 'يوماً'}`
                  : `Showing ${activeDays} ${activeDays === 1 ? 'day' : 'days'}`}
              </span>
            </span>
          </span>
          <span className="shrink-0 rounded-full border border-[#8F6309]/50 bg-[#FBF3DC] px-2.5 py-1 text-[11px] font-extrabold text-[#8F6309] transition-colors group-hover:bg-[#8F6309] group-hover:text-white">
            {isAr ? 'تغيير' : 'Change'}
          </span>
        </button>
      </div>

      {/* Interactive Date Range Modal */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bram-report-range-title"
          dir={isAr ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[170] flex items-center justify-center bg-[#141518]/60 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="bram-admin-modal-enter w-full max-w-[480px] overflow-hidden rounded-3xl border-2 border-[#C89119]/70 bg-white shadow-[0_30px_70px_-20px_rgba(0,0,0,0.5)]">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-[linear-gradient(90deg,#A27008_0%,#E6BF5A_50%,#3A3B3F_100%)]"
            />

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-bold text-[#8F6309]">
                    {isAr ? 'تصفية التقارير' : 'Filter Reports'}
                  </p>
                  <h3
                    id="bram-report-range-title"
                    className="mt-0.5 text-[19px] font-extrabold text-[#232427]"
                  >
                    {isAr ? 'تحديد تاريخ التقارير' : 'Select Report Date Range'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D7D1C5] bg-[#FAF9F6] text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309]"
                >
                  <X className="h-4.5 w-4.5" strokeWidth={2.3} />
                </button>
              </div>

              {/* Quick Presets */}
              <div className="mt-5">
                <p className="mb-2 text-[12px] font-bold text-[#5D5E64]">
                  {isAr ? 'فترات سريعة' : 'Quick Presets'}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {presets.map((p) => {
                    const active = draftPreset === p.key;
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => {
                          setDraftFrom(p.from);
                          setDraftTo(p.to);
                          setDraftPreset(p.key);
                          setErrorMsg(null);
                        }}
                        className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-xl border-2 px-2.5 py-1.5 text-[12px] font-bold transition-all ${
                          active
                            ? 'border-[#8F6309] bg-[#414145] text-[#EBC35F]'
                            : 'border-[#DDD7CB] bg-[#FAF9F6] text-[#3A3B3F] hover:border-[#C89119]'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />}
                        <span>{isAr ? p.ar : p.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Exact From / To Date Inputs */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="bram-report-from"
                    className="mb-1.5 block text-[12.5px] font-bold text-[#232427]"
                  >
                    {isAr ? 'من تاريخ' : 'From Date'}
                  </label>
                  <input
                    id="bram-report-from"
                    type="date"
                    dir="ltr"
                    value={draftFrom}
                    max="2035-12-31"
                    onChange={(e) => {
                      setDraftFrom(e.target.value);
                      setDraftPreset(undefined);
                      setErrorMsg(null);
                    }}
                    className="h-[46px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-3 text-center text-[13.5px] font-bold text-[#232427] tabular-nums focus:border-[#8F6309] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bram-report-to"
                    className="mb-1.5 block text-[12.5px] font-bold text-[#232427]"
                  >
                    {isAr ? 'إلى تاريخ' : 'To Date'}
                  </label>
                  <input
                    id="bram-report-to"
                    type="date"
                    dir="ltr"
                    value={draftTo}
                    max="2035-12-31"
                    onChange={(e) => {
                      setDraftTo(e.target.value);
                      setDraftPreset(undefined);
                      setErrorMsg(null);
                    }}
                    className="h-[46px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-3 text-center text-[13.5px] font-bold text-[#232427] tabular-nums focus:border-[#8F6309] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-[#DF9AA0] bg-[#FDF0F1] px-3 py-2 text-[12px] font-bold text-[#8F212B]"
                >
                  {errorMsg}
                </p>
              )}

              {/* Range Summary Preview */}
              {!errorMsg && draftFrom && draftTo && draftTo >= draftFrom && (
                <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C89119]/45 bg-[#FBF3DC]/70 px-3.5 py-2.5 text-[12.5px] font-bold">
                  <span className="text-[#5C4005]">
                    {isAr ? 'المدة المختارة:' : 'Selected span:'}
                  </span>
                  <span className="font-extrabold text-[#8F6309] tabular-nums">
                    {draftDays}{' '}
                    {isAr
                      ? draftDays === 1
                        ? 'يوم'
                        : draftDays === 2
                          ? 'يومان'
                          : draftDays <= 10
                            ? 'أيام'
                            : 'يوماً'
                      : draftDays === 1
                        ? 'day'
                        : 'days'}
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white px-6 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#FAF9F6]"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-7 text-[13.5px] font-extrabold text-[#1B1B1D] shadow-[0_8px_18px_-10px_rgba(166,114,10,0.5)] transition-transform hover:-translate-y-0.5 active:scale-[0.985]"
                >
                  {isAr ? 'تطبيق الفترة' : 'Apply Range'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ReportDateRangePicker;
