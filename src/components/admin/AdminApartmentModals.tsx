import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Info,
  Layers,
  Percent,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminLang, UnitStatus } from '../../data/adminMockData';
import type { ApartmentPhoto } from '../../data/apartmentsContent';
import {
  APARTMENT_STATUS_META,
  CATEGORY_BADGE_TONES,
  useApartments,
  type BulkAdjustOptions,
  type ManagedApartment,
} from '../../context/ApartmentsContext';
import { BramDropdownSelect } from './AdminReservationModals';
import { ApartmentImagesEditor } from './ApartmentImagesEditor';

const LABEL_CLS = 'mb-1.5 block text-[11.5px] font-bold text-[#4E4F54]';
const INPUT_CLS =
  'h-[42px] w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 text-[13px] font-semibold text-[#232427] placeholder:text-[#8A8B92] focus:border-[#8F6309] focus:outline-none';
const TEXTAREA_CLS =
  'w-full rounded-xl border-2 border-[#C6C0B4] bg-white p-3 text-[13px] font-medium leading-relaxed text-[#232427] placeholder:text-[#8A8B92] focus:border-[#8F6309] focus:outline-none';
const GOLD_BTN =
  'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-5 py-1.5 text-[13px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]';

const QUICK_AMENITIES_AR = [
  'واي فاي فائق السرعة',
  'تكييف مركزي هادئ',
  'شاشة ذكية 55 بوصة',
  'مطبخ مجهز بالكامل',
  'آلة قهوة وغلاية',
  'دخول ذكي بالبطاقة',
  'مواقف خاصة للنزلاء',
  'خزنة أمانات شخصية',
];

export interface EditApartmentModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  apartment: ManagedApartment | null;
  existingNumbers: number[];
  suggestedNumber: number;
  lang: AdminLang;
  onClose: () => void;
  onSave: (saved: ManagedApartment) => void;
  onDeleteRequest?: (apt: ManagedApartment) => void;
  onOpenCategories?: () => void;
}

export function EditApartmentModal({
  isOpen,
  mode,
  apartment,
  existingNumbers,
  suggestedNumber,
  lang,
  onClose,
  onSave,
  onDeleteRequest,
  onOpenCategories,
}: EditApartmentModalProps) {
  const isAr = lang === 'ar';
  const { categories, getCategoryMeta } = useApartments();

  const [activeTab, setActiveTab] = useState<'details' | 'images'>('details');
  const [number, setNumber] = useState(suggestedNumber);
  const [category, setCategory] = useState<string>(categories[0]?.id ?? 'studio');
  const [floor, setFloor] = useState(1);
  const [areaSqm, setAreaSqm] = useState(48);
  const [guests, setGuests] = useState(2);
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [nightlyPrice, setNightlyPrice] = useState(480);
  const [status, setStatus] = useState<UnitStatus>('available');
  const [enabled, setEnabled] = useState(true);
  const [notes, setNotes] = useState('');

  // Editable Image & Gallery State
  const [coverImage, setCoverImage] = useState('');
  const [gallery, setGallery] = useState<ApartmentPhoto[]>([]);

  const [nameAr, setNameAr] = useState('');
  const [bedsAr, setBedsAr] = useState('');
  const [kitchenAr, setKitchenAr] = useState('');
  const [descAr, setDescAr] = useState('');
  const [featuresAr, setFeaturesAr] = useState<string[]>([]);
  const [newFeatureAr, setNewFeatureAr] = useState('');

  const [nameEn, setNameEn] = useState('');
  const [bedsEn, setBedsEn] = useState('');
  const [kitchenEn, setKitchenEn] = useState('');
  const [descEn, setDescEn] = useState('');

  const [textTab, setTextTab] = useState<'ar' | 'en'>('ar');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setActiveTab('details');
    setTextTab(isAr ? 'ar' : 'en');
    setNewFeatureAr('');

    if (mode === 'edit' && apartment) {
      const catMeta = getCategoryMeta(apartment.category);
      const initCover = apartment.image || catMeta.defaultImage;
      const initGallery =
        apartment.gallery?.length > 0
          ? apartment.gallery.map((g) => ({ ...g }))
          : [{ src: initCover, alt: apartment.ar.name }];

      setNumber(apartment.number);
      setCategory(apartment.category);
      setFloor(apartment.floor);
      setAreaSqm(apartment.areaSqm);
      setGuests(apartment.guests);
      setBedrooms(apartment.bedrooms);
      setBathrooms(apartment.bathrooms);
      setNightlyPrice(apartment.nightlyPrice);
      setStatus(apartment.status);
      setEnabled(apartment.enabled);
      setNotes(apartment.notes || '');
      setCoverImage(initCover);
      setGallery(initGallery);
      setNameAr(apartment.ar.name);
      setBedsAr(apartment.ar.bedsLabel);
      setKitchenAr(apartment.ar.kitchenLabel);
      setDescAr(apartment.ar.description);
      setFeaturesAr([...apartment.ar.features]);
      setNameEn(apartment.en.name);
      setBedsEn(apartment.en.bedsLabel);
      setKitchenEn(apartment.en.kitchenLabel);
      setDescEn(apartment.en.description);
    } else {
      const defaultCat = categories[0]?.id ?? 'studio';
      const catMeta = getCategoryMeta(defaultCat);
      setNumber(suggestedNumber);
      setCategory(defaultCat);
      setFloor(1);
      setAreaSqm(52);
      setGuests(3);
      setBedrooms(1);
      setBathrooms(1);
      setNightlyPrice(490);
      setStatus('available');
      setEnabled(true);
      setNotes('');
      setCoverImage(catMeta.defaultImage);
      setGallery(catMeta.defaultGallery.map((g) => ({ ...g })));
      setNameAr(`الشقة ${suggestedNumber}`);
      setBedsAr('سرير كينج مريح');
      setKitchenAr('مطبخ مجهز بالكامل');
      setDescAr('شقة فندقية أنيقة ضمن مجموعة برام في حي الصفا، مؤثثة بتصميم عصري هادئ يلائم إقامة العائلات والمسافرين.');
      setFeaturesAr(['واي فاي فائق السرعة', 'تكييف مركزي هادئ', 'شاشة ذكية 55 بوصة', 'مطبخ مجهز بالكامل']);
      setNameEn(`Apartment ${suggestedNumber}`);
      setBedsEn('King Bed');
      setKitchenEn('Equipped Kitchen');
      setDescEn('Refined hotel apartment within Bram Al-Safa featuring calm modern finishes and full guest comfort.');
    }
  }, [isOpen, mode, apartment, suggestedNumber, isAr, categories, getCategoryMeta]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const catMeta = getCategoryMeta(category);
  const effectiveCover = coverImage || gallery[0]?.src || catMeta.defaultImage;

  function addFeature(label: string) {
    const clean = label.trim();
    if (!clean) return;
    if (featuresAr.includes(clean)) return;
    setFeaturesAr((prev) => [...prev, clean]);
    setNewFeatureAr('');
  }

  function removeFeature(idx: number) {
    setFeaturesAr((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!Number.isFinite(number) || number < 1) {
      setActiveTab('details');
      setError(isAr ? 'يرجى إدخال رقم شقة صحيح.' : 'Please enter a valid apartment number.');
      return;
    }

    const isDuplicate = existingNumbers.some(
      (n) => n === number && (mode === 'create' || n !== apartment?.number)
    );
    if (isDuplicate) {
      setActiveTab('details');
      setError(
        isAr
          ? `رقم الشقة (${number}) مستخدم بالفعل، يرجى اختيار رقم آخر.`
          : `Apartment number (${number}) already exists.`
      );
      return;
    }

    if (nightlyPrice <= 0) {
      setActiveTab('details');
      setError(isAr ? 'سعر الليلة يجب أن يكون أكبر من صفر.' : 'Nightly rate must be greater than zero.');
      return;
    }
    if (areaSqm < 10) {
      setActiveTab('details');
      setError(isAr ? 'يرجى إدخال مساحة صحيحة (10 م² على الأقل).' : 'Please enter a valid area (min 10 sqm).');
      return;
    }
    if (guests < 1) {
      setActiveTab('details');
      setError(isAr ? 'الطاقة الاستيعابية يجب أن تكون ضيفاً واحداً على الأقل.' : 'Guest capacity must be at least 1.');
      return;
    }

    const finalNameAr = nameAr.trim() || `الشقة ${number}`;
    const finalNameEn = nameEn.trim() || `Apartment ${number}`;
    const finalGallery =
      gallery.length > 0 ? gallery : [{ src: effectiveCover, alt: finalNameAr }];

    const saved: ManagedApartment = {
      id: mode === 'edit' && apartment ? apartment.id : `apt-${number}-${Date.now()}`,
      number: Math.round(number),
      category,
      floor: Math.max(0, Math.round(floor)),
      areaSqm: Math.round(areaSqm),
      guests: Math.round(guests),
      bedrooms: Math.max(0, Math.round(bedrooms)),
      bathrooms: Math.max(1, Math.round(bathrooms)),
      nightlyPrice: Math.round(nightlyPrice),
      status,
      enabled,
      notes: notes.trim(),
      image: effectiveCover,
      gallery: finalGallery,
      customImages: true,
      ar: {
        name: finalNameAr,
        categoryLabel: catMeta.ar,
        shortSpec: `${Math.round(guests)} ضيوف · ${Math.round(areaSqm)} م²`,
        secondarySpec: [bedsAr.trim(), kitchenAr.trim()].filter(Boolean).join(' · '),
        bedsLabel: bedsAr.trim() || 'سرير مريح',
        kitchenLabel: kitchenAr.trim() || 'مطبخ مجهز',
        description: descAr.trim(),
        imageAlt: finalNameAr,
        features: featuresAr,
      },
      en: {
        name: finalNameEn,
        categoryLabel: catMeta.en,
        shortSpec: `${Math.round(guests)} guests · ${Math.round(areaSqm)} sqm`,
        secondarySpec: [bedsEn.trim(), kitchenEn.trim()].filter(Boolean).join(' · '),
        bedsLabel: bedsEn.trim() || 'Comfortable Bed',
        kitchenLabel: kitchenEn.trim() || 'Equipped Kitchen',
        description: descEn.trim(),
        imageAlt: finalNameEn,
        features:
          mode === 'edit' && apartment?.en.features.length
            ? apartment.en.features
            : featuresAr,
      },
    };

    onSave(saved);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[185] flex items-center justify-center bg-[#232427]/45 p-3 backdrop-blur-[3px] sm:p-5"
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] shadow-[0_28px_70px_-20px_rgba(35,36,39,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 border-b-2 border-[#DDD7CB] bg-white px-4 pt-3.5 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={effectiveCover}
                alt=""
                className="h-12 w-16 shrink-0 rounded-xl border-2 border-[#D4CEC2] object-cover"
              />
              <div>
                <p className="text-[11px] font-bold text-[#8F6309]">
                  {mode === 'create'
                    ? isAr ? 'إضافة شقة جديدة' : 'Add Apartment'
                    : isAr ? 'تعديل بيانات وصور الشقة' : 'Edit Apartment & Images'}
                </p>
                <h3 className="text-[16.5px] font-extrabold text-[#232427] sm:text-[19px]">
                  {mode === 'create'
                    ? isAr ? `إنشاء ${nameAr || `الشقة ${number}`}` : `Create ${nameEn || `Apartment ${number}`}`
                    : isAr ? apartment?.ar.name : apartment?.en.name}
                </h3>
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

          {/* Modal Tabs: Data & Images */}
          <div className="mt-3 flex items-center gap-2 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 text-[12px] font-bold transition-all sm:flex-none sm:px-4 ${
                activeTab === 'details'
                  ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                  : 'border-[#DDD7CB] bg-[#FAF9F6] text-[#4E4F54] hover:border-[#C89119]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{isAr ? 'البيانات والتفاصيل' : 'Details & Specs'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('images')}
              className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-3 text-[12px] font-bold transition-all sm:flex-none sm:px-4 ${
                activeTab === 'images'
                  ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                  : 'border-[#DDD7CB] bg-[#FAF9F6] text-[#4E4F54] hover:border-[#C89119]'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>{isAr ? 'الصور والمعرض' : 'Photos & Gallery'}</span>
              <span
                className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10.5px] font-extrabold tabular-nums ${
                  activeTab === 'images' ? 'bg-white/85 text-[#1B1B1D]' : 'bg-white text-[#8F6309]'
                }`}
              >
                {gallery.length}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-2xl border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 py-2.5 text-[12.5px] font-bold text-[#8F212B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'images' ? (
            <ApartmentImagesEditor
              coverImage={effectiveCover}
              gallery={gallery}
              apartmentName={isAr ? nameAr || `الشقة ${number}` : nameEn || `Apartment ${number}`}
              lang={lang}
              onChange={(nextCover, nextGallery) => {
                setCoverImage(nextCover);
                setGallery(nextGallery);
              }}
            />
          ) : (
            <>
              {/* Core Specs */}
              <div className="rounded-2xl border-2 border-[#DDD7CB] bg-white p-3.5 sm:p-4">
                <p className="mb-3 text-[12.5px] font-extrabold text-[#232427]">
                  {isAr ? 'البيانات الأساسية والتسعير' : 'Core Specifications & Rate'}
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className={LABEL_CLS}>{isAr ? 'رقم الشقة' : 'Apt Number'}</label>
                    <input
                      type="number"
                      min={1}
                      value={number}
                      onChange={(e) => {
                        const nextNum = Number(e.target.value) || 0;
                        setNumber(nextNum);
                        if (mode === 'create' && nextNum > 0) {
                          setNameAr(`الشقة ${nextNum}`);
                          setNameEn(`Apartment ${nextNum}`);
                        }
                      }}
                      className={`${INPUT_CLS} tabular-nums`}
                      required
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-2">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label className="text-[11.5px] font-bold text-[#4E4F54]">
                        {isAr ? 'فئة الشقة' : 'Category'}
                      </label>
                      {onOpenCategories && (
                        <button
                          type="button"
                          onClick={onOpenCategories}
                          className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-extrabold text-[#8F6309] hover:underline"
                        >
                          <Layers className="h-3 w-3" />
                          <span>{isAr ? 'إدارة الفئات' : 'Manage'}</span>
                        </button>
                      )}
                    </div>
                    <BramDropdownSelect<string>
                      value={category}
                      onChange={(nextCat) => {
                        setCategory(nextCat);
                        if (mode === 'create') {
                          const meta = getCategoryMeta(nextCat);
                          setCoverImage(meta.defaultImage);
                          setGallery(meta.defaultGallery.map((g) => ({ ...g })));
                        }
                      }}
                      triggerClassName="min-h-[42px] border-[#C6C0B4] bg-white text-[12.5px] text-[#232427] hover:border-[#8F6309]"
                      options={categories.map((c) => ({
                        value: c.id,
                        label: isAr ? c.ar : c.en,
                        dotClass: CATEGORY_BADGE_TONES[c.tone]?.dot ?? 'bg-[#C89119]',
                      }))}
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLS}>{isAr ? 'سعر الليلة (ر.س)' : 'Nightly Rate (SAR)'}</label>
                    <input
                      type="number"
                      min={50}
                      step={5}
                      value={nightlyPrice}
                      onChange={(e) => setNightlyPrice(Number(e.target.value) || 0)}
                      className={`${INPUT_CLS} font-extrabold text-[#6B4A06] tabular-nums`}
                      required
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLS}>{isAr ? 'الدور' : 'Floor'}</label>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      value={floor}
                      onChange={(e) => setFloor(Number(e.target.value) || 0)}
                      className={`${INPUT_CLS} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLS}>{isAr ? 'المساحة (م²)' : 'Area (sqm)'}</label>
                    <input
                      type="number"
                      min={10}
                      value={areaSqm}
                      onChange={(e) => setAreaSqm(Number(e.target.value) || 0)}
                      className={`${INPUT_CLS} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLS}>{isAr ? 'عدد الضيوف (السعة)' : 'Guest Capacity'}</label>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value) || 1)}
                      className={`${INPUT_CLS} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLS}>{isAr ? 'غرف / حمامات' : 'Bedrooms / Baths'}</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={bedrooms}
                        onChange={(e) => setBedrooms(Number(e.target.value) || 0)}
                        aria-label={isAr ? 'غرف النوم' : 'Bedrooms'}
                        title={isAr ? 'غرف النوم' : 'Bedrooms'}
                        className={`${INPUT_CLS} px-2 text-center tabular-nums`}
                      />
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={bathrooms}
                        onChange={(e) => setBathrooms(Number(e.target.value) || 1)}
                        aria-label={isAr ? 'دورات المياه' : 'Bathrooms'}
                        title={isAr ? 'دورات المياه' : 'Bathrooms'}
                        className={`${INPUT_CLS} px-2 text-center tabular-nums`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Operational Status & Website Visibility ONLY (ZERO person/housekeeper binding!) */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border-2 border-[#DDD7CB] bg-white p-3.5 sm:grid-cols-2 sm:p-4">
                <div>
                  <p className={LABEL_CLS}>{isAr ? 'حالة الشقة' : 'Apartment Status'}</p>
                  <BramDropdownSelect<UnitStatus>
                    value={status}
                    onChange={setStatus}
                    triggerClassName={`min-h-[42px] text-[12.5px] ${APARTMENT_STATUS_META[status].select}`}
                    options={(Object.keys(APARTMENT_STATUS_META) as UnitStatus[]).map((k) => ({
                      value: k,
                      label: isAr ? APARTMENT_STATUS_META[k].ar : APARTMENT_STATUS_META[k].en,
                      dotClass: APARTMENT_STATUS_META[k].dot,
                    }))}
                  />
                </div>

                <div>
                  <p className={LABEL_CLS}>{isAr ? 'الظهور في الموقع والحجز' : 'Site Visibility'}</p>
                  <button
                    type="button"
                    onClick={() => setEnabled((v) => !v)}
                    className={`flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 text-[12.5px] font-bold transition-colors ${
                      enabled
                        ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                        : 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                    }`}
                  >
                    {enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    <span>
                      {enabled
                        ? isAr ? 'ظاهرة ومتاحة للحجز' : 'Visible for Booking'
                        : isAr ? 'مخفية عن الموقع' : 'Hidden from Site'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Bilingual Copy */}
              <div className="rounded-2xl border-2 border-[#DDD7CB] bg-white p-3.5 sm:p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12.5px] font-extrabold text-[#232427]">
                    {isAr ? 'النصوص والتفاصيل الظاهرة للضيوف' : 'Guest-Facing Copy'}
                  </p>
                  <div className="inline-flex rounded-full border-2 border-[#D4CEC2] bg-[#FAF9F6] p-0.5">
                    {(['ar', 'en'] as const).map((tLang) => (
                      <button
                        key={tLang}
                        type="button"
                        onClick={() => setTextTab(tLang)}
                        className={`cursor-pointer rounded-full px-3.5 py-1 text-[11.5px] font-bold transition-colors ${
                          textTab === tLang
                            ? 'bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                            : 'text-[#5D5E64] hover:text-[#232427]'
                        }`}
                      >
                        {tLang === 'ar' ? 'العربية' : 'English'}
                      </button>
                    ))}
                  </div>
                </div>

                {textTab === 'ar' ? (
                  <div className="space-y-3" dir="rtl">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLS}>اسم الشقة</label>
                        <input
                          type="text"
                          value={nameAr}
                          onChange={(e) => setNameAr(e.target.value)}
                          placeholder="الشقة 101"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>تجهيز الأسرّة</label>
                        <input
                          type="text"
                          value={bedsAr}
                          onChange={(e) => setBedsAr(e.target.value)}
                          placeholder="سرير كينج"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>تجهيز المطبخ</label>
                        <input
                          type="text"
                          value={kitchenAr}
                          onChange={(e) => setKitchenAr(e.target.value)}
                          placeholder="مطبخ مجهز"
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={LABEL_CLS}>وصف الشقة</label>
                      <textarea
                        rows={3}
                        value={descAr}
                        onChange={(e) => setDescAr(e.target.value)}
                        placeholder="اكتب وصفاً مختصراً وأنيقاً للشقة..."
                        className={TEXTAREA_CLS}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3" dir="ltr">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLS}>Apartment Name</label>
                        <input
                          type="text"
                          value={nameEn}
                          onChange={(e) => setNameEn(e.target.value)}
                          placeholder="Apartment 101"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Beds Label</label>
                        <input
                          type="text"
                          value={bedsEn}
                          onChange={(e) => setBedsEn(e.target.value)}
                          placeholder="King Bed"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Kitchen Label</label>
                        <input
                          type="text"
                          value={kitchenEn}
                          onChange={(e) => setKitchenEn(e.target.value)}
                          placeholder="Full Kitchen"
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Description</label>
                      <textarea
                        rows={3}
                        value={descEn}
                        onChange={(e) => setDescEn(e.target.value)}
                        placeholder="Short refined apartment description..."
                        className={TEXTAREA_CLS}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Amenities CRUD */}
              <div className="rounded-2xl border-2 border-[#DDD7CB] bg-white p-3.5 sm:p-4">
                <p className="mb-2.5 text-[12.5px] font-extrabold text-[#232427]">
                  {isAr ? `المزايا والمرافق داخل الشقة (${featuresAr.length})` : `Apartment Amenities (${featuresAr.length})`}
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFeatureAr}
                    onChange={(e) => setNewFeatureAr(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFeature(newFeatureAr);
                      }
                    }}
                    placeholder={isAr ? 'أضف ميزة جديدة (مثال: شرفة خاصة)...' : 'Add amenity...'}
                    className={INPUT_CLS}
                  />
                  <button
                    type="button"
                    onClick={() => addFeature(newFeatureAr)}
                    className="inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-1 rounded-xl border-2 border-[#C89119] bg-[#FBF3DC] px-3.5 text-[12.5px] font-bold text-[#6B4A06] transition-colors hover:bg-[#F5E4B2]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{isAr ? 'إضافة' : 'Add'}</span>
                  </button>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {QUICK_AMENITIES_AR.filter((q) => !featuresAr.includes(q))
                    .slice(0, 5)
                    .map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => addFeature(chip)}
                        className="cursor-pointer rounded-full border border-dashed border-[#C6C0B4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-bold text-[#5D5E64] transition-colors hover:border-[#8F6309] hover:bg-[#FBF3DC] hover:text-[#6B4A06]"
                      >
                        + {chip}
                      </button>
                    ))}
                </div>

                {featuresAr.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#ECE7DC] pt-3">
                    {featuresAr.map((feat, idx) => (
                      <span
                        key={`${feat}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#C6C0B4] bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#232427]"
                      >
                        <span>{feat}</span>
                        <button
                          type="button"
                          onClick={() => removeFeature(idx)}
                          aria-label={isAr ? `حذف ${feat}` : `Remove ${feat}`}
                          className="cursor-pointer rounded-full text-[#8F212B] hover:bg-[#FDEAEB]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Internal Notes */}
              <div className="rounded-2xl border-2 border-[#DDD7CB] bg-white p-3.5 sm:p-4">
                <label className={LABEL_CLS}>
                  {isAr ? 'ملاحظات إدارية داخلية (لا تظهر للضيوف)' : 'Internal Admin Notes'}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isAr ? 'ملاحظات خاصة بهذه الشقة...' : 'Optional note...'}
                  className={TEXTAREA_CLS}
                />
              </div>
            </>
          )}
        </div>

        {/* Footer — ZERO black buttons */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t-2 border-[#DDD7CB] bg-white px-4 py-3 sm:px-6">
          <div>
            {mode === 'edit' && apartment && onDeleteRequest && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDeleteRequest(apartment);
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-3.5 text-[12px] font-bold text-[#8F212B] transition-colors hover:bg-[#F9D8DB]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isAr ? 'حذف الشقة' : 'Delete'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white px-4 text-[13px] font-bold text-[#2B2C30] transition-colors hover:border-[#8F6309] hover:text-[#8F6309]"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" className={GOLD_BTN}>
              <Check className="h-4 w-4" strokeWidth={2.6} />
              <span>
                {mode === 'create'
                  ? isAr ? 'حفظ وإضافة الشقة' : 'Save Apartment'
                  : isAr ? 'حفظ التعديلات' : 'Save Changes'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export interface BulkPriceModalProps {
  isOpen: boolean;
  apartments: ManagedApartment[];
  lang: AdminLang;
  onClose: () => void;
  onApply: (options: BulkAdjustOptions) => void;
}

export function BulkPriceModal({
  isOpen,
  apartments,
  lang,
  onClose,
  onApply,
}: BulkPriceModalProps) {
  const isAr = lang === 'ar';
  const { categories } = useApartments();
  const [scope, setScope] = useState<'all' | string>('all');
  const [mode, setMode] = useState<'percent' | 'fixed'>('percent');
  const [direction, setDirection] = useState<'increase' | 'decrease'>('increase');
  const [amount, setAmount] = useState(10);

  const affected = useMemo(
    () => (scope === 'all' ? apartments : apartments.filter((a) => a.category === scope)),
    [apartments, scope]
  );

  const signedDelta = direction === 'increase' ? Math.abs(amount) : -Math.abs(amount);

  const sample = affected[0];
  const sampleNext = sample
    ? Math.max(
        50,
        mode === 'percent'
          ? Math.round(sample.nightlyPrice * (1 + signedDelta / 100))
          : Math.round(sample.nightlyPrice + signedDelta)
      )
    : 0;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[190] flex items-center justify-center bg-[#232427]/45 p-3 backdrop-blur-[3px] sm:p-5"
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] shadow-[0_28px_70px_-20px_rgba(35,36,39,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#DDD7CB] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]">
              <Percent className="h-4.5 w-4.5" strokeWidth={2.4} />
            </span>
            <div>
              <h3 className="text-[16px] font-extrabold text-[#232427]">
                {isAr ? 'تعديل الأسعار الجماعي' : 'Bulk Price Adjustment'}
              </h3>
              <p className="text-[11.5px] font-medium text-[#5D5E64]">
                {isAr ? 'ينعكس فوراً في الموقع وصفحة الحجز' : 'Updates website & booking instantly'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6C0B4] bg-white text-[#2B2C30] hover:border-[#8F6309]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5 p-5">
          {/* Clear Professional Explanation Note */}
          <div className="flex items-start gap-2.5 rounded-2xl border-2 border-[#7BA3C9] bg-[#EEF5FB] px-3.5 py-3 text-[12px] leading-relaxed text-[#1E4B73]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.3} />
            <div className="space-y-1">
              <p className="font-extrabold">
                {isAr ? 'ما وظيفة تعديل الأسعار الجماعي؟' : 'What does Bulk Price Adjustment do?'}
              </p>
              <p className="font-semibold text-[#23527A]">
                {isAr
                  ? 'يتيح لك رفع أو تخفيض سعر الليلة لجميع الشقق أو لفئة محددة دفعة واحدة بنسبة مئوية (%) أو بمبلغ ثابت بالريال، بدلاً من تعديل كل شقة على حدة في المواسم أو أوقات العروض.'
                  : 'Quickly increase or decrease nightly rates for all apartments or a chosen category at once by percentage (%) or fixed SAR — ideal for seasons and promotions.'}
              </p>
              <p className="text-[11px] font-bold text-[#1E4B73]/90">
                {isAr
                  ? '• يظهر السعر الجديد فوراً في الموقع وصفحة الحجز، ولا يؤثر على الحجوزات المؤكدة السابقة.'
                  : '• Updates website & new bookings immediately without changing past confirmed bookings.'}
              </p>
            </div>
          </div>

          <div>
            <p className={LABEL_CLS}>{isAr ? 'نطاق التعديل' : 'Target Scope'}</p>
            <BramDropdownSelect<string>
              value={scope}
              onChange={setScope}
              triggerClassName="min-h-[42px] border-[#C6C0B4] bg-white text-[13px] text-[#232427]"
              options={[
                {
                  value: 'all',
                  label: isAr ? `جميع الشقق (${apartments.length})` : `All Apartments (${apartments.length})`,
                  dotClass: 'bg-[#C89119]',
                },
                ...categories.map((c) => ({
                  value: c.id,
                  label: `${isAr ? c.ar : c.en} (${apartments.filter((a) => a.category === c.id).length})`,
                  dotClass: CATEGORY_BADGE_TONES[c.tone]?.dot ?? 'bg-[#2C6BA0]',
                })),
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <p className={LABEL_CLS}>{isAr ? 'الاتجاه' : 'Direction'}</p>
              <div className="grid grid-cols-2 gap-1 rounded-xl border-2 border-[#D4CEC2] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setDirection('increase')}
                  className={`min-h-[34px] cursor-pointer rounded-lg text-[12px] font-bold transition-colors ${
                    direction === 'increase'
                      ? 'bg-[#EBF7EE] text-[#165528] ring-1 ring-[#79BE8C]'
                      : 'text-[#5D5E64]'
                  }`}
                >
                  {isAr ? 'زيادة +' : 'Increase +'}
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('decrease')}
                  className={`min-h-[34px] cursor-pointer rounded-lg text-[12px] font-bold transition-colors ${
                    direction === 'decrease'
                      ? 'bg-[#FDEAEB] text-[#8F212B] ring-1 ring-[#DA8A91]'
                      : 'text-[#5D5E64]'
                  }`}
                >
                  {isAr ? 'تخفيض −' : 'Decrease −'}
                </button>
              </div>
            </div>

            <div>
              <p className={LABEL_CLS}>{isAr ? 'طريقة الحساب' : 'Type'}</p>
              <div className="grid grid-cols-2 gap-1 rounded-xl border-2 border-[#D4CEC2] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setMode('percent')}
                  className={`min-h-[34px] cursor-pointer rounded-lg text-[12px] font-bold transition-colors ${
                    mode === 'percent'
                      ? 'bg-[#FBF3DC] text-[#6B4A06] ring-1 ring-[#C89119]'
                      : 'text-[#5D5E64]'
                  }`}
                >
                  %
                </button>
                <button
                  type="button"
                  onClick={() => setMode('fixed')}
                  className={`min-h-[34px] cursor-pointer rounded-lg text-[12px] font-bold transition-colors ${
                    mode === 'fixed'
                      ? 'bg-[#FBF3DC] text-[#6B4A06] ring-1 ring-[#C89119]'
                      : 'text-[#5D5E64]'
                  }`}
                >
                  {isAr ? 'ر.س' : 'SAR'}
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>
              {mode === 'percent'
                ? isAr ? 'النسبة المئوية (%)' : 'Percentage (%)'
                : isAr ? 'المبلغ (ر.س لكل ليلة)' : 'Amount (SAR / night)'}
            </label>
            <input
              type="number"
              min={1}
              max={mode === 'percent' ? 90 : 5000}
              value={amount}
              onChange={(e) => setAmount(Math.max(1, Number(e.target.value) || 1))}
              className={`${INPUT_CLS} text-[15px] font-extrabold tabular-nums`}
            />
          </div>

          <div className="rounded-2xl border-2 border-[#C89119] bg-[#FBF3DC] p-3.5 text-[12.5px]">
            <p className="font-bold text-[#5C4005]">
              {isAr
                ? `الشقق المتأثرة: ${affected.length} شقة`
                : `Affected apartments: ${affected.length}`}
            </p>
            {sample && (
              <p className="mt-1 font-extrabold text-[#232427] tabular-nums">
                {isAr
                  ? `مثال (${sample.ar.name}): ${sample.nightlyPrice} ر.س ← ${sampleNext} ر.س`
                  : `Example (${sample.en.name}): ${sample.nightlyPrice} SAR → ${sampleNext} SAR`}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t-2 border-[#DDD7CB] bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border-2 border-[#C6C0B4] bg-white px-4 text-[12.5px] font-bold text-[#2B2C30] hover:border-[#8F6309]"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            disabled={affected.length === 0}
            onClick={() => {
              onApply({ scope, mode, delta: signedDelta });
              onClose();
            }}
            className={`${GOLD_BTN} disabled:opacity-50`}
          >
            <Check className="h-4 w-4" strokeWidth={2.5} />
            <span>{isAr ? 'تطبيق التعديل الآن' : 'Apply Adjustment'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export interface ConfirmApartmentModalProps {
  open: boolean;
  tone: 'danger' | 'warn';
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmApartmentModal({
  open,
  tone,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmApartmentModalProps) {
  if (!open) return null;
  const Icon = tone === 'danger' ? Trash2 : RotateCcw;
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#232427]/45 p-4 backdrop-blur-[3px]"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-3xl border-2 border-[#C6C0B4] bg-white p-5 text-center shadow-[0_28px_70px_-20px_rgba(35,36,39,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <span
          className={`mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 ${
            tone === 'danger'
              ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
              : 'border-[#C89119] bg-[#FBF3DC] text-[#6B4A06]'
          }`}
        >
          <Icon className="h-5.5 w-5.5" strokeWidth={2.2} />
        </span>
        <h3 className="mt-3 text-[17px] font-extrabold text-[#232427]">{title}</h3>
        <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#5D5E64]">
          {description}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] cursor-pointer rounded-full border-2 border-[#C6C0B4] bg-white text-[13px] font-bold text-[#2B2C30] transition-colors hover:border-[#8F6309]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[42px] cursor-pointer rounded-full border-2 text-[13px] font-bold transition-colors ${
              tone === 'danger'
                ? 'border-[#B93A46] bg-[#FDEAEB] text-[#8F212B] hover:bg-[#F9D8DB]'
                : 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
