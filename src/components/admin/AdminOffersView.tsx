import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BadgePercent,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Pencil,
  Percent,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminLang } from '../../data/adminMockData';
import { APARTMENTS_CONTENT } from '../../data/apartmentsContent';
import {
  formatOfferDiscount,
  useOffers,
  type ManagedOffer,
  type OfferDiscountType,
  type OfferKind,
  type OfferScope,
  type OfferTargetCategory,
} from '../../context/OffersContext';

interface AdminOffersViewProps {
  lang: AdminLang;
}

type OfferFilterId = 'all' | 'coupon' | 'offer' | 'active' | 'paused';

const CATEGORY_OPTIONS: { id: OfferTargetCategory; labelAr: string; labelEn: string }[] = [
  { id: 'studio', labelAr: 'استوديو', labelEn: 'Studio' },
  { id: 'one-br', labelAr: 'غرفة وصالة', labelEn: '1 Bedroom' },
  { id: 'two-br', labelAr: 'غرفتان وصالة', labelEn: '2 Bedrooms' },
  { id: 'family', labelAr: 'عائلية', labelEn: 'Family' },
];

function generateRandomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BRAM${suffix}`;
}

function createEmptyOffer(): ManagedOffer {
  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  return {
    id: `offer-${Date.now()}`,
    kind: 'coupon',
    code: '',
    titleAr: '',
    titleEn: '',
    discountType: 'percent',
    discountValue: 10,
    scope: 'all',
    categories: [],
    apartmentIds: [],
    applyInBooking: true,
    showBadgeOnCards: true,
    validFrom: today,
    validTo: nextMonth,
    minNights: 1,
    used: 0,
    limit: 100,
    active: true,
  };
}

function copyTextFallback(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export function AdminOffersView({ lang }: AdminOffersViewProps) {
  const isAr = lang === 'ar';
  const { offers, saveOffer, deleteOffer, toggleOfferActive, resetOffers } = useOffers();

  const apartments = APARTMENTS_CONTENT[lang].items;

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<OfferFilterId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Modal states
  const [editingOffer, setEditingOffer] = useState<ManagedOffer | null>(null);
  const [isNewOffer, setIsNewOffer] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [aptSearch, setAptSearch] = useState('');

  // In-app confirmation dialogs
  const [confirmDelete, setConfirmDelete] = useState<ManagedOffer | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Horizontal scroll bar for filter tabs
  const tabsTrackRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({
    canScroll: false,
    progress: 0,
    thumbRatio: 1,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const updateScrollState = useCallback(() => {
    const el = tabsTrackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setScrollState({ canScroll: false, progress: 0, thumbRatio: 1 });
      return;
    }
    const ratio = Math.min(1, Math.max(0.2, el.clientWidth / el.scrollWidth));
    const rawProgress = Math.abs(el.scrollLeft) / maxScroll;
    setScrollState({
      canScroll: true,
      progress: Math.min(1, Math.max(0, rawProgress)),
      thumbRatio: ratio,
    });
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState, offers.length]);

  const nudgeTabs = (dir: 'prev' | 'next') => {
    const el = tabsTrackRef.current;
    if (!el) return;
    const step = 160;
    const delta = isAr ? (dir === 'next' ? -step : step) : dir === 'next' ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // Close modals on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (confirmDelete) {
        setConfirmDelete(null);
      } else if (confirmResetOpen) {
        setConfirmResetOpen(false);
      } else if (editingOffer) {
        setEditingOffer(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDelete, confirmResetOpen, editingOffer]);

  const stats = useMemo(() => {
    const total = offers.length;
    const activeCount = offers.filter((o) => o.active).length;
    const totalUsed = offers.reduce((sum, o) => sum + o.used, 0);
    const targetedOrAuto = offers.filter(
      (o) => o.kind === 'offer' || o.scope !== 'all'
    ).length;
    return { total, activeCount, totalUsed, targetedOrAuto };
  }, [offers]);

  const filterCounts = useMemo(
    () => ({
      all: offers.length,
      coupon: offers.filter((o) => o.kind === 'coupon').length,
      offer: offers.filter((o) => o.kind === 'offer').length,
      active: offers.filter((o) => o.active).length,
      paused: offers.filter((o) => !o.active).length,
    }),
    [offers]
  );

  const filteredOffers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return offers.filter((o) => {
      if (filter === 'coupon' && o.kind !== 'coupon') return false;
      if (filter === 'offer' && o.kind !== 'offer') return false;
      if (filter === 'active' && !o.active) return false;
      if (filter === 'paused' && o.active) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.titleAr.toLowerCase().includes(q) ||
        o.titleEn.toLowerCase().includes(q)
      );
    });
  }, [offers, query, filter]);

  const filteredApartments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase();
    if (!q) return apartments;
    return apartments.filter(
      (a) =>
        String(a.number).includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q)
    );
  }, [apartments, aptSearch]);

  const getScopeSummary = (o: ManagedOffer): string => {
    if (o.scope === 'all') {
      return isAr ? 'جميع الشقق' : 'All suites';
    }
    if (o.scope === 'categories') {
      if (o.categories.length === 0) return isAr ? 'لم تُحدد فئات' : 'No categories';
      const labels = o.categories.map((catId) => {
        const found = CATEGORY_OPTIONS.find((c) => c.id === catId);
        return found ? (isAr ? found.labelAr : found.labelEn) : catId;
      });
      return labels.join(isAr ? '، ' : ', ');
    }
    if (o.apartmentIds.length === 0) {
      return isAr ? 'لم تُحدد شقق' : 'No suites';
    }
    return isAr
      ? `${o.apartmentIds.length} شقق محددة`
      : `${o.apartmentIds.length} selected suites`;
  };

  const handleOpenAdd = () => {
    setIsNewOffer(true);
    setFormError(null);
    setAptSearch('');
    setEditingOffer(createEmptyOffer());
  };

  const handleOpenEdit = (offer: ManagedOffer) => {
    setIsNewOffer(false);
    setFormError(null);
    setAptSearch('');
    setEditingOffer({
      ...offer,
      categories: [...offer.categories],
      apartmentIds: [...offer.apartmentIds],
    });
  };

  const handleCopyCode = async (offer: ManagedOffer) => {
    if (!offer.code) return;
    let ok = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(offer.code);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) ok = copyTextFallback(offer.code);
    if (ok) {
      setCopiedId(offer.id);
      showToast(isAr ? `تم نسخ الكود: ${offer.code}` : `Copied code: ${offer.code}`);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === offer.id ? null : curr));
      }, 1800);
    }
  };

  const handleSaveForm = (e: FormEvent) => {
    e.preventDefault();
    if (!editingOffer) return;

    const cleanCode = editingOffer.code.trim().toUpperCase().replace(/\s+/g, '');
    if (editingOffer.kind === 'coupon' && cleanCode.length < 3) {
      setFormError(
        isAr
          ? 'يرجى إدخال كود خصم من 3 أحرف أو أرقام على الأقل.'
          : 'Please enter a code with at least 3 characters.'
      );
      return;
    }

    if (editingOffer.kind === 'coupon') {
      const duplicate = offers.find(
        (o) =>
          o.id !== editingOffer.id &&
          o.kind === 'coupon' &&
          o.code.toUpperCase() === cleanCode
      );
      if (duplicate) {
        setFormError(
          isAr
            ? 'هذا الكود موجود مسبقاً، يرجى اختيار كود مختلف.'
            : 'This code already exists. Please use a different code.'
        );
        return;
      }
    }

    if (!editingOffer.titleAr.trim() && !editingOffer.titleEn.trim()) {
      setFormError(
        isAr
          ? 'يرجى إدخال عنوان العرض أو الخصم.'
          : 'Please enter an offer title.'
      );
      return;
    }

    const val = Number(editingOffer.discountValue);
    if (!Number.isFinite(val) || val <= 0) {
      setFormError(
        isAr
          ? 'يرجى إدخال قيمة خصم أكبر من صفر.'
          : 'Please enter a discount value greater than zero.'
      );
      return;
    }

    if (editingOffer.discountType === 'percent' && val > 100) {
      setFormError(
        isAr
          ? 'نسبة الخصم لا يمكن أن تتجاوز 100%.'
          : 'Percentage discount cannot exceed 100%.'
      );
      return;
    }

    if (editingOffer.scope === 'categories' && editingOffer.categories.length === 0) {
      setFormError(
        isAr
          ? 'يرجى اختيار فئة شقق واحدة على الأقل.'
          : 'Please select at least one apartment category.'
      );
      return;
    }

    if (editingOffer.scope === 'apartments' && editingOffer.apartmentIds.length === 0) {
      setFormError(
        isAr
          ? 'يرجى اختيار شقة واحدة على الأقل من القائمة.'
          : 'Please select at least one apartment from the list.'
      );
      return;
    }

    if (
      editingOffer.validFrom &&
      editingOffer.validTo &&
      editingOffer.validTo < editingOffer.validFrom
    ) {
      setFormError(
        isAr
          ? 'تاريخ الانتهاء يجب أن يكون بعد أو يساوي تاريخ البدء.'
          : 'End date must be on or after the start date.'
      );
      return;
    }

    const normalized: ManagedOffer = {
      ...editingOffer,
      code: editingOffer.kind === 'coupon' ? cleanCode : '',
      titleAr: editingOffer.titleAr.trim() || editingOffer.titleEn.trim(),
      titleEn: editingOffer.titleEn.trim() || editingOffer.titleAr.trim(),
      discountValue: Math.round(val),
      minNights: Math.max(1, Math.round(Number(editingOffer.minNights) || 1)),
      limit: Math.max(0, Math.round(Number(editingOffer.limit) || 0)),
    };

    saveOffer(normalized);
    setEditingOffer(null);
    setFormError(null);
    showToast(
      isNewOffer
        ? isAr
          ? 'تمت إضافة العرض وتفعيله بنجاح.'
          : 'Offer added successfully.'
        : isAr
          ? 'تم حفظ تعديلات العرض بنجاح.'
          : 'Offer updated successfully.'
    );
  };

  const toggleCategory = (cat: OfferTargetCategory) => {
    if (!editingOffer) return;
    const exists = editingOffer.categories.includes(cat);
    const next = exists
      ? editingOffer.categories.filter((c) => c !== cat)
      : [...editingOffer.categories, cat];
    setEditingOffer({ ...editingOffer, categories: next });
  };

  const toggleApartmentId = (aptId: string) => {
    if (!editingOffer) return;
    const exists = editingOffer.apartmentIds.includes(aptId);
    const next = exists
      ? editingOffer.apartmentIds.filter((id) => id !== aptId)
      : [...editingOffer.apartmentIds, aptId];
    setEditingOffer({ ...editingOffer, apartmentIds: next });
  };

  const filterTabs: { id: OfferFilterId; label: string; count: number }[] = [
    { id: 'all', label: isAr ? 'الكل' : 'All', count: filterCounts.all },
    { id: 'coupon', label: isAr ? 'أكواد خصم' : 'Codes', count: filterCounts.coupon },
    { id: 'offer', label: isAr ? 'عروض تلقائية' : 'Auto Offers', count: filterCounts.offer },
    { id: 'active', label: isAr ? 'مفعّل' : 'Active', count: filterCounts.active },
    { id: 'paused', label: isAr ? 'متوقف' : 'Paused', count: filterCounts.paused },
  ];

  const PrevIcon = isAr ? ChevronRight : ChevronLeft;
  const NextIcon = isAr ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Live Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[140] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full border-2 border-[#8F6309] bg-[#FBF3DC] px-4 py-2 text-[12.5px] font-bold text-[#5C4005] shadow-[0_12px_28px_-10px_rgba(35,36,39,0.28)]"
        >
          <Check className="h-4 w-4 shrink-0 text-[#8F6309]" strokeWidth={2.5} />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* KPI Strip — Compact 2-up on mobile, 4-up on desktop */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {[
          {
            label: isAr ? 'إجمالي العروض والأكواد' : 'Total Offers & Codes',
            value: stats.total,
            sub: isAr ? 'متاحة للإدارة' : 'Managed promotions',
            icon: Tag,
          },
          {
            label: isAr ? 'مفعّلة الآن' : 'Active Now',
            value: stats.activeCount,
            sub: isAr ? 'جاهزة للتطبيق بالحجز' : 'Live at checkout',
            icon: Power,
          },
          {
            label: isAr ? 'إجمالي الاستخدامات' : 'Total Redemptions',
            value: stats.totalUsed,
            sub: isAr ? 'حجوزات استفادت منها' : 'Applied bookings',
            icon: BadgePercent,
          },
          {
            label: isAr ? 'تلقائية / مخصصة' : 'Auto & Targeted',
            value: stats.targetedOrAuto,
            sub: isAr ? 'مرتبطة بفئات أو شقق' : 'Scoped offers',
            icon: Layers,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="min-w-0 rounded-2xl border-2 border-[#C6C0B4] bg-white p-3.5 sm:p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-[11px] font-bold text-[#5D5E64] sm:text-[12px]">
                  {kpi.label}
                </p>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#D4CEC2] bg-[#FAF9F6] text-[#8F6309]">
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
              </div>
              <p className="mt-2 text-[22px] font-extrabold leading-none text-[#232427] tabular-nums sm:text-[26px]">
                {kpi.value}
              </p>
              <p className="mt-1 truncate text-[10.5px] font-semibold text-[#8F6309] sm:text-[11.5px]">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Container */}
      <div className="rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-3.5 sm:rounded-3xl sm:p-6">
        {/* Header Row */}
        <div className="flex flex-col gap-3 border-b-2 border-[#E4DFD4] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11.5px] font-bold text-[#8F6309]">
              {isAr ? 'العروض الترويجية' : 'Promotions'}
            </p>
            <h3 className="mt-0.5 text-[18px] font-extrabold text-[#232427] sm:text-[22px]">
              {isAr ? 'إدارة العروض وأكواد الخصم' : 'Offers & Discount Codes'}
            </h3>
            <p className="mt-1 text-[12px] font-medium text-[#5D5E64]">
              {isAr
                ? 'أضف أكواد خصم أو عروضاً تلقائية واربطها بجميع الشقق أو بفئات وشقق محددة مع تطبيق فوري في صفحة الحجز.'
                : 'Create discount codes or automatic offers scoped to all suites, categories, or specific apartments with live checkout calculation.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#C6C0B4] bg-white px-3.5 py-2 text-[12px] font-bold text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>{isAr ? 'استعادة الافتراضي' : 'Reset'}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-2 text-[12.5px] font-extrabold text-[#1B1B1D] shadow-[0_8px_18px_-10px_rgba(166,114,10,0.45)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span>{isAr ? 'إضافة عرض أو كود جديد' : 'Add Offer or Code'}</span>
            </button>
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#64656B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr ? 'ابحث بالكود أو باسم العرض...' : 'Search by code or offer title...'
              }
              className="h-10 w-full rounded-full border-2 border-[#C6C0B4] bg-white ps-10 pe-9 text-[13px] font-semibold text-[#232427] placeholder:text-[#787980] focus:border-[#8F6309] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 end-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#5D5E64] hover:text-[#232427]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filter Tabs + Horizontal Gold Scroll Indicator Bar */}
          <div>
            <div
              ref={tabsTrackRef}
              onScroll={updateScrollState}
              className="flex items-center gap-2 overflow-x-auto pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filterTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
                      active
                        ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                        : 'border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309] hover:text-[#8F6309]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10.5px] font-extrabold tabular-nums ${
                        active ? 'bg-[#1B1B1D]/15 text-[#1B1B1D]' : 'bg-[#EFECE4] text-[#5D5E64]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {scrollState.canScroll && (
              <div className="mt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => nudgeTabs('prev')}
                  aria-label={isAr ? 'تمرير الفلاتر لليمين' : 'Scroll filters back'}
                  className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309] hover:text-[#8F6309]"
                >
                  <PrevIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
                <div className="relative h-1.5 flex-1 overflow-hidden rounded-full border border-[#D4CEC2] bg-[#ECE7DC]">
                  <div
                    className="absolute top-0 h-full rounded-full bg-[linear-gradient(90deg,#A27008_0%,#C89119_55%,#E6BF5A_100%)] transition-all duration-150"
                    style={{
                      width: `${Math.round(scrollState.thumbRatio * 100)}%`,
                      insetInlineStart: `${Math.round(
                        scrollState.progress * (100 - scrollState.thumbRatio * 100)
                      )}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => nudgeTabs('next')}
                  aria-label={isAr ? 'تمرير الفلاتر لليسار' : 'Scroll filters forward'}
                  className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309] hover:text-[#8F6309]"
                >
                  <NextIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* COMPACT 2-UP MINIMUM CARDS GRID (NO DATA REMOVED) */}
        {filteredOffers.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {filteredOffers.map((o) => {
              const pctUsed =
                o.limit > 0 ? Math.min(100, Math.round((o.used / o.limit) * 100)) : 0;
              const isCopied = copiedId === o.id;
              return (
                <article
                  key={o.id}
                  className={`flex min-w-0 flex-col justify-between rounded-2xl border-2 bg-white p-2.5 transition-all duration-150 sm:p-4 ${
                    o.active
                      ? 'border-[#C6C0B4] hover:border-[#8F6309] hover:shadow-[0_12px_26px_-18px_rgba(35,36,39,0.28)]'
                      : 'border-[#D8D3C8] bg-[#FAF9F6]/70 opacity-90'
                  }`}
                >
                  <div className="min-w-0">
                    {/* Top Row: Code/Auto Tag + Active Toggle */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        dir={o.kind === 'coupon' ? 'ltr' : undefined}
                        className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold sm:px-2.5 sm:text-[11px] ${
                          o.kind === 'coupon'
                            ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                            : 'border-[#414145] bg-[#414145] text-[#EBC35F]'
                        }`}
                      >
                        {o.kind === 'coupon' ? (
                          <Tag className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                        ) : (
                          <BadgePercent className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                        )}
                        <span className="truncate">
                          {o.kind === 'coupon' ? o.code : isAr ? 'عرض تلقائي' : 'Auto'}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          toggleOfferActive(o.id);
                          showToast(
                            o.active
                              ? isAr
                                ? 'تم إيقاف العرض مؤقتاً.'
                                : 'Offer paused.'
                              : isAr
                                ? 'تم تفعيل العرض بنجاح.'
                                : 'Offer activated.'
                          );
                        }}
                        title={isAr ? 'تبديل حالة التفعيل' : 'Toggle active status'}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-bold transition-colors sm:text-[10.5px] ${
                          o.active
                            ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528] hover:bg-[#DCF0E2]'
                            : 'border-[#C6C0B4] bg-[#F4F2ED] text-[#5D5E64] hover:border-[#8F6309]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            o.active ? 'bg-[#1F8A3D]' : 'bg-[#8B8C92]'
                          }`}
                        />
                        {o.active ? (isAr ? 'مفعّل' : 'Active') : isAr ? 'متوقف' : 'Paused'}
                      </button>
                    </div>

                    {/* Title */}
                    <h4 className="mt-2.5 line-clamp-2 min-w-0 break-words text-[12.5px] font-bold leading-snug text-[#232427] sm:mt-3 sm:text-[14.5px]">
                      {isAr ? o.titleAr : o.titleEn}
                    </h4>

                    {/* Discount Value */}
                    <p className="mt-1 text-[19px] font-extrabold leading-tight text-[#8F6309] tabular-nums sm:text-[24px]">
                      {formatOfferDiscount(o, isAr)}
                    </p>

                    {/* Meta Info (Scope, Dates, Min Nights, Placements) — All Preserved */}
                    <div className="mt-2 space-y-1 border-t border-[#ECE7DC] pt-2 text-[10px] font-semibold text-[#5D5E64] sm:text-[11.5px]">
                      <div className="flex items-start gap-1">
                        <Building2 className="mt-0.5 h-3 w-3 shrink-0 text-[#8F6309]" />
                        <span className="min-w-0 break-words">{getScopeSummary(o)}</span>
                      </div>

                      <div className="flex items-start gap-1">
                        <Calendar className="mt-0.5 h-3 w-3 shrink-0 text-[#8F6309]" />
                        <span className="min-w-0 break-words tabular-nums">
                          {isAr ? `صالح حتى: ${o.validTo || 'مفتوح'}` : `Until: ${o.validTo || 'Open'}`}
                          {o.minNights > 1
                            ? isAr
                              ? ` · ${o.minNights}+ ليالٍ`
                              : ` · ${o.minNights}+ nights`
                            : ''}
                        </span>
                      </div>

                      {/* Placement Flags */}
                      <div className="flex flex-wrap items-center gap-1 pt-0.5">
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[9px] font-bold sm:text-[10px] ${
                            o.applyInBooking
                              ? 'border-[#D4C396] bg-[#FBF3DC] text-[#5C4005]'
                              : 'border-[#E0DBD0] bg-[#FAF9F6] text-[#8B8C92]'
                          }`}
                        >
                          {o.applyInBooking ? (
                            <Check className="h-2.5 w-2.5" />
                          ) : (
                            <X className="h-2.5 w-2.5" />
                          )}
                          {isAr ? 'الحجز' : 'Checkout'}
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[9px] font-bold sm:text-[10px] ${
                            o.showBadgeOnCards
                              ? 'border-[#D4C396] bg-[#FBF3DC] text-[#5C4005]'
                              : 'border-[#E0DBD0] bg-[#FAF9F6] text-[#8B8C92]'
                          }`}
                        >
                          {o.showBadgeOnCards ? (
                            <Eye className="h-2.5 w-2.5" />
                          ) : (
                            <EyeOff className="h-2.5 w-2.5" />
                          )}
                          {isAr ? 'البطاقات' : 'Cards'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Progress + Actions */}
                  <div className="mt-2.5 border-t border-[#ECE7DC] pt-2">
                    <div className="h-[7px] w-full overflow-hidden rounded-full border border-[#D4CEC2] bg-[#ECE7DC] sm:h-[8px]">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,#A27008_0%,#C89119_55%,#E6BF5A_100%)] transition-all duration-300"
                        style={{ width: `${o.limit > 0 ? pctUsed : 12}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[9.5px] font-bold text-[#4E4F54] tabular-nums sm:text-[11px]">
                      {o.limit > 0
                        ? isAr
                          ? `الاستخدام: ${o.used} / ${o.limit}`
                          : `Used: ${o.used} / ${o.limit}`
                        : isAr
                          ? `الاستخدام: ${o.used} / مفتوح`
                          : `Used: ${o.used} / Unlimited`}
                    </p>

                    {/* Compact Action Buttons */}
                    <div className="mt-2 flex items-center gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(o)}
                        className="inline-flex min-h-[30px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#3A3B3F] bg-white px-2 text-[10px] font-bold text-[#232427] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] sm:min-h-[32px] sm:text-[11.5px]"
                      >
                        <Pencil className="h-3 w-3 shrink-0" />
                        <span>{isAr ? 'تعديل' : 'Edit'}</span>
                      </button>

                      {o.kind === 'coupon' && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(o)}
                          aria-label={isAr ? `نسخ الكود ${o.code}` : `Copy ${o.code}`}
                          title={isAr ? 'نسخ الكود' : 'Copy code'}
                          className="inline-flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C6C0B4] bg-[#FAF9F6] text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] sm:h-[32px] sm:w-[32px]"
                        >
                          {isCopied ? (
                            <Check className="h-3 w-3 text-[#165528]" strokeWidth={2.5} />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setConfirmDelete(o)}
                        aria-label={isAr ? 'حذف العرض' : 'Delete offer'}
                        title={isAr ? 'حذف' : 'Delete'}
                        className="inline-flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5C6C6] bg-[#FDF4F4] text-[#9E2A2B] transition-colors hover:border-[#9E2A2B] hover:bg-[#F9E3E3] sm:h-[32px] sm:w-[32px]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C6C0B4] bg-white px-4 py-10 text-center">
            <Tag className="h-8 w-8 text-[#8F6309]" strokeWidth={1.7} />
            <p className="mt-2.5 text-[15px] font-bold text-[#232427]">
              {isAr ? 'لا توجد عروض مطابقة للبحث' : 'No matching offers found'}
            </p>
            <p className="mt-1 text-[12.5px] text-[#5D5E64]">
              {isAr
                ? 'جرّب تغيير الفلتر أو أضف عرضاً أو كود خصم جديد.'
                : 'Try adjusting your filters or create a new offer or code.'}
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-2 text-[12.5px] font-extrabold text-[#1B1B1D]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span>{isAr ? 'إضافة عرض جديد' : 'Add Offer'}</span>
            </button>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {editingOffer && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingOffer(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            dir={isAr ? 'rtl' : 'ltr'}
            className="flex max-h-[92dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-[#E4DFD4] bg-white px-4 py-3.5 sm:px-6">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#8F6309]">
                  {isNewOffer
                    ? isAr
                      ? 'إنشاء حملة جديدة'
                      : 'New Promotion'
                    : isAr
                      ? 'تعديل بيانات العرض'
                      : 'Edit Promotion'}
                </p>
                <h3 className="truncate text-[16px] font-extrabold text-[#232427] sm:text-[18px]">
                  {isNewOffer
                    ? isAr
                      ? 'إضافة عرض أو كود خصم'
                      : 'Add Offer or Discount Code'
                    : editingOffer.code || (isAr ? editingOffer.titleAr : editingOffer.titleEn)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingOffer(null)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] text-[#3A3B3F] hover:border-[#8F6309] hover:text-[#8F6309]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form
              onSubmit={handleSaveForm}
              className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5"
            >
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border-2 border-[#D98A8A] bg-[#FDF2F2] p-3 text-[12.5px] font-bold text-[#8A1C1C]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Offer Kind Switcher */}
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-[#3A3B3F]">
                  {isAr ? 'نوع الخصم' : 'Promotion Type'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'coupon',
                        label: isAr ? 'كود خصم (يدخله الضيف)' : 'Discount Code',
                        icon: Tag,
                      },
                      {
                        id: 'offer',
                        label: isAr ? 'عرض تلقائي بالموقع' : 'Automatic Offer',
                        icon: BadgePercent,
                      },
                    ] as { id: OfferKind; label: string; icon: typeof Tag }[]
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = editingOffer.kind === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setEditingOffer({
                            ...editingOffer,
                            kind: opt.id,
                            code:
                              opt.id === 'coupon' && !editingOffer.code
                                ? generateRandomCode()
                                : editingOffer.code,
                          })
                        }
                        className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 px-3 text-[12px] font-bold transition-colors sm:text-[13px] ${
                          active
                            ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                            : 'border-[#C6C0B4] bg-white text-[#4E4F54] hover:border-[#8F6309]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Coupon Code Input */}
              {editingOffer.kind === 'coupon' && (
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-[#3A3B3F]">
                    {isAr ? 'كود الخصم' : 'Discount Code'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={editingOffer.code}
                      onChange={(e) =>
                        setEditingOffer({
                          ...editingOffer,
                          code: e.target.value.toUpperCase().replace(/\s+/g, ''),
                        })
                      }
                      placeholder="BRAM20"
                      className="h-10 flex-1 rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 text-[14px] font-extrabold tracking-wider text-[#232427] uppercase focus:border-[#8F6309] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingOffer({ ...editingOffer, code: generateRandomCode() })
                      }
                      className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#C6C0B4] bg-white px-3 text-[12px] font-bold text-[#3A3B3F] hover:border-[#8F6309] hover:text-[#8F6309]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{isAr ? 'توليد عشوائي' : 'Generate'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Titles AR / EN */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-[#3A3B3F]">
                    {isAr ? 'عنوان العرض (عربي)' : 'Title (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={editingOffer.titleAr}
                    onChange={(e) =>
                      setEditingOffer({ ...editingOffer, titleAr: e.target.value })
                    }
                    placeholder="خصم نهاية الأسبوع للشقق العائلية"
                    className="h-10 w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-[#3A3B3F]">
                    {isAr ? 'عنوان العرض (إنجليزي)' : 'Title (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingOffer.titleEn}
                    onChange={(e) =>
                      setEditingOffer({ ...editingOffer, titleEn: e.target.value })
                    }
                    placeholder="Weekend Family Suite Offer"
                    className="h-10 w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                  />
                </div>
              </div>

              {/* Discount Type & Value */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-[#3A3B3F]">
                    {isAr ? 'طريقة الحساب' : 'Discount Type'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'percent', label: isAr ? 'نسبة %' : 'Percent %' },
                        { id: 'fixed', label: isAr ? 'مبلغ ر.س' : 'Fixed SAR' },
                      ] as { id: OfferDiscountType; label: string }[]
                    ).map((dt) => {
                      const active = editingOffer.discountType === dt.id;
                      return (
                        <button
                          key={dt.id}
                          type="button"
                          onClick={() =>
                            setEditingOffer({ ...editingOffer, discountType: dt.id })
                          }
                          className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border-2 text-[12.5px] font-bold ${
                            active
                              ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                              : 'border-[#C6C0B4] bg-white text-[#4E4F54]'
                          }`}
                        >
                          {dt.id === 'percent' && <Percent className="h-3.5 w-3.5" />}
                          <span>{dt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-[#3A3B3F]">
                    {editingOffer.discountType === 'percent'
                      ? isAr
                        ? 'قيمة النسبة (%)'
                        : 'Percentage (%)'
                      : isAr
                        ? 'قيمة الخصم (ر.س)'
                        : 'Amount (SAR)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={editingOffer.discountType === 'percent' ? 100 : 50000}
                    value={editingOffer.discountValue}
                    onChange={(e) =>
                      setEditingOffer({
                        ...editingOffer,
                        discountValue: Number(e.target.value),
                      })
                    }
                    className="h-10 w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 text-[14px] font-extrabold text-[#232427] tabular-nums focus:border-[#8F6309] focus:outline-none"
                  />
                </div>
              </div>

              {/* Target Scope — "أماكن محددة" */}
              <div className="rounded-2xl border-2 border-[#D4CEC2] bg-white p-3.5">
                <p className="text-[12.5px] font-extrabold text-[#232427]">
                  {isAr ? 'نطاق التطبيق (أين يُطبّق هذا العرض؟)' : 'Target Scope'}
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:gap-2">
                  {(
                    [
                      { id: 'all', label: isAr ? 'جميع الشقق' : 'All Suites' },
                      { id: 'categories', label: isAr ? 'فئات محددة' : 'Categories' },
                      { id: 'apartments', label: isAr ? 'شقق محددة' : 'Specific Suites' },
                    ] as { id: OfferScope; label: string }[]
                  ).map((sc) => {
                    const active = editingOffer.scope === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setEditingOffer({ ...editingOffer, scope: sc.id })}
                        className={`min-h-[38px] cursor-pointer rounded-xl border-2 px-2 text-[11px] font-bold transition-colors sm:text-[12px] ${
                          active
                            ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                            : 'border-[#C6C0B4] bg-[#FAF9F6] text-[#4E4F54] hover:border-[#8F6309]'
                        }`}
                      >
                        {sc.label}
                      </button>
                    );
                  })}
                </div>

                {editingOffer.scope === 'categories' && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {CATEGORY_OPTIONS.map((cat) => {
                      const checked = editingOffer.categories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-[12px] font-bold transition-colors cursor-pointer ${
                            checked
                              ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                              : 'border-[#D4CEC2] bg-[#FAF9F6] text-[#4E4F54]'
                          }`}
                        >
                          <span>{isAr ? cat.labelAr : cat.labelEn}</span>
                          {checked && <Check className="h-3.5 w-3.5 text-[#8F6309]" strokeWidth={2.8} />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {editingOffer.scope === 'apartments' && (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="relative min-w-[160px] flex-1">
                        <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64656B]" />
                        <input
                          type="search"
                          value={aptSearch}
                          onChange={(e) => setAptSearch(e.target.value)}
                          placeholder={
                            isAr ? 'ابحث برقم الشقة أو الفئة...' : 'Search unit # or category...'
                          }
                          className="h-9 w-full rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] ps-8 pe-3 text-[12px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <span className="text-[#8F6309] tabular-nums">
                          {isAr
                            ? `المحدد: ${editingOffer.apartmentIds.length}`
                            : `Selected: ${editingOffer.apartmentIds.length}`}
                        </span>
                        {editingOffer.apartmentIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingOffer({ ...editingOffer, apartmentIds: [] })
                            }
                            className="cursor-pointer text-[#9E2A2B] underline"
                          >
                            {isAr ? 'مسح' : 'Clear'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid max-h-[170px] grid-cols-3 gap-1.5 overflow-y-auto rounded-xl border border-[#E4DFD4] bg-[#FAF9F6] p-2 sm:grid-cols-4">
                      {filteredApartments.map((apt) => {
                        const selected = editingOffer.apartmentIds.includes(apt.id);
                        return (
                          <button
                            key={apt.id}
                            type="button"
                            onClick={() => toggleApartmentId(apt.id)}
                            className={`flex cursor-pointer flex-col items-center rounded-lg border px-2 py-1.5 text-center transition-colors ${
                              selected
                                ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                                : 'border-[#D4CEC2] bg-white text-[#3A3B3F] hover:border-[#8F6309]'
                            }`}
                          >
                            <span className="text-[12px] font-extrabold tabular-nums">
                              #{apt.number}
                            </span>
                            <span className="truncate w-full text-[9.5px] font-semibold opacity-80">
                              {apt.categoryLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Placement Options */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setEditingOffer({
                      ...editingOffer,
                      applyInBooking: !editingOffer.applyInBooking,
                    })
                  }
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-start text-[12px] font-bold transition-colors ${
                    editingOffer.applyInBooking
                      ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                      : 'border-[#C6C0B4] bg-white text-[#5D5E64]'
                  }`}
                >
                  <span>
                    {isAr ? 'تطبيق الخصم في صفحة الحجز' : 'Apply in checkout page'}
                  </span>
                  <Check
                    className={`h-4 w-4 shrink-0 ${
                      editingOffer.applyInBooking ? 'text-[#8F6309]' : 'text-[#C6C0B4]'
                    }`}
                    strokeWidth={2.8}
                  />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setEditingOffer({
                      ...editingOffer,
                      showBadgeOnCards: !editingOffer.showBadgeOnCards,
                    })
                  }
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-start text-[12px] font-bold transition-colors ${
                    editingOffer.showBadgeOnCards
                      ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005]'
                      : 'border-[#C6C0B4] bg-white text-[#5D5E64]'
                  }`}
                >
                  <span>
                    {isAr ? 'إظهار شارة على بطاقات الشقق' : 'Show tag on suite cards'}
                  </span>
                  <Check
                    className={`h-4 w-4 shrink-0 ${
                      editingOffer.showBadgeOnCards ? 'text-[#8F6309]' : 'text-[#C6C0B4]'
                    }`}
                    strokeWidth={2.8}
                  />
                </button>
              </div>

              {/* Dates & Limits */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11.5px] font-bold text-[#3A3B3F]">
                    {isAr ? 'تاريخ البدء' : 'Valid From'}
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    value={editingOffer.validFrom}
                    onChange={(e) =>
                      setEditingOffer({ ...editingOffer, validFrom: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-2.5 text-[12px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-bold text-[#3A3B3F]">
                    {isAr ? 'تاريخ الانتهاء' : 'Valid To'}
                  </label>
                  <input
                    type="date"
                    dir="ltr"
                    value={editingOffer.validTo}
                    onChange={(e) =>
                      setEditingOffer({ ...editingOffer, validTo: e.target.value })
                    }
                    className="h-10 w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-2.5 text-[12px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-bold text-[#3A3B3F]">
                    {isAr ? 'أقل ليالٍ' : 'Min Nights'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={editingOffer.minNights}
                    onChange={(e) =>
                      setEditingOffer({
                        ...editingOffer,
                        minNights: Number(e.target.value),
                      })
                    }
                    className="h-10 w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3 text-[13px] font-bold text-[#232427] tabular-nums focus:border-[#8F6309] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-bold text-[#3A3B3F]">
                    {isAr ? 'الحد (0=مفتوح)' : 'Limit (0=∞)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={editingOffer.limit}
                    onChange={(e) =>
                      setEditingOffer({ ...editingOffer, limit: Number(e.target.value) })
                    }
                    className="h-10 w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3 text-[13px] font-bold text-[#232427] tabular-nums focus:border-[#8F6309] focus:outline-none"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between rounded-xl border-2 border-[#D4CEC2] bg-white px-4 py-2.5">
                <span className="text-[12.5px] font-bold text-[#232427]">
                  {isAr ? 'حالة التفعيل المباشر' : 'Active Status'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingOffer({ ...editingOffer, active: !editingOffer.active })
                  }
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 py-1 text-[12px] font-bold transition-colors ${
                    editingOffer.active
                      ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                      : 'border-[#C6C0B4] bg-[#F4F2ED] text-[#5D5E64]'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>
                    {editingOffer.active
                      ? isAr
                        ? 'مفعّل'
                        : 'Active'
                      : isAr
                        ? 'متوقف'
                        : 'Paused'}
                  </span>
                </button>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t-2 border-[#E4DFD4] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingOffer(null)}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white px-5 text-[13px] font-bold text-[#3A3B3F] hover:border-[#3A3B3F]"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-6 text-[13px] font-extrabold text-[#1B1B1D] shadow-[0_8px_18px_-10px_rgba(166,114,10,0.45)]"
                >
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                  <span>{isNewOffer ? (isAr ? 'حفظ وتفعيل العرض' : 'Create Offer') : isAr ? 'حفظ التعديلات' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDelete(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            dir={isAr ? 'rtl' : 'ltr'}
            className="w-full max-w-[400px] rounded-3xl border-2 border-[#C6C0B4] bg-white p-5 text-center shadow-2xl sm:p-6"
          >
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#E5C6C6] bg-[#FDF4F4] text-[#9E2A2B]">
              <Trash2 className="h-5 w-5" />
            </span>
            <h4 className="mt-3 text-[17px] font-extrabold text-[#232427]">
              {isAr ? 'تأكيد حذف العرض' : 'Confirm Deletion'}
            </h4>
            <p className="mt-1.5 text-[13px] font-medium text-[#5D5E64]">
              {isAr
                ? `هل أنت متأكد من حذف "${confirmDelete.code || confirmDelete.titleAr}" نهائياً؟`
                : `Are you sure you want to delete "${confirmDelete.code || confirmDelete.titleEn}"?`}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 text-[13px] font-bold text-[#3A3B3F]"
              >
                {isAr ? 'تراجع' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteOffer(confirmDelete.id);
                  setConfirmDelete(null);
                  showToast(isAr ? 'تم حذف العرض بنجاح.' : 'Offer deleted.');
                }}
                className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center rounded-full border-2 border-[#8A1C1C] bg-[#9E2A2B] px-4 text-[13px] font-bold text-white hover:bg-[#822122]"
              >
                {isAr ? 'نعم، احذف' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM RESET MODAL */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmResetOpen(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            dir={isAr ? 'rtl' : 'ltr'}
            className="w-full max-w-[400px] rounded-3xl border-2 border-[#C6C0B4] bg-white p-5 text-center shadow-2xl sm:p-6"
          >
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#D4C396] bg-[#FBF3DC] text-[#8F6309]">
              <RotateCcw className="h-5 w-5" />
            </span>
            <h4 className="mt-3 text-[17px] font-extrabold text-[#232427]">
              {isAr ? 'استعادة العروض الافتراضية' : 'Reset Default Offers'}
            </h4>
            <p className="mt-1.5 text-[13px] font-medium text-[#5D5E64]">
              {isAr
                ? 'هل أنت متأكد؟ سيتم استعادة الأكواد الافتراضية وإلغاء العروض المضافة يدوياً.'
                : 'Are you sure? This will restore default codes and remove custom offers.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 text-[13px] font-bold text-[#3A3B3F]"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetOffers();
                  setConfirmResetOpen(false);
                  showToast(
                    isAr ? 'تمت استعادة العروض الافتراضية.' : 'Default offers restored.'
                  );
                }}
                className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 text-[13px] font-extrabold text-[#1B1B1D]"
              >
                {isAr ? 'تأكيد الاستعادة' : 'Confirm Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
