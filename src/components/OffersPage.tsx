import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
} from 'lucide-react';
import {
  LOCATION_CONTENT,
  type LocationLang,
  type PlaceCategory,
} from '../data/locationContent';
import { useSiteContent } from '../context/SiteContentContext';
import type { OfferItem } from '../data/offersContent';
import { BramFooter } from './BramFooter';

export interface OffersPageProps {
  lang: LocationLang;
  onActionNotice: (message: string) => void;
  onNavigateContact?: () => void;
  onNavigateCars?: () => void;
  onBookOffer?: (offer: OfferItem) => void;
  initialOfferId?: string | null;
  onClearInitialOffer?: () => void;
}

function buildMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function OffersPage({ lang, onActionNotice }: OffersPageProps) {
  const { content } = useSiteContent();
  const base = LOCATION_CONTENT[lang];
  const live = content[lang].location;
  const mapsUrl = content.shared.mapsUrl;
  const t = {
    ...base,
    addressText: live.addressText,
    hero: live.hero,
    addressCard: live.addressCard,
    quickDistances: live.quickDistances,
    arrivalGuide: live.arrivalGuide,
    places: {
      ...base.places,
      kicker: live.places.kicker,
      title: live.places.title,
      subtitle: live.places.subtitle,
      directionsCta: live.places.directionsCta,
      note: live.places.note,
      categories: live.places.categories.map((cat, idx) => ({
        ...base.places.categories[idx],
        label: cat.label,
      })),
      items: base.places.items.map((item, idx) => ({
        ...item,
        ...(live.places.items[idx] ?? {}),
      })),
    },
  };
  const isArabic = lang === 'ar';
  const PrevIcon = isArabic ? ChevronRight : ChevronLeft;
  const NextIcon = isArabic ? ChevronLeft : ChevronRight;

  const [activeCategory, setActiveCategory] = useState<PlaceCategory>('all');
  const [isAddressCopied, setIsAddressCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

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
  }, [syncFilterScroll, lang]);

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

  const filteredPlaces = useMemo(() => {
    if (activeCategory === 'all') return t.places.items;
    return t.places.items.filter((item) => item.category === activeCategory);
  }, [activeCategory, t.places.items]);

  function copyWithTextareaFallback(text: string): boolean {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);

    const selection = document.getSelection();
    const prevRange =
      selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }

    document.body.removeChild(textarea);
    if (prevRange && selection) {
      selection.removeAllRanges();
      selection.addRange(prevRange);
    }
    return ok;
  }

  async function handleCopyAddress() {
    const text = mapsUrl;
    let copied = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      copied = copyWithTextareaFallback(text);
    }

    if (copied) {
      setIsAddressCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setIsAddressCopied(false);
        copyTimerRef.current = null;
      }, 2400);
      onActionNotice(t.hero.copiedNotice);
    } else {
      onActionNotice(
        isArabic
          ? `تعذّر النسخ التلقائي — رابط الموقع: ${text}`
          : `Auto-copy blocked — Map link: ${text}`
      );
    }
  }

  return (
    <div
      id="location-page"
      dir={t.dir}
      className="w-full overflow-x-clip bg-white text-[#232427]"
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* 1. TYPOGRAPHIC HERO — Pure white canvas, single location */}
      <section className="bg-white px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10 md:pt-18 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-[1140px]">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309] sm:text-[13.5px]">
              {t.hero.kicker}
            </p>

            <h1
              className="mt-4 font-bold tracking-tight text-[#232427]"
              style={{
                fontSize: 'clamp(1.95rem, 4vw, 3.25rem)',
                lineHeight: isArabic ? 1.28 : 1.15,
                textWrap: 'balance',
              }}
            >
              {t.hero.title}
            </h1>

            <span
              aria-hidden="true"
              className="mt-6 h-[2px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#BD7F01] to-transparent sm:w-24"
            />

            <p className="mt-6 max-w-[58ch] text-[15px] font-medium leading-[1.9] text-[#4E4F54] sm:text-[16.5px] md:text-[17px]">
              {t.hero.description}
            </p>

            {/* Primary & Secondary Actions — Thick border-2 matching Bram system */}
            <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-7 py-2.5 text-[14.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-8px_rgba(166, 114, 10,0.44)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A3B3F]"
              >
                <MapPin className="h-4.5 w-4.5 shrink-0" strokeWidth={2.2} />
                <span>{t.hero.openMapsCta}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className={`inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 px-7 py-2.5 text-[14.5px] font-bold transition-colors duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01] ${
                  isAddressCopied
                    ? 'border-[#8F6309] bg-[#FAF9F6] text-[#8F6309]'
                    : 'border-[#3A3B3F] bg-white text-[#232427] hover:bg-[#FAF9F6]'
                }`}
              >
                {isAddressCopied ? (
                  <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                )}
                <span>
                  {isAddressCopied
                    ? live.hero.copiedButtonLabel
                    : t.hero.copyAddressCta}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK DISTANCES BOX — Matches ContactPage Official Channels container */}
      <section className="bg-white px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mx-auto max-w-[1140px] rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:rounded-3xl sm:p-6 lg:p-7">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {t.quickDistances.map((item) => (
              <div
                key={item.label}
                className="flex flex-col justify-center rounded-2xl border-2 border-[#C6C0B4] bg-white p-4 text-center sm:p-5 lg:text-start"
              >
                <p className="text-[20px] font-bold tracking-tight text-[#232427] tabular-nums sm:text-[24px] lg:text-[26px]">
                  {item.value}
                </p>
                <p className="mt-1 text-[13.5px] font-bold text-[#8F6309] sm:text-[14.5px]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[12px] font-medium leading-relaxed text-[#55565C] sm:text-[13px]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SINGLE ADDRESS & STAY HOURS CARD — Light alabaster, zero black cards */}
      <section className="bg-white px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-[1140px] rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-5 py-8 sm:rounded-3xl sm:px-10 sm:py-11">
          <div className="flex flex-col gap-2 text-center sm:text-start">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309]">
              {t.addressCard.kicker}
            </p>
            <h2 className="text-[21px] font-bold text-[#232427] sm:text-[25px]">
              {t.addressCard.title}
            </h2>
            <p className="text-[13.5px] font-semibold text-[#55565C]">
              {t.addressCard.singlePropertyNote}
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-x-8 border-t-2 border-[#C6C0B4] pt-2 md:grid-cols-2">
            {t.addressCard.rows.map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-1 border-b-2 border-[#E0DAD0] py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <dt className="shrink-0 text-[13.5px] font-semibold text-[#5D5E64]">
                  {row.label}
                </dt>
                <dd className="text-[14px] font-bold text-[#232427] tabular-nums sm:text-end sm:text-[14.5px]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. NEARBY ATTRACTIONS & DESTINATIONS — Interactive light directory */}
      <section className="bg-white px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
        <div className="mx-auto max-w-[1140px]">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold tracking-wide text-[#8F6309]">
                {t.places.kicker}
              </p>
              <h2 className="mt-1.5 text-[24px] font-bold tracking-tight text-[#232427] sm:text-[30px]">
                {t.places.title}
              </h2>
              <p className="mt-2 text-[14.5px] font-medium leading-[1.85] text-[#4E4F54] sm:text-[15.5px]">
                {t.places.subtitle}
              </p>
            </div>

            <p className="shrink-0 text-[13px] font-bold text-[#535459] tabular-nums">
              {t.places.countLabel(filteredPlaces.length)}
            </p>
          </div>

          {/* Filter Bar with Always-Visible Gold Horizontal Scroll Indicator */}
          <div className="mt-6 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:rounded-3xl sm:p-5">
            <div
              ref={filterScrollRef}
              onScroll={syncFilterScroll}
              className="alsadara-scroll-hidden flex items-center gap-2 overflow-x-auto pb-1 scroll-smooth"
            >
              {t.places.categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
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

          <p className="mt-4 text-center text-[12.5px] font-medium text-[#64656B]">
            {t.places.note}
          </p>

          {/* 12 Verified Nearby Places Grid — Pure white light cards, zero black cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {filteredPlaces.map((place) => (
              <article
                key={place.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8F6309] hover:shadow-[0_14px_28px_-18px_rgba(35,36,39,0.2)] sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-[#8F6309]">
                      {place.categoryLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#3A3B3F] tabular-nums">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#BD7F01]" strokeWidth={2.3} />
                      <span>{place.duration}</span>
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[18px] font-bold text-[#232427]">
                    {place.name}
                  </h3>

                  <p className="mt-2 text-[14px] font-medium leading-[1.82] text-[#4E4F54]">
                    {place.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-[#E4E0D7] pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#232427] tabular-nums">
                    <MapPin className="h-4 w-4 shrink-0 text-[#BD7F01]" strokeWidth={2.2} />
                    <span>{place.distance}</span>
                  </span>

                  <a
                    href={buildMapsSearchUrl(place.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-3.5 py-1 text-[12.5px] font-bold text-[#232427] transition-colors duration-150 hover:border-[#8F6309] hover:bg-[#FAF9F6]"
                  >
                    <span>{t.places.directionsCta}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ARRIVAL HIGHLIGHTS — Refined light cards matching Official Channels box */}
      <section className="bg-white px-4 pt-4 pb-8 sm:px-6 sm:pt-6 sm:pb-10 lg:px-8">
        <div className="mx-auto max-w-[1140px] rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-5 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="max-w-2xl text-center sm:text-start">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309]">
              {t.arrivalGuide.kicker}
            </p>
            <h2 className="mt-1.5 text-[22px] font-bold text-[#232427] sm:text-[26px]">
              {t.arrivalGuide.title}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-7 md:grid-cols-3 lg:gap-5">
            {t.arrivalGuide.items.map((item) => (
              <div
                key={item.number}
                className="flex flex-col rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 text-center sm:p-6 sm:text-start"
              >
                <span className="text-[13.5px] font-bold text-[#BD7F01] tabular-nums">
                  {item.number}
                </span>
                <h3 className="mt-2 text-[17px] font-bold text-[#232427]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] font-medium leading-[1.85] text-[#4E4F54]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SHARED FOOTER — Identical across Home, Contact, Apartments & Location */}
      <BramFooter lang={lang} />
    </div>
  );
}

export default OffersPage;
