import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  Building2,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileEdit,
  Globe,
  Home,
  MapPin,
  Menu,
  PenLine,
  Phone,
  RotateCcw,
  Save,
  Search,
  X,
} from 'lucide-react';
import {
  applyOverrides,
  areFacilitiesEqual,
  cloneFacilities,
  getValueAtPath,
  useSiteContent,
  type ContentOverridesMap,
  type ManagedFacility,
} from '../../context/SiteContentContext';
import type { AdminLang } from '../../data/adminMockData';
import {
  CONTENT_SCHEMA,
  countTotalEditableFields,
  type ContentFieldDef,
  type ContentSectionDef,
  type ContentSectionId,
} from '../../data/siteContentSchema';
import { AdminFacilitiesEditor } from './AdminFacilitiesEditor';

export type ContentPreviewTarget = 'home' | 'cars' | 'offers' | 'contact' | 'booking';

export interface AdminContentManagerViewProps {
  lang: AdminLang;
  onPreviewSite?: (target: ContentPreviewTarget) => void;
}

type EditorLangMode = 'ar' | 'en' | 'both';

type ConfirmModalState =
  | { kind: 'save' }
  | { kind: 'resetAll' }
  | { kind: 'resetSection' }
  | { kind: 'resetFacilities' }
  | { kind: 'discard' }
  | { kind: 'deleteFacility'; facilityId: string; title: string };

const OUTER_BOX =
  'rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:rounded-3xl sm:p-6';
const INNER_CARD = 'rounded-2xl border-2 border-[#C6C0B4] bg-white';
const GOLD_BTN =
  'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-5 py-1.5 text-[13px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.45)] transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0';
const WHITE_BTN =
  'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#3A3B3F]/40 bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#232427] transition-colors hover:border-[#8F6309] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-45';

const SECTION_ICONS: Record<ContentSectionId, typeof Globe> = {
  shared: Globe,
  nav: Menu,
  home: Home,
  suites: Building2,
  location: MapPin,
  contact: Phone,
  booking: CalendarCheck2,
};

function formatSavedTime(iso: string | null, isAr: boolean): string {
  if (!iso) return isAr ? 'لم يتم تعديل أي نص بعد' : 'Original defaults active';
  try {
    const d = new Date(iso);
    return d.toLocaleString(isAr ? 'ar-SA' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isAr ? 'تم الحفظ' : 'Saved';
  }
}

export function AdminContentManagerView({
  lang,
}: AdminContentManagerViewProps) {
  const isAr = lang === 'ar';
  const PrevIcon = isAr ? ChevronRight : ChevronLeft;
  const NextIcon = isAr ? ChevronLeft : ChevronRight;
  const {
    defaults,
    overrides,
    facilities,
    defaultFacilities,
    lastSavedAt,
    saveAll,
    resetAll,
  } = useSiteContent();

  const [activeSection, setActiveSection] = useState<ContentSectionId>('home');
  const [editorLang, setEditorLang] = useState<EditorLangMode>('ar');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModifiedOnly, setShowModifiedOnly] = useState(false);
  const [draft, setDraft] = useState<ContentOverridesMap>(() => ({ ...overrides }));
  const [draftFacilities, setDraftFacilities] = useState<ManagedFacility[]>(() =>
    cloneFacilities(facilities)
  );
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const tabsScrollRef = useRef<HTMLDivElement | null>(null);
  const tabsTrackRef = useRef<HTMLDivElement | null>(null);
  const [tabsScrollState, setTabsScrollState] = useState({
    canScroll: false,
    progress: 0,
    thumbPct: 100,
  });

  const syncTabsScroll = useCallback(() => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const canScroll = maxScroll > 2;
    if (!canScroll) {
      setTabsScrollState({ canScroll: false, progress: 0, thumbPct: 100 });
      return;
    }
    const thumbPct = Math.max(24, Math.min(82, (el.clientWidth / el.scrollWidth) * 100));
    const progress = Math.min(1, Math.max(0, Math.abs(el.scrollLeft) / maxScroll));
    setTabsScrollState({ canScroll: true, progress, thumbPct });
  }, []);

  useEffect(() => {
    syncTabsScroll();
    const el = tabsScrollRef.current;
    if (!el) return;
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => syncTabsScroll()) : null;
    observer?.observe(el);
    window.addEventListener('resize', syncTabsScroll);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncTabsScroll);
    };
  }, [syncTabsScroll, lang]);

  function scrollTabsToRatio(clientX: number) {
    const el = tabsScrollRef.current;
    const track = tabsTrackRef.current;
    if (!el || !track) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 2) return;
    const rect = track.getBoundingClientRect();
    const raw = (clientX - rect.left) / Math.max(1, rect.width);
    const clamped = Math.min(1, Math.max(0, raw));
    const ratio = isAr ? 1 - clamped : clamped;
    const targetLeft = isAr ? -(ratio * maxScroll) : ratio * maxScroll;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }

  function nudgeTabs(direction: 'prev' | 'next') {
    const el = tabsScrollRef.current;
    if (!el) return;
    const step = Math.max(160, el.clientWidth * 0.65);
    const delta =
      direction === 'next' ? (isAr ? -step : step) : isAr ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }

  // Sync draft when overrides or facilities change externally (e.g., resetAll)
  useEffect(() => {
    setDraft({ ...overrides });
    setDraftFacilities(cloneFacilities(facilities));
  }, [overrides, facilities]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  function notify(text: string, tone: 'ok' | 'warn' = 'ok') {
    setToast({ text, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3000);
  }

  const totalEditableCount = useMemo(() => countTotalEditableFields(), []);
  const draftContent = useMemo(
    () => applyOverrides(defaults, draft),
    [defaults, draft]
  );

  // Compute exact full paths for a field definition
  function getFieldPaths(field: ContentFieldDef): { path: string; badge?: string; dirLtr?: boolean }[] {
    if (field.isShared) {
      return [{ path: field.relPath, dirLtr: field.dirLtr }];
    }
    if (editorLang === 'ar') {
      return [{ path: `ar.${field.relPath}`, badge: 'AR', dirLtr: field.dirLtr }];
    }
    if (editorLang === 'en') {
      return [{ path: `en.${field.relPath}`, badge: 'EN', dirLtr: true }];
    }
    return [
      { path: `ar.${field.relPath}`, badge: isAr ? 'عربي' : 'AR', dirLtr: field.dirLtr },
      { path: `en.${field.relPath}`, badge: 'EN', dirLtr: true },
    ];
  }

  // Track modified vs unsaved changes accurately
  const { savedModifiedCount, unsavedPaths } = useMemo(() => {
    const unsaved = new Set<string>();
    const allKeys = new Set([...Object.keys(overrides), ...Object.keys(draft)]);
    for (const k of allKeys) {
      const defVal = getValueAtPath(defaults, k);
      const ovVal = overrides[k] ?? defVal;
      const drVal = draft[k] ?? defVal;
      if (drVal !== ovVal) {
        unsaved.add(k);
      }
    }
    return {
      savedModifiedCount: Object.keys(overrides).length,
      unsavedPaths: unsaved,
    };
  }, [defaults, overrides, draft]);

  const hasFacilitiesUnsaved = useMemo(
    () => !areFacilitiesEqual(draftFacilities, facilities),
    [draftFacilities, facilities]
  );

  const facilitiesDraftModified = useMemo(
    () => !areFacilitiesEqual(draftFacilities, defaultFacilities),
    [draftFacilities, defaultFacilities]
  );

  const facilitiesSavedModified = useMemo(
    () => !areFacilitiesEqual(facilities, defaultFacilities),
    [facilities, defaultFacilities]
  );

  const draftModifiedCount = useMemo(() => {
    let count = 0;
    for (const [k, v] of Object.entries(draft)) {
      if (v !== getValueAtPath(defaults, k)) count++;
    }
    return count + (facilitiesDraftModified ? 1 : 0);
  }, [defaults, draft, facilitiesDraftModified]);

  const totalUnsavedCount = unsavedPaths.size + (hasFacilitiesUnsaved ? 1 : 0);
  const hasUnsaved = totalUnsavedCount > 0;

  // Per-section modified count badge
  const sectionModCounts = useMemo(() => {
    const map: Record<ContentSectionId, { mod: number; unsaved: number }> = {
      shared: { mod: 0, unsaved: 0 },
      nav: { mod: 0, unsaved: 0 },
      home: { mod: 0, unsaved: 0 },
      suites: { mod: 0, unsaved: 0 },
      location: { mod: 0, unsaved: 0 },
      contact: { mod: 0, unsaved: 0 },
      booking: { mod: 0, unsaved: 0 },
    };
    for (const sec of CONTENT_SCHEMA) {
      for (const grp of sec.groups) {
        for (const field of grp.fields) {
          const paths = field.isShared
            ? [field.relPath]
            : [`ar.${field.relPath}`, `en.${field.relPath}`];
          for (const p of paths) {
            const defVal = getValueAtPath(defaults, p);
            const drVal = draft[p] ?? defVal;
            if (drVal !== defVal) map[sec.id].mod++;
            if (unsavedPaths.has(p)) map[sec.id].unsaved++;
          }
        }
      }
    }
    if (facilitiesDraftModified) map.suites.mod++;
    if (hasFacilitiesUnsaved) map.suites.unsaved++;
    return map;
  }, [defaults, draft, unsavedPaths, facilitiesDraftModified, hasFacilitiesUnsaved]);

  function updatePath(path: string, value: string) {
    const defVal = getValueAtPath(defaults, path);
    setDraft((prev) => {
      const next = { ...prev };
      if (value === defVal) {
        delete next[path];
      } else {
        next[path] = value;
      }
      return next;
    });
  }

  function resetSinglePath(path: string) {
    setDraft((prev) => {
      if (!(path in prev)) return prev;
      const next = { ...prev };
      delete next[path];
      return next;
    });
    notify(isAr ? 'تمت استعادة النص الأصلي (اضغط حفظ للنشر)' : 'Default restored (save to publish)');
  }

  function executeSaveAll() {
    saveAll(draft, draftFacilities);
    setConfirmModal(null);
    notify(
      isAr
        ? 'تم حفظ التعديلات ونشرها مباشرة على الموقع العام ✓'
        : 'Changes saved and published live to the website ✓'
    );
  }

  function executeDiscardDraft() {
    setDraft({ ...overrides });
    setDraftFacilities(cloneFacilities(facilities));
    setConfirmModal(null);
    notify(isAr ? 'تم التراجع عن التعديلات غير المحفوظة' : 'Unsaved changes discarded', 'warn');
  }

  function executeResetAll() {
    resetAll();
    setDraft({});
    setDraftFacilities(cloneFacilities(defaultFacilities));
    setConfirmModal(null);
    notify(
      isAr
        ? 'تمت استعادة جميع نصوص ومرافق الموقع إلى الأصلية بنجاح'
        : 'All website texts and facilities restored to defaults'
    );
  }

  function executeResetSection() {
    const sec = CONTENT_SCHEMA.find((s) => s.id === activeSection);
    if (!sec) return;
    setDraft((prev) => {
      const next = { ...prev };
      for (const grp of sec.groups) {
        for (const field of grp.fields) {
          if (field.isShared) {
            delete next[field.relPath];
          } else {
            delete next[`ar.${field.relPath}`];
            delete next[`en.${field.relPath}`];
          }
        }
      }
      return next;
    });
    if (activeSection === 'suites') {
      setDraftFacilities(cloneFacilities(defaultFacilities));
    }
    setConfirmModal(null);
    notify(
      isAr
        ? `تمت استعادة «${sec.titleAr}» للأصل (اضغط حفظ ونشر للتأكيد)`
        : `Reset "${sec.titleEn}" to defaults (save to publish)`
    );
  }

  function executeResetFacilities() {
    setDraftFacilities(cloneFacilities(defaultFacilities));
    setConfirmModal(null);
    notify(
      isAr
        ? 'تمت استعادة المرافق والخدمات للأصل (اضغط حفظ ونشر للتأكيد)'
        : 'Facilities restored to defaults (save to publish)'
    );
  }

  function executeDeleteFacility(facilityId: string) {
    setDraftFacilities((prev) => prev.filter((item) => item.id !== facilityId));
    setConfirmModal(null);
    notify(
      isAr
        ? 'تم حذف المرفق (اضغط حفظ ونشر لتطبيقه في الموقع)'
        : 'Facility deleted (save to publish on site)',
      'warn'
    );
  }

  function handleConfirmModalAction() {
    if (!confirmModal) return;
    if (confirmModal.kind === 'save') executeSaveAll();
    else if (confirmModal.kind === 'resetAll') executeResetAll();
    else if (confirmModal.kind === 'resetSection') executeResetSection();
    else if (confirmModal.kind === 'resetFacilities') executeResetFacilities();
    else if (confirmModal.kind === 'discard') executeDiscardDraft();
    else if (confirmModal.kind === 'deleteFacility') {
      executeDeleteFacility(confirmModal.facilityId);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  // Build visible sections/groups/fields depending on search & modified filter
  const visibleBlocks = useMemo(() => {
    const sectionsToScan: ContentSectionDef[] = isSearching
      ? CONTENT_SCHEMA
      : CONTENT_SCHEMA.filter((s) => s.id === activeSection);

    const blocks: {
      section: ContentSectionDef;
      groups: { groupId: string; titleAr: string; titleEn: string; fields: ContentFieldDef[] }[];
    }[] = [];

    for (const sec of sectionsToScan) {
      const matchingGroups: {
        groupId: string;
        titleAr: string;
        titleEn: string;
        fields: ContentFieldDef[];
      }[] = [];

      for (const grp of sec.groups) {
        const matchedFields = grp.fields.filter((field) => {
          const allPaths = field.isShared
            ? [field.relPath]
            : [`ar.${field.relPath}`, `en.${field.relPath}`];

          if (showModifiedOnly) {
            const anyMod = allPaths.some(
              (p) => (draft[p] ?? getValueAtPath(defaults, p)) !== getValueAtPath(defaults, p)
            );
            if (!anyMod) return false;
          }

          if (!isSearching) return true;

          // Match label, group title, section title, OR actual Arabic/English live value!
          if (
            field.labelAr.toLowerCase().includes(normalizedQuery) ||
            field.labelEn.toLowerCase().includes(normalizedQuery) ||
            grp.titleAr.toLowerCase().includes(normalizedQuery) ||
            sec.titleAr.toLowerCase().includes(normalizedQuery)
          ) {
            return true;
          }

          return allPaths.some((p) => {
            const cur = getValueAtPath(draftContent, p).toLowerCase();
            const def = getValueAtPath(defaults, p).toLowerCase();
            return cur.includes(normalizedQuery) || def.includes(normalizedQuery);
          });
        });

        if (matchedFields.length > 0) {
          matchingGroups.push({
            groupId: grp.id,
            titleAr: grp.titleAr,
            titleEn: grp.titleEn,
            fields: matchedFields,
          });
        }
      }

      if (matchingGroups.length > 0) {
        blocks.push({ section: sec, groups: matchingGroups });
      }
    }

    return blocks;
  }, [activeSection, defaults, draft, draftContent, isSearching, normalizedQuery, showModifiedOnly]);

  function isGroupOpen(groupId: string, indexInSection: number): boolean {
    if (isSearching || showModifiedOnly) return true;
    if (groupId in openGroups) return openGroups[groupId];
    return indexInSection < 2; // Open first 2 groups by default for clean scanning
  }

  function toggleGroup(groupId: string, indexInSection: number) {
    const currently = isGroupOpen(groupId, indexInSection);
    setOpenGroups((prev) => ({ ...prev, [groupId]: !currently }));
  }

  function setAllGroupsInActive(open: boolean) {
    const sec = CONTENT_SCHEMA.find((s) => s.id === activeSection);
    if (!sec) return;
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const grp of sec.groups) {
        next[grp.id] = open;
      }
      return next;
    });
  }

  const currentSectionMeta =
    CONTENT_SCHEMA.find((s) => s.id === activeSection) ?? CONTENT_SCHEMA[0];

  const totalMatches = useMemo(
    () =>
      visibleBlocks.reduce(
        (sum, b) => sum + b.groups.reduce((gSum, g) => gSum + g.fields.length, 0),
        0
      ),
    [visibleBlocks]
  );

  const matchingFacilitiesCount = useMemo(() => {
    if (!isSearching) return 0;
    return draftFacilities.filter((item) => {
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
      return hay.includes(normalizedQuery);
    }).length;
  }, [draftFacilities, isSearching, normalizedQuery]);

  const showFacilitiesManager =
    (!isSearching && activeSection === 'suites') ||
    (isSearching && matchingFacilitiesCount > 0);

  return (
    <div className="min-w-0 space-y-5 overflow-x-clip pb-24 sm:space-y-6">
      {/* 1. EXECUTIVE KPI SUMMARY STRIP */}
      <div className={OUTER_BOX}>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {[
            {
              num: '01',
              label: isAr ? 'إجمالي النصوص القابلة للتعديل' : 'Editable Texts',
              val: String(totalEditableCount),
              sub: isAr
                ? `عربي + إنجليزي + ${draftFacilities.length} مرفق`
                : `AR + EN + ${draftFacilities.length} facilities`,
              icon: FileEdit,
            },
            {
              num: '02',
              label: isAr ? 'نصوص معدّلة عن الأصل' : 'Customized Fields',
              val: String(draftModifiedCount),
              sub:
                savedModifiedCount > 0 || facilitiesSavedModified
                  ? isAr
                    ? `${savedModifiedCount + (facilitiesSavedModified ? 1 : 0)} منشور فعلياً`
                    : `${savedModifiedCount + (facilitiesSavedModified ? 1 : 0)} live published`
                  : isAr
                    ? 'النصوص الافتراضية مفعّلة'
                    : 'Using defaults',
              icon: PenLine,
            },
            {
              num: '03',
              label: isAr ? 'تغييرات غير محفوظة' : 'Unsaved Changes',
              val: String(totalUnsavedCount),
              sub: hasUnsaved
                ? isAr
                  ? 'اضغط «حفظ ونشر» لتطبيقها'
                  : 'Click Save to publish'
                : isAr
                  ? 'كل التعديلات متزامنة'
                  : 'All synced live',
              icon: AlertCircle,
              highlight: hasUnsaved,
            },
            {
              num: '04',
              label: isAr ? 'آخر حفظ ونشر' : 'Last Published',
              val: formatSavedTime(lastSavedAt, isAr),
              sub: isAr ? 'تظهر التعديلات فوراً في الموقع' : 'Reflects live on site',
              icon: Save,
              smallVal: true,
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.num}
                className={`${INNER_CARD} flex flex-col justify-between p-3.5 sm:p-4.5 ${
                  kpi.highlight ? '!border-[#C89119] !bg-[#FBF3DC]/65' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#9E731A] tabular-nums sm:text-[12.5px]">
                    {kpi.num}
                  </span>
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border sm:h-9 sm:w-9 ${
                      kpi.highlight
                        ? 'border-[#8F6309] bg-[#E6BF5A] text-[#1B1B1D]'
                        : 'border-[#C89119]/45 bg-[#FBF3DC] text-[#8F6309]'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                </div>
                <div className="mt-2.5">
                  <p className="text-[11px] font-bold leading-snug text-[#5D5E64] sm:text-[12px]">
                    {kpi.label}
                  </p>
                  <p
                    className={`mt-1 break-words font-extrabold leading-tight text-[#232427] tabular-nums ${
                      kpi.smallVal ? 'text-[12.5px] min-[400px]:text-[13.5px] sm:text-[15px]' : 'text-[19px] min-[400px]:text-[21px] sm:text-[24px]'
                    }`}
                  >
                    {kpi.val}
                  </p>
                  <p className="mt-1.5 border-t border-[#EAE5DC] pt-1.5 text-[10.5px] font-semibold text-[#55565C] sm:text-[11.5px]">
                    {kpi.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. SEARCH + LANGUAGE MODE + ACTIONS TOOLBAR */}
      <div className={OUTER_BOX}>
        <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between">
          {/* Global Search across ALL site texts */}
          <div className="relative flex-1 xl:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#8F6309]"
              strokeWidth={2.4}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث عن أي كلمة أو جملة داخل الموقع بالكامل...'
                  : 'Search any word or phrase across the entire site...'
              }
              className="h-[46px] w-full rounded-full border-2 border-[#C6C0B4] bg-white ps-10 pe-10 text-[13.5px] font-semibold text-[#232427] placeholder:text-[#787980] focus:border-[#8F6309] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 end-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#535459] hover:bg-[#EFECE4]"
              >
                <X className="h-4 w-4" strokeWidth={2.4} />
              </button>
            )}
          </div>

          {/* Language Switcher Mode + Modified Only Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-full border-2 border-[#C6C0B4] bg-white p-1">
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
                  onClick={() => setEditorLang(m.id)}
                  className={`min-h-[34px] cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors ${
                    editorLang === m.id
                      ? 'bg-[#414145] text-[#EBC35F]'
                      : 'text-[#4E4F54] hover:text-[#232427]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowModifiedOnly((v) => !v)}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 text-[12px] font-bold transition-colors ${
                showModifiedOnly
                  ? 'border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                  : 'border-[#C6C0B4] bg-white text-[#4E4F54] hover:border-[#8F6309]'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" strokeWidth={2.3} />
              <span>
                {isAr
                  ? `المعدّل فقط (${draftModifiedCount})`
                  : `Modified Only (${draftModifiedCount})`}
              </span>
            </button>
          </div>
        </div>

        {/* Utility Action Buttons Row */}
        <div className="mt-4 flex flex-col gap-2.5 border-t-2 border-[#E4E0D7] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmModal({ kind: 'save' })}
              disabled={!hasUnsaved}
              className={`${GOLD_BTN} flex-1 sm:flex-none`}
            >
              <Save className="h-4 w-4 shrink-0" strokeWidth={2.3} />
              <span>
                {hasUnsaved
                  ? isAr
                    ? `حفظ ونشر التعديلات (${totalUnsavedCount})`
                    : `Save & Publish (${totalUnsavedCount})`
                  : isAr
                    ? 'محفوظ ومنشور'
                    : 'All Saved'}
              </span>
            </button>

            {hasUnsaved && (
              <button
                type="button"
                onClick={() => setConfirmModal({ kind: 'discard' })}
                className={WHITE_BTN}
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} />
                <span>{isAr ? 'تراجع' : 'Discard'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmModal({ kind: 'resetAll' })}
              disabled={draftModifiedCount === 0 && savedModifiedCount === 0 && !facilitiesSavedModified}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#DA8A91] bg-[#FDEAEB] px-4 py-1.5 text-[12.5px] font-bold text-[#8F212B] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} />
              <span>{isAr ? 'استعادة الكل للأصل' : 'Reset All'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. SECTION TABS (with professional horizontal gold scrollbar indicator) */}
      <div className={OUTER_BOX}>
        <div
          ref={tabsScrollRef}
          onScroll={syncTabsScroll}
          className="alsadara-scroll-hidden flex items-center gap-2 overflow-x-auto pb-1 scroll-smooth"
        >
          {CONTENT_SCHEMA.map((sec) => {
            const Icon = SECTION_ICONS[sec.id];
            const active = !isSearching && activeSection === sec.id;
            const counts = sectionModCounts[sec.id];
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveSection(sec.id);
                }}
                className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 px-4 py-1.5 text-[12.5px] font-bold transition-all sm:text-[13px] ${
                  active
                    ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D] shadow-[0_6px_16px_-8px_rgba(166,114,10,0.45)]'
                    : 'border-[#3A3B3F]/25 bg-white text-[#2B2C30] hover:border-[#8F6309]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                <span>{isAr ? sec.titleAr : sec.titleEn}</span>
                {(counts.unsaved > 0 || counts.mod > 0) && (
                  <span
                    className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                      active
                        ? 'bg-[#1B1B1D]/15 text-[#1B1B1D]'
                        : counts.unsaved > 0
                          ? 'border border-[#8F6309] bg-[#FBF3DC] text-[#8F6309]'
                          : 'border border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
                    }`}
                  >
                    {counts.unsaved > 0 ? `${counts.unsaved}*` : counts.mod}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Professional Horizontal Gold Scroll Indicator */}
        <div className="mt-3 flex items-center gap-2">
          {tabsScrollState.canScroll && (
            <button
              type="button"
              onClick={() => nudgeTabs('prev')}
              disabled={tabsScrollState.progress <= 0.02}
              aria-label={isAr ? 'تمرير الأقسام لليمين' : 'Scroll sections back'}
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C6C0B4] bg-white text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-default disabled:opacity-35"
            >
              <PrevIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          )}

          <div
            ref={tabsTrackRef}
            role={tabsScrollState.canScroll ? 'scrollbar' : undefined}
            aria-orientation={tabsScrollState.canScroll ? 'horizontal' : undefined}
            aria-valuenow={
              tabsScrollState.canScroll
                ? Math.round(tabsScrollState.progress * 100)
                : undefined
            }
            aria-valuemin={tabsScrollState.canScroll ? 0 : undefined}
            aria-valuemax={tabsScrollState.canScroll ? 100 : undefined}
            onClick={(e) => {
              if (tabsScrollState.canScroll) scrollTabsToRatio(e.clientX);
            }}
            className={`relative h-[8px] flex-1 overflow-hidden rounded-full border border-[#CFC8B9] bg-[#EAE5D9] ${
              tabsScrollState.canScroll ? 'cursor-pointer' : ''
            }`}
          >
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#A27008_0%,#C89119_45%,#E6BF5A_100%)] shadow-[0_0_8px_rgba(200,145,25,0.38)] transition-[inset-inline-start,width] duration-150 ease-out"
              style={{
                width: `${tabsScrollState.thumbPct}%`,
                position: 'absolute',
                top: 0,
                bottom: 0,
                insetInlineStart: `${
                  tabsScrollState.progress * (100 - tabsScrollState.thumbPct)
                }%`,
              }}
            />
          </div>

          {tabsScrollState.canScroll && (
            <button
              type="button"
              onClick={() => nudgeTabs('next')}
              disabled={tabsScrollState.progress >= 0.98}
              aria-label={isAr ? 'تمرير الأقسام لليسار' : 'Scroll sections forward'}
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C6C0B4] bg-white text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-default disabled:opacity-35"
            >
              <NextIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Active Section Description & Quick Controls */}
        <div className="mt-4 flex flex-col justify-between gap-3 border-t-2 border-[#E4E0D7] pt-4 sm:flex-row sm:items-center">
          <div>
            {isSearching ? (
              <p className="text-[13.5px] font-extrabold text-[#232427]">
                {isAr
                  ? `نتائج البحث عن «${searchQuery}»: ${totalMatches} حقل مطابق عبر كل صفحات الموقع`
                  : `Search results for "${searchQuery}": ${totalMatches} matching fields`}
              </p>
            ) : (
              <>
                <h3 className="text-[17px] font-extrabold text-[#232427] sm:text-[19px]">
                  {isAr ? currentSectionMeta.titleAr : currentSectionMeta.titleEn}
                </h3>
                <p className="mt-0.5 text-[12.5px] font-medium text-[#55565C] sm:text-[13px]">
                  {isAr ? currentSectionMeta.subtitleAr : currentSectionMeta.subtitleEn}
                </p>
              </>
            )}
          </div>

          {!isSearching && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAllGroupsInActive(true)}
                className="cursor-pointer rounded-full border border-[#C6C0B4] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#3A3B3F] hover:border-[#8F6309]"
              >
                {isAr ? 'توسيع الكل' : 'Expand All'}
              </button>
              <button
                type="button"
                onClick={() => setAllGroupsInActive(false)}
                className="cursor-pointer rounded-full border border-[#C6C0B4] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#3A3B3F] hover:border-[#8F6309]"
              >
                {isAr ? 'طي الكل' : 'Collapse All'}
              </button>
              {sectionModCounts[activeSection].mod > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmModal({ kind: 'resetSection' })}
                  className="cursor-pointer rounded-full border border-[#DA8A91] bg-[#FDEAEB] px-3 py-1.5 text-[11.5px] font-bold text-[#8F212B] hover:opacity-85"
                >
                  {isAr ? 'استعادة هذا القسم' : 'Reset Section'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4. EDITABLE GROUPS & FIELD CARDS */}
      {visibleBlocks.length === 0 && !showFacilitiesManager ? (
        <div className={`${OUTER_BOX} flex flex-col items-center justify-center py-12 text-center`}>
          <Search className="h-9 w-9 text-[#C89119]" strokeWidth={1.8} />
          <p className="mt-3 text-[16px] font-extrabold text-[#232427]">
            {isAr ? 'لا توجد نصوص مطابقة لخيار البحث الحالي' : 'No matching fields found'}
          </p>
          <p className="mt-1 text-[13px] font-medium text-[#5D5E64]">
            {isAr
              ? 'جرّب مسح البحث أو إيقاف فلتر «المعدّل فقط» لعرض جميع نصوص الموقع.'
              : 'Try clearing the search query or turning off "Modified Only".'}
          </p>
          <div className="mt-4 flex gap-2">
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} className={WHITE_BTN}>
                {isAr ? 'مسح البحث' : 'Clear Search'}
              </button>
            )}
            {showModifiedOnly && (
              <button
                type="button"
                onClick={() => setShowModifiedOnly(false)}
                className={GOLD_BTN}
              >
                {isAr ? 'عرض جميع النصوص' : 'Show All Texts'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBlocks.map(({ section, groups }) => (
            <div key={section.id} className="space-y-3.5">
              {isSearching && (
                <div className="flex items-center gap-2 px-1 pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C89119] bg-[#FBF3DC] px-3 py-1 text-[12px] font-extrabold text-[#8F6309]">
                    {isAr ? section.titleAr : section.titleEn}
                  </span>
                </div>
              )}

              {groups.map((grp, grpIdx) => {
                const open = isGroupOpen(grp.groupId, grpIdx);
                // Count modified fields inside this group
                let grpMod = 0;
                let grpUnsaved = 0;
                for (const field of grp.fields) {
                  const paths = field.isShared
                    ? [field.relPath]
                    : [`ar.${field.relPath}`, `en.${field.relPath}`];
                  for (const p of paths) {
                    const defVal = getValueAtPath(defaults, p);
                    const drVal = draft[p] ?? defVal;
                    if (drVal !== defVal) grpMod++;
                    if (unsavedPaths.has(p)) grpUnsaved++;
                  }
                }

                return (
                  <div
                    key={grp.groupId}
                    className="overflow-hidden rounded-2xl border-2 border-[#C6C0B4] bg-white sm:rounded-3xl"
                  >
                    {/* Accordion Header */}
                    <button
                      type="button"
                      onClick={() => toggleGroup(grp.groupId, grpIdx)}
                      aria-expanded={open}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 bg-[#FAF9F6] px-4 py-3.5 text-start transition-colors hover:bg-[#F4F1EA] sm:px-6 sm:py-4"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#C89119]/50 bg-[#FBF3DC] text-[11px] font-extrabold text-[#8F6309] tabular-nums">
                          {grp.fields.length}
                        </span>
                        <span className="truncate text-[14.5px] font-extrabold text-[#232427] sm:text-[16px]">
                          {isAr ? grp.titleAr : grp.titleEn}
                        </span>
                        {grpMod > 0 && (
                          <span className="hidden rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#165528] sm:inline-flex">
                            {isAr ? `${grpMod} معدّل` : `${grpMod} edited`}
                          </span>
                        )}
                        {grpUnsaved > 0 && (
                          <span className="inline-flex rounded-full border border-[#C89119] bg-[#FBF3DC] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#8F6309]">
                            {isAr ? `${grpUnsaved} غير محفوظ` : `${grpUnsaved} unsaved`}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C6C0B4] bg-white text-[#3A3B3F]">
                        {open ? (
                          <ChevronUp className="h-4 w-4" strokeWidth={2.5} />
                        ) : (
                          <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
                        )}
                      </span>
                    </button>

                    {/* Accordion Body */}
                    {open && (
                      <div className="grid grid-cols-1 gap-3.5 border-t-2 border-[#E4E0D7] p-4 sm:gap-4 sm:p-6 md:grid-cols-2">
                        {grp.fields.map((field) => {
                          const targetPaths = getFieldPaths(field);
                          const isWide =
                            field.type === 'textarea' ||
                            (!field.isShared && editorLang === 'both');

                          return (
                            <div
                              key={`${grp.groupId}-${field.relPath}`}
                              className={`flex flex-col gap-2.5 rounded-2xl border-2 border-[#E4E0D7] bg-[#FCFBF8] p-3.5 transition-colors focus-within:border-[#C89119] sm:p-4 ${
                                isWide ? 'md:col-span-2' : ''
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="text-[13px] font-extrabold text-[#232427]">
                                    {isAr ? field.labelAr : field.labelEn}
                                  </p>
                                  {field.hintAr && isAr && (
                                    <p className="text-[11px] font-semibold text-[#6E6F75]">
                                      {field.hintAr}
                                    </p>
                                  )}
                                </div>
                                {field.isShared && (
                                  <span className="rounded-full border border-[#C6C0B4] bg-white px-2 py-0.5 text-[10px] font-bold text-[#5D5E64]">
                                    {isAr ? 'مشترك للغتين' : 'Shared'}
                                  </span>
                                )}
                              </div>

                              <div
                                className={`grid grid-cols-1 gap-3 ${
                                  !field.isShared && editorLang === 'both' ? 'md:grid-cols-2' : ''
                                }`}
                              >
                                {targetPaths.map((tp) => {
                                  const defVal = getValueAtPath(defaults, tp.path);
                                  const curVal = draft[tp.path] ?? defVal;
                                  const isModified = curVal !== defVal;
                                  const isUnsaved = unsavedPaths.has(tp.path);

                                  return (
                                    <div key={tp.path} className="space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          {tp.badge && (
                                            <span className="rounded-md border border-[#C6C0B4] bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-[#4E4F54]">
                                              {tp.badge}
                                            </span>
                                          )}
                                          {isModified && (
                                            <span className="rounded-full border border-[#79BE8C] bg-[#EBF7EE] px-2 py-0.5 text-[10px] font-extrabold text-[#165528]">
                                              {isAr ? 'معدّل' : 'Edited'}
                                            </span>
                                          )}
                                          {isUnsaved && (
                                            <span className="rounded-full border border-[#C89119] bg-[#FBF3DC] px-2 py-0.5 text-[10px] font-extrabold text-[#8F6309]">
                                              {isAr ? 'غير محفوظ' : 'Unsaved'}
                                            </span>
                                          )}
                                        </div>

                                        {isModified && (
                                          <button
                                            type="button"
                                            onClick={() => resetSinglePath(tp.path)}
                                            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-[#8F6309] transition-colors hover:bg-[#FBF3DC]"
                                          >
                                            <RotateCcw className="h-3 w-3" strokeWidth={2.3} />
                                            <span>{isAr ? 'الأصل' : 'Reset'}</span>
                                          </button>
                                        )}
                                      </div>

                                      {field.type === 'textarea' ? (
                                        <textarea
                                          rows={field.rows ?? 3}
                                          dir={tp.dirLtr ? 'ltr' : 'rtl'}
                                          value={curVal}
                                          onChange={(e) => updatePath(tp.path, e.target.value)}
                                          className="w-full resize-y rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 py-2.5 text-[13.5px] font-semibold leading-relaxed text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                        />
                                      ) : (
                                        <input
                                          type={field.type === 'url' ? 'url' : field.type === 'email' ? 'email' : field.type === 'tel' ? 'tel' : 'text'}
                                          dir={tp.dirLtr ? 'ltr' : 'rtl'}
                                          value={curVal}
                                          onChange={(e) => updatePath(tp.path, e.target.value)}
                                          className="h-[44px] w-full rounded-xl border-2 border-[#C6C0B4] bg-white px-3.5 text-[13.5px] font-semibold text-[#232427] focus:border-[#8F6309] focus:outline-none"
                                        />
                                      )}

                                      {isModified && (
                                        <p className="truncate rounded-lg bg-[#F2EFE7] px-2.5 py-1 text-[11px] font-medium text-[#5D5E64]">
                                          <span className="font-bold text-[#3A3B3F]">
                                            {isAr ? 'النص الأصلي: ' : 'Default: '}
                                          </span>
                                          <span dir={tp.dirLtr ? 'ltr' : 'rtl'}>{defVal}</span>
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          {showFacilitiesManager && (
            <AdminFacilitiesEditor
              lang={lang}
              editorLang={editorLang}
              facilities={draftFacilities}
              defaultFacilities={defaultFacilities}
              searchQuery={searchQuery}
              showModifiedOnly={showModifiedOnly}
              onChangeFacilities={setDraftFacilities}
              onRequestDelete={(fac) =>
                setConfirmModal({
                  kind: 'deleteFacility',
                  facilityId: fac.id,
                  title:
                    (isAr ? fac.ar.title : fac.en.title) ||
                    fac.ar.title ||
                    fac.en.title ||
                    (isAr ? 'هذا المرفق' : 'this facility'),
                })
              }
              onRequestResetFacilities={() => setConfirmModal({ kind: 'resetFacilities' })}
              onNotify={notify}
            />
          )}
        </div>
      )}

      {/* 5. STICKY FLOATING SAVE BAR WHEN UNSAVED CHANGES EXIST */}
      {hasUnsaved && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-5">
          <div className="pointer-events-auto flex w-full max-w-[620px] flex-col gap-2.5 rounded-2xl border-2 border-[#A87B1F] bg-[#303135]/97 px-4 py-3 text-white shadow-[0_18px_40px_-10px_rgba(24,24,26,0.58)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:rounded-full sm:py-2.5">
            <div className="flex items-center gap-2 text-[12.5px] font-bold sm:text-[13px]">
              <span className="inline-flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-full bg-[#E6BF5A] px-2 text-[12px] font-extrabold text-[#1B1B1D] tabular-nums">
                {totalUnsavedCount}
              </span>
              <span className="text-[#F4EFE6]">
                {isAr ? 'تعديلات بانتظار الحفظ والنشر' : 'Unsaved content changes'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmModal({ kind: 'discard' })}
                className="flex-1 cursor-pointer rounded-full border border-white/30 bg-white/10 px-3.5 py-2 text-[12px] font-bold text-white hover:bg-white/20 sm:flex-none sm:py-1.5"
              >
                {isAr ? 'تراجع' : 'Discard'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmModal({ kind: 'save' })}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#F3D88B] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-4 py-2 text-[12.5px] font-extrabold text-[#1B1B1D] sm:flex-none sm:py-1.5"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                <span>{isAr ? 'حفظ الآن' : 'Save Now'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. UNIFIED IN-APP CONFIRMATION MODAL (No window.confirm!) */}
      {confirmModal && (() => {
        const isSave = confirmModal.kind === 'save';
        const meta =
          confirmModal.kind === 'save'
            ? {
                title: isAr ? 'هل أنت متأكد من حفظ ونشر التعديلات؟' : 'Save and publish changes?',
                desc: isAr
                  ? `سيتم حفظ ${totalUnsavedCount} تعديل وتطبيقه مباشرةً على الموقع العام ليظهر لجميع الزوار.`
                  : `This will save and publish ${totalUnsavedCount} change(s) live on the public website.`,
                confirmText: isAr ? 'نعم، حفظ ونشر' : 'Yes, Save & Publish',
                icon: Save,
                danger: false,
              }
            : confirmModal.kind === 'resetAll'
              ? {
                  title: isAr
                    ? 'هل أنت متأكد من استعادة جميع النصوص والمرافق للأصل؟'
                    : 'Restore all texts and facilities?',
                  desc: isAr
                    ? 'سيتم مسح جميع التعديلات المخصصة وإعادة الموقع بالكامل إلى الصياغة والمرافق الأصلية.'
                    : 'This will remove all custom edits and restore original texts and facilities.',
                  confirmText: isAr ? 'نعم، استعادة الكل' : 'Yes, Reset All',
                  icon: RotateCcw,
                  danger: true,
                }
              : confirmModal.kind === 'resetSection'
                ? {
                    title: isAr
                      ? `هل أنت متأكد من استعادة «${currentSectionMeta.titleAr}»؟`
                      : `Reset "${currentSectionMeta.titleEn}"?`,
                    desc: isAr
                      ? 'سيتم إرجاع نصوص هذا القسم إلى الصياغة الأصلية (لن يُنشر التغيير إلا بعد الضغط على حفظ).'
                      : 'This restores this section to default values (click Save to publish).',
                    confirmText: isAr ? 'نعم، استعادة القسم' : 'Yes, Reset Section',
                    icon: RotateCcw,
                    danger: true,
                  }
                : confirmModal.kind === 'resetFacilities'
                  ? {
                      title: isAr
                        ? 'هل أنت متأكد من استعادة المرافق والخدمات للأصل؟'
                        : 'Restore default facilities?',
                      desc: isAr
                        ? 'ستعود المرافق الستة الأصلية بترتيبها وميزاتها الأساسية.'
                        : 'This restores the 6 default facilities, order, and highlights.',
                      confirmText: isAr ? 'نعم، استعادة المرافق' : 'Yes, Reset Facilities',
                      icon: RotateCcw,
                      danger: true,
                    }
                  : confirmModal.kind === 'discard'
                    ? {
                        title: isAr
                          ? 'هل أنت متأكد من التراجع عن التعديلات غير المحفوظة؟'
                          : 'Discard unsaved changes?',
                        desc: isAr
                          ? 'ستفقد جميع التغييرات التي قمت بها منذ آخر حفظ.'
                          : 'All edits made since your last save will be discarded.',
                        confirmText: isAr ? 'نعم، تراجع' : 'Yes, Discard',
                        icon: AlertCircle,
                        danger: true,
                      }
                    : {
                        title: isAr
                          ? `هل أنت متأكد من حذف «${confirmModal.title}»؟`
                          : `Delete "${confirmModal.title}"?`,
                        desc: isAr
                          ? 'سيُزال هذا المرفق من القائمة ولن يظهر للزوار بعد الحفظ والنشر.'
                          : 'This facility will be removed from the list once saved and published.',
                        confirmText: isAr ? 'نعم، حذف المرفق' : 'Yes, Delete',
                        icon: AlertCircle,
                        danger: true,
                      };
        const ModalIcon = meta.icon;

        return (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[180] flex items-center justify-center bg-[#1F1F21]/60 p-4 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setConfirmModal(null);
            }}
          >
            <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-[#C6C0B4] bg-white p-5 text-center shadow-2xl sm:p-6">
              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 ${
                  meta.danger
                    ? 'border-[#DA8A91] bg-[#FDEAEB] text-[#8F212B]'
                    : 'border-[#C89119] bg-[#FBF3DC] text-[#8F6309]'
                }`}
              >
                <ModalIcon className="h-6 w-6" strokeWidth={2.3} />
              </div>
              <h3 className="mt-4 text-[18px] font-extrabold leading-snug text-[#232427] sm:text-[19px]">
                {meta.title}
              </h3>
              <p className="mt-2 text-[13.5px] font-medium leading-relaxed text-[#55565C]">
                {meta.desc}
              </p>
              <div className="mt-6 flex flex-col-reverse items-stretch justify-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className={WHITE_BTN}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmModalAction}
                  className={
                    isSave
                      ? GOLD_BTN
                      : 'inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#8F212B] bg-[#C4505B] px-5 py-1.5 text-[13px] font-bold text-white hover:opacity-92'
                  }
                >
                  <ModalIcon className="h-4 w-4 shrink-0" strokeWidth={2.3} />
                  <span>{meta.confirmText}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 7. BRIEF TOAST FEEDBACK */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none fixed top-24 left-1/2 z-[190] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full border-2 px-5 py-2.5 text-[13px] font-bold shadow-lg ${
            toast.tone === 'ok'
              ? 'border-[#79BE8C] bg-[#EBF7EE] text-[#165528]'
              : 'border-[#C89119] bg-[#FBF3DC] text-[#8F6309]'
          }`}
        >
          {toast.tone === 'ok' ? (
            <Check className="h-4 w-4 shrink-0" strokeWidth={2.8} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}

export default AdminContentManagerView;
