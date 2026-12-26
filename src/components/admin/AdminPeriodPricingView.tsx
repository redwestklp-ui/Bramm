import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Ban,
  Building2,
  CalendarRange,
  Check,
  CheckCircle2,
  Edit3,
  Lock,
  Pause,
  Play,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminLang } from '../../data/adminMockData';
import {
  CATEGORY_BADGE_TONES,
  useApartments,
  type ManagedApartment,
} from '../../context/ApartmentsContext';
import {
  addDaysToIso,
  doesRuleMatchApartment,
  inclusiveDaysBetween,
  todayLocalIso,
  usePeriodRules,
  type ApartmentClosureRule,
  type PeriodPriceRule,
  type RuleScopeType,
} from '../../context/PeriodRulesContext';

interface AdminPeriodPricingViewProps {
  lang: AdminLang;
}

type PrimaryTab = 'closures' | 'prices';
type StatusFilter = 'all' | 'active_now' | 'upcoming' | 'paused' | 'ended';

interface EditorState {
  kind: PrimaryTab;
  mode: 'create' | 'edit';
  id?: string;
  label: string;
  scope: RuleScopeType;
  categoryId: string;
  apartmentNumbers: number[];
  fromDate: string;
  toDate: string;
  nightlyRate: string;
  enabled: boolean;
}

type ConfirmDeleteState = {
  kind: PrimaryTab;
  id: string;
  title: string;
};

const OUTER_BOX =
  'rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-3.5 sm:rounded-3xl sm:p-6';
const INNER_CARD = 'rounded-2xl border-2 border-[#C6C0B4] bg-white';
const GOLD_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-1.5 text-[12.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0';
const SOFT_WHITE_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#C6C0B4] bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#2B2C30] transition-colors hover:border-[#8F6309] hover:text-[#8F6309]';

const CLOSURE_REASON_PRESETS_AR = ['صيانة دورية', 'تجديد وتأثيث', 'حجز خاص / ملاك', 'إغلاق مؤقت'];
const CLOSURE_REASON_PRESETS_EN = ['Routine maintenance', 'Renovation', 'Private hold', 'Temporary block'];

const PRICE_LABEL_PRESETS_AR = ['نهاية الأسبوع', 'موسم الذروة', 'إجازة العيد', 'تسعيرة خاصة'];
const PRICE_LABEL_PRESETS_EN = ['Weekend Rate', 'Peak Season', 'Eid Holiday', 'Special Rate'];

function getRuleTimingStatus(
  rule: { fromDate: string; toDate: string; enabled: boolean },
  todayIso: string
): Exclude<StatusFilter, 'all'> {
  if (!rule.enabled) return 'paused';
  if (rule.toDate < todayIso) return 'ended';
  if (rule.fromDate > todayIso) return 'upcoming';
  return 'active_now';
}

function daysLabel(count: number, isAr: boolean): string {
  if (!isAr) return count === 1 ? '1 day' : `${count} days`;
  if (count === 1) return 'يوم واحد';
  if (count === 2) return 'يومان';
  if (count <= 10) return `${count} أيام`;
  return `${count} يوماً`;
}

export function AdminPeriodPricingView({ lang }: AdminPeriodPricingViewProps) {
  const isAr = lang === 'ar';
  const { apartments, categories } = useApartments();
  const {
    closures,
    priceRules,
    saveClosure,
    deleteClosure,
    toggleClosure,
    savePriceRule,
    deletePriceRule,
    togglePriceRule,
    isApartmentClosedOnDate,
  } = usePeriodRules();

  const todayIso = useMemo(() => todayLocalIso(), []);
  const sortedApartments = useMemo(
    () => apartments.slice().sort((a, b) => a.number - b.number),
    [apartments]
  );
  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.id, isAr ? c.ar : c.en])),
    [categories, isAr]
  );

  const [activeTab, setActiveTab] = useState<PrimaryTab>('closures');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [aptSearch, setAptSearch] = useState('');
  const [editorError, setEditorError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (confirmDelete) setConfirmDelete(null);
      else if (editor) setEditor(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmDelete, editor]);

  function notify(text: string, tone: 'ok' | 'warn' = 'ok') {
    setToast({ text, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }

  // Executive KPI Metrics
  const kpis = useMemo(() => {
    const activeClosures = closures.filter((c) => c.enabled && c.toDate >= todayIso).length;
    const closedTodayCount = sortedApartments.filter((apt) =>
      isApartmentClosedOnDate(apt.number, apt.category, todayIso)
    ).length;
    const activePrices = priceRules.filter((p) => p.enabled && p.toDate >= todayIso).length;
    return {
      activeClosures,
      closedTodayCount,
      activePrices,
      totalRules: closures.length + priceRules.length,
    };
  }, [closures, priceRules, sortedApartments, isApartmentClosedOnDate, todayIso]);

  function matchesSearch(
    rule: { label: string; scope: RuleScopeType; categoryId?: string; apartmentNumbers: number[]; fromDate: string; toDate: string },
    q: string
  ): boolean {
    if (!q) return true;
    const catName = rule.categoryId ? categoryNameMap.get(rule.categoryId) ?? '' : '';
    const aptNumsStr = rule.apartmentNumbers.join(' ');
    const hay = `${rule.label} ${catName} ${aptNumsStr} ${rule.fromDate} ${rule.toDate} ${
      rule.scope === 'all' ? 'جميع الشقق all' : ''
    }`.toLowerCase();
    return hay.includes(q);
  }

  const filteredClosures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return closures.filter((rule) => {
      const st = getRuleTimingStatus(rule, todayIso);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return matchesSearch(rule, q);
    });
  }, [closures, searchQuery, statusFilter, todayIso, categoryNameMap]);

  const filteredPrices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return priceRules.filter((rule) => {
      const st = getRuleTimingStatus(rule, todayIso);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return matchesSearch(rule, q);
    });
  }, [priceRules, searchQuery, statusFilter, todayIso, categoryNameMap]);

  function getAffectedApartments(rule: {
    scope: RuleScopeType;
    categoryId?: string;
    apartmentNumbers: number[];
  }): ManagedApartment[] {
    return sortedApartments.filter((apt) =>
      doesRuleMatchApartment(rule, apt.number, apt.category)
    );
  }

  function openCreateEditor(kind: PrimaryTab) {
    setAptSearch('');
    setEditorError(null);
    setEditor({
      kind,
      mode: 'create',
      label: '',
      scope: 'apartments',
      categoryId: categories[0]?.id ?? '',
      apartmentNumbers: [],
      fromDate: todayIso,
      toDate: addDaysToIso(todayIso, 2),
      nightlyRate: kind === 'prices' ? '450' : '',
      enabled: true,
    });
  }

  function openEditClosure(rule: ApartmentClosureRule) {
    setAptSearch('');
    setEditorError(null);
    setEditor({
      kind: 'closures',
      mode: 'edit',
      id: rule.id,
      label: rule.label,
      scope: rule.scope,
      categoryId: rule.categoryId ?? categories[0]?.id ?? '',
      apartmentNumbers: [...rule.apartmentNumbers],
      fromDate: rule.fromDate,
      toDate: rule.toDate,
      nightlyRate: '',
      enabled: rule.enabled,
    });
  }

  function openEditPriceRule(rule: PeriodPriceRule) {
    setAptSearch('');
    setEditorError(null);
    setEditor({
      kind: 'prices',
      mode: 'edit',
      id: rule.id,
      label: rule.label,
      scope: rule.scope,
      categoryId: rule.categoryId ?? categories[0]?.id ?? '',
      apartmentNumbers: [...rule.apartmentNumbers],
      fromDate: rule.fromDate,
      toDate: rule.toDate,
      nightlyRate: String(rule.nightlyRate),
      enabled: rule.enabled,
    });
  }

  // Apartments filtered inside the modal selector
  const modalFilteredApartments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase();
    if (!q) return sortedApartments;
    return sortedApartments.filter(
      (a) =>
        String(a.number).includes(q) ||
        a.ar.name.toLowerCase().includes(q) ||
        a.en.name.toLowerCase().includes(q)
    );
  }, [sortedApartments, aptSearch]);

  // Live preview of selected apartments inside editor
  const editorAffectedApartments = useMemo(() => {
    if (!editor) return [];
    return getAffectedApartments({
      scope: editor.scope,
      categoryId: editor.categoryId,
      apartmentNumbers: editor.apartmentNumbers,
    });
  }, [editor, sortedApartments]);

  // Detect overlap with existing active rules of the same kind
  const editorOverlapCount = useMemo(() => {
    if (!editor || !editor.fromDate || !editor.toDate || editor.toDate < editor.fromDate) return 0;
    if (editorAffectedApartments.length === 0) return 0;
    const pool = editor.kind === 'closures' ? closures : priceRules;
    return pool.filter((r) => {
      if (!r.enabled || r.id === editor.id) return false;
      const datesOverlap = r.fromDate <= editor.toDate && r.toDate >= editor.fromDate;
      if (!datesOverlap) return false;
      return editorAffectedApartments.some((apt) =>
        doesRuleMatchApartment(r, apt.number, apt.category)
      );
    }).length;
  }, [editor, editorAffectedApartments, closures, priceRules]);

  function toggleApartmentInEditor(aptNumber: number) {
    setEditor((prev) => {
      if (!prev) return prev;
      const exists = prev.apartmentNumbers.includes(aptNumber);
      return {
        ...prev,
        apartmentNumbers: exists
          ? prev.apartmentNumbers.filter((n) => n !== aptNumber)
          : [...prev.apartmentNumbers, aptNumber].sort((a, b) => a - b),
      };
    });
  }

  function applyDurationPreset(days: number) {
    setEditor((prev) => {
      if (!prev) return prev;
      const base = prev.fromDate || todayIso;
      return {
        ...prev,
        fromDate: base,
        toDate: addDaysToIso(base, Math.max(0, days - 1)),
      };
    });
  }

  function handleSaveEditor() {
    if (!editor) return;
    if (editor.scope === 'apartments' && editor.apartmentNumbers.length === 0) {
      setEditorError(
        isAr
          ? 'يرجى تحديد شقة واحدة على الأقل، أو اختيار «فئة كاملة» أو «جميع الشقق».'
          : 'Please select at least one apartment, or choose Category / All.'
      );
      return;
    }
    if (editor.scope === 'category' && !editor.categoryId) {
      setEditorError(isAr ? 'يرجى اختيار الفئة المطلوبة.' : 'Please select a category.');
      return;
    }
    if (!editor.fromDate || !editor.toDate || editor.toDate < editor.fromDate) {
      setEditorError(
        isAr
          ? 'يرجى تحديد فترة زمنية صحيحة بحيث يكون تاريخ النهاية مساوياً أو بعد تاريخ البداية.'
          : 'Please select a valid date range.'
      );
      return;
    }

    if (editor.kind === 'closures') {
      saveClosure({
        id: editor.id,
        label: editor.label || (isAr ? 'إغلاق مؤقت' : 'Temporary closure'),
        scope: editor.scope,
        categoryId: editor.categoryId,
        apartmentNumbers: editor.apartmentNumbers,
        fromDate: editor.fromDate,
        toDate: editor.toDate,
        enabled: editor.enabled,
      });
      notify(
        editor.mode === 'edit'
          ? isAr ? 'تم تحديث فترة الإغلاق وتطبيقها فوراً' : 'Closure period updated live'
          : isAr
            ? `تم إغلاق ${editorAffectedApartments.length} شقة للفترة المحددة ومنع حجزها`
            : `Closed ${editorAffectedApartments.length} apartments for the selected dates`
      );
    } else {
      const rateNum = Number(editor.nightlyRate);
      if (!Number.isFinite(rateNum) || rateNum <= 0) {
        setEditorError(
          isAr ? 'يرجى إدخال سعر ليلة صحيح أكبر من صفر.' : 'Please enter a valid nightly rate.'
        );
        return;
      }
      savePriceRule({
        id: editor.id,
        label: editor.label || (isAr ? 'سعر فترة مخصّص' : 'Period Rate'),
        scope: editor.scope,
        categoryId: editor.categoryId,
        apartmentNumbers: editor.apartmentNumbers,
        fromDate: editor.fromDate,
        toDate: editor.toDate,
        nightlyRate: Math.round(rateNum),
        enabled: editor.enabled,
      });
      notify(
        editor.mode === 'edit'
          ? isAr ? 'تم تحديث سعر الفترة وتطبيقه فوراً' : 'Period rate updated live'
          : isAr
            ? `تم تطبيق سعر ${Math.round(rateNum)} ر.س على ${editorAffectedApartments.length} شقة للفترة المحددة`
            : `Applied ${Math.round(rateNum)} SAR rate for the selected period`
      );
    }
    setEditor(null);
  }

  function handleExecuteDelete() {
    if (!confirmDelete) return;
    if (confirmDelete.kind === 'closures') {
      deleteClosure(confirmDelete.id);
      notify(
        isAr ? 'تم حذف فترة الإغلاق وأصبحت الشقق متاحة للحجز' : 'Closure deleted',
        'warn'
      );
    } else {
      deletePriceRule(confirmDelete.id);
      notify(
        isAr ? 'تم حذف تسعيرة الفترة والعودة للسعر الأساسي' : 'Period rate deleted',
        'warn'
      );
    }
    setConfirmDelete(null);
  }

  function renderStatusBadge(status: Exclude<StatusFilter, 'all'>) {
    if (status === 'paused') {
      return (
        <span className="rounded-full border border-[#C6C0B4] bg-[#F2EFE7] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#5D5E64]">
          {isAr ? 'موقوف' : 'Paused'}
        </span>
      );
    }
    if (status === 'ended') {
      return (
        <span className="rounded-full border border-[#D4CEC2] bg-[#FAF9F6] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#787980]">
          {isAr ? 'منتهية' : 'Ended'}
        </span>
      );
    }
    if (status === 'upcoming') {
      return (
        <span className="rounded-full border border-[#7BA3C9] bg-[#EEF5FB] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#1E4B73]">
          {isAr ? 'قادمة' : 'Upcoming'}
        </span>
      );
    }
    return (
      <span className="rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#165528]">
        {isAr ? 'جارية الآن' : 'Active Now'}
      </span>
    );
  }

  function renderScopeChips(rule: {
    scope: RuleScopeType;
    categoryId?: string;
    apartmentNumbers: number[];
  }) {
    if (rule.scope === 'all') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#C89119] bg-[#FBF3DC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#6B4A06]">
          <Building2 className="h-3 w-3 shrink-0" />
          <span>{isAr ? `جميع الشقق (${sortedApartments.length})` : `All (${sortedApartments.length})`}</span>
        </span>
      );
    }
    if (rule.scope === 'category') {
      const catLabel = (rule.categoryId && categoryNameMap.get(rule.categoryId)) || (isAr ? 'فئة' : 'Category');
      const count = getAffectedApartments(rule).length;
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#7BA3C9] bg-[#EEF5FB] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1E4B73]">
          <Building2 className="h-3 w-3 shrink-0" />
          <span>{isAr ? `فئة: ${catLabel} (${count} شقة)` : `${catLabel} (${count})`}</span>
        </span>
      );
    }
    const maxVisible = 6;
    const shown = rule.apartmentNumbers.slice(0, maxVisible);
    const remaining = rule.apartmentNumbers.length - shown.length;
    return (
      <div className="flex flex-wrap items-center gap-1">
        {shown.map((num) => (
          <span
            key={num}
            className="rounded-full border border-[#DDD7CB] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-extrabold text-[#232427] tabular-nums"
          >
            {isAr ? `شقة ${num}` : `#${num}`}
          </span>
        ))}
        {remaining > 0 && (
          <span className="rounded-full border border-[#C89119] bg-[#FBF3DC] px-2 py-0.5 text-[11px] font-extrabold text-[#6B4A06] tabular-nums">
            {isAr ? `+${remaining} شقق` : `+${remaining}`}
          </span>
        )}
      </div>
    );
  }

  const editorDuration = editor ? inclusiveDaysBetween(editor.fromDate, editor.toDate) : 0;
  const editorBaseAvg = useMemo(() => {
    if (!editor || editorAffectedApartments.length === 0) return null;
    const min = Math.min(...editorAffectedApartments.map((a) => a.nightlyPrice));
    const max = Math.max(...editorAffectedApartments.map((a) => a.nightlyPrice));
    const avg = Math.round(
      editorAffectedApartments.reduce((sum, a) => sum + a.nightlyPrice, 0) /
        editorAffectedApartments.length
    );
    return { min, max, avg };
  }, [editor, editorAffectedApartments]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Live Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 z-[260] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full border-2 px-4 py-2 text-[12.5px] font-bold shadow-[0_14px_30px_-12px_rgba(35,36,39,0.28)] ${
            toast.tone === 'ok'
              ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
              : 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
          }`}
        >
          {toast.tone === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span className="leading-snug">{toast.text}</span>
        </div>
      )}

      {/* 1. Compact KPI Strip */}
      <div className={OUTER_BOX}>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {[
            {
              num: '01',
              label: isAr ? 'فترات إغلاق مفعّلة' : 'Active Closures',
              val: String(kpis.activeClosures),
              sub: isAr ? 'جارية أو قادمة' : 'Active or upcoming',
              icon: Lock,
              tone:
                kpis.activeClosures > 0
                  ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                  : 'border-[#C6C0B4] bg-[#F2EFE7] text-[#4E4F54]',
            },
            {
              num: '02',
              label: isAr ? 'شقق مغلقة اليوم' : 'Closed Today',
              val: String(kpis.closedTodayCount),
              sub: isAr ? 'غير قابلة للحجز حالياً' : 'Blocked from booking',
              icon: Ban,
              tone:
                kpis.closedTodayCount > 0
                  ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                  : 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]',
            },
            {
              num: '03',
              label: isAr ? 'تسعيرات فترات مفعّلة' : 'Active Period Rates',
              val: String(kpis.activePrices),
              sub: isAr ? 'مطبّقة تلقائياً بالحجز' : 'Applied live at checkout',
              icon: Tag,
              tone: 'border-[#C89119]/60 bg-[#FBF3DC] text-[#8F6309]',
            },
            {
              num: '04',
              label: isAr ? 'إجمالي القواعد المسجّلة' : 'Total Rules',
              val: String(kpis.totalRules),
              sub: isAr ? 'إغلاقات + أسعار فترات' : 'Closures + period prices',
              icon: CalendarRange,
              tone: 'border-[#7BA3C9] bg-[#EEF5FB] text-[#1E4B73]',
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.num} className={`${INNER_CARD} flex flex-col justify-between p-3.5 sm:p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#9E731A] tabular-nums sm:text-[12px]">
                    {k.num}
                  </span>
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 sm:h-9 sm:w-9 ${k.tone}`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                </div>
                <div className="mt-2">
                  <p className="text-[11px] font-bold leading-snug text-[#5D5E64] sm:text-[12px]">
                    {k.label}
                  </p>
                  <p className="mt-0.5 text-[20px] font-extrabold leading-tight text-[#232427] tabular-nums sm:text-[24px]">
                    {k.val}
                  </p>
                  <p className="mt-1.5 border-t border-[#EAE5DC] pt-1.5 text-[10.5px] font-medium leading-snug text-[#5D5E64] sm:text-[11px]">
                    {k.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Main Unified Workspace — Strictly Two Core Sections */}
      <div className={OUTER_BOX}>
        <div className="flex flex-col gap-3 border-b-2 border-[#E4E0D7] pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-[19px] font-extrabold text-[#232427] sm:text-[22px]">
              {isAr ? 'أسعار الفترات والإغلاق' : 'Period Pricing & Closures'}
            </h2>
            <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-[#5D5E64]">
              {isAr
                ? 'أغلق شقة أو عدة شقق لفترة محددة لمنع حجزها، أو حدّد سعراً خاصاً لليلة خلال أي فترة زمنية. ينعكس كل تعديل فوراً في الحجز والتقويم.'
                : 'Close selected apartments for date ranges, or override nightly rates for specific periods. Changes sync live with booking & calendar.'}
            </p>
          </div>

          {/* 2 Primary Tabs */}
          <div className="inline-flex w-full rounded-full border-2 border-[#C6C0B4] bg-white p-1 sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('closures')}
              className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-bold transition-all sm:flex-none ${
                activeTab === 'closures'
                  ? 'border border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B] shadow-sm'
                  : 'border border-transparent text-[#4E4F54] hover:text-[#232427]'
              }`}
            >
              <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} />
              <span>{isAr ? `إغلاق الشقق (${closures.length})` : `Closures (${closures.length})`}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('prices')}
              className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-bold transition-all sm:flex-none ${
                activeTab === 'prices'
                  ? 'border border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D] shadow-sm'
                  : 'border border-transparent text-[#4E4F54] hover:text-[#232427]'
              }`}
            >
              <Tag className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} />
              <span>{isAr ? `أسعار الفترات (${priceRules.length})` : `Period Rates (${priceRules.length})`}</span>
            </button>
          </div>
        </div>

        {/* Search + Filter + Primary CTA */}
        <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative flex-1 xl:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5E64]"
              strokeWidth={2.2}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث برقم الشقة أو السبب أو التاريخ...'
                  : 'Search by apartment number, reason, or date...'
              }
              className="h-[44px] w-full rounded-full border-2 border-[#C6C0B4] bg-white ps-10 pe-9 text-[13px] font-semibold text-[#232427] placeholder:text-[#787980] focus:border-[#8F6309] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 end-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#5D5E64] hover:text-[#232427]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => openCreateEditor(activeTab)}
            className={
              activeTab === 'closures'
                ? 'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F212B] bg-[#C4505B] px-5 text-[12.5px] font-bold text-white shadow-[0_8px_20px_-10px_rgba(143,33,43,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]'
                : GOLD_BTN
            }
          >
            <Plus className="h-4 w-4" strokeWidth={2.6} />
            <span>
              {activeTab === 'closures'
                ? isAr ? 'إغلاق شقق لفترة' : 'Close Apartments'
                : isAr ? 'تطبيق سعر لفترة' : 'Set Period Rate'}
            </span>
          </button>
        </div>

        {/* Status Filter Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', ar: 'الكل', en: 'All' },
              { id: 'active_now', ar: 'جارية الآن', en: 'Active Now' },
              { id: 'upcoming', ar: 'قادمة', en: 'Upcoming' },
              { id: 'paused', ar: 'موقوفة', en: 'Paused' },
              { id: 'ended', ar: 'منتهية', en: 'Ended' },
            ] as const
          ).map((chip) => {
            const active = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`min-h-[34px] cursor-pointer rounded-full border-2 px-3.5 text-[11.5px] font-bold transition-colors ${
                  active
                    ? 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
                    : 'border-[#DDD7CB] bg-white text-[#4E4F54] hover:border-[#C89119]'
                }`}
              >
                {isAr ? chip.ar : chip.en}
              </button>
            );
          })}
        </div>

        {/* ======================================================
            TAB 1: APARTMENT CLOSURES LIST
           ====================================================== */}
        {activeTab === 'closures' && (
          <div className="mt-4">
            {filteredClosures.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DA8A91]/70 bg-white px-6 py-12 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]">
                  <Lock className="h-6 w-6" strokeWidth={2} />
                </span>
                <h3 className="mt-3 text-[15.5px] font-extrabold text-[#232427]">
                  {closures.length === 0
                    ? isAr ? 'لا توجد فترات إغلاق مسجّلة حالياً' : 'No apartment closures yet'
                    : isAr ? 'لا توجد إغلاقات مطابقة للبحث' : 'No matching closures'}
                </h3>
                <p className="mt-1 max-w-md text-[12.5px] font-medium leading-relaxed text-[#5D5E64]">
                  {isAr
                    ? 'يمكنك إغلاق شقة واحدة أو مجموعة شقق أو فئة كاملة أو جميع الشقق لفترة زمنية محددة فتظهر غير قابلة للحجز فوراً.'
                    : 'Close one apartment, several, a category, or all apartments for specific dates to block bookings instantly.'}
                </p>
                <button
                  type="button"
                  onClick={() => openCreateEditor('closures')}
                  className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#8F212B] bg-[#C4505B] px-5 text-[12.5px] font-bold text-white hover:opacity-92"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                  <span>{isAr ? 'إضافة فترة إغلاق' : 'Add Closure Period'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {filteredClosures.map((rule) => {
                  const st = getRuleTimingStatus(rule, todayIso);
                  const dur = inclusiveDaysBetween(rule.fromDate, rule.toDate);
                  return (
                    <article
                      key={rule.id}
                      className={`flex flex-col gap-3 rounded-2xl border-2 bg-white p-4 transition-colors ${
                        !rule.enabled
                          ? 'border-[#D4CEC2] opacity-80'
                          : st === 'active_now'
                            ? 'border-[#DA8A91] bg-[#FFFCFC]'
                            : 'border-[#C6C0B4] hover:border-[#DA8A91]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]">
                            <Lock className="h-4 w-4" strokeWidth={2.3} />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {renderStatusBadge(st)}
                              <span className="text-[11px] font-bold text-[#8F212B] tabular-nums">
                                {daysLabel(dur, isAr)}
                              </span>
                            </div>
                            <h3 className="mt-1 text-[15px] font-extrabold text-[#232427]">
                              {rule.label || (isAr ? 'إغلاق مؤقت' : 'Temporary Closure')}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EAE5DC] bg-[#FAF9F6] px-3 py-2 text-[12.5px] font-extrabold text-[#232427] tabular-nums">
                        <CalendarRange className="h-4 w-4 shrink-0 text-[#8F212B]" />
                        <span dir="ltr">{rule.fromDate}</span>
                        <span className="text-[#8F6309]">{isAr ? '←' : '→'}</span>
                        <span dir="ltr">{rule.toDate}</span>
                      </div>

                      <div>{renderScopeChips(rule)}</div>

                      {/* Mobile-visible action row — ZERO black buttons */}
                      <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-[#E4E0D7] pt-3">
                        <button
                          type="button"
                          onClick={() => openEditClosure(rule)}
                          className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-3 text-[11.5px] font-extrabold text-[#6B4A06] hover:bg-[#F5E4B2]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{isAr ? 'تعديل' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleClosure(rule.id);
                            notify(
                              rule.enabled
                                ? isAr ? 'تم إيقاف الإغلاق مؤقتاً وأصبحت الشقق متاحة' : 'Closure paused'
                                : isAr ? 'تم إعادة تفعيل فترة الإغلاق' : 'Closure re-enabled',
                              rule.enabled ? 'warn' : 'ok'
                            );
                          }}
                          className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#C6C0B4] bg-white px-3 text-[11.5px] font-bold text-[#3A3B3F] hover:border-[#8F6309] hover:text-[#8F6309]"
                        >
                          {rule.enabled ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              <span>{isAr ? 'إيقاف' : 'Pause'}</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              <span>{isAr ? 'تفعيل' : 'Enable'}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'closures',
                              id: rule.id,
                              title: rule.label || (isAr ? 'فترة الإغلاق' : 'closure'),
                            })
                          }
                          className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-3 text-[11.5px] font-bold text-[#8F212B] hover:opacity-85"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{isAr ? 'حذف' : 'Delete'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================
            TAB 2: PERIOD PRICING RULES LIST
           ====================================================== */}
        {activeTab === 'prices' && (
          <div className="mt-4">
            {filteredPrices.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C89119]/70 bg-white px-6 py-12 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] text-[#8F6309]">
                  <Tag className="h-6 w-6" strokeWidth={2} />
                </span>
                <h3 className="mt-3 text-[15.5px] font-extrabold text-[#232427]">
                  {priceRules.length === 0
                    ? isAr ? 'لا توجد تسعيرات فترات مسجّلة حالياً' : 'No period pricing rules yet'
                    : isAr ? 'لا توجد تسعيرات مطابقة للبحث' : 'No matching period rates'}
                </h3>
                <p className="mt-1 max-w-md text-[12.5px] font-medium leading-relaxed text-[#5D5E64]">
                  {isAr
                    ? 'حدّد شقة أو عدة شقق أو فئة كاملة ثم اختر الفترة الزمنية وسعر الليلة الجديد، وسيُحتسب تلقائياً في صفحة الحجز.'
                    : 'Choose one or more apartments, pick a date range, and set a custom nightly rate calculated automatically during booking.'}
                </p>
                <button
                  type="button"
                  onClick={() => openCreateEditor('prices')}
                  className={`${GOLD_BTN} mt-4`}
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                  <span>{isAr ? 'إضافة تسعيرة فترة' : 'Add Period Rate'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {filteredPrices.map((rule) => {
                  const st = getRuleTimingStatus(rule, todayIso);
                  const dur = inclusiveDaysBetween(rule.fromDate, rule.toDate);
                  const affected = getAffectedApartments(rule);
                  const avgBase =
                    affected.length > 0
                      ? Math.round(affected.reduce((s, a) => s + a.nightlyPrice, 0) / affected.length)
                      : 0;
                  const diff = avgBase > 0 ? rule.nightlyRate - avgBase : 0;

                  return (
                    <article
                      key={rule.id}
                      className={`flex flex-col gap-3 rounded-2xl border-2 bg-white p-4 transition-colors ${
                        !rule.enabled
                          ? 'border-[#D4CEC2] opacity-80'
                          : st === 'active_now'
                            ? 'border-[#C89119] bg-[#FFFDFA]'
                            : 'border-[#C6C0B4] hover:border-[#C89119]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {renderStatusBadge(st)}
                            <span className="text-[11px] font-bold text-[#8F6309] tabular-nums">
                              {daysLabel(dur, isAr)}
                            </span>
                          </div>
                          <h3 className="mt-1 text-[15px] font-extrabold text-[#232427]">
                            {rule.label || (isAr ? 'تسعيرة فترة' : 'Period Rate')}
                          </h3>
                        </div>

                        <div className="shrink-0 rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] px-3 py-1.5 text-center">
                          <p className="text-[16px] font-extrabold leading-none text-[#232427] tabular-nums">
                            {rule.nightlyRate.toLocaleString()}
                          </p>
                          <p className="mt-0.5 text-[10px] font-bold text-[#6B4A06]">
                            {isAr ? 'ر.س / ليلة' : 'SAR / night'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAE5DC] bg-[#FAF9F6] px-3 py-2 text-[12px] font-extrabold text-[#232427] tabular-nums">
                        <div className="flex items-center gap-1.5">
                          <CalendarRange className="h-4 w-4 shrink-0 text-[#8F6309]" />
                          <span dir="ltr">{rule.fromDate}</span>
                          <span className="text-[#8F6309]">{isAr ? '←' : '→'}</span>
                          <span dir="ltr">{rule.toDate}</span>
                        </div>

                        {avgBase > 0 && diff !== 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10.5px] font-extrabold tabular-nums ${
                              diff > 0
                                ? 'bg-[#FBF3DC] text-[#6B4A06]'
                                : 'bg-[#EBF7EE] text-[#165528]'
                            }`}
                          >
                            {diff > 0
                              ? isAr ? `+${diff} ر.س عن المتوسط` : `+${diff} SAR vs avg`
                              : isAr ? `${diff} ر.س عن المتوسط` : `${diff} SAR vs avg`}
                          </span>
                        )}
                      </div>

                      <div>{renderScopeChips(rule)}</div>

                      {/* Mobile-visible action row — ZERO black buttons */}
                      <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-[#E4E0D7] pt-3">
                        <button
                          type="button"
                          onClick={() => openEditPriceRule(rule)}
                          className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-3 text-[11.5px] font-extrabold text-[#6B4A06] hover:bg-[#F5E4B2]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{isAr ? 'تعديل' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            togglePriceRule(rule.id);
                            notify(
                              rule.enabled
                                ? isAr ? 'تم إيقاف تسعيرة الفترة مؤقتاً' : 'Period rate paused'
                                : isAr ? 'تم تفعيل تسعيرة الفترة' : 'Period rate enabled',
                              rule.enabled ? 'warn' : 'ok'
                            );
                          }}
                          className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#C6C0B4] bg-white px-3 text-[11.5px] font-bold text-[#3A3B3F] hover:border-[#8F6309] hover:text-[#8F6309]"
                        >
                          {rule.enabled ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              <span>{isAr ? 'إيقاف' : 'Pause'}</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              <span>{isAr ? 'تفعيل' : 'Enable'}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'prices',
                              id: rule.id,
                              title: rule.label || (isAr ? 'تسعيرة الفترة' : 'period rate'),
                            })
                          }
                          className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-3 text-[11.5px] font-bold text-[#8F212B] hover:opacity-85"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{isAr ? 'حذف' : 'Delete'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ======================================================
          ADD / EDIT MODAL (FOR CLOSURE OR PERIOD PRICE)
         ====================================================== */}
      {editor && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#232427]/45 p-3 backdrop-blur-[3px] sm:p-5"
          dir={isAr ? 'rtl' : 'ltr'}
          onClick={() => setEditor(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] shadow-[0_28px_70px_-20px_rgba(35,36,39,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#DDD7CB] bg-white px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 ${
                    editor.kind === 'closures'
                      ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                      : 'border-[#C89119] bg-[#FBF3DC] text-[#8F6309]'
                  }`}
                >
                  {editor.kind === 'closures' ? (
                    <Lock className="h-5 w-5" strokeWidth={2.2} />
                  ) : (
                    <Tag className="h-5 w-5" strokeWidth={2.2} />
                  )}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[16px] font-extrabold text-[#232427] sm:text-[18px]">
                    {editor.kind === 'closures'
                      ? editor.mode === 'create'
                        ? isAr ? 'إغلاق شقة أو عدة شقق لفترة' : 'Close Apartments for Period'
                        : isAr ? 'تعديل فترة الإغلاق' : 'Edit Closure Period'
                      : editor.mode === 'create'
                        ? isAr ? 'تطبيق سعر معين لفترة' : 'Set Period Nightly Rate'
                        : isAr ? 'تعديل تسعيرة الفترة' : 'Edit Period Rate'}
                  </h3>
                  <p className="text-[11.5px] font-medium text-[#5D5E64]">
                    {editor.kind === 'closures'
                      ? isAr
                        ? 'ستظهر الشقق المحددة مغلقة وغير قابلة للحجز طوال هذه الفترة.'
                        : 'Selected apartments become unavailable for booking during this period.'
                      : isAr
                        ? 'سيُطبّق هذا السعر على كل ليلة تقع ضمن الفترة المحددة في الحجز.'
                        : 'This nightly rate overrides base rates for nights in this period.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#2B2C30] hover:border-[#8F6309] hover:text-[#8F6309]"
              >
                <X className="h-4.5 w-4.5" strokeWidth={2.4} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {editorError && (
                <div className="flex items-start gap-2 rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 py-2.5 text-[12px] font-bold text-[#8F212B]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{editorError}</span>
                </div>
              )}

              {/* STEP 1: SELECT APARTMENTS */}
              <div className="space-y-3 rounded-2xl border-2 border-[#E4E0D7] bg-white p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13.5px] font-extrabold text-[#232427]">
                    {isAr ? '1. اختر الشقق المستهدفة' : '1. Target Apartments'}
                  </p>
                  <span className="rounded-full border border-[#C89119] bg-[#FBF3DC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#6B4A06] tabular-nums">
                    {isAr
                      ? `${editorAffectedApartments.length} شقة محددة`
                      : `${editorAffectedApartments.length} selected`}
                  </span>
                </div>

                {/* Scope Mode Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'apartments', ar: 'شقق محددة', en: 'Specific' },
                      { id: 'category', ar: 'فئة كاملة', en: 'Category' },
                      { id: 'all', ar: 'جميع الشقق', en: 'All' },
                    ] as const
                  ).map((opt) => {
                    const active = editor.scope === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setEditorError(null);
                          setEditor((prev) => (prev ? { ...prev, scope: opt.id } : prev));
                        }}
                        className={`min-h-[40px] cursor-pointer rounded-xl border-2 px-2 text-[12px] font-extrabold transition-colors ${
                          active
                            ? 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
                            : 'border-[#DDD7CB] bg-[#FAF9F6] text-[#4E4F54] hover:border-[#C89119]'
                        }`}
                      >
                        {isAr ? opt.ar : opt.en}
                      </button>
                    );
                  })}
                </div>

                {/* Specific Apartments Multi-Selector */}
                {editor.scope === 'apartments' && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative min-w-[180px] flex-1">
                        <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5D5E64]" />
                        <input
                          type="search"
                          value={aptSearch}
                          onChange={(e) => setAptSearch(e.target.value)}
                          placeholder={isAr ? 'ابحث برقم الشقة...' : 'Find apt number...'}
                          className="h-[38px] w-full rounded-full border border-[#C6C0B4] bg-[#FAF9F6] ps-8 pe-3 text-[12px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditor((prev) => {
                            if (!prev) return prev;
                            const union = new Set([
                              ...prev.apartmentNumbers,
                              ...modalFilteredApartments.map((a) => a.number),
                            ]);
                            return { ...prev, apartmentNumbers: Array.from(union).sort((a, b) => a - b) };
                          })
                        }
                        className="min-h-[36px] cursor-pointer rounded-full border border-[#C89119] bg-[#FBF3DC] px-3 text-[11px] font-bold text-[#6B4A06]"
                      >
                        {isAr ? 'تحديد الظاهر' : 'Select Shown'}
                      </button>
                      {editor.apartmentNumbers.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditor((prev) => (prev ? { ...prev, apartmentNumbers: [] } : prev))
                          }
                          className="min-h-[36px] cursor-pointer rounded-full border border-[#C6C0B4] bg-white px-3 text-[11px] font-bold text-[#4E4F54]"
                        >
                          {isAr ? 'مسح الكل' : 'Clear'}
                        </button>
                      )}
                    </div>

                    <div className="max-h-[210px] overflow-y-auto rounded-xl border border-[#DDD7CB] bg-[#FAF9F6] p-2">
                      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-8">
                        {modalFilteredApartments.map((apt) => {
                          const selected = editor.apartmentNumbers.includes(apt.number);
                          return (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => toggleApartmentInEditor(apt.number)}
                              title={`${isAr ? apt.ar.name : apt.en.name} — ${apt.nightlyPrice} ${isAr ? 'ر.س' : 'SAR'}`}
                              className={`flex min-h-[42px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 px-1 py-1 text-center transition-colors ${
                                selected
                                  ? editor.kind === 'closures'
                                    ? 'border-[#8F212B] bg-[#FDEAEB] text-[#8F212B]'
                                    : 'border-[#8F6309] bg-[#FBF3DC] text-[#6B4A06]'
                                  : 'border-[#DDD7CB] bg-white text-[#232427] hover:border-[#C89119]'
                              }`}
                            >
                              <span className="text-[12.5px] font-extrabold leading-none tabular-nums">
                                {apt.number}
                              </span>
                              <span className="mt-0.5 text-[9.5px] font-bold opacity-75 tabular-nums">
                                {apt.nightlyPrice}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Whole Category Selector */}
                {editor.scope === 'category' && (
                  <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                    {categories.map((cat) => {
                      const active = editor.categoryId === cat.id;
                      const count = sortedApartments.filter((a) => a.category === cat.id).length;
                      const dotCls = CATEGORY_BADGE_TONES[cat.tone]?.dot ?? 'bg-[#C89119]';
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            setEditor((prev) => (prev ? { ...prev, categoryId: cat.id } : prev))
                          }
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-start transition-colors ${
                            active
                              ? 'border-[#C89119] bg-[#FBF3DC]'
                              : 'border-[#DDD7CB] bg-[#FAF9F6] hover:border-[#C89119]'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-[13px] font-extrabold text-[#232427]">
                            <span className={`h-2.5 w-2.5 rounded-full ${dotCls}`} />
                            <span>{isAr ? cat.ar : cat.en}</span>
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#5D5E64] tabular-nums">
                            {isAr ? `${count} شقة` : `${count}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* All Apartments Confirmation Banner */}
                {editor.scope === 'all' && (
                  <div className="rounded-xl border border-[#C89119]/60 bg-[#FBF3DC]/70 px-3.5 py-2.5 text-[12px] font-bold text-[#5C4005]">
                    {isAr
                      ? `سيُطبّق هذا الإجراء تلقائياً على جميع الشقق (${sortedApartments.length} شقة) خلال الفترة المحددة.`
                      : `This rule will apply automatically to all ${sortedApartments.length} apartments during the selected dates.`}
                  </div>
                )}
              </div>

              {/* STEP 2: DATE RANGE */}
              <div className="space-y-3 rounded-2xl border-2 border-[#E4E0D7] bg-white p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13.5px] font-extrabold text-[#232427]">
                    {isAr ? '2. حدّد الفترة الزمنية' : '2. Date Range'}
                  </p>
                  {editorDuration > 0 && (
                    <span className="rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#165528] tabular-nums">
                      {daysLabel(editorDuration, isAr)}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#4E4F54]">
                      {isAr ? 'من تاريخ (شامل)' : 'From Date (inclusive)'}
                    </label>
                    <input
                      type="date"
                      dir="ltr"
                      value={editor.fromDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditorError(null);
                        setEditor((prev) =>
                          prev
                            ? {
                                ...prev,
                                fromDate: val,
                                toDate: prev.toDate < val ? val : prev.toDate,
                              }
                            : prev
                        );
                      }}
                      className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-bold text-[#232427] tabular-nums focus:border-[#8F6309] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px] font-bold text-[#4E4F54]">
                      {isAr ? 'إلى تاريخ (شامل)' : 'To Date (inclusive)'}
                    </label>
                    <input
                      type="date"
                      dir="ltr"
                      min={editor.fromDate}
                      value={editor.toDate}
                      onChange={(e) => {
                        setEditorError(null);
                        setEditor((prev) => (prev ? { ...prev, toDate: e.target.value } : prev));
                      }}
                      className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-bold text-[#232427] tabular-nums focus:border-[#8F6309] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Quick Duration Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#64656B]">
                    {isAr ? 'مدة سريعة:' : 'Quick duration:'}
                  </span>
                  {[
                    { days: 1, ar: 'يوم واحد', en: '1 day' },
                    { days: 3, ar: '3 أيام', en: '3 days' },
                    { days: 7, ar: 'أسبوع', en: '1 week' },
                    { days: 30, ar: 'شهر', en: '30 days' },
                  ].map((p) => (
                    <button
                      key={p.days}
                      type="button"
                      onClick={() => applyDurationPreset(p.days)}
                      className="min-h-[30px] cursor-pointer rounded-full border border-[#DDD7CB] bg-[#FAF9F6] px-2.5 text-[11px] font-bold text-[#3A3B3F] hover:border-[#C89119] hover:text-[#6B4A06]"
                    >
                      {isAr ? p.ar : p.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* STEP 3: CLOSURE REASON OR PERIOD RATE */}
              <div className="space-y-3 rounded-2xl border-2 border-[#E4E0D7] bg-white p-3.5 sm:p-4">
                <p className="text-[13.5px] font-extrabold text-[#232427]">
                  {editor.kind === 'closures'
                    ? isAr ? '3. سبب الإغلاق (اختياري)' : '3. Closure Reason (optional)'
                    : isAr ? '3. سعر الليلة للفترة' : '3. Period Nightly Rate'}
                </p>

                {editor.kind === 'prices' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[200px_1fr] sm:items-center">
                      <div className="flex h-[48px] w-full overflow-hidden rounded-xl border-2 border-[#C89119] bg-[#FBF3DC]/45 transition-colors focus-within:border-[#8F6309] focus-within:bg-white">
                        <input
                          type="number"
                          min={1}
                          step={1}
                          dir="ltr"
                          value={editor.nightlyRate}
                          onChange={(e) => {
                            setEditorError(null);
                            setEditor((prev) =>
                              prev ? { ...prev, nightlyRate: e.target.value } : prev
                            );
                          }}
                          placeholder="450"
                          className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-center text-[18px] font-extrabold text-[#232427] tabular-nums focus:outline-none"
                        />
                        <span className="inline-flex shrink-0 items-center justify-center border-s-2 border-[#C89119]/45 bg-[#FBF3DC] px-3.5 text-[12px] font-extrabold text-[#6B4A06]">
                          {isAr ? 'ر.س' : 'SAR'}
                        </span>
                      </div>

                      {editorBaseAvg && Number(editor.nightlyRate) > 0 && (
                        <div className="rounded-xl border border-[#DDD7CB] bg-[#FAF9F6] px-3.5 py-2.5 text-[12px] font-bold text-[#4E4F54]">
                          <p>
                            {isAr ? 'السعر الأساسي للشقق المحددة: ' : 'Base rate: '}
                            <span className="font-extrabold text-[#232427] tabular-nums">
                              {editorBaseAvg.min === editorBaseAvg.max
                                ? `${editorBaseAvg.min} ${isAr ? 'ر.س' : 'SAR'}`
                                : `${editorBaseAvg.min}–${editorBaseAvg.max} ${isAr ? 'ر.س' : 'SAR'}`}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-[#6B4A06] tabular-nums">
                            {isAr
                              ? `إجمالي الليلة الواحدة بعد التطبيق: ${Math.round(Number(editor.nightlyRate))} ر.س لكل شقة`
                              : `New nightly rate: ${Math.round(Number(editor.nightlyRate))} SAR per apartment`}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <input
                    type="text"
                    value={editor.label}
                    onChange={(e) =>
                      setEditor((prev) => (prev ? { ...prev, label: e.target.value } : prev))
                    }
                    placeholder={
                      editor.kind === 'closures'
                        ? isAr ? 'مثال: صيانة المكيفات، تجديد الغرفة...' : 'e.g. AC maintenance...'
                        : isAr ? 'اسم الفترة (اختياري): موسم العيد، نهاية الأسبوع...' : 'e.g. Weekend, Peak Season...'
                    }
                    className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {(editor.kind === 'closures'
                      ? isAr ? CLOSURE_REASON_PRESETS_AR : CLOSURE_REASON_PRESETS_EN
                      : isAr ? PRICE_LABEL_PRESETS_AR : PRICE_LABEL_PRESETS_EN
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setEditor((prev) => (prev ? { ...prev, label: preset } : prev))
                        }
                        className="min-h-[30px] cursor-pointer rounded-full border border-[#DDD7CB] bg-[#FAF9F6] px-2.5 text-[11px] font-bold text-[#3A3B3F] hover:border-[#C89119] hover:text-[#6B4A06]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Overlap Info Note */}
              {editorOverlapCount > 0 && (
                <div className="flex items-start gap-2 rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] px-3.5 py-2.5 text-[12px] font-bold text-[#5C4005]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6309]" />
                  <span>
                    {editor.kind === 'closures'
                      ? isAr
                        ? `ملاحظة: توجد ${editorOverlapCount} فترة إغلاق أخرى متداخلة مع نفس الشقق والتواريخ.`
                        : `Note: ${editorOverlapCount} other closure(s) overlap these apartments and dates.`
                      : isAr
                        ? `ملاحظة: توجد ${editorOverlapCount} تسعيرة أخرى متداخلة. عند التداخل تُطبّق القاعدة الأحدث تعديلاً تلقائياً.`
                        : `Note: ${editorOverlapCount} other rate rule(s) overlap. The most recently updated rule takes priority.`}
                  </span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t-2 border-[#DDD7CB] bg-white px-4 py-3 sm:px-6">
              <button
                type="button"
                role="switch"
                aria-checked={editor.enabled}
                onClick={() =>
                  setEditor((prev) => (prev ? { ...prev, enabled: !prev.enabled } : prev))
                }
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 text-[11.5px] font-extrabold transition-colors ${
                  editor.enabled
                    ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                    : 'border-[#C6C0B4] bg-[#FAF9F6] text-[#5D5E64]'
                }`}
              >
                {editor.enabled ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{isAr ? 'مفعّلة فور الحفظ' : 'Enabled'}</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>{isAr ? 'حفظ كموقوفة' : 'Paused'}</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className={SOFT_WHITE_BTN}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditor}
                  className={
                    editor.kind === 'closures'
                      ? 'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F212B] bg-[#C4505B] px-5 text-[12.5px] font-bold text-white hover:opacity-92'
                      : GOLD_BTN
                  }
                >
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                  <span>
                    {editor.kind === 'closures'
                      ? isAr ? 'حفظ الإغلاق' : 'Save Closure'
                      : isAr ? 'حفظ التسعيرة' : 'Save Rate'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[250] flex items-center justify-center bg-[#232427]/50 p-4 backdrop-blur-[2px]"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border-2 border-[#C6C0B4] bg-white p-5 text-center shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]">
              <Trash2 className="h-6 w-6" strokeWidth={2.2} />
            </div>
            <h3 className="mt-4 text-[17.5px] font-extrabold text-[#232427]">
              {isAr ? `حذف «${confirmDelete.title}»؟` : `Delete "${confirmDelete.title}"?`}
            </h3>
            <p className="mt-2 text-[13px] font-medium leading-relaxed text-[#55565C]">
              {confirmDelete.kind === 'closures'
                ? isAr
                  ? 'سيتم رفع الإغلاق وتصبح الشقق متاحة للحجز فوراً في هذه الفترة.'
                  : 'This removes the closure and re-opens the apartments for booking.'
                : isAr
                  ? 'سيتم إزالة تسعيرة الفترة والعودة تلقائياً للسعر الأساسي للشقق.'
                  : 'This removes the period rate and falls back to base apartment pricing.'}
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className={SOFT_WHITE_BTN}
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleExecuteDelete}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#8F212B] bg-[#C4505B] px-5 text-[12.5px] font-bold text-white hover:opacity-90"
              >
                <Trash2 className="h-4 w-4" />
                <span>{isAr ? 'نعم، احذفها' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPeriodPricingView;
