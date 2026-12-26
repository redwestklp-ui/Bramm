import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  ConciergeBell,
  Info,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import {
  APARTMENTS_CONTENT,
  type ApartmentCategory,
  type ApartmentItem,
  type ApartmentLang,
} from '../data/apartmentsContent';
import type { FacilityItem } from '../data/facilitiesContent';
import { useSiteContent } from '../context/SiteContentContext';
import { useApartments } from '../context/ApartmentsContext';
import { formatOfferDiscount, useOffers } from '../context/OffersContext';
import { BramFooter } from './BramFooter';

export interface CarsPageProps {
  lang: ApartmentLang;
  onActionNotice?: (message: string) => void;
  onNavigateContact?: () => void;
  onBookNow?: (apartment?: ApartmentItem) => void;
}

export function CarsPage({ lang, onBookNow }: CarsPageProps) {
  const { content, facilities } = useSiteContent();
  const { getLocalizedApartments, categories: managedCategories } = useApartments();
  const { getCardOfferForApartment } = useOffers();
  const baseT = APARTMENTS_CONTENT[lang];
  const liveApartments = useMemo(
    () => getLocalizedApartments(lang, { onlyEnabled: true }),
    [getLocalizedApartments, lang]
  );
  const liveS = content[lang].suites;
  const dynamicCategories = useMemo(
    () => [
      {
        id: 'all' as ApartmentCategory,
        label: liveS.categories[0]?.label ?? baseT.categories[0]?.label ?? (lang === 'ar' ? 'الكل' : 'All'),
      },
      ...managedCategories.map((c) => ({
        id: c.id as ApartmentCategory,
        label: lang === 'ar' ? c.ar : c.en,
      })),
    ],
    [managedCategories, liveS.categories, baseT.categories, lang]
  );
  const t = {
    ...baseT,
    items: liveApartments,
    currency: liveS.currency,
    perNight: liveS.perNight,
    header: liveS.header,
    searchPlaceholder: liveS.searchPlaceholder,
    searchClearLabel: liveS.searchClearLabel,
    categories: dynamicCategories,
    card: {
      ...baseT.card,
      detailsCta: liveS.cardDetailsCta,
    },
    empty: liveS.empty,
    modal: {
      ...baseT.modal,
      ...liveS.modal,
    },
  };
  const visibleFacilities: FacilityItem[] = useMemo(
    () =>
      facilities
        .filter((item) => item.enabled)
        .map((item) => ({
          id: item.id,
          categoryLabel: item[lang].categoryLabel,
          title: item[lang].title,
          description: item[lang].description,
          image: item.image,
          imageAlt: item[lang].imageAlt || item[lang].title,
          specs: item[lang].specs.filter((s) => s.trim().length > 0),
        })),
    [facilities, lang]
  );
  const f = {
    tabs: liveS.facilitiesTabs,
    notice: liveS.facilitiesNotice,
    previewNote: liveS.facilitiesPreviewNote,
    emptyTitle: liveS.facilitiesEmptyTitle,
    emptySubtitle: liveS.facilitiesEmptySubtitle,
    items: visibleFacilities,
  };
  const isArabic = lang === 'ar';
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;
  const PrevIcon = isArabic ? ChevronRight : ChevronLeft;
  const NextIcon = isArabic ? ChevronLeft : ChevronRight;

  const [activeSection, setActiveSection] = useState<'apartments' | 'facilities'>('apartments');
  const [category, setCategory] = useState<ApartmentCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomedFacility, setZoomedFacility] = useState<FacilityItem | null>(null);

  const filterScrollRef = useRef<HTMLDivElement | null>(null);
  const filterTrackRef = useRef<HTMLDivElement | null>(null);
  const [filterScrollState, setFilterScrollState] = useState({
    canScroll: false,
    progress: 0,
    thumbPct: 100,
  });

  const syncFilterScroll = useCallback(() => {
    const el = filterScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const canScroll = maxScroll > 2;
    if (!canScroll) {
      setFilterScrollState({ canScroll: false, progress: 0, thumbPct: 100 });
      return;
    }
    const thumbPct = Math.max(24, Math.min(82, (el.clientWidth / el.scrollWidth) * 100));
    const progress = Math.min(1, Math.max(0, Math.abs(el.scrollLeft) / maxScroll));
    setFilterScrollState({ canScroll: true, progress, thumbPct });
  }, []);

  useEffect(() => {
    if (activeSection !== 'apartments') return;
    syncFilterScroll();
    const el = filterScrollRef.current;
    if (!el) return;
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => syncFilterScroll()) : null;
    observer?.observe(el);
    window.addEventListener('resize', syncFilterScroll);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncFilterScroll);
    };
  }, [syncFilterScroll, lang, activeSection]);

  function scrollFilterToRatio(clientX: number) {
    const el = filterScrollRef.current;
    const track = filterTrackRef.current;
    if (!el || !track) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 2) return;
    const rect = track.getBoundingClientRect();
    const raw = (clientX - rect.left) / Math.max(1, rect.width);
    const clamped = Math.min(1, Math.max(0, raw));
    const ratio = isArabic ? 1 - clamped : clamped;
    const targetLeft = isArabic ? -(ratio * maxScroll) : ratio * maxScroll;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }

  function nudgeFilters(direction: 'prev' | 'next') {
    const el = filterScrollRef.current;
    if (!el) return;
    const step = Math.max(140, el.clientWidth * 0.65);
    const delta =
      direction === 'next' ? (isArabic ? -step : step) : isArabic ? step : -step;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return t.items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        String(item.number).includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.shortSpec.toLowerCase().includes(q) ||
        item.secondarySpec.toLowerCase().includes(q)
      );
    });
  }, [t.items, category, searchQuery]);

  useEffect(() => {
    setVisibleCount(12);
  }, [category, searchQuery, lang]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );
  const remainingCount = Math.max(0, filteredItems.length - visibleItems.length);

  const selectedApt = useMemo(
    () => (selectedId ? t.items.find((a) => a.id === selectedId) ?? null : null),
    [selectedId, t.items]
  );

  const gallery = selectedApt?.gallery ?? [];
  const activePhoto = gallery[activeImageIndex] ?? gallery[0] ?? null;

  useEffect(() => {
    if (!selectedApt) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isZoomOpen) {
          setIsZoomOpen(false);
        } else {
          setSelectedId(null);
        }
      } else if (!isZoomOpen && gallery.length > 1) {
        if (e.key === 'ArrowRight') {
          setActiveImageIndex((idx) =>
            isArabic
              ? (idx - 1 + gallery.length) % gallery.length
              : (idx + 1) % gallery.length
          );
        } else if (e.key === 'ArrowLeft') {
          setActiveImageIndex((idx) =>
            isArabic
              ? (idx + 1) % gallery.length
              : (idx - 1 + gallery.length) % gallery.length
          );
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedApt, isZoomOpen, gallery.length, isArabic]);

  useEffect(() => {
    if (!zoomedFacility) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedFacility(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zoomedFacility]);

  function openApartment(apt: ApartmentItem) {
    setSelectedId(apt.id);
    setActiveImageIndex(0);
    setIsZoomOpen(false);
  }

  function closeApartment() {
    setIsZoomOpen(false);
    setSelectedId(null);
  }

  function stepGallery(direction: 'prev' | 'next') {
    if (gallery.length < 2) return;
    setActiveImageIndex((idx) =>
      direction === 'next'
        ? (idx + 1) % gallery.length
        : (idx - 1 + gallery.length) % gallery.length
    );
  }

  function resetFilters() {
    setCategory('all');
    setSearchQuery('');
  }

  return (
    <div
      id="apartments-page"
      dir={t.dir}
      className="w-full overflow-x-clip bg-white text-[#232427]"
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* 1. HEADER, FILTERS & 10-APARTMENT CATALOG */}
      <section className="bg-white px-3 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12 lg:px-8 lg:pt-14">
        <div className="mx-auto max-w-[1320px]">
          {/* Centered Typographic Heading */}
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309] sm:text-[13.5px]">
              {t.header.kicker}
            </p>
            <h1
              className="mt-3 font-bold tracking-tight text-[#232427]"
              style={{
                fontSize: 'clamp(1.9rem, 3.8vw, 3.15rem)',
                lineHeight: isArabic ? 1.28 : 1.15,
                textWrap: 'balance',
              }}
            >
              {t.header.title}
            </h1>
            <span
              aria-hidden="true"
              className="mt-5 h-[2px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#BD7F01] to-transparent sm:w-24"
            />
            <p className="mt-5 max-w-[56ch] text-[14.5px] font-medium leading-[1.85] text-[#4E4F54] sm:text-[16px]">
              {t.header.subtitle}
            </p>

            {/* Primary Switcher: الشقق | المرافق والخدمات */}
            <div
              role="tablist"
              aria-label={isArabic ? 'أقسام شقق برام الفندقية' : 'Bram Hotel Apartments sections'}
              className="mt-7 flex w-full max-w-[460px] items-stretch gap-1.5 rounded-full border-2 border-[#C6C0B4] bg-[#FAF9F6] p-1.5 sm:mt-8 sm:gap-2.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSection === 'apartments'}
                onClick={() => setActiveSection('apartments')}
                className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 px-3 py-2 text-[12.5px] font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01] min-[390px]:text-[13.5px] sm:min-h-[46px] sm:px-5 sm:text-[14.5px] ${
                  activeSection === 'apartments'
                    ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D] shadow-[0_6px_16px_-8px_rgba(166,114,10,0.45)]'
                    : 'border-transparent bg-white text-[#2B2C30] hover:border-[#3A3B3F]/40'
                }`}
              >
                {f.tabs.apartments}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeSection === 'facilities'}
                onClick={() => setActiveSection('facilities')}
                className={`inline-flex min-h-[44px] flex-[1.35] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 px-3 py-2 text-[12.5px] font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01] min-[390px]:text-[13.5px] sm:min-h-[46px] sm:flex-1 sm:px-5 sm:text-[14.5px] ${
                  activeSection === 'facilities'
                    ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D] shadow-[0_6px_16px_-8px_rgba(166,114,10,0.45)]'
                    : 'border-transparent bg-white text-[#2B2C30] hover:border-[#3A3B3F]/40'
                }`}
              >
                {f.tabs.facilities}
              </button>
            </div>
          </div>

          {activeSection === 'apartments' ? (
            <>
              {/* Search & Interactive Category Filters — Crisp white/alabaster, zero black cards */}
              <div className="mt-8 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:mt-10 sm:rounded-3xl sm:p-5">
            <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
              {/* Search Box */}
              <div className="relative flex-1 md:max-w-[340px]">
                <Search
                  className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5E64]"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="h-[44px] w-full rounded-full border-2 border-[#C6C0B4] bg-white ps-10 pe-9 text-[13.5px] font-semibold text-[#232427] placeholder:text-[#6E6F75] focus:border-[#8F6309] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.searchClearLabel}
                    className="absolute top-1/2 end-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#535459] hover:bg-[#EFECE4]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2.4} />
                  </button>
                )}
              </div>

              {/* Count */}
              <p className="text-[13px] font-bold text-[#535459] tabular-nums">
                {t.resultsLabel(filteredItems.length)}
              </p>
            </div>

            {/* Category Filter Tabs + Always-Visible Professional Scroll Indicator */}
            <div className="mt-4 border-t-2 border-[#D7D1C5] pt-4">
              <div
                ref={filterScrollRef}
                onScroll={syncFilterScroll}
                className="alsadara-scroll-hidden flex items-center gap-2 overflow-x-auto pb-1 scroll-smooth"
              >
                {t.categories.map((cat) => {
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full border-2 px-4 py-1.5 text-[13px] font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01] ${
                        isActive
                          ? 'border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] text-[#1B1B1D]'
                          : 'border-[#3A3B3F]/30 bg-white text-[#2B2C30] hover:border-[#3A3B3F]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Professional Horizontal Scrollbar Indicator (visible across mobile & desktop) */}
              <div className="mt-3 flex items-center gap-2">
                {filterScrollState.canScroll && (
                  <button
                    type="button"
                    onClick={() => nudgeFilters('prev')}
                    disabled={filterScrollState.progress <= 0.02}
                    aria-label={isArabic ? 'تمرير الفلاتر لليمين' : 'Scroll filters back'}
                    className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C6C0B4] bg-white text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-default disabled:opacity-35"
                  >
                    <PrevIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                )}

                <div
                  ref={filterTrackRef}
                  role={filterScrollState.canScroll ? 'scrollbar' : undefined}
                  aria-orientation={filterScrollState.canScroll ? 'horizontal' : undefined}
                  aria-valuenow={
                    filterScrollState.canScroll
                      ? Math.round(filterScrollState.progress * 100)
                      : undefined
                  }
                  aria-valuemin={filterScrollState.canScroll ? 0 : undefined}
                  aria-valuemax={filterScrollState.canScroll ? 100 : undefined}
                  onClick={(e) => {
                    if (filterScrollState.canScroll) scrollFilterToRatio(e.clientX);
                  }}
                  className={`relative h-[8px] flex-1 overflow-hidden rounded-full border border-[#CFC8B9] bg-[#EAE5D9] ${
                    filterScrollState.canScroll ? 'cursor-pointer' : ''
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#A27008_0%,#C89119_45%,#E6BF5A_100%)] shadow-[0_0_8px_rgba(200, 145, 25,0.38)] transition-[inset-inline-start,width] duration-150 ease-out"
                    style={{
                      width: `${filterScrollState.thumbPct}%`,
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      insetInlineStart: `${
                        filterScrollState.progress * (100 - filterScrollState.thumbPct)
                      }%`,
                    }}
                  />
                </div>

                {filterScrollState.canScroll && (
                  <button
                    type="button"
                    onClick={() => nudgeFilters('next')}
                    disabled={filterScrollState.progress >= 0.98}
                    aria-label={isArabic ? 'تمرير الفلاتر لليسار' : 'Scroll filters forward'}
                    className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C6C0B4] bg-white text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309] disabled:cursor-default disabled:opacity-35"
                  >
                    <NextIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-[12.5px] font-medium text-[#64656B]">
            {t.header.note}
          </p>

          {/* 2. APARTMENTS GRID — Strictly 2 side-by-side on mobile, larger crisp photos across all screens */}
          {filteredItems.length > 0 ? (
            <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((apt) => {
                const hasImgError = imgErrors[apt.id];
                return (
                  <article
                    key={apt.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border-2 border-[#C6C0B4] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8F6309] hover:shadow-[0_14px_28px_-18px_rgba(35,36,39,0.22)]"
                  >
                    {/* Crisp Bright Apartment Photo */}
                    <button
                      type="button"
                      onClick={() => openApartment(apt)}
                      aria-label={`${apt.name} — ${t.card.detailsCta}`}
                      className="block aspect-[11/10] w-full cursor-pointer overflow-hidden border-b-2 border-[#E4E0D7] bg-[#F4F2ED] text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01] sm:aspect-[4/3]"
                    >
                      {!hasImgError ? (
                        <img
                          src={apt.image}
                          alt={apt.imageAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, [apt.id]: true }))
                          }
                          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#F6F4EF] text-[#535459]">
                          <BedDouble className="h-7 w-7 text-[#BD7F01]" strokeWidth={1.6} />
                          <span className="text-[12.5px] font-bold text-[#232427]">
                            {apt.name}
                          </span>
                        </div>
                      )}
                    </button>

                    {/* Card Body — Compact, crisp, brief outside specs only */}
                    <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                      <div>
                        <p className="truncate text-[11px] font-semibold text-[#8F6309] sm:text-[12px]">
                          {apt.categoryLabel}
                        </p>

                        <h2 className="mt-0.5 text-[16px] font-bold text-[#232427] tabular-nums sm:text-[18px]">
                          {apt.name}
                        </h2>

                        {/* Brief Outside Specs */}
                        <div className="mt-2 border-t-2 border-[#E8E4DC] pt-2 text-[11.5px] leading-relaxed text-[#4E4F54] sm:text-[12.5px]">
                          <p className="font-semibold text-[#3A3B3F] tabular-nums">
                            {apt.shortSpec}
                          </p>
                          <p className="truncate font-medium text-[#64656B]">{apt.secondarySpec}</p>
                        </div>
                      </div>

                      <div className="mt-3">
                        {(() => {
                          const cardOffer = getCardOfferForApartment(apt);
                          if (!cardOffer) return null;
                          return (
                            <p className="mb-1.5 truncate text-[10.5px] font-extrabold text-[#8F6309] sm:text-[11.5px]">
                              {isArabic ? 'خصم ' : 'Save '}
                              {formatOfferDiscount(cardOffer, isArabic)}
                              {cardOffer.code ? ` · ${cardOffer.code}` : ''}
                            </p>
                          );
                        })()}
                        <p className="flex items-baseline gap-1 border-t-2 border-[#E8E4DC] pt-2.5 text-[#232427]">
                          <span className="text-[16px] font-bold tabular-nums sm:text-[18px]">
                            {apt.nightlyPrice}
                          </span>
                          <span className="text-[11px] font-semibold text-[#64656B] sm:text-[12px]">
                            {t.currency} / {t.perNight}
                          </span>
                        </p>

                        <button
                          type="button"
                          onClick={() => openApartment(apt)}
                          className="mt-2.5 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-2.5 py-1.5 text-[12px] font-bold text-[#232427] transition-colors duration-150 hover:border-[#8F6309] hover:bg-[#FAF9F6] active:scale-[0.98] sm:min-h-[42px] sm:text-[13px]"
                        >
                          {t.card.detailsCta}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredItems.length > 12 && (
              <div className="mx-auto mt-9 max-w-[680px] rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-5 py-5 shadow-[0_14px_30px_-22px_rgba(35,36,39,0.24)] sm:px-7 sm:py-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-bold sm:text-[13.5px]">
                  <span className="text-[#232427]">
                    {liveS.browseTitle}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#C89119]/50 bg-[#FBF3DC] px-3 py-0.5 text-[12px] font-bold text-[#8F6309] tabular-nums">
                    {isArabic
                      ? `${visibleItems.length} / ${filteredItems.length} شقة`
                      : `${visibleItems.length} / ${filteredItems.length}`}
                  </span>
                </div>

                {/* Progress Track */}
                <div className="mt-3 h-[8px] w-full overflow-hidden rounded-full border border-[#D4CEC2] bg-[#EAE5D9]">
                  <div
                    className={`h-full rounded-full bg-[linear-gradient(90deg,#A27008_0%,#C89119_50%,#E6BF5A_100%)] transition-[width] duration-300 ease-out ${
                      isArabic ? 'ms-auto' : 'me-auto'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.round((visibleItems.length / filteredItems.length) * 100))}%`,
                    }}
                  />
                </div>

                {remainingCount > 0 ? (
                  <div className="mt-4 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) => Math.min(filteredItems.length, prev + 12))
                      }
                      className="inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-6 py-2 text-[14px] font-bold text-[#1B1B1D] shadow-[0_6px_16px_-8px_rgba(166,114,10,0.45)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]"
                    >
                      {isArabic
                        ? `عرض المزيد (المتبقي ${remainingCount})`
                        : `Show More (${remainingCount} left)`}
                    </button>

                    <button
                      type="button"
                      onClick={() => setVisibleCount(filteredItems.length)}
                      className="inline-flex min-h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-6 py-2 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#F3F0E8] sm:min-w-[140px]"
                    >
                      {isArabic ? `عرض الكل (${filteredItems.length})` : `Show All (${filteredItems.length})`}
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setVisibleCount(12);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F] bg-white px-6 py-2 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#F3F0E8]"
                    >
                      {liveS.backToFirstLabel}
                    </button>
                  </div>
                )}
              </div>
            )}
            </>
          ) : (
            <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-10 text-center">
              <BedDouble className="h-9 w-9 text-[#BD7F01]" strokeWidth={1.6} />
              <p className="mt-3 text-[17px] font-bold text-[#232427]">{t.empty.title}</p>
              <p className="mt-1.5 max-w-md text-[14px] font-medium text-[#535459]">{t.empty.subtitle}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-6 py-2 text-[14px] font-bold text-[#1B1B1D]"
              >
                {t.empty.resetCta}
              </button>
            </div>
          )}
            </>
          ) : (
            <div role="tabpanel" className="mt-8 sm:mt-10">
              {/* Clear Notice: Facilities & Services are NOT included in booking */}
              <div className="rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:rounded-3xl sm:p-6">
                <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-start sm:gap-4 sm:text-start">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#8F6309]/40 bg-white text-[#BD7F01]">
                    <Info className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[15.5px] font-bold leading-snug text-[#232427] sm:text-[17.5px]">
                      {f.notice.title}
                    </h2>
                    <p className="mt-1.5 text-[13.5px] font-medium leading-[1.85] text-[#4E4F54] sm:text-[14.5px]">
                      {f.notice.description}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-center text-[12.5px] font-medium text-[#64656B]">
                {f.previewNote}
              </p>

              {/* Responsive Facilities & Services Grid — ZERO prices, crisp photos & concise specs */}
              {f.items.length === 0 ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-10 text-center">
                  <ConciergeBell className="h-9 w-9 text-[#BD7F01]" strokeWidth={1.7} />
                  <p className="mt-3 text-[17px] font-bold text-[#232427]">{f.emptyTitle}</p>
                  <p className="mt-1.5 max-w-md text-[14px] font-medium text-[#535459]">
                    {f.emptySubtitle}
                  </p>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                  {f.items.map((facility) => {
                    const hasImg = Boolean(facility.image && facility.image.trim());
                    const hasImgError = !hasImg || imgErrors[`fac-${facility.id}`];
                    return (
                      <article
                        key={facility.id}
                        className="group flex flex-col overflow-hidden rounded-2xl border-2 border-[#C6C0B4] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8F6309] hover:shadow-[0_14px_28px_-18px_rgba(35,36,39,0.22)]"
                      >
                        <button
                          type="button"
                          onClick={() => !hasImgError && setZoomedFacility(facility)}
                          aria-label={facility.title}
                          className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden border-b-2 border-[#E4E0D7] bg-[#F4F2ED] text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01]"
                        >
                          {!hasImgError ? (
                            <>
                              <img
                                src={facility.image}
                                alt={facility.imageAlt}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setImgErrors((prev) => ({
                                    ...prev,
                                    [`fac-${facility.id}`]: true,
                                  }))
                                }
                                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                              <span
                                aria-hidden="true"
                                className="absolute end-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C6C0B4] bg-white/92 text-[#232427] opacity-90 transition-opacity group-hover:opacity-100"
                              >
                                <Maximize2 className="h-3.5 w-3.5" strokeWidth={2.3} />
                              </span>
                            </>
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#F6F4EF] text-[#535459]">
                              <ConciergeBell className="h-7 w-7 text-[#BD7F01]" strokeWidth={1.6} />
                              <span className="px-3 text-center text-[13px] font-bold text-[#232427]">
                                {facility.title}
                              </span>
                            </div>
                          )}
                        </button>

                        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                          <div>
                            {facility.categoryLabel && (
                              <p className="text-[11.5px] font-bold text-[#8F6309] sm:text-[12px]">
                                {facility.categoryLabel}
                              </p>
                            )}
                            <h3 className="mt-1 text-[17.5px] font-bold text-[#232427] sm:text-[19px]">
                              {facility.title}
                            </h3>
                            {facility.description && (
                              <p className="mt-2 text-[13.5px] font-medium leading-[1.82] text-[#4E4F54] sm:text-[14px]">
                                {facility.description}
                              </p>
                            )}
                          </div>

                          {facility.specs.length > 0 && (
                            <ul className="mt-4 space-y-2 border-t-2 border-[#E8E4DC] pt-3.5">
                              {facility.specs.map((spec, sIdx) => (
                                <li
                                  key={`${facility.id}-spec-${sIdx}`}
                                  className="flex items-start gap-2 text-[12.5px] font-medium leading-relaxed text-[#3A3B3F] sm:text-[13px]"
                                >
                                  <Check
                                    className="mt-0.5 h-4 w-4 shrink-0 text-[#BD7F01]"
                                    strokeWidth={2.5}
                                  />
                                  <span>{spec}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. SHARED FOOTER — Identical to HomePage & ContactPage */}
      <BramFooter lang={lang} />

      {/* 4. APARTMENT FULL DETAILS MODAL — Clean light surface, zero dark cards */}
      {selectedApt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apartment-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#232427]/55 p-3 backdrop-blur-xs sm:p-5 lg:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeApartment();
          }}
        >
          <div className="flex max-h-[92dvh] w-full max-w-[960px] flex-col overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-white shadow-[0_28px_64px_-18px_rgba(35,36,39,0.42)]">
            {/* Sticky Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 py-3 sm:px-6">
              <button
                type="button"
                onClick={closeApartment}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-4 py-1.5 text-[13.5px] font-bold text-[#232427] transition-colors hover:bg-[#F3F1EC]"
              >
                <BackArrow className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                <span>{t.modal.backLabel}</span>
              </button>

              <span className="text-[13px] font-bold text-[#8F6309] tabular-nums">
                {selectedApt.categoryLabel}
              </span>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
                {/* Gallery Column */}
                <div className="flex flex-col gap-3 lg:col-span-7">
                  <div className="relative overflow-hidden rounded-2xl border-2 border-[#C6C0B4] bg-[#F4F2ED]">
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      {activePhoto && (
                        <img
                          src={activePhoto.src}
                          alt={activePhoto.alt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center"
                        />
                      )}

                      {gallery.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => stepGallery('prev')}
                            aria-label={t.modal.prevImageLabel}
                            className="absolute start-2.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F]/40 bg-white/92 text-[#232427] transition-colors hover:border-[#8F6309]"
                          >
                            <PrevIcon className="h-5 w-5" strokeWidth={2.3} />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepGallery('next')}
                            aria-label={t.modal.nextImageLabel}
                            className="absolute end-2.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#3A3B3F]/40 bg-white/92 text-[#232427] transition-colors hover:border-[#8F6309]"
                          >
                            <NextIcon className="h-5 w-5" strokeWidth={2.3} />
                          </button>

                          <span
                            dir="ltr"
                            className="absolute start-3 bottom-3 rounded-full border border-[#C6C0B4] bg-white/92 px-3 py-0.5 text-[12px] font-bold text-[#232427] tabular-nums"
                          >
                            {activeImageIndex + 1} / {gallery.length}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Thumbnails */}
                  {gallery.length > 1 && (
                    <div className="alsadara-scroll-hidden flex gap-2.5 overflow-x-auto pb-1">
                      {gallery.map((photo, idx) => {
                        const isActive = idx === activeImageIndex;
                        return (
                          <button
                            key={`${selectedApt.id}-thumb-${idx}`}
                            type="button"
                            onClick={() => setActiveImageIndex(idx)}
                            aria-label={`${selectedApt.name} ${idx + 1}`}
                            className={`h-[58px] w-[82px] shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-opacity sm:h-[64px] sm:w-[94px] ${
                              isActive
                                ? 'border-[#C89119] opacity-100'
                                : 'border-[#D5CFC2] opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={photo.src}
                              alt={photo.alt}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-center"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {activePhoto && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setIsZoomOpen(true)}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border-2 border-[#3A3B3F] bg-white px-5 py-1.5 text-[13px] font-bold text-[#232427] hover:bg-[#FAF9F6]"
                      >
                        <Maximize2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                        <span>{t.modal.zoomLabel}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Details & Direct Booking Column */}
                <div className="flex flex-col justify-between rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-5 lg:col-span-5">
                  <div>
                    <h2
                      id="apartment-modal-title"
                      className="text-[24px] font-bold text-[#232427] tabular-nums sm:text-[26px]"
                    >
                      {selectedApt.name}
                    </h2>
                    <p className="mt-2 text-[14px] font-medium leading-[1.82] text-[#4E4F54]">
                      {selectedApt.description}
                    </p>

                    {/* Indicative Price */}
                    <div className="mt-5 border-y-2 border-[#C6C0B4] py-4">
                      <p className="text-[12.5px] font-semibold text-[#5D5E64]">
                        {t.modal.nightlyRateLabel}
                      </p>
                      <p className="mt-1 flex items-baseline gap-1.5 text-[#232427]">
                        <span className="text-[28px] font-bold tabular-nums">
                          {selectedApt.nightlyPrice}
                        </span>
                        <span className="text-[13.5px] font-semibold text-[#5D5E64]">
                          {t.currency} / {t.perNight}
                        </span>
                      </p>
                    </div>

                    {/* Full Specs List */}
                    <h3 className="mt-5 text-[14px] font-bold text-[#232427]">
                      {t.modal.specsTitle}
                    </h3>
                    <dl className="mt-2 divide-y divide-[#D7D1C5] text-[13.5px]">
                      {[
                        { k: t.modal.specLabels.type, v: selectedApt.categoryLabel },
                        { k: t.modal.specLabels.area, v: t.card.sqmUnit(selectedApt.areaSqm) },
                        { k: t.modal.specLabels.floor, v: t.modal.floorLabel(selectedApt.floor) },
                        { k: t.modal.specLabels.guests, v: t.card.guestsUnit(selectedApt.guests) },
                        { k: t.modal.specLabels.bedrooms, v: String(selectedApt.bedrooms) },
                        { k: t.modal.specLabels.bathrooms, v: String(selectedApt.bathrooms) },
                        { k: t.modal.specLabels.beds, v: selectedApt.bedsLabel },
                        { k: t.modal.specLabels.kitchen, v: selectedApt.kitchenLabel },
                      ].map((row) => (
                        <div
                          key={row.k}
                          className="flex items-center justify-between gap-3 py-2"
                        >
                          <dt className="font-semibold text-[#5D5E64]">{row.k}</dt>
                          <dd className="font-bold text-[#232427] tabular-nums">{row.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Primary Booking Action — Opens the Booking Modal */}
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        const chosen = selectedApt;
                        closeApartment();
                        onBookNow?.(chosen);
                      }}
                      className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-6 py-2.5 text-[15px] font-bold text-[#1B1B1D] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985]"
                    >
                      {t.modal.bookNowCta}
                    </button>
                  </div>
                </div>
              </div>

              {/* Included Features Below */}
              <div className="mt-7 border-t-2 border-[#C6C0B4] pt-6">
                <h3 className="text-[16px] font-bold text-[#232427]">
                  {t.modal.featuresTitle}
                </h3>
                <ul className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {selectedApt.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[13.5px] font-medium leading-relaxed text-[#3A3B3F]"
                    >
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-[#BD7F01]"
                        strokeWidth={2.5}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. LIGHTBOX ZOOM */}
      {selectedApt && activePhoto && isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#232427]/88 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsZoomOpen(false);
          }}
        >
          <div className="mb-3 flex w-full max-w-[1100px] items-center justify-between">
            <span className="text-[14px] font-bold text-white">{selectedApt.name}</span>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-white bg-white px-4 py-1.5 text-[13px] font-bold text-[#232427]"
            >
              <X className="h-4 w-4" strokeWidth={2.4} />
              <span>{t.modal.exitZoomLabel}</span>
            </button>
          </div>
          <img
            src={activePhoto.src}
            alt={activePhoto.alt}
            referrerPolicy="no-referrer"
            className="max-h-[82dvh] w-auto max-w-full rounded-2xl border-2 border-white/25 object-contain"
          />
        </div>
      )}

      {/* 6. FACILITY PHOTO LIGHTBOX ZOOM */}
      {zoomedFacility && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#232427]/88 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedFacility(null);
          }}
        >
          <div className="mb-3 flex w-full max-w-[1100px] items-center justify-between gap-3">
            <span className="truncate text-[14px] font-bold text-white">
              {zoomedFacility.title}
            </span>
            <button
              type="button"
              onClick={() => setZoomedFacility(null)}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 border-white bg-white px-4 py-1.5 text-[13px] font-bold text-[#232427]"
            >
              <X className="h-4 w-4" strokeWidth={2.4} />
              <span>{t.modal.exitZoomLabel}</span>
            </button>
          </div>
          <img
            src={zoomedFacility.image}
            alt={zoomedFacility.imageAlt}
            referrerPolicy="no-referrer"
            className="max-h-[82dvh] w-auto max-w-full rounded-2xl border-2 border-white/25 object-contain"
          />
        </div>
      )}
    </div>
  );
}

export default CarsPage;
