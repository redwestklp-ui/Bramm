import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ConciergeBell,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { ManagedFacility } from '../../context/SiteContentContext';
import type { AdminLang } from '../../data/adminMockData';

export type FacilitiesEditorLangMode = 'ar' | 'en' | 'both';

export interface AdminFacilitiesEditorProps {
  lang: AdminLang;
  editorLang: FacilitiesEditorLangMode;
  facilities: ManagedFacility[];
  defaultFacilities: ManagedFacility[];
  searchQuery: string;
  showModifiedOnly: boolean;
  onChangeFacilities: (next: ManagedFacility[]) => void;
  onRequestDelete: (facility: ManagedFacility) => void;
  onRequestResetFacilities: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn') => void;
}

function makeId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function isFacilityModified(
  item: ManagedFacility,
  defaultFacilities: ManagedFacility[]
): boolean {
  const def = defaultFacilities.find((d) => d.id === item.id);
  if (!def) return true;
  return JSON.stringify(item) !== JSON.stringify(def);
}

export function AdminFacilitiesEditor({
  lang,
  editorLang,
  facilities,
  defaultFacilities,
  searchQuery,
  showModifiedOnly,
  onChangeFacilities,
  onRequestDelete,
  onRequestResetFacilities,
  onNotify,
}: AdminFacilitiesEditorProps) {
  const isAr = lang === 'ar';
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const visibleCount = facilities.filter((f) => f.enabled).length;
  const hiddenCount = facilities.length - visibleCount;
  const orderChanged =
    facilities.length !== defaultFacilities.length ||
    facilities.some((item, idx) => item.id !== defaultFacilities[idx]?.id);
  const anyModified =
    orderChanged || facilities.some((item) => isFacilityModified(item, defaultFacilities));

  const q = searchQuery.trim().toLowerCase();
  const isSearching = q.length > 0;

  const filtered = facilities.filter((item) => {
    const modified = isFacilityModified(item, defaultFacilities);
    if (showModifiedOnly && !modified) return false;
    if (!isSearching) return true;
    const hay = [
      item.ar.title,
      item.ar.categoryLabel,
      item.ar.description,
      item.ar.imageAlt,
      ...item.ar.specs,
      item.en.title,
      item.en.categoryLabel,
      item.en.description,
      item.en.imageAlt,
      ...item.en.specs,
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  if (isSearching && filtered.length === 0) return null;
  if (showModifiedOnly && filtered.length === 0 && !anyModified) return null;

  function isOpen(id: string): boolean {
    if (isSearching) return true;
    return Boolean(openIds[id]);
  }

  function toggleOpen(id: string) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function updateFacility(id: string, updater: (item: ManagedFacility) => ManagedFacility) {
    onChangeFacilities(facilities.map((item) => (item.id === id ? updater(item) : item)));
  }

  function handleAddFacility() {
    const newId = makeId();
    const newItem: ManagedFacility = {
      id: newId,
      enabled: true,
      image: '',
      ar: {
        categoryLabel: 'مرفق جديد',
        title: 'مرفق أو خدمة جديدة',
        description: '',
        imageAlt: '',
        specs: ['ميزة جديدة'],
      },
      en: {
        categoryLabel: 'New Facility',
        title: 'New Facility or Service',
        description: '',
        imageAlt: '',
        specs: ['New highlight'],
      },
    };
    onChangeFacilities([...facilities, newItem]);
    setOpenIds((prev) => ({ ...prev, [newId]: true }));
    onNotify(
      isAr
        ? 'تمت إضافة مرفق جديد (عدّل بياناته ثم اضغط حفظ ونشر)'
        : 'New facility added (edit details then save to publish)'
    );
  }

  function handleMove(index: number, direction: 'up' | 'down') {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= facilities.length) return;
    const next = [...facilities];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangeFacilities(next);
  }

  function handleRestoreSingle(id: string) {
    const def = defaultFacilities.find((d) => d.id === id);
    if (!def) return;
    updateFacility(id, () => ({
      ...def,
      ar: { ...def.ar, specs: [...def.ar.specs] },
      en: { ...def.en, specs: [...def.en.specs] },
    }));
    onNotify(
      isAr ? 'تمت استعادة المرفق للأصل (اضغط حفظ للتأكيد)' : 'Facility restored (save to confirm)'
    );
  }

  function handleAddSpec(id: string) {
    updateFacility(id, (item) => {
      const len = Math.max(item.ar.specs.length, item.en.specs.length);
      const nextAr = [...item.ar.specs];
      const nextEn = [...item.en.specs];
      while (nextAr.length < len) nextAr.push('');
      while (nextEn.length < len) nextEn.push('');
      nextAr.push('');
      nextEn.push('');
      return {
        ...item,
        ar: { ...item.ar, specs: nextAr },
        en: { ...item.en, specs: nextEn },
      };
    });
  }

  function handleUpdateSpec(id: string, specIdx: number, locale: 'ar' | 'en', value: string) {
    updateFacility(id, (item) => {
      const len = Math.max(item.ar.specs.length, item.en.specs.length, specIdx + 1);
      const nextAr = [...item.ar.specs];
      const nextEn = [...item.en.specs];
      while (nextAr.length < len) nextAr.push('');
      while (nextEn.length < len) nextEn.push('');
      if (locale === 'ar') nextAr[specIdx] = value;
      else nextEn[specIdx] = value;
      return {
        ...item,
        ar: { ...item.ar, specs: nextAr },
        en: { ...item.en, specs: nextEn },
      };
    });
  }

  function handleRemoveSpec(id: string, specIdx: number) {
    updateFacility(id, (item) => ({
      ...item,
      ar: { ...item.ar, specs: item.ar.specs.filter((_, i) => i !== specIdx) },
      en: { ...item.en, specs: item.en.specs.filter((_, i) => i !== specIdx) },
    }));
  }

  const showAr = editorLang === 'ar' || editorLang === 'both';
  const showEn = editorLang === 'en' || editorLang === 'both';

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-[#C6C0B4] bg-white sm:rounded-3xl">
      {/* Section Header */}
      <div className="flex flex-col gap-3.5 border-b-2 border-[#E4E0D7] bg-[#FAF9F6] p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#C89119]/50 bg-[#FBF3DC] text-[#8F6309]">
              <ConciergeBell className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <h3 className="text-[16px] font-extrabold text-[#232427] sm:text-[18px]">
              {isAr ? 'إدارة المرافق والخدمات الكاملة' : 'Full Facilities & Services Manager'}
            </h3>
          </div>
          <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-[#55565C] sm:text-[13px]">
            {isAr
              ? 'أضف مرافق جديدة أو احذفها، أظهرها أو أخفها من الموقع، رتّبها، وأضف أو احذف ميزات كل مرفق بحرية.'
              : 'Add, delete, reorder, toggle visibility, and manage highlights for every facility.'}
          </p>
          {/* Quiet inline counts */}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] font-bold text-[#4E4F54] tabular-nums">
            <span>{isAr ? `الإجمالي: ${facilities.length}` : `Total: ${facilities.length}`}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#165528]">
              {isAr ? `ظاهر بالموقع: ${visibleCount}` : `Visible: ${visibleCount}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className={hiddenCount > 0 ? 'text-[#8F212B]' : 'text-[#6E6F75]'}>
              {isAr ? `مخفي: ${hiddenCount}` : `Hidden: ${hiddenCount}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {anyModified && (
            <button
              type="button"
              onClick={onRequestResetFacilities}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-4 py-1.5 text-[12.5px] font-bold text-[#8F212B] transition-opacity hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.3} />
              <span>{isAr ? 'استعادة المرافق' : 'Reset Facilities'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleAddFacility}
            className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-5 py-1.5 text-[13px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] sm:flex-none"
          >
            <Plus className="h-4 w-4" strokeWidth={2.6} />
            <span>{isAr ? 'إضافة مرفق جديد' : 'Add Facility'}</span>
          </button>
        </div>
      </div>

      {/* Facilities List */}
      <div className="space-y-3.5 p-3.5 sm:space-y-4 sm:p-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C6C0B4] bg-[#FAF9F6] px-5 py-10 text-center">
            <ConciergeBell className="h-8 w-8 text-[#C89119]" strokeWidth={1.8} />
            <p className="mt-2.5 text-[15px] font-extrabold text-[#232427]">
              {isAr ? 'لا توجد مرافق مضافة حالياً' : 'No facilities added yet'}
            </p>
            <p className="mt-1 text-[12.5px] font-medium text-[#5D5E64]">
              {isAr
                ? 'يمكنك إضافة مرفق جديد باستخدام الزر أعلاه.'
                : 'Use the button above to create your first facility.'}
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const realIdx = facilities.findIndex((x) => x.id === item.id);
            const open = isOpen(item.id);
            const isDefault = defaultFacilities.some((d) => d.id === item.id);
            const modified = isFacilityModified(item, defaultFacilities);
            const displayTitle =
              (isAr ? item.ar.title : item.en.title) ||
              item.ar.title ||
              item.en.title ||
              (isAr ? 'مرفق بدون عنوان' : 'Untitled Facility');
            const displayCategory =
              (isAr ? item.ar.categoryLabel : item.en.categoryLabel) ||
              item.ar.categoryLabel ||
              item.en.categoryLabel;
            const specCount = Math.max(item.ar.specs.length, item.en.specs.length);

            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border-2 transition-colors ${
                  item.enabled
                    ? 'border-[#C6C0B4] bg-[#FCFBF8]'
                    : 'border-[#DA8A91]/80 bg-[#FDF8F8]'
                }`}
              >
                {/* Facility Row Header — Responsive stacked controls on mobile */}
                <div className="flex flex-col gap-3 p-3.5 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
                  <button
                    type="button"
                    onClick={() => toggleOpen(item.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-start"
                  >
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-[#D4CEC2] bg-[#F2EFE7] sm:h-14 sm:w-20">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={displayTitle}
                          className={`h-full w-full object-cover ${!item.enabled ? 'opacity-50 grayscale' : ''}`}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#8F6309]">
                          <ConciergeBell className="h-5 w-5" strokeWidth={1.8} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#8F6309]">
                        <span className="tabular-nums">
                          {String(realIdx + 1).padStart(2, '0')}
                        </span>
                        {displayCategory && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{displayCategory}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="text-[#5D5E64] tabular-nums">
                          {isAr ? `${specCount} ميزات` : `${specCount} highlights`}
                        </span>
                        {modified && (
                          <span className="text-[#165528]">
                            · {isAr ? 'معدّل' : 'Edited'}
                          </span>
                        )}
                      </div>
                      <h4 className="mt-0.5 truncate text-[15px] font-extrabold text-[#232427] sm:text-[16px]">
                        {displayTitle}
                      </h4>
                    </div>
                  </button>

                  {/* Action Controls: Toggle ON/OFF, Order, Restore, Delete, Expand */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E0D7] pt-2.5 lg:border-t-0 lg:pt-0 lg:justify-end">
                    {/* Explicit ON/OFF Visibility Toggle Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.enabled}
                      onClick={() =>
                        updateFacility(item.id, (cur) => ({ ...cur, enabled: !cur.enabled }))
                      }
                      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 px-3 py-1 text-[12px] font-bold transition-colors ${
                        item.enabled
                          ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                          : 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                      }`}
                    >
                      {item.enabled ? (
                        <Eye className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                      )}
                      <span>
                        {item.enabled
                          ? isAr ? 'ظاهر بالموقع' : 'Visible'
                          : isAr ? 'مخفي' : 'Hidden'}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMove(realIdx, 'up')}
                        disabled={realIdx <= 0}
                        aria-label={isAr ? 'تحريك لأعلى' : 'Move up'}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowUp className="h-4 w-4" strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(realIdx, 'down')}
                        disabled={realIdx >= facilities.length - 1}
                        aria-label={isAr ? 'تحريك لأسفل' : 'Move down'}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowDown className="h-4 w-4" strokeWidth={2.2} />
                      </button>

                      {isDefault && modified && (
                        <button
                          type="button"
                          onClick={() => handleRestoreSingle(item.id)}
                          aria-label={isAr ? 'استعادة المرفق للأصل' : 'Restore default'}
                          title={isAr ? 'استعادة الأصل' : 'Restore default'}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C89119]/60 bg-[#FBF3DC] text-[#8F6309] hover:border-[#8F6309]"
                        >
                          <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onRequestDelete(item)}
                        aria-label={isAr ? 'حذف المرفق' : 'Delete facility'}
                        title={isAr ? 'حذف المرفق' : 'Delete facility'}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B] hover:opacity-85"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2.2} />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleOpen(item.id)}
                        aria-expanded={open}
                        aria-label={open ? (isAr ? 'طي التفاصيل' : 'Collapse') : isAr ? 'تعديل التفاصيل' : 'Expand'}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309]"
                      >
                        {open ? (
                          <ChevronUp className="h-4 w-4" strokeWidth={2.5} />
                        ) : (
                          <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Editor Body */}
                {open && (
                  <div className="space-y-5 border-t-2 border-[#E4E0D7] bg-white p-3.5 sm:p-5">
                    {/* 1. Core Bilingual Text Fields */}
                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                      {(
                        [
                          { key: 'categoryLabel', labelAr: 'تصنيف المرفق', labelEn: 'Category Label', multiline: false },
                          { key: 'title', labelAr: 'اسم المرفق', labelEn: 'Facility Name', multiline: false },
                          { key: 'description', labelAr: 'وصف المرفق', labelEn: 'Description', multiline: true },
                          { key: 'imageAlt', labelAr: 'وصف الصورة البديل (Alt)', labelEn: 'Image Alt Text', multiline: false },
                        ] as const
                      ).map((field) => (
                        <div
                          key={field.key}
                          className={`space-y-2 rounded-2xl border border-[#DFD9CC] bg-[#FCFBF8] p-3.5 ${
                            field.multiline || editorLang === 'both' ? 'md:col-span-2' : ''
                          }`}
                        >
                          <p className="text-[12.5px] font-extrabold text-[#232427]">
                            {isAr ? field.labelAr : field.labelEn}
                          </p>
                          <div
                            className={`grid grid-cols-1 gap-2.5 ${
                              editorLang === 'both' ? 'md:grid-cols-2' : ''
                            }`}
                          >
                            {showAr && (
                              <div className="space-y-1">
                                {editorLang === 'both' && (
                                  <span className="text-[10.5px] font-extrabold text-[#5D5E64]">
                                    {isAr ? 'عربي' : 'AR'}
                                  </span>
                                )}
                                {field.multiline ? (
                                  <textarea
                                    rows={2}
                                    dir="rtl"
                                    value={item.ar[field.key]}
                                    onChange={(e) =>
                                      updateFacility(item.id, (cur) => ({
                                        ...cur,
                                        ar: { ...cur.ar, [field.key]: e.target.value },
                                      }))
                                    }
                                    className="w-full resize-y rounded-xl border-2 border-[#C6C0B4] bg-white px-3 py-2 text-[13.5px] font-semibold leading-relaxed text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    dir="rtl"
                                    value={item.ar[field.key]}
                                    onChange={(e) =>
                                      updateFacility(item.id, (cur) => ({
                                        ...cur,
                                        ar: { ...cur.ar, [field.key]: e.target.value },
                                      }))
                                    }
                                    className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3 text-[13.5px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                  />
                                )}
                              </div>
                            )}

                            {showEn && (
                              <div className="space-y-1">
                                {editorLang === 'both' && (
                                  <span className="text-[10.5px] font-extrabold text-[#5D5E64]">
                                    EN
                                  </span>
                                )}
                                {field.multiline ? (
                                  <textarea
                                    rows={2}
                                    dir="ltr"
                                    value={item.en[field.key]}
                                    onChange={(e) =>
                                      updateFacility(item.id, (cur) => ({
                                        ...cur,
                                        en: { ...cur.en, [field.key]: e.target.value },
                                      }))
                                    }
                                    className="w-full resize-y rounded-xl border-2 border-[#C6C0B4] bg-white px-3 py-2 text-[13.5px] font-semibold leading-relaxed text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    dir="ltr"
                                    value={item.en[field.key]}
                                    onChange={(e) =>
                                      updateFacility(item.id, (cur) => ({
                                        ...cur,
                                        en: { ...cur.en, [field.key]: e.target.value },
                                      }))
                                    }
                                    className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3 text-[13.5px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 3. Full Features (Specs) Add / Edit / Delete List */}
                    <div className="rounded-2xl border border-[#DFD9CC] bg-[#FAF9F6] p-3.5 sm:p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-extrabold text-[#232427]">
                            {isAr ? `ميزات المرفق (${specCount})` : `Facility Highlights (${specCount})`}
                          </p>
                          <p className="text-[11.5px] font-medium text-[#5D5E64]">
                            {isAr
                              ? 'تظهر هذه النقاط أسفل وصف المرفق مباشرةً في الموقع العام.'
                              : 'Displayed as bullet highlights on the public facilities grid.'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddSpec(item.id)}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#8F6309] bg-[#FBF3DC] px-3.5 py-1 text-[12px] font-bold text-[#8F6309] transition-colors hover:bg-[#F5E7BD]"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                          <span>{isAr ? 'إضافة ميزة' : 'Add Highlight'}</span>
                        </button>
                      </div>

                      {specCount === 0 ? (
                        <p className="mt-3 rounded-xl border border-dashed border-[#C6C0B4] bg-white px-3 py-4 text-center text-[12.5px] font-semibold text-[#6E6F75]">
                          {isAr
                            ? 'لا توجد ميزات حالياً — اضغط «إضافة ميزة» لإضافة نقطة جديدة.'
                            : 'No highlights yet — click "Add Highlight" to add one.'}
                        </p>
                      ) : (
                        <div className="mt-3 space-y-2.5">
                          {Array.from({ length: specCount }).map((_, sIdx) => (
                            <div
                              key={`${item.id}-spec-${sIdx}`}
                              className="flex items-start gap-2 rounded-xl border border-[#DFD9CC] bg-white p-2.5"
                            >
                              <span className="mt-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#FBF3DC] text-[11px] font-extrabold text-[#8F6309] tabular-nums">
                                {sIdx + 1}
                              </span>

                              <div
                                className={`grid min-w-0 flex-1 grid-cols-1 gap-2 ${
                                  editorLang === 'both' ? 'md:grid-cols-2' : ''
                                }`}
                              >
                                {showAr && (
                                  <input
                                    type="text"
                                    dir="rtl"
                                    value={item.ar.specs[sIdx] ?? ''}
                                    onChange={(e) =>
                                      handleUpdateSpec(item.id, sIdx, 'ar', e.target.value)
                                    }
                                    placeholder={isAr ? 'الميزة بالعربية...' : 'Arabic highlight...'}
                                    className="h-[40px] w-full rounded-lg border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                  />
                                )}
                                {showEn && (
                                  <input
                                    type="text"
                                    dir="ltr"
                                    value={item.en.specs[sIdx] ?? ''}
                                    onChange={(e) =>
                                      handleUpdateSpec(item.id, sIdx, 'en', e.target.value)
                                    }
                                    placeholder={isAr ? 'الميزة بالإنجليزية...' : 'English highlight...'}
                                    className="h-[40px] w-full rounded-lg border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                  />
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemoveSpec(item.id, sIdx)}
                                aria-label={isAr ? 'حذف الميزة' : 'Delete highlight'}
                                title={isAr ? 'حذف الميزة' : 'Delete highlight'}
                                className="mt-0.5 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B] hover:opacity-85"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={2.3} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AdminFacilitiesEditor;
