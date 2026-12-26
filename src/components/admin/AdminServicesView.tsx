import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ConciergeBell,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import type { AdminLang } from '../../data/adminMockData';
import {
  areFacilitiesEqual,
  getValueAtPath,
  useSiteContent,
  type ManagedFacility,
} from '../../context/SiteContentContext';

interface AdminServicesViewProps {
  lang: AdminLang;
}

type ServicesTab = 'cards' | 'texts';
type FilterMode = 'all' | 'visible' | 'hidden' | 'custom_photo';
type LangEditMode = 'ar' | 'en' | 'both';
type ModalTab = 'details' | 'photo';

type ConfirmState =
  | { kind: 'delete'; facility: ManagedFacility }
  | { kind: 'resetFacilities' }
  | { kind: 'resetTexts' };

interface PageTextFieldDef {
  relPath: string;
  labelAr: string;
  labelEn: string;
  hintAr: string;
  hintEn: string;
  multiline?: boolean;
  rows?: number;
}

const FACILITY_TEXT_FIELDS: PageTextFieldDef[] = [
  {
    relPath: 'suites.facilitiesTabs.apartments',
    labelAr: 'نص تبويب الشقق',
    labelEn: 'Apartments Tab Label',
    hintAr: 'اسم التبويب الأول بجانب تبويب المرافق في صفحة الشقق.',
    hintEn: 'Label of the first tab alongside Facilities on the suites page.',
  },
  {
    relPath: 'suites.facilitiesTabs.facilities',
    labelAr: 'نص تبويب المرافق والخدمات',
    labelEn: 'Facilities Tab Label',
    hintAr: 'اسم تبويب المرافق والخدمات الذي ينقر عليه الزائر.',
    hintEn: 'Label of the Facilities & Services tab shown to guests.',
  },
  {
    relPath: 'suites.facilitiesNotice.title',
    labelAr: 'عنوان تنويه المرافق',
    labelEn: 'Notice Banner Title',
    hintAr: 'العنوان البارز أعلى قسم المرافق والخدمات في الموقع.',
    hintEn: 'Highlighted headline at the top of the public facilities section.',
  },
  {
    relPath: 'suites.facilitiesNotice.description',
    labelAr: 'وصف تنويه المرافق',
    labelEn: 'Notice Banner Description',
    hintAr: 'الشرح أسفل عنوان التنويه (مثل عدم شمول المرافق في سعر الإقامة).',
    hintEn: 'Supporting explanation below the notice title.',
    multiline: true,
    rows: 2,
  },
  {
    relPath: 'suites.facilitiesPreviewNote',
    labelAr: 'الملاحظة التعريفية أسفل التنويه',
    labelEn: 'Section Helper Note',
    hintAr: 'سطر توضيحي خفيف يظهر أسفل بطاقة التنويه مباشرة.',
    hintEn: 'Subtle helper line displayed beneath the notice card.',
  },
  {
    relPath: 'suites.facilitiesEmptyTitle',
    labelAr: 'عنوان حالة إخفاء جميع المرافق',
    labelEn: 'Empty State Title',
    hintAr: 'يظهر للزوار إذا تم إخفاء كل المرافق مؤقتاً.',
    hintEn: 'Shown to visitors if all facilities are temporarily hidden.',
  },
  {
    relPath: 'suites.facilitiesEmptySubtitle',
    labelAr: 'وصف حالة إخفاء جميع المرافق',
    labelEn: 'Empty State Description',
    hintAr: 'الرسالة التوجيهية للضيوف عند عدم وجود مرافق معروضة.',
    hintEn: 'Helpful message displayed when no facilities are visible.',
    multiline: true,
    rows: 2,
  },
];

const MAX_DIMENSION = 1280;
const COMPRESS_QUALITY = 0.82;

const OUTER_BOX =
  'rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-3.5 sm:rounded-3xl sm:p-6';
const INNER_CARD = 'rounded-2xl border-2 border-[#C6C0B4] bg-white';
const GOLD_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-1.5 text-[12.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0';
const SOFT_WHITE_BTN =
  'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#C6C0B4] bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#2B2C30] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-not-allowed disabled:opacity-50';

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('READ_FAILED'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('DECODE_FAILED'));
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', COMPRESS_QUALITY));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function makeFacilityId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function cloneFacility(f: ManagedFacility): ManagedFacility {
  return {
    id: f.id,
    enabled: f.enabled,
    image: f.image,
    ar: { ...f.ar, specs: [...f.ar.specs] },
    en: { ...f.en, specs: [...f.en.specs] },
  };
}

function createEmptyFacility(): ManagedFacility {
  return {
    id: makeFacilityId(),
    enabled: true,
    image: '',
    ar: {
      categoryLabel: 'مرفق فندقي',
      title: '',
      description: '',
      imageAlt: '',
      specs: [''],
    },
    en: {
      categoryLabel: 'Hotel Facility',
      title: '',
      description: '',
      imageAlt: '',
      specs: [''],
    },
  };
}

export function AdminServicesView({ lang }: AdminServicesViewProps) {
  const isAr = lang === 'ar';
  const {
    defaults,
    overrides,
    facilities,
    defaultFacilities,
    saveFacilities,
    resetFacilities,
    patchOverrides,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<ServicesTab>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Quick photo replacement on cards
  const cardFileInputRef = useRef<HTMLInputElement | null>(null);
  const [cardUploadTargetId, setCardUploadTargetId] = useState<string | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);
  const [busyCardId, setBusyCardId] = useState<string | null>(null);

  // Lightbox Zoom
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; title: string } | null>(null);

  // Add / Edit Modal
  const [editorModal, setEditorModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    facility: ManagedFacility;
  } | null>(null);
  const [modalTab, setModalTab] = useState<ModalTab>('details');
  const [modalLangMode, setModalLangMode] = useState<LangEditMode>('both');
  const [modalDragOver, setModalDragOver] = useState(false);
  const [modalBusyPhoto, setModalBusyPhoto] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);

  // Confirm Dialog
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  // Page Texts Editor State (the 7 moved fields)
  const [textsLangMode, setTextsLangMode] = useState<LangEditMode>('ar');
  const [textsDraft, setTextsDraft] = useState<Record<string, string>>({});

  const defaultsMap = useMemo(
    () => new Map(defaultFacilities.map((d) => [d.id, d])),
    [defaultFacilities]
  );

  // Sync page texts draft when overrides change externally
  useEffect(() => {
    const next: Record<string, string> = {};
    for (const field of FACILITY_TEXT_FIELDS) {
      for (const locale of ['ar', 'en'] as const) {
        const path = `${locale}.${field.relPath}`;
        next[path] = overrides[path] ?? getValueAtPath(defaults, path);
      }
    }
    setTextsDraft(next);
  }, [overrides, defaults]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (zoomPhoto) setZoomPhoto(null);
      else if (confirmState) setConfirmState(null);
      else if (editorModal) setEditorModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomPhoto, confirmState, editorModal]);

  function notify(text: string, tone: 'ok' | 'warn' = 'ok') {
    setToast({ text, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }

  // Stats
  const stats = useMemo(() => {
    const total = facilities.length;
    const visible = facilities.filter((f) => f.enabled).length;
    const hidden = total - visible;
    const customPhotos = facilities.filter((f) => {
      const def = defaultsMap.get(f.id);
      if (!def) return Boolean(f.image);
      return f.image !== def.image;
    }).length;
    return { total, visible, hidden, customPhotos };
  }, [facilities, defaultsMap]);

  const anyFacilitiesModified = useMemo(
    () => !areFacilitiesEqual(facilities, defaultFacilities),
    [facilities, defaultFacilities]
  );

  // Page texts modified & unsaved tracking
  const textsStats = useMemo(() => {
    let editedFromDefault = 0;
    let unsaved = 0;
    for (const field of FACILITY_TEXT_FIELDS) {
      for (const locale of ['ar', 'en'] as const) {
        const path = `${locale}.${field.relPath}`;
        const defVal = getValueAtPath(defaults, path);
        const savedVal = overrides[path] ?? defVal;
        const draftVal = textsDraft[path] ?? defVal;
        if (draftVal !== defVal) editedFromDefault++;
        if (draftVal !== savedVal) unsaved++;
      }
    }
    return { editedFromDefault, unsaved };
  }, [defaults, overrides, textsDraft]);

  // Filtered facility cards
  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities.filter((item) => {
      const def = defaultsMap.get(item.id);
      const isCustomPhoto = def ? item.image !== def.image : Boolean(item.image);
      if (filterMode === 'visible' && !item.enabled) return false;
      if (filterMode === 'hidden' && item.enabled) return false;
      if (filterMode === 'custom_photo' && !isCustomPhoto) return false;
      if (!q) return true;
      const hay = [
        item.ar.title,
        item.ar.categoryLabel,
        item.ar.description,
        ...item.ar.specs,
        item.en.title,
        item.en.categoryLabel,
        item.en.description,
        ...item.en.specs,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [facilities, defaultsMap, filterMode, searchQuery]);

  // Card Quick Actions
  async function applyQuickPhotoToCard(facilityId: string, file: File) {
    if (!file.type.startsWith('image/')) {
      notify(
        isAr
          ? 'يرجى اختيار ملف صورة صالح (JPG, PNG, WebP).'
          : 'Please select a valid image file (JPG, PNG, WebP).',
        'warn'
      );
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      notify(
        isAr
          ? 'حجم الصورة يتجاوز الحد المسموح (12 ميجابايت).'
          : 'Image size exceeds the 12MB limit.',
        'warn'
      );
      return;
    }
    setBusyCardId(facilityId);
    try {
      const compressed = await compressImageFile(file);
      const next = facilities.map((item) =>
        item.id === facilityId ? { ...item, image: compressed } : item
      );
      saveFacilities(next);
      notify(
        isAr ? 'تم تحديث صورة المرفق ونشرها فوراً بالموقع' : 'Facility photo updated live'
      );
    } catch {
      notify(
        isAr ? 'تعذرت معالجة الصورة، جرّب صورة أخرى.' : 'Could not process image.',
        'warn'
      );
    } finally {
      setBusyCardId(null);
    }
  }

  function handleCardFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !cardUploadTargetId) return;
    void applyQuickPhotoToCard(cardUploadTargetId, file);
    setCardUploadTargetId(null);
  }

  function handleCardDrop(e: DragEvent<HTMLElement>, facilityId: string) {
    e.preventDefault();
    setDragOverCardId(null);
    const file = e.dataTransfer.files?.[0];
    if (file) void applyQuickPhotoToCard(facilityId, file);
  }

  function handleResetCardPhoto(facilityId: string) {
    const def = defaultsMap.get(facilityId);
    if (!def) return;
    const next = facilities.map((item) =>
      item.id === facilityId
        ? {
            ...item,
            image: def.image,
            ar: { ...item.ar, imageAlt: def.ar.imageAlt },
            en: { ...item.en, imageAlt: def.en.imageAlt },
          }
        : item
    );
    saveFacilities(next);
    notify(isAr ? 'تمت استعادة الصورة الأصلية للمرفق' : 'Original facility photo restored');
  }

  function handleToggleEnabled(facilityId: string) {
    const target = facilities.find((f) => f.id === facilityId);
    if (!target) return;
    const next = facilities.map((item) =>
      item.id === facilityId ? { ...item, enabled: !item.enabled } : item
    );
    saveFacilities(next);
    notify(
      !target.enabled
        ? isAr ? 'تم إظهار المرفق في الموقع العام' : 'Facility is now visible'
        : isAr ? 'تم إخفاء المرفق مؤقتاً من الموقع' : 'Facility hidden from site',
      !target.enabled ? 'ok' : 'warn'
    );
  }

  function handleMoveFacility(facilityId: string, direction: 'up' | 'down') {
    const index = facilities.findIndex((f) => f.id === facilityId);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= facilities.length) return;
    const next = [...facilities];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    saveFacilities(next);
  }

  // Modal Helpers
  function openCreateModal() {
    setModalTab('details');
    setModalError(null);
    setModalLangMode(isAr ? 'ar' : 'en');
    setEditorModal({
      open: true,
      mode: 'create',
      facility: createEmptyFacility(),
    });
  }

  function openEditModal(facility: ManagedFacility, initialTab: ModalTab = 'details') {
    setModalTab(initialTab);
    setModalError(null);
    setModalLangMode('both');
    setEditorModal({
      open: true,
      mode: 'edit',
      facility: cloneFacility(facility),
    });
  }

  function updateModalFacility(updater: (prev: ManagedFacility) => ManagedFacility) {
    setEditorModal((prev) => (prev ? { ...prev, facility: updater(prev.facility) } : prev));
  }

  async function applyFileToModal(file: File) {
    if (!file.type.startsWith('image/')) {
      setModalError(
        isAr
          ? 'يرجى اختيار ملف صورة صالح (JPG, PNG, WebP).'
          : 'Please select a valid image file (JPG, PNG, WebP).'
      );
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setModalError(
        isAr
          ? 'حجم الصورة يتجاوز الحد المسموح (12 ميجابايت).'
          : 'Image size exceeds the 12MB limit.'
      );
      return;
    }
    setModalBusyPhoto(true);
    setModalError(null);
    try {
      const compressed = await compressImageFile(file);
      updateModalFacility((cur) => ({ ...cur, image: compressed }));
    } catch {
      setModalError(
        isAr
          ? 'تعذرت معالجة الصورة المختارة، يرجى تجربة صورة أخرى.'
          : 'Could not process the selected image.'
      );
    } finally {
      setModalBusyPhoto(false);
    }
  }

  function handleModalFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) void applyFileToModal(file);
  }

  function handleModalAddSpec() {
    updateModalFacility((item) => {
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

  function handleModalUpdateSpec(idx: number, locale: 'ar' | 'en', value: string) {
    updateModalFacility((item) => {
      const len = Math.max(item.ar.specs.length, item.en.specs.length, idx + 1);
      const nextAr = [...item.ar.specs];
      const nextEn = [...item.en.specs];
      while (nextAr.length < len) nextAr.push('');
      while (nextEn.length < len) nextEn.push('');
      if (locale === 'ar') nextAr[idx] = value;
      else nextEn[idx] = value;
      return {
        ...item,
        ar: { ...item.ar, specs: nextAr },
        en: { ...item.en, specs: nextEn },
      };
    });
  }

  function handleModalRemoveSpec(idx: number) {
    updateModalFacility((item) => ({
      ...item,
      ar: { ...item.ar, specs: item.ar.specs.filter((_, i) => i !== idx) },
      en: { ...item.en, specs: item.en.specs.filter((_, i) => i !== idx) },
    }));
  }

  function handleModalMoveSpec(idx: number, direction: 'up' | 'down') {
    const target = direction === 'up' ? idx - 1 : idx + 1;
    updateModalFacility((item) => {
      const len = Math.max(item.ar.specs.length, item.en.specs.length);
      if (target < 0 || target >= len) return item;
      const nextAr = [...item.ar.specs];
      const nextEn = [...item.en.specs];
      while (nextAr.length < len) nextAr.push('');
      while (nextEn.length < len) nextEn.push('');
      const [mAr] = nextAr.splice(idx, 1);
      nextAr.splice(target, 0, mAr);
      const [mEn] = nextEn.splice(idx, 1);
      nextEn.splice(target, 0, mEn);
      return {
        ...item,
        ar: { ...item.ar, specs: nextAr },
        en: { ...item.en, specs: nextEn },
      };
    });
  }

  function handleSaveModal() {
    if (!editorModal) return;
    const fac = editorModal.facility;
    const hasTitle = fac.ar.title.trim().length > 0 || fac.en.title.trim().length > 0;
    if (!hasTitle) {
      setModalTab('details');
      setModalError(
        isAr
          ? 'يرجى إدخال اسم المرفق أو الخدمة بالعربية أو الإنجليزية قبل الحفظ.'
          : 'Please enter a facility name in Arabic or English before saving.'
      );
      return;
    }

    const cleaned: ManagedFacility = {
      ...fac,
      ar: {
        categoryLabel: fac.ar.categoryLabel.trim(),
        title: fac.ar.title.trim() || fac.en.title.trim(),
        description: fac.ar.description.trim(),
        imageAlt: fac.ar.imageAlt.trim(),
        specs: fac.ar.specs.map((s) => s.trim()),
      },
      en: {
        categoryLabel: fac.en.categoryLabel.trim(),
        title: fac.en.title.trim() || fac.ar.title.trim(),
        description: fac.en.description.trim(),
        imageAlt: fac.en.imageAlt.trim(),
        specs: fac.en.specs.map((s) => s.trim()),
      },
    };

    if (editorModal.mode === 'create') {
      saveFacilities([...facilities, cleaned]);
      notify(
        isAr
          ? `تمت إضافة «${cleaned.ar.title}» ونشره فوراً في الموقع`
          : `Added "${cleaned.en.title}" live`
      );
    } else {
      saveFacilities(facilities.map((item) => (item.id === cleaned.id ? cleaned : item)));
      notify(
        isAr
          ? `تم حفظ تعديلات وصورة «${cleaned.ar.title}» وتحديث الموقع`
          : `Saved changes for "${cleaned.en.title}"`
      );
    }
    setEditorModal(null);
  }

  // Page Texts Save & Reset
  function handleSavePageTexts() {
    const patch: Record<string, string | null> = {};
    for (const field of FACILITY_TEXT_FIELDS) {
      for (const locale of ['ar', 'en'] as const) {
        const path = `${locale}.${field.relPath}`;
        const defVal = getValueAtPath(defaults, path);
        const val = textsDraft[path] ?? defVal;
        patch[path] = val === defVal ? null : val;
      }
    }
    patchOverrides(patch);
    notify(
      isAr
        ? 'تم حفظ نصوص وتنويه قسم المرافق ونشرها مباشرة على الموقع'
        : 'Saved facilities page texts live'
    );
  }

  function handleResetSingleText(path: string) {
    const defVal = getValueAtPath(defaults, path);
    setTextsDraft((prev) => ({ ...prev, [path]: defVal }));
  }

  // Confirmation execution
  function executeConfirm() {
    if (!confirmState) return;
    if (confirmState.kind === 'delete') {
      const label = isAr ? confirmState.facility.ar.title : confirmState.facility.en.title;
      saveFacilities(facilities.filter((f) => f.id !== confirmState.facility.id));
      notify(isAr ? `تم حذف «${label}» من الموقع` : `Deleted "${label}"`, 'warn');
    } else if (confirmState.kind === 'resetFacilities') {
      resetFacilities();
      setFilterMode('all');
      setSearchQuery('');
      notify(
        isAr
          ? 'تمت استعادة المرافق والخدمات وصورها الافتراضية بنجاح'
          : 'Restored default facilities and photos'
      );
    } else if (confirmState.kind === 'resetTexts') {
      const patch: Record<string, string | null> = {};
      for (const field of FACILITY_TEXT_FIELDS) {
        patch[`ar.${field.relPath}`] = null;
        patch[`en.${field.relPath}`] = null;
      }
      patchOverrides(patch);
      notify(
        isAr
          ? 'تمت استعادة نصوص وتنويه المرافق إلى الأصل'
          : 'Restored default facilities page texts'
      );
    }
    setConfirmState(null);
  }

  const showModalAr = modalLangMode === 'ar' || modalLangMode === 'both';
  const showModalEn = modalLangMode === 'en' || modalLangMode === 'both';
  const showTextsAr = textsLangMode === 'ar' || textsLangMode === 'both';
  const showTextsEn = textsLangMode === 'en' || textsLangMode === 'both';

  const modalDefaultRef = editorModal ? defaultsMap.get(editorModal.facility.id) : undefined;
  const modalIsCustomPhoto = Boolean(
    editorModal &&
      (modalDefaultRef
        ? editorModal.facility.image !== modalDefaultRef.image
        : Boolean(editorModal.facility.image))
  );
  const modalSpecCount = editorModal
    ? Math.max(editorModal.facility.ar.specs.length, editorModal.facility.en.specs.length)
    : 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Shared Hidden File Input for Quick Card Uploads */}
      <input
        ref={cardFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleCardFileChange}
      />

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

      {/* 1. Compact KPI Summary Strip */}
      <div className={OUTER_BOX}>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {[
            {
              num: '01',
              label: isAr ? 'إجمالي المرافق والخدمات' : 'Total Facilities',
              val: String(stats.total),
              sub: isAr ? 'مرتّبة كما تظهر بالموقع' : 'Ordered as shown live',
              icon: ConciergeBell,
              tone: 'border-[#C89119]/50 bg-[#FBF3DC] text-[#8F6309]',
            },
            {
              num: '02',
              label: isAr ? 'ظاهرة للضيوف بالموقع' : 'Visible Live',
              val: String(stats.visible),
              sub: isAr ? 'معروضة حالياً في صفحة الشقق' : 'Active on suites page',
              icon: Eye,
              tone: 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]',
            },
            {
              num: '03',
              label: isAr ? 'مخفية مؤقتاً' : 'Hidden',
              val: String(stats.hidden),
              sub: isAr ? 'يمكن إعادة إظهارها بأي وقت' : 'Can be restored anytime',
              icon: EyeOff,
              tone:
                stats.hidden > 0
                  ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                  : 'border-[#C6C0B4] bg-[#F2EFE7] text-[#4E4F54]',
            },
            {
              num: '04',
              label: isAr ? 'صور مخصّصة مرفوعة' : 'Custom Photos',
              val: String(stats.customPhotos),
              sub: isAr ? 'مضغوطة ومحفوظة تلقائياً' : 'Optimized automatically',
              icon: ImageIcon,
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

      {/* 2. Main Unified Workspace */}
      <div className={OUTER_BOX}>
        {/* Header + Primary Section Switcher */}
        <div className="flex flex-col gap-3 border-b-2 border-[#E4E0D7] pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-[19px] font-extrabold text-[#232427] sm:text-[22px]">
              {isAr ? 'الخدمات والمرافق' : 'Services & Facilities'}
            </h2>
            <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-[#5D5E64]">
              {isAr
                ? 'مركز موحّد لإدارة بطاقات المرافق وصورها ونصوصها وميزاتها وتنويه الصفحة، مع تحديث فوري في الموقع.'
                : 'One unified workspace for all facility cards, photos, highlights, and page copy, synced live.'}
            </p>
          </div>

          <div className="inline-flex w-full rounded-full border-2 border-[#C6C0B4] bg-white p-1 sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('cards')}
              className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-bold transition-all sm:flex-none ${
                activeTab === 'cards'
                  ? 'border border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D] shadow-sm'
                  : 'border border-transparent text-[#4E4F54] hover:text-[#232427]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} />
              <span>{isAr ? `البطاقات والصور (${facilities.length})` : `Cards & Photos (${facilities.length})`}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('texts')}
              className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-bold transition-all sm:flex-none ${
                activeTab === 'texts'
                  ? 'border border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D] shadow-sm'
                  : 'border border-transparent text-[#4E4F54] hover:text-[#232427]'
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} />
              <span>{isAr ? 'نصوص وتنويه الصفحة' : 'Page Texts'}</span>
              {textsStats.unsaved > 0 && (
                <span className="rounded-full bg-white/85 px-1.5 py-0.5 text-[10px] font-extrabold text-[#8F6309] tabular-nums">
                  {textsStats.unsaved}*
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ======================================================
            TAB 1: CARDS, PHOTOS, ORDER, VISIBILITY, HIGHLIGHTS
           ====================================================== */}
        {activeTab === 'cards' && (
          <div className="mt-4 space-y-4">
            {/* Search + Filters + Actions */}
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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
                      ? 'ابحث باسم المرفق أو التصنيف أو الميزة...'
                      : 'Search by facility, category, or highlight...'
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

              <div className="flex flex-wrap items-center gap-2">
                {anyFacilitiesModified && (
                  <button
                    type="button"
                    onClick={() => setConfirmState({ kind: 'resetFacilities' })}
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 text-[12px] font-bold text-[#8F212B] transition-opacity hover:opacity-90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.3} />
                    <span>{isAr ? 'استعادة الافتراضي' : 'Reset Defaults'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={openCreateModal}
                  className={`${GOLD_BTN} flex-1 sm:flex-none`}
                >
                  <Plus className="h-4 w-4" strokeWidth={2.6} />
                  <span>{isAr ? 'إضافة مرفق أو خدمة' : 'Add Facility'}</span>
                </button>
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', labelAr: `الكل (${stats.total})`, labelEn: `All (${stats.total})` },
                  {
                    id: 'visible',
                    labelAr: `ظاهرة (${stats.visible})`,
                    labelEn: `Visible (${stats.visible})`,
                  },
                  {
                    id: 'hidden',
                    labelAr: `مخفية (${stats.hidden})`,
                    labelEn: `Hidden (${stats.hidden})`,
                  },
                  {
                    id: 'custom_photo',
                    labelAr: `صور مخصّصة (${stats.customPhotos})`,
                    labelEn: `Custom Photos (${stats.customPhotos})`,
                  },
                ] as const
              ).map((chip) => {
                const active = filterMode === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilterMode(chip.id)}
                    className={`min-h-[34px] cursor-pointer rounded-full border-2 px-3.5 text-[11.5px] font-bold transition-colors tabular-nums ${
                      active
                        ? 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
                        : 'border-[#DDD7CB] bg-white text-[#4E4F54] hover:border-[#C89119]'
                    }`}
                  >
                    {isAr ? chip.labelAr : chip.labelEn}
                  </button>
                );
              })}

              <span className="ms-auto hidden text-[11.5px] font-medium text-[#64656B] md:inline">
                {isAr
                  ? 'تلميح: اسحب أي صورة من جهازك وأفلتها مباشرة على بطاقة المرفق لتحديثها.'
                  : 'Tip: Drag & drop any image from your device onto a card to replace its photo.'}
              </span>
            </div>

            {/* Facilities Grid */}
            {filteredFacilities.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C6C0B4] bg-white px-6 py-12 text-center">
                <ConciergeBell className="h-11 w-11 text-[#C89119]" strokeWidth={1.7} />
                <p className="mt-3 text-[15px] font-extrabold text-[#232427]">
                  {isAr ? 'لا توجد مرافق أو خدمات مطابقة' : 'No matching facilities'}
                </p>
                <p className="mt-1 text-[12.5px] font-medium text-[#5D5E64]">
                  {isAr
                    ? 'جرّب تغيير البحث أو الفلتر، أو أضف مرفقاً جديداً.'
                    : 'Try clearing filters or add a new facility.'}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {(searchQuery || filterMode !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setFilterMode('all');
                      }}
                      className={SOFT_WHITE_BTN}
                    >
                      {isAr ? 'عرض الكل' : 'Show All'}
                    </button>
                  )}
                  <button type="button" onClick={openCreateModal} className={GOLD_BTN}>
                    <Plus className="h-4 w-4" strokeWidth={2.5} />
                    <span>{isAr ? 'إضافة مرفق جديد' : 'Add Facility'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFacilities.map((fac) => {
                  const realIdx = facilities.findIndex((x) => x.id === fac.id);
                  const def = defaultsMap.get(fac.id);
                  const isCustomPhoto = def ? fac.image !== def.image : Boolean(fac.image);
                  const isDragOver = dragOverCardId === fac.id;
                  const isBusy = busyCardId === fac.id;
                  const title =
                    (isAr ? fac.ar.title : fac.en.title) ||
                    fac.ar.title ||
                    fac.en.title ||
                    (isAr ? 'مرفق بدون عنوان' : 'Untitled Facility');
                  const catLabel =
                    (isAr ? fac.ar.categoryLabel : fac.en.categoryLabel) ||
                    fac.ar.categoryLabel ||
                    fac.en.categoryLabel ||
                    (isAr ? 'مرفق فندقي' : 'Facility');
                  const desc =
                    (isAr ? fac.ar.description : fac.en.description) ||
                    fac.ar.description ||
                    fac.en.description;
                  const specCount = (isAr ? fac.ar.specs : fac.en.specs).filter((s) =>
                    s.trim()
                  ).length;

                  return (
                    <article
                      key={fac.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverCardId(fac.id);
                      }}
                      onDragLeave={() => setDragOverCardId(null)}
                      onDrop={(e) => handleCardDrop(e, fac.id)}
                      className={`flex flex-col overflow-hidden rounded-2xl border-2 bg-white transition-all duration-150 ${
                        isDragOver
                          ? 'border-dashed border-[#8F6309] bg-[#FBF3DC]/45 ring-2 ring-[#E6BF5A]/60'
                          : !fac.enabled
                            ? 'border-[#DA8A91]/85 bg-[#FDF9F9]'
                            : isCustomPhoto
                              ? 'border-[#79BE8C] shadow-[0_10px_24px_-18px_rgba(47,128,70,0.45)]'
                              : 'border-[#C6C0B4] hover:border-[#C89119]'
                      }`}
                    >
                      {/* Photo Frame with direct upload & drag-drop */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-[#E4E0D7] bg-[#ECE7DC]">
                        {fac.image ? (
                          <img
                            src={fac.image}
                            alt={(isAr ? fac.ar.imageAlt : fac.en.imageAlt) || title}
                            className={`h-full w-full object-cover transition-all ${
                              !fac.enabled ? 'opacity-65 grayscale-[30%]' : ''
                            } ${isBusy ? 'opacity-40' : ''}`}
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#8F6309]">
                            <ImageIcon className="h-9 w-9 opacity-60" strokeWidth={1.6} />
                            <span className="text-[11.5px] font-bold">
                              {isAr ? 'لا توجد صورة بعد' : 'No photo yet'}
                            </span>
                          </div>
                        )}

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#232427]/50 via-transparent to-transparent" />

                        {isBusy && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/70 text-[#6B4A06]">
                            <Loader2 className="h-6 w-6 animate-spin" />
                            <span className="text-[11px] font-extrabold">
                              {isAr ? 'جاري ضغط الصورة...' : 'Optimizing...'}
                            </span>
                          </div>
                        )}

                        {/* Top badges + Zoom */}
                        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="rounded-full border border-white/80 bg-white/95 px-2 py-0.5 text-[10.5px] font-extrabold text-[#6B4A06] tabular-nums shadow-sm">
                              {String(realIdx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10.5px] font-extrabold shadow-sm ${
                                fac.enabled
                                  ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                                  : 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                              }`}
                            >
                              {fac.enabled
                                ? isAr ? 'ظاهر' : 'Visible'
                                : isAr ? 'مخفي' : 'Hidden'}
                            </span>
                            {isCustomPhoto && (
                              <span className="rounded-full border border-[#7BA3C9] bg-[#EEF5FB] px-2 py-0.5 text-[10.5px] font-extrabold text-[#1E4B73] shadow-sm">
                                {isAr ? 'صورة مخصّصة' : 'Custom'}
                              </span>
                            )}
                          </div>

                          {fac.image && (
                            <button
                              type="button"
                              onClick={() => setZoomPhoto({ src: fac.image, title })}
                              aria-label={isAr ? 'معاينة الصورة' : 'Zoom photo'}
                              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/90 bg-white/95 text-[#232427] shadow-sm transition-colors hover:border-[#8F6309] hover:text-[#8F6309]"
                            >
                              <ZoomIn className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Quick Photo Upload Row on Bottom of Image */}
                        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setCardUploadTargetId(fac.id);
                              cardFileInputRef.current?.click();
                            }}
                            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border border-white/90 bg-white/95 px-3 text-[11px] font-extrabold text-[#6B4A06] shadow-sm transition-colors hover:bg-[#FBF3DC]"
                          >
                            <Upload className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                            <span>{fac.image ? (isAr ? 'تغيير الصورة' : 'Change Photo') : isAr ? 'رفع صورة' : 'Upload Photo'}</span>
                          </button>

                          {isCustomPhoto && def && (
                            <button
                              type="button"
                              onClick={() => handleResetCardPhoto(fac.id)}
                              title={isAr ? 'استعادة الصورة الأصلية' : 'Restore original photo'}
                              aria-label={isAr ? 'استعادة الصورة الأصلية' : 'Restore original photo'}
                              className="inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/90 bg-white/95 text-[#4E4F54] shadow-sm hover:border-[#8F6309] hover:text-[#8F6309]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {isDragOver && (
                          <div className="absolute inset-0 flex items-center justify-center bg-[#FBF3DC]/90 text-[13px] font-extrabold text-[#6B4A06]">
                            {isAr ? 'أفلت الصورة هنا لتحديثها' : 'Drop image to replace'}
                          </div>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-[11px] font-extrabold text-[#8F6309]">
                              {catLabel}
                            </span>
                            <span className="text-[11px] font-bold text-[#64656B] tabular-nums">
                              {isAr ? `${specCount} ميزات` : `${specCount} highlights`}
                            </span>
                          </div>
                          <h3 className="text-[15.5px] font-extrabold leading-snug text-[#232427]">
                            {title}
                          </h3>
                          {desc && (
                            <p className="text-[12px] font-medium leading-relaxed text-[#55565C]">
                              {desc.length > 95 ? `${desc.slice(0, 95)}…` : desc}
                            </p>
                          )}
                        </div>

                        {/* Action Bar — ALL Labels Visible on Mobile, ZERO Black Buttons */}
                        <div className="mt-auto space-y-2 border-t border-[#E4E0D7] pt-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(fac, 'details')}
                              className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-3 text-[12px] font-extrabold text-[#6B4A06] transition-all hover:bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] hover:text-[#1B1B1D]"
                            >
                              <Edit3 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                              <span>{isAr ? 'تعديل' : 'Edit'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleEnabled(fac.id)}
                              className={`inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-2.5 text-[11.5px] font-bold transition-colors ${
                                fac.enabled
                                  ? 'border-[#C6C0B4] bg-white text-[#4E4F54] hover:border-[#DA8A91] hover:bg-[#FDEAEB] hover:text-[#8F212B]'
                                  : 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528] hover:bg-[#DCF0E1]'
                              }`}
                            >
                              {fac.enabled ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                                  <span>{isAr ? 'إخفاء' : 'Hide'}</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                                  <span>{isAr ? 'إظهار' : 'Show'}</span>
                                </>
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleMoveFacility(fac.id, 'up')}
                              disabled={realIdx <= 0}
                              className="inline-flex min-h-[32px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#C6C0B4] bg-[#FAF9F6] px-2 text-[11px] font-bold text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowUp className="h-3 w-3 shrink-0" strokeWidth={2.4} />
                              <span>{isAr ? 'تقديم' : 'Up'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveFacility(fac.id, 'down')}
                              disabled={realIdx >= facilities.length - 1}
                              className="inline-flex min-h-[32px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#C6C0B4] bg-[#FAF9F6] px-2 text-[11px] font-bold text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowDown className="h-3 w-3 shrink-0" strokeWidth={2.4} />
                              <span>{isAr ? 'تأخير' : 'Down'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmState({ kind: 'delete', facility: fac })}
                              className="inline-flex min-h-[32px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#DA8A91] bg-[#FDEAEB] px-2 text-[11px] font-bold text-[#8F212B] transition-opacity hover:opacity-85"
                            >
                              <Trash2 className="h-3 w-3 shrink-0" strokeWidth={2.3} />
                              <span>{isAr ? 'حذف' : 'Delete'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================
            TAB 2: PAGE TEXTS, TABS, NOTICE & EMPTY STATE
           ====================================================== */}
        {activeTab === 'texts' && (
          <div className="mt-4 space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 rounded-2xl border-2 border-[#DDD7CB] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] p-1">
                  {(
                    [
                      { id: 'ar', label: isAr ? 'العربية' : 'Arabic' },
                      { id: 'en', label: 'English' },
                      { id: 'both', label: isAr ? 'معاً' : 'Both' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTextsLangMode(m.id)}
                      className={`min-h-[32px] cursor-pointer rounded-full px-3 text-[12px] font-bold transition-colors ${
                        textsLangMode === m.id
                          ? 'border border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
                          : 'border border-transparent text-[#4E4F54] hover:text-[#232427]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {textsStats.editedFromDefault > 0 && (
                  <span className="rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2.5 py-1 text-[11px] font-extrabold text-[#165528] tabular-nums">
                    {isAr
                      ? `${textsStats.editedFromDefault} نص معدّل`
                      : `${textsStats.editedFromDefault} edited`}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {textsStats.editedFromDefault > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmState({ kind: 'resetTexts' })}
                    className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 text-[12px] font-bold text-[#8F212B] hover:opacity-90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.3} />
                    <span>{isAr ? 'استعادة الافتراضي' : 'Reset Texts'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSavePageTexts}
                  disabled={textsStats.unsaved === 0}
                  className={`${GOLD_BTN} flex-1 sm:flex-none`}
                >
                  <Save className="h-4 w-4" strokeWidth={2.3} />
                  <span>
                    {textsStats.unsaved > 0
                      ? isAr
                        ? `حفظ النصوص (${textsStats.unsaved})`
                        : `Save Texts (${textsStats.unsaved})`
                      : isAr
                        ? 'محفوظ ومنشور'
                        : 'All Saved'}
                  </span>
                </button>
              </div>
            </div>

            {/* Editable Fields Grid */}
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {FACILITY_TEXT_FIELDS.map((field) => {
                const arPath = `ar.${field.relPath}`;
                const enPath = `en.${field.relPath}`;
                const arDef = getValueAtPath(defaults, arPath);
                const enDef = getValueAtPath(defaults, enPath);
                const arVal = textsDraft[arPath] ?? arDef;
                const enVal = textsDraft[enPath] ?? enDef;
                const wide = Boolean(field.multiline || textsLangMode === 'both');

                return (
                  <div
                    key={field.relPath}
                    className={`space-y-2.5 rounded-2xl border-2 border-[#DDD7CB] bg-white p-3.5 transition-colors focus-within:border-[#C89119] sm:p-4 ${
                      wide ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div>
                      <h4 className="text-[13.5px] font-extrabold text-[#232427]">
                        {isAr ? field.labelAr : field.labelEn}
                      </h4>
                      <p className="mt-0.5 text-[11.5px] font-medium text-[#64656B]">
                        {isAr ? field.hintAr : field.hintEn}
                      </p>
                    </div>

                    <div
                      className={`grid grid-cols-1 gap-3 ${
                        textsLangMode === 'both' ? 'md:grid-cols-2' : ''
                      }`}
                    >
                      {showTextsAr && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-md border border-[#C6C0B4] bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-extrabold text-[#4E4F54]">
                              {isAr ? 'عربي' : 'AR'}
                            </span>
                            {arVal !== arDef && (
                              <button
                                type="button"
                                onClick={() => handleResetSingleText(arPath)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-[#8F6309] hover:bg-[#FBF3DC]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>{isAr ? 'الأصل' : 'Reset'}</span>
                              </button>
                            )}
                          </div>
                          {field.multiline ? (
                            <textarea
                              rows={field.rows ?? 2}
                              dir="rtl"
                              value={arVal}
                              onChange={(e) =>
                                setTextsDraft((prev) => ({ ...prev, [arPath]: e.target.value }))
                              }
                              className="w-full resize-y rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 py-2 text-[13px] font-semibold leading-relaxed text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                            />
                          ) : (
                            <input
                              type="text"
                              dir="rtl"
                              value={arVal}
                              onChange={(e) =>
                                setTextsDraft((prev) => ({ ...prev, [arPath]: e.target.value }))
                              }
                              className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                            />
                          )}
                        </div>
                      )}

                      {showTextsEn && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-md border border-[#C6C0B4] bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-extrabold text-[#4E4F54]">
                              EN
                            </span>
                            {enVal !== enDef && (
                              <button
                                type="button"
                                onClick={() => handleResetSingleText(enPath)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-[#8F6309] hover:bg-[#FBF3DC]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>{isAr ? 'الأصل' : 'Reset'}</span>
                              </button>
                            )}
                          </div>
                          {field.multiline ? (
                            <textarea
                              rows={field.rows ?? 2}
                              dir="ltr"
                              value={enVal}
                              onChange={(e) =>
                                setTextsDraft((prev) => ({ ...prev, [enPath]: e.target.value }))
                              }
                              className="w-full resize-y rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 py-2 text-[13px] font-semibold leading-relaxed text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                            />
                          ) : (
                            <input
                              type="text"
                              dir="ltr"
                              value={enVal}
                              onChange={(e) =>
                                setTextsDraft((prev) => ({ ...prev, [enPath]: e.target.value }))
                              }
                              className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ======================================================
          FULL ADD / EDIT FACILITY MODAL
         ====================================================== */}
      {editorModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#232427]/45 p-3 backdrop-blur-[3px] sm:p-5"
          dir={isAr ? 'rtl' : 'ltr'}
          onClick={() => setEditorModal(null)}
        >
          <input
            ref={modalFileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleModalFileChange}
          />

          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] shadow-[0_28px_70px_-20px_rgba(35,36,39,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#DDD7CB] bg-white px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] text-[#8F6309]">
                  <ConciergeBell className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[16px] font-extrabold text-[#232427] sm:text-[18px]">
                    {editorModal.mode === 'create'
                      ? isAr ? 'إضافة مرفق أو خدمة جديدة' : 'Add New Facility'
                      : isAr ? 'تعديل بيانات وصورة المرفق' : 'Edit Facility & Photo'}
                  </h3>
                  <p className="text-[11.5px] font-medium text-[#5D5E64]">
                    {isAr
                      ? 'عدّل النصوص والميزات والصورة ثم اضغط «حفظ ونشر» لتحديث الموقع فوراً.'
                      : 'Update texts, highlights, and photo then save to publish live.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditorModal(null)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#2B2C30] hover:border-[#8F6309] hover:text-[#8F6309]"
              >
                <X className="h-4.5 w-4.5" strokeWidth={2.4} />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b-2 border-[#E4E0D7] bg-[#FAF9F6] px-4 py-2.5 sm:px-6">
              <div className="inline-flex rounded-full border-2 border-[#C6C0B4] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setModalTab('details')}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                    modalTab === 'details'
                      ? 'border border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
                      : 'border border-transparent text-[#4E4F54] hover:text-[#232427]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{isAr ? 'البيانات والنصوص' : 'Details & Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('photo')}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                    modalTab === 'photo'
                      ? 'border border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
                      : 'border border-transparent text-[#4E4F54] hover:text-[#232427]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>{isAr ? 'الصورة' : 'Photo'}</span>
                </button>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={editorModal.facility.enabled}
                onClick={() =>
                  updateModalFacility((cur) => ({ ...cur, enabled: !cur.enabled }))
                }
                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 text-[11.5px] font-extrabold transition-colors ${
                  editorModal.facility.enabled
                    ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                    : 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                }`}
              >
                {editorModal.facility.enabled ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>{isAr ? 'ظاهر بالموقع' : 'Visible'}</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>{isAr ? 'مخفي' : 'Hidden'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {modalError && (
                <div className="flex items-start gap-2 rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 py-2.5 text-[12px] font-bold text-[#8F212B]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {modalTab === 'details' ? (
                <div className="space-y-4">
                  {/* Lang toggle inside modal */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-[#5D5E64]">
                      {isAr ? 'لغة التحرير:' : 'Editing language:'}
                    </span>
                    <div className="inline-flex rounded-full border border-[#C6C0B4] bg-white p-0.5">
                      {(
                        [
                          { id: 'ar', label: isAr ? 'العربية' : 'Arabic' },
                          { id: 'en', label: 'English' },
                          { id: 'both', label: isAr ? 'معاً' : 'Both' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setModalLangMode(m.id)}
                          className={`min-h-[30px] cursor-pointer rounded-full px-3 text-[11.5px] font-bold transition-colors ${
                            modalLangMode === m.id
                              ? 'bg-[#FBF3DC] text-[#6B4A06]'
                              : 'text-[#4E4F54]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bilingual Core Fields */}
                  <div className="space-y-3">
                    {(
                      [
                        {
                          key: 'title',
                          labelAr: 'اسم المرفق أو الخدمة',
                          labelEn: 'Facility / Service Name',
                          placeholderAr: 'مثال: المسبح الداخلي',
                          placeholderEn: 'e.g. Indoor Swimming Pool',
                          multiline: false,
                        },
                        {
                          key: 'categoryLabel',
                          labelAr: 'التصنيف',
                          labelEn: 'Category Label',
                          placeholderAr: 'مثال: استجمام · ترفيه',
                          placeholderEn: 'e.g. Wellness & Leisure',
                          multiline: false,
                        },
                        {
                          key: 'description',
                          labelAr: 'وصف المرفق',
                          labelEn: 'Description',
                          placeholderAr: 'اكتب وصفاً مختصراً وواضحاً للضيوف...',
                          placeholderEn: 'Write a clear short description for guests...',
                          multiline: true,
                        },
                      ] as const
                    ).map((field) => (
                      <div
                        key={field.key}
                        className="space-y-2 rounded-2xl border-2 border-[#E4E0D7] bg-white p-3.5"
                      >
                        <p className="text-[12.5px] font-extrabold text-[#232427]">
                          {isAr ? field.labelAr : field.labelEn}
                        </p>
                        <div
                          className={`grid grid-cols-1 gap-2.5 ${
                            modalLangMode === 'both' ? 'sm:grid-cols-2' : ''
                          }`}
                        >
                          {showModalAr && (
                            <div className="space-y-1">
                              {modalLangMode === 'both' && (
                                <span className="text-[10.5px] font-extrabold text-[#5D5E64]">
                                  {isAr ? 'عربي' : 'AR'}
                                </span>
                              )}
                              {field.multiline ? (
                                <textarea
                                  rows={3}
                                  dir="rtl"
                                  value={editorModal.facility.ar[field.key]}
                                  placeholder={field.placeholderAr}
                                  onChange={(e) =>
                                    updateModalFacility((cur) => ({
                                      ...cur,
                                      ar: { ...cur.ar, [field.key]: e.target.value },
                                    }))
                                  }
                                  className="w-full resize-y rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 py-2 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                                />
                              ) : (
                                <input
                                  type="text"
                                  dir="rtl"
                                  value={editorModal.facility.ar[field.key]}
                                  placeholder={field.placeholderAr}
                                  onChange={(e) =>
                                    updateModalFacility((cur) => ({
                                      ...cur,
                                      ar: { ...cur.ar, [field.key]: e.target.value },
                                    }))
                                  }
                                  className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                                />
                              )}
                            </div>
                          )}

                          {showModalEn && (
                            <div className="space-y-1">
                              {modalLangMode === 'both' && (
                                <span className="text-[10.5px] font-extrabold text-[#5D5E64]">
                                  EN
                                </span>
                              )}
                              {field.multiline ? (
                                <textarea
                                  rows={3}
                                  dir="ltr"
                                  value={editorModal.facility.en[field.key]}
                                  placeholder={field.placeholderEn}
                                  onChange={(e) =>
                                    updateModalFacility((cur) => ({
                                      ...cur,
                                      en: { ...cur.en, [field.key]: e.target.value },
                                    }))
                                  }
                                  className="w-full resize-y rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 py-2 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                                />
                              ) : (
                                <input
                                  type="text"
                                  dir="ltr"
                                  value={editorModal.facility.en[field.key]}
                                  placeholder={field.placeholderEn}
                                  onChange={(e) =>
                                    updateModalFacility((cur) => ({
                                      ...cur,
                                      en: { ...cur.en, [field.key]: e.target.value },
                                    }))
                                  }
                                  className="h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[13px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                                />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Specs / Highlights CRUD */}
                  <div className="rounded-2xl border-2 border-[#E4E0D7] bg-white p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-extrabold text-[#232427]">
                          {isAr
                            ? `مميزات المرفق (${modalSpecCount})`
                            : `Highlights (${modalSpecCount})`}
                        </p>
                        <p className="text-[11px] font-medium text-[#5D5E64]">
                          {isAr
                            ? 'تظهر كنقاط سريعة أسفل وصف المرفق في الموقع.'
                            : 'Displayed as bullet specs on the public card.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleModalAddSpec}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border-2 border-[#C89119] bg-[#FBF3DC] px-3 text-[11.5px] font-extrabold text-[#6B4A06] hover:bg-[#F5E4B2]"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                        <span>{isAr ? 'إضافة ميزة' : 'Add Highlight'}</span>
                      </button>
                    </div>

                    {modalSpecCount === 0 ? (
                      <p className="mt-3 rounded-xl border border-dashed border-[#C6C0B4] bg-[#FAF9F6] px-3 py-4 text-center text-[12px] font-semibold text-[#64656B]">
                        {isAr
                          ? 'لا توجد مميزات حالياً — اضغط «إضافة ميزة» لإضافة نقطة.'
                          : 'No highlights yet — click Add Highlight.'}
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {Array.from({ length: modalSpecCount }).map((_, idx) => (
                          <div
                            key={`spec-${idx}`}
                            className="flex flex-col gap-2 rounded-xl border border-[#DDD7CB] bg-[#FAF9F6] p-2.5 sm:flex-row sm:items-center"
                          >
                            <div
                              className={`grid min-w-0 flex-1 grid-cols-1 gap-2 ${
                                modalLangMode === 'both' ? 'sm:grid-cols-2' : ''
                              }`}
                            >
                              {showModalAr && (
                                <input
                                  type="text"
                                  dir="rtl"
                                  value={editorModal.facility.ar.specs[idx] ?? ''}
                                  onChange={(e) =>
                                    handleModalUpdateSpec(idx, 'ar', e.target.value)
                                  }
                                  placeholder={isAr ? 'الميزة بالعربية...' : 'Arabic highlight...'}
                                  className="h-[38px] w-full rounded-lg border border-[#C6C0B4] bg-white px-3 text-[12.5px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                />
                              )}
                              {showModalEn && (
                                <input
                                  type="text"
                                  dir="ltr"
                                  value={editorModal.facility.en.specs[idx] ?? ''}
                                  onChange={(e) =>
                                    handleModalUpdateSpec(idx, 'en', e.target.value)
                                  }
                                  placeholder={isAr ? 'الميزة بالإنجليزية...' : 'English highlight...'}
                                  className="h-[38px] w-full rounded-lg border border-[#C6C0B4] bg-white px-3 text-[12.5px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                />
                              )}
                            </div>

                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleModalMoveSpec(idx, 'up')}
                                disabled={idx === 0}
                                aria-label={isAr ? 'أعلى' : 'Up'}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309] disabled:opacity-35"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleModalMoveSpec(idx, 'down')}
                                disabled={idx >= modalSpecCount - 1}
                                aria-label={isAr ? 'أسفل' : 'Down'}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#C6C0B4] bg-white text-[#3A3B3F] hover:border-[#8F6309] disabled:opacity-35"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleModalRemoveSpec(idx)}
                                aria-label={isAr ? 'حذف الميزة' : 'Remove highlight'}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B] hover:opacity-85"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Photo Tab — Direct Upload & Drag-and-Drop ONLY */
                <div className="space-y-4">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setModalDragOver(true);
                    }}
                    onDragLeave={() => setModalDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setModalDragOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) void applyFileToModal(file);
                    }}
                    className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:p-6 ${
                      modalDragOver
                        ? 'border-[#8F6309] bg-[#FBF3DC]/60'
                        : 'border-[#C89119]/75 bg-white'
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#DDD7CB] bg-[#ECE7DC]">
                      {editorModal.facility.image ? (
                        <img
                          src={editorModal.facility.image}
                          alt={
                            (isAr
                              ? editorModal.facility.ar.imageAlt
                              : editorModal.facility.en.imageAlt) ||
                            editorModal.facility.ar.title
                          }
                          className={`h-full w-full object-cover ${
                            modalBusyPhoto ? 'opacity-40' : ''
                          }`}
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#8F6309]">
                          <ImageIcon className="h-10 w-10 opacity-60" strokeWidth={1.6} />
                          <span className="text-[12.5px] font-bold">
                            {isAr ? 'لم يتم رفع صورة بعد' : 'No photo uploaded yet'}
                          </span>
                        </div>
                      )}

                      {modalBusyPhoto && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/75 text-[#6B4A06]">
                          <Loader2 className="h-7 w-7 animate-spin" />
                          <span className="text-[12px] font-extrabold">
                            {isAr ? 'جاري ضغط الصورة...' : 'Optimizing photo...'}
                          </span>
                        </div>
                      )}

                      {editorModal.facility.image && !modalBusyPhoto && (
                        <button
                          type="button"
                          onClick={() =>
                            setZoomPhoto({
                              src: editorModal.facility.image,
                              title:
                                (isAr
                                  ? editorModal.facility.ar.title
                                  : editorModal.facility.en.title) ||
                                (isAr ? 'معاينة الصورة' : 'Photo Preview'),
                            })
                          }
                          className="absolute top-2.5 end-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/90 bg-white/95 text-[#232427] shadow-sm hover:border-[#8F6309] hover:text-[#8F6309]"
                          aria-label={isAr ? 'تكبير الصورة' : 'Zoom photo'}
                        >
                          <ZoomIn className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-[12px] font-semibold text-[#5D5E64]">
                      {isAr
                        ? 'اسحب وأفلت صورة من جهازك هنا أو اضغط زر الرفع. يتم ضغط الصور تلقائياً لسرعة الموقع.'
                        : 'Drag & drop an image from your device or tap Upload. Images are auto-compressed.'}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => modalFileInputRef.current?.click()}
                        className={GOLD_BTN}
                      >
                        <Upload className="h-4 w-4" strokeWidth={2.4} />
                        <span>
                          {editorModal.facility.image
                            ? isAr ? 'استبدال الصورة من الجهاز' : 'Replace from Device'
                            : isAr ? 'رفع صورة من الجهاز' : 'Upload from Device'}
                        </span>
                      </button>

                      {modalIsCustomPhoto && modalDefaultRef && (
                        <button
                          type="button"
                          onClick={() =>
                            updateModalFacility((cur) => ({
                              ...cur,
                              image: modalDefaultRef.image,
                              ar: { ...cur.ar, imageAlt: modalDefaultRef.ar.imageAlt },
                              en: { ...cur.en, imageAlt: modalDefaultRef.en.imageAlt },
                            }))
                          }
                          className={SOFT_WHITE_BTN}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{isAr ? 'استعادة الصورة الأصلية' : 'Restore Original'}</span>
                        </button>
                      )}

                      {editorModal.facility.image && !modalDefaultRef && (
                        <button
                          type="button"
                          onClick={() => updateModalFacility((cur) => ({ ...cur, image: '' }))}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-4 text-[12px] font-bold text-[#8F212B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{isAr ? 'إزالة الصورة' : 'Remove Photo'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Alt Text Fields */}
                  <div className="grid grid-cols-1 gap-3 rounded-2xl border-2 border-[#E4E0D7] bg-white p-3.5 sm:grid-cols-2 sm:p-4">
                    <div className="space-y-1">
                      <label className="text-[12px] font-extrabold text-[#232427]">
                        {isAr ? 'وصف الصورة بالعربية (اختياري)' : 'Arabic Alt Text (optional)'}
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={editorModal.facility.ar.imageAlt}
                        onChange={(e) =>
                          updateModalFacility((cur) => ({
                            ...cur,
                            ar: { ...cur.ar, imageAlt: e.target.value },
                          }))
                        }
                        placeholder={isAr ? 'مثال: المسبح الداخلي في برام' : 'Arabic alt text...'}
                        className="h-[40px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[12.5px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[12px] font-extrabold text-[#232427]">
                        {isAr ? 'وصف الصورة بالإنجليزية (اختياري)' : 'English Alt Text (optional)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editorModal.facility.en.imageAlt}
                        onChange={(e) =>
                          updateModalFacility((cur) => ({
                            ...cur,
                            en: { ...cur.en, imageAlt: e.target.value },
                          }))
                        }
                        placeholder="e.g. Indoor swimming pool at Bram"
                        className="h-[40px] w-full rounded-xl border-2 border-[#C6C0B4] bg-[#FCFBF8] px-3 text-[12.5px] font-semibold text-[#232427] focus:border-[#8F6309] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t-2 border-[#DDD7CB] bg-white px-4 py-3 sm:px-6">
              <div>
                {editorModal.mode === 'edit' && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = editorModal.facility;
                      setEditorModal(null);
                      setConfirmState({ kind: 'delete', facility: target });
                    }}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 text-[12px] font-bold text-[#8F212B] hover:opacity-90"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isAr ? 'حذف المرفق' : 'Delete'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorModal(null)}
                  className={SOFT_WHITE_BTN}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="button" onClick={handleSaveModal} className={GOLD_BTN}>
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                  <span>{isAr ? 'حفظ ونشر' : 'Save & Publish'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          FULL-SCREEN ZOOM LIGHTBOX
         ====================================================== */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-[260] flex flex-col items-center justify-center bg-[#232427]/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setZoomPhoto(null)}
            aria-label={isAr ? 'إغلاق المعاينة' : 'Close preview'}
            className="absolute top-4 end-4 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/80 bg-white/95 text-[#232427] shadow-md hover:border-[#8F6309]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={zoomPhoto.src}
            alt={zoomPhoto.title}
            className="max-h-[82dvh] max-w-[94vw] rounded-2xl border-2 border-white/30 object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="mt-3 rounded-full bg-white/95 px-4 py-1 text-[13px] font-extrabold text-[#232427] shadow">
            {zoomPhoto.title}
          </p>
        </div>
      )}

      {/* ======================================================
          IN-APP CONFIRMATION MODAL
         ====================================================== */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[250] flex items-center justify-center bg-[#232427]/50 p-4 backdrop-blur-[2px]"
          onClick={() => setConfirmState(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border-2 border-[#C6C0B4] bg-white p-5 text-center shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 ${
                confirmState.kind === 'delete'
                  ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                  : 'border-[#C89119] bg-[#FBF3DC] text-[#8F6309]'
              }`}
            >
              {confirmState.kind === 'delete' ? (
                <Trash2 className="h-6 w-6" strokeWidth={2.2} />
              ) : (
                <RotateCcw className="h-6 w-6" strokeWidth={2.2} />
              )}
            </div>

            <h3 className="mt-4 text-[17.5px] font-extrabold text-[#232427]">
              {confirmState.kind === 'delete'
                ? isAr
                  ? `هل أنت متأكد من حذف «${confirmState.facility.ar.title || confirmState.facility.en.title}»؟`
                  : `Delete "${confirmState.facility.en.title || confirmState.facility.ar.title}"?`
                : confirmState.kind === 'resetFacilities'
                  ? isAr
                    ? 'استعادة المرافق والخدمات الافتراضية؟'
                    : 'Restore default facilities?'
                  : isAr
                    ? 'استعادة نصوص وتنويه الصفحة للأصل؟'
                    : 'Restore default facilities page texts?'}
            </h3>

            <p className="mt-2 text-[13px] font-medium leading-relaxed text-[#55565C]">
              {confirmState.kind === 'delete'
                ? isAr
                  ? 'سيتم حذف هذا المرفق وصورته مباشرة ولن يظهر للضيوف في الموقع.'
                  : 'This facility and its photo will be removed live from the website.'
                : confirmState.kind === 'resetFacilities'
                  ? isAr
                    ? 'ستعود جميع البطاقات والصور الافتراضية الأصلية. لن تتأثر نصوص الصفحات الأخرى.'
                    : 'All default facility cards and photos will be restored.'
                  : isAr
                    ? 'سيتم إرجاع عناوين وتنويهات تبويب المرافق فقط إلى الصياغة الأصلية.'
                    : 'Only the facilities tab and notice texts will return to defaults.'}
            </p>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className={SOFT_WHITE_BTN}
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={executeConfirm}
                className={
                  confirmState.kind === 'delete'
                    ? 'inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#8F212B] bg-[#C4505B] px-5 text-[12.5px] font-bold text-white hover:opacity-90'
                    : GOLD_BTN
                }
              >
                <Check className="h-4 w-4" strokeWidth={2.4} />
                <span>
                  {confirmState.kind === 'delete'
                    ? isAr ? 'نعم، احذفه' : 'Yes, Delete'
                    : isAr ? 'نعم، استعادة' : 'Yes, Restore'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminServicesView;
