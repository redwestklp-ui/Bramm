import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Edit3,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminLang } from '../../data/adminMockData';
import {
  CATEGORY_BADGE_TONES,
  DEFAULT_CATEGORIES,
  useApartments,
  type CategoryBadgeTone,
  type ManagedCategory,
} from '../../context/ApartmentsContext';
import { BramDropdownSelect } from './AdminReservationModals';

interface AdminCategoriesModalProps {
  isOpen: boolean;
  lang: AdminLang;
  onClose: () => void;
  onNotice?: (message: string) => void;
}

const LABEL_CLS = 'mb-1.5 block text-[11.5px] font-bold text-[#4E4F54]';
const INPUT_CLS =
  'h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 text-[13px] font-semibold text-[#232427] placeholder:text-[#8A8B92] focus:border-[#8F6309] focus:outline-none';
const GOLD_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-1.5 text-[12.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]';

function slugifyCategoryId(raw: string): string {
  const base = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (base.length >= 2) return `${base}-${Date.now().toString(36).slice(-4)}`;
  return `cat-${Date.now().toString(36)}`;
}

export function AdminCategoriesModal({
  isOpen,
  lang,
  onClose,
  onNotice,
}: AdminCategoriesModalProps) {
  const isAr = lang === 'ar';
  const { categories, apartments, saveCategory, deleteCategory, resetCategories } = useApartments();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [tone, setTone] = useState<CategoryBadgeTone>('gold');
  const [error, setError] = useState<string | null>(null);

  // Safe delete target with fallback reassignment
  const [deleteTarget, setDeleteTarget] = useState<ManagedCategory | null>(null);
  const [fallbackCatId, setFallbackCatId] = useState<string>('');
  const [resetOpen, setResetOpen] = useState(false);

  const countByCat = useMemo(() => {
    const map: Record<string, number> = {};
    for (const apt of apartments) {
      map[apt.category] = (map[apt.category] ?? 0) + 1;
    }
    return map;
  }, [apartments]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteTarget) setDeleteTarget(null);
        else if (resetOpen) setResetOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, deleteTarget, resetOpen, onClose]);

  if (!isOpen) return null;

  function startNew() {
    setEditingId('__new__');
    setNameAr('');
    setNameEn('');
    setTone('sky');
    setError(null);
  }

  function startEdit(cat: ManagedCategory) {
    setEditingId(cat.id);
    setNameAr(cat.ar);
    setNameEn(cat.en);
    setTone(cat.tone);
    setError(null);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const cleanAr = nameAr.trim();
    const cleanEn = nameEn.trim() || cleanAr;
    if (cleanAr.length < 2) {
      setError(isAr ? 'يرجى إدخال اسم الفئة بالعربية.' : 'Please enter the category Arabic name.');
      return;
    }
    const isDuplicate = categories.some(
      (c) => c.ar.trim() === cleanAr && c.id !== editingId
    );
    if (isDuplicate) {
      setError(isAr ? 'يوجد بالفعل فئة بنفس الاسم.' : 'A category with this name already exists.');
      return;
    }

    const existing = editingId && editingId !== '__new__'
      ? categories.find((c) => c.id === editingId)
      : null;

    const fallbackCover = DEFAULT_CATEGORIES[0].defaultImage;
    const finalCat: ManagedCategory = {
      id: existing ? existing.id : slugifyCategoryId(cleanEn),
      ar: cleanAr,
      en: cleanEn,
      tone,
      defaultImage: existing?.defaultImage || fallbackCover,
      defaultGallery: existing?.defaultGallery?.length
        ? existing.defaultGallery
        : [{ src: fallbackCover, alt: cleanAr }],
      isDefault: existing?.isDefault,
    };

    saveCategory(finalCat);
    setEditingId(null);
    onNotice?.(
      existing
        ? isAr ? `تم تحديث فئة "${cleanAr}" ومزامنتها فوراً بالموقع` : `Updated category "${cleanEn}"`
        : isAr ? `تمت إضافة فئة "${cleanAr}" بنجاح` : `Added category "${cleanEn}"`
    );
  }

  function openDelete(cat: ManagedCategory) {
    const others = categories.filter((c) => c.id !== cat.id);
    if (others.length === 0) return;
    setFallbackCatId(others[0].id);
    setDeleteTarget(cat);
  }

  function confirmDelete() {
    if (!deleteTarget || !fallbackCatId) return;
    deleteCategory(deleteTarget.id, fallbackCatId);
    onNotice?.(
      isAr
        ? `تم حذف فئة "${deleteTarget.ar}" ونقل شققها بنجاح`
        : `Deleted category "${deleteTarget.en}"`
    );
    setDeleteTarget(null);
    if (editingId === deleteTarget.id) setEditingId(null);
  }

  function confirmReset() {
    resetCategories();
    setResetOpen(false);
    setEditingId(null);
    onNotice?.(
      isAr ? 'تمت استعادة الفئات الافتراضية الأربع بنجاح' : 'Restored default categories'
    );
  }

  return (
    <div
      className="fixed inset-0 z-[190] flex items-center justify-center bg-[#232427]/45 p-3 backdrop-blur-[3px] sm:p-5"
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] shadow-[0_28px_70px_-20px_rgba(35,36,39,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#DDD7CB] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]">
              <Layers className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 className="text-[16px] font-extrabold text-[#232427] sm:text-[18px]">
                {isAr ? 'إدارة فئات الشقق' : 'Manage Apartment Categories'}
              </h3>
              <p className="text-[11.5px] font-medium text-[#5D5E64]">
                {isAr
                  ? 'أضف أو عدّل الفئات وتظهر فوراً في الموقع والعروض ونموذج الشقة'
                  : 'Add or edit categories synced live across the site & offers'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#2B2C30] transition-colors hover:border-[#8F6309] hover:text-[#8F6309]"
          >
            <X className="h-4.5 w-4.5" strokeWidth={2.4} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {/* Top toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12.5px] font-extrabold text-[#4E4F54]">
              {isAr ? `الفئات الحالية (${categories.length})` : `Current Categories (${categories.length})`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border-2 border-[#C6C0B4] bg-white px-3 text-[11.5px] font-bold text-[#4E4F54] hover:border-[#8F6309] hover:text-[#8F6309]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isAr ? 'استعادة الافتراضي' : 'Reset'}</span>
              </button>
              <button
                type="button"
                onClick={startNew}
                className={GOLD_BTN}
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                <span>{isAr ? 'فئة جديدة' : 'New Category'}</span>
              </button>
            </div>
          </div>

          {/* Add / Edit Form Card */}
          {editingId && (
            <form
              onSubmit={handleSave}
              className="space-y-3 rounded-2xl border-2 border-[#C89119] bg-white p-4 shadow-[0_12px_28px_-18px_rgba(143,99,9,0.4)]"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[13.5px] font-extrabold text-[#6B4A06]">
                  {editingId === '__new__'
                    ? isAr ? 'إضافة فئة جديدة' : 'Create New Category'
                    : isAr ? 'تعديل الفئة' : 'Edit Category'}
                </h4>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="cursor-pointer rounded-full p-1 text-[#5D5E64] hover:text-[#232427]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-[#DA8A91] bg-[#FDEAEB] px-3 py-2 text-[12px] font-bold text-[#8F212B]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLS}>{isAr ? 'الاسم بالعربية' : 'Arabic Name'}</label>
                  <input
                    type="text"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder={isAr ? 'مثال: جناح ملكي' : 'Arabic label'}
                    className={INPUT_CLS}
                    dir="rtl"
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>{isAr ? 'الاسم بالإنجليزية' : 'English Name'}</label>
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. Royal Suite"
                    className={INPUT_CLS}
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Color Tone Picker */}
              <div>
                <p className={LABEL_CLS}>{isAr ? 'لون الشارة' : 'Badge Color'}</p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(CATEGORY_BADGE_TONES) as CategoryBadgeTone[]).map((tKey) => {
                    const meta = CATEGORY_BADGE_TONES[tKey];
                    const active = tone === tKey;
                    return (
                      <button
                        key={tKey}
                        type="button"
                        onClick={() => setTone(tKey)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-[11.5px] font-bold transition-all ${
                          active
                            ? 'border-[#8F6309] bg-[#FBF3DC] text-[#5C4005] ring-2 ring-[#E6BF5A]/60'
                            : 'border-[#DDD7CB] bg-[#FAF9F6] text-[#4E4F54] hover:border-[#C89119]'
                        }`}
                      >
                        <span className={`h-3 w-3 rounded-full border ${meta.swatch}`} />
                        <span>{isAr ? meta.ar : meta.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full border-2 border-[#C6C0B4] bg-white px-4 text-[12px] font-bold text-[#2B2C30] hover:border-[#8F6309]"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className={GOLD_BTN}>
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                  <span>{isAr ? 'حفظ الفئة' : 'Save Category'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Existing Categories List */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {categories.map((cat) => {
              const count = countByCat[cat.id] ?? 0;
              const toneMeta = CATEGORY_BADGE_TONES[cat.tone] ?? CATEGORY_BADGE_TONES.gold;
              return (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-2.5 rounded-2xl border-2 border-[#DDD7CB] bg-white p-3 transition-colors hover:border-[#C89119]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`h-3.5 w-3.5 shrink-0 rounded-full border ${toneMeta.swatch}`} />
                    <div className="min-w-0">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${toneMeta.badge}`}
                      >
                        {isAr ? cat.ar : cat.en}
                      </span>
                      <p className="mt-1 text-[11px] font-semibold text-[#5D5E64] tabular-nums">
                        {isAr ? `${count} شقة` : `${count} apartments`}
                        {cat.en && isAr ? ` · ${cat.en}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-[#C89119] bg-[#FBF3DC] px-2.5 text-[11px] font-bold text-[#6B4A06] hover:bg-[#F5E4B2]"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>{isAr ? 'تعديل' : 'Edit'}</span>
                    </button>
                    {categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => openDelete(cat)}
                        aria-label={isAr ? `حذف ${cat.ar}` : `Delete ${cat.en}`}
                        className="inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full border border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B] hover:bg-[#F9D8DB]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Inline Safe Delete Confirmation */}
          {deleteTarget && (
            <div className="rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8F212B]" />
                <div>
                  <p className="text-[13.5px] font-extrabold text-[#8F212B]">
                    {isAr ? `تأكيد حذف فئة "${deleteTarget.ar}"` : `Delete "${deleteTarget.en}"?`}
                  </p>
                  <p className="mt-0.5 text-[12px] font-semibold text-[#6F1922]">
                    {(countByCat[deleteTarget.id] ?? 0) > 0
                      ? isAr
                        ? `يوجد ${countByCat[deleteTarget.id]} شقة ضمن هذه الفئة. اختر الفئة البديلة لنقلها قبل الحذف:`
                        : `${countByCat[deleteTarget.id]} apartments belong here. Choose a category to move them:`
                      : isAr
                        ? 'لا توجد شقق مرتبطة بهذه الفئة. هل تريد حذفها؟'
                        : 'No apartments belong to this category. Confirm removal?'}
                  </p>
                </div>
              </div>

              {(countByCat[deleteTarget.id] ?? 0) > 0 && (
                <BramDropdownSelect<string>
                  value={fallbackCatId}
                  onChange={setFallbackCatId}
                  triggerClassName="min-h-[40px] border-[#DA8A91] bg-white text-[12.5px] text-[#232427]"
                  options={categories
                    .filter((c) => c.id !== deleteTarget.id)
                    .map((c) => ({
                      value: c.id,
                      label: isAr ? c.ar : c.en,
                      dotClass: CATEGORY_BADGE_TONES[c.tone].dot,
                    }))}
                />
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="min-h-[36px] cursor-pointer rounded-full border-2 border-[#C6C0B4] bg-white px-4 text-[12px] font-bold text-[#2B2C30]"
                >
                  {isAr ? 'تراجع' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="min-h-[36px] cursor-pointer rounded-full border-2 border-[#B93A46] bg-white px-4 text-[12px] font-extrabold text-[#8F212B] hover:bg-[#F9D8DB]"
                >
                  {isAr ? 'تأكيد الحذف والنقل' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          )}

          {/* Inline Reset Confirmation */}
          {resetOpen && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] p-3.5">
              <p className="text-[12.5px] font-bold text-[#5C4005]">
                {isAr
                  ? 'هل تريد استعادة الفئات الأربع الافتراضية؟'
                  : 'Restore the 4 default categories?'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setResetOpen(false)}
                  className="min-h-[34px] cursor-pointer rounded-full border-2 border-[#C6C0B4] bg-white px-3.5 text-[11.5px] font-bold text-[#2B2C30]"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={confirmReset}
                  className={GOLD_BTN}
                >
                  {isAr ? 'استعادة' : 'Restore'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
