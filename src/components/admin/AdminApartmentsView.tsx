import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Layers,
  Percent,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { AdminLang } from '../../data/adminMockData';
import {
  CATEGORY_BADGE_TONES,
  useApartments,
  type BulkAdjustOptions,
  type ManagedApartment,
} from '../../context/ApartmentsContext';
import { BramDropdownSelect } from './AdminReservationModals';
import {
  BulkPriceModal,
  ConfirmApartmentModal,
  EditApartmentModal,
} from './AdminApartmentModals';
import { AdminCategoriesModal } from './AdminCategoriesModal';

interface AdminApartmentsViewProps {
  lang: AdminLang;
}

const OUTER_BOX =
  'rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-3.5 sm:rounded-3xl sm:p-6';
const GOLD_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-1 text-[12.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]';

export function AdminApartmentsView({ lang }: AdminApartmentsViewProps) {
  const isAr = lang === 'ar';
  const {
    apartments,
    categories,
    saveApartment,
    deleteApartment,
    bulkAdjustPrices,
    resetApartments,
  } = useApartments();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState(24);
  const [toast, setToast] = useState<string | null>(null);

  // Modal states
  const [editModal, setEditModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    apartment: ManagedApartment | null;
  }>({ open: false, mode: 'create', apartment: null });
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ManagedApartment | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }

  const existingNumbers = useMemo(() => apartments.map((a) => a.number), [apartments]);
  const suggestedNumber = useMemo(
    () => (apartments.length > 0 ? Math.max(...apartments.map((a) => a.number)) + 1 : 1),
    [apartments]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apartments.filter((apt) => {
      if (categoryFilter !== 'all' && apt.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        String(apt.number).includes(q) ||
        apt.ar.name.toLowerCase().includes(q) ||
        apt.en.name.toLowerCase().includes(q)
      );
    });
  }, [apartments, categoryFilter, searchQuery]);

  const visibleItems = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  function handleSave(saved: ManagedApartment) {
    const isNew = editModal.mode === 'create';
    saveApartment(saved);
    showToast(
      isNew
        ? isAr
          ? `تمت إضافة ${saved.ar.name} وحفظ صورها بنجاح`
          : `Added ${saved.en.name} successfully`
        : isAr
          ? `تم حفظ تعديلات وصور ${saved.ar.name} وتحديث الموقع`
          : `Saved changes for ${saved.en.name}`
    );
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const label = isAr ? deleteTarget.ar.name : deleteTarget.en.name;
    deleteApartment(deleteTarget.id);
    setDeleteTarget(null);
    showToast(isAr ? `تم حذف ${label} من القائمة` : `Deleted ${label}`);
  }

  function handleBulkApply(options: BulkAdjustOptions) {
    const count = bulkAdjustPrices(options);
    showToast(
      isAr
        ? `تم تحديث أسعار ${count} شقة بنجاح`
        : `Updated nightly rates for ${count} apartments`
    );
  }

  function handleConfirmReset() {
    resetApartments();
    setResetConfirmOpen(false);
    setCategoryFilter('all');
    setSearchQuery('');
    setVisibleCount(24);
    showToast(
      isAr ? 'تمت استعادة قائمة الشقق الافتراضية (77 شقة)' : 'Restored default 77 apartments'
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Live Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[230] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full border-2 border-[#79BE8C] bg-[#EBF7EE] px-4 py-2 text-[12.5px] font-bold text-[#165528] shadow-[0_14px_30px_-12px_rgba(35,36,39,0.28)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="leading-snug">{toast}</span>
        </div>
      )}

      <div className={OUTER_BOX}>
        {/* Clean Minimal Header + Pro Actions */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[19px] font-extrabold text-[#232427] sm:text-[22px]">
                {isAr ? 'إدارة الشقق' : 'Apartments'}
              </h2>
              <span className="inline-flex items-center rounded-full border border-[#C89119] bg-[#FBF3DC] px-2.5 py-0.5 text-[11.5px] font-extrabold text-[#6B4A06] tabular-nums">
                {isAr ? `${apartments.length} شقة` : `${apartments.length} apartments`}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] font-medium text-[#5D5E64]">
              {isAr
                ? 'اضغط «تعديل البيانات» على أي شقة لتعديل معلوماتها وصورها، أو أدر الفئات مباشرة.'
                : 'Tap Edit Data on any apartment to update details and photos, or manage categories directly.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              onClick={() => setCategoriesOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#7BA3C9] bg-[#EEF5FB] px-3.5 text-[12px] font-bold text-[#1E4B73] transition-colors hover:bg-[#DFECF7]"
            >
              <Layers className="h-3.5 w-3.5" strokeWidth={2.4} />
              <span>{isAr ? `إدارة الفئات (${categories.length})` : `Categories (${categories.length})`}</span>
            </button>

            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-3.5 text-[12px] font-bold text-[#6B4A06] transition-colors hover:bg-[#F5E4B2]"
            >
              <Percent className="h-3.5 w-3.5" strokeWidth={2.4} />
              <span>{isAr ? 'الأسعار الجماعية' : 'Bulk Prices'}</span>
            </button>

            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#C6C0B4] bg-white px-3.5 text-[12px] font-bold text-[#4E4F54] transition-colors hover:border-[#8F6309] hover:text-[#8F6309]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.3} />
              <span>{isAr ? 'الافتراضي' : 'Reset'}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditModal({ open: true, mode: 'create', apartment: null })}
              className={GOLD_BTN}
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} />
              <span>{isAr ? 'إضافة شقة' : 'Add Apartment'}</span>
            </button>
          </div>
        </div>

        {/* Simple Search + Dynamic Category Filter */}
        <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_210px]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5E64]"
              strokeWidth={2.2}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(24);
              }}
              placeholder={
                isAr ? 'ابحث برقم الشقة...' : 'Search by apartment number...'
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

          <BramDropdownSelect<string>
            value={categoryFilter}
            onChange={(val) => {
              setCategoryFilter(val);
              setVisibleCount(24);
            }}
            rounded="full"
            ariaLabel={isAr ? 'تصفية حسب الفئة' : 'Filter by category'}
            triggerClassName="h-[44px] border-[#C6C0B4] bg-white px-4 text-[12.5px] text-[#232427] hover:border-[#8F6309]"
            options={[
              {
                value: 'all',
                label: isAr ? 'كل الفئات' : 'All Categories',
                dotClass: 'bg-[#C89119]',
              },
              ...categories.map((c) => ({
                value: c.id,
                label: isAr ? c.ar : c.en,
                dotClass: CATEGORY_BADGE_TONES[c.tone]?.dot ?? 'bg-[#2C6BA0]',
              })),
            ]}
          />
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#C6C0B4] bg-white px-6 py-12 text-center">
            <Building2 className="h-11 w-11 text-[#C6C0B4]" strokeWidth={1.8} />
            <p className="mt-3 text-[15px] font-bold text-[#232427]">
              {isAr ? 'لا توجد شقق مطابقة' : 'No matching apartments'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
              }}
              className="mt-4 inline-flex min-h-[38px] cursor-pointer items-center rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-4 text-[12.5px] font-bold text-[#6B4A06] hover:bg-[#F5E4B2]"
            >
              {isAr ? 'إظهار جميع الشقق' : 'Show All'}
            </button>
          </div>
        ) : (
          /* Pure Minimal Cards — ONLY: Photo + Apartment Number + "Edit Data" button */
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visibleItems.map((apt) => (
              <article
                key={apt.id}
                className="group flex flex-col overflow-hidden rounded-2xl border-2 border-[#C6C0B4] bg-white transition-all duration-150 hover:border-[#8F6309] hover:shadow-[0_12px_26px_-18px_rgba(143,99,9,0.5)]"
              >
                {/* Photo Only */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE7DC]">
                  <img
                    src={apt.image}
                    alt={isAr ? apt.ar.name : apt.en.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>

                {/* Apartment Number + Edit Data Button ONLY */}
                <div className="flex flex-1 flex-col items-center justify-between gap-2.5 p-2.5 text-center sm:p-3.5">
                  <h3 className="text-[15px] font-extrabold leading-tight text-[#232427] tabular-nums sm:text-[17px]">
                    {isAr ? apt.ar.name : apt.en.name}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setEditModal({ open: true, mode: 'edit', apartment: apt })}
                    className="inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-2.5 py-1 text-[11.5px] font-extrabold text-[#6B4A06] transition-all hover:bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] hover:text-[#1B1B1D] sm:min-h-[38px] sm:text-[12.5px]"
                  >
                    <Edit3 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                    <span>{isAr ? 'تعديل البيانات' : 'Edit Data'}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load More Pagination */}
        {filtered.length > visibleItems.length && (
          <div className="mt-6 flex flex-col items-center gap-2">
            <p className="text-[12px] font-semibold text-[#5D5E64]">
              {isAr
                ? `عرض ${visibleItems.length} من أصل ${filtered.length} شقة`
                : `Showing ${visibleItems.length} of ${filtered.length} apartments`}
            </p>
            <button
              type="button"
              onClick={() => setVisibleCount((p) => p + 24)}
              className={GOLD_BTN}
            >
              <span>
                {isAr
                  ? `عرض المزيد (المتبقي ${filtered.length - visibleItems.length})`
                  : `Show More (${filtered.length - visibleItems.length} left)`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Apartment + Pro Images Modal */}
      <EditApartmentModal
        isOpen={editModal.open}
        mode={editModal.mode}
        apartment={editModal.apartment}
        existingNumbers={existingNumbers}
        suggestedNumber={suggestedNumber}
        lang={lang}
        onClose={() => setEditModal({ open: false, mode: 'create', apartment: null })}
        onSave={handleSave}
        onDeleteRequest={(apt) => setDeleteTarget(apt)}
        onOpenCategories={() => setCategoriesOpen(true)}
      />

      {/* Manage Categories Modal */}
      <AdminCategoriesModal
        isOpen={categoriesOpen}
        lang={lang}
        onClose={() => setCategoriesOpen(false)}
        onNotice={(msg) => showToast(msg)}
      />

      {/* Bulk Price Adjustment Modal */}
      <BulkPriceModal
        isOpen={bulkOpen}
        apartments={apartments}
        lang={lang}
        onClose={() => setBulkOpen(false)}
        onApply={handleBulkApply}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmApartmentModal
        open={Boolean(deleteTarget)}
        tone="danger"
        title={isAr ? 'تأكيد حذف الشقة' : 'Confirm Delete'}
        description={
          deleteTarget
            ? isAr
              ? `هل أنت متأكد من حذف "${deleteTarget.ar.name}" نهائياً من القائمة والموقع؟`
              : `Are you sure you want to remove "${deleteTarget.en.name}"?`
            : ''
        }
        confirmLabel={isAr ? 'نعم، احذفها' : 'Delete'}
        cancelLabel={isAr ? 'تراجع' : 'Cancel'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Reset Defaults Confirmation Modal */}
      <ConfirmApartmentModal
        open={resetConfirmOpen}
        tone="warn"
        title={isAr ? 'استعادة القائمة الافتراضية' : 'Restore Defaults'}
        description={
          isAr
            ? 'سيتم استرجاع جميع الشقق الافتراضية (77 شقة) بأسعارها وصورها الأصلية. هل تريد المتابعة؟'
            : 'This will restore all 77 default apartments and rates. Continue?'
        }
        confirmLabel={isAr ? 'استعادة الآن' : 'Restore'}
        cancelLabel={isAr ? 'إلغاء' : 'Cancel'}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
