import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { HOME_CONTENT, type HomeLang } from '../data/homeContent';
import type { BookingPresetPayload } from './BookingModal';
import { BramFooter } from './BramFooter';

export interface HomePageProps {
  lang: HomeLang;
  onOpenBooking: (preset?: BookingPresetPayload) => void;
  onNavigateCars: () => void;
  onNavigateOffers: () => void;
  onNavigateContact: () => void;
}

export function HomePage({
  lang,
  onOpenBooking,
  onNavigateCars,
  onNavigateOffers,
  onNavigateContact,
}: HomePageProps) {
  const { content } = useSiteContent();
  const base = HOME_CONTENT[lang];
  const liveHome = content[lang].home;
  const t = { ...base, ...liveHome };
  const isArabic = lang === 'ar';
  const DirectionalArrow = isArabic ? ArrowLeft : ArrowRight;

  const gatewayHandlers = {
    suites: onNavigateCars,
    location: onNavigateOffers,
    contact: onNavigateContact,
  };

  return (
    <div
      id="home-page"
      dir={t.dir}
      className="w-full overflow-x-clip bg-white text-[#232427]"
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* 1. TYPOGRAPHIC HERO — Pure white canvas, generous viewport margins */}
      <section className="bg-white px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10 md:pt-18 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-[1140px]">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <p className="text-[13px] font-semibold tracking-wide text-[#8F6309] sm:text-[13.5px]">
              {t.hero.locationLine}
            </p>

            <h1
              className="mt-4 font-bold tracking-tight text-[#232427]"
              style={{
                fontSize: 'clamp(1.9rem, 3.8vw, 3.15rem)',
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

            {/* Primary & Secondary Actions — Distinct thicker borders */}
            <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-7 py-2.5 text-[14.5px] font-bold text-[#1B1B1D] shadow-[0_8px_20px_-8px_rgba(166, 114, 10,0.44)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A3B3F]"
              >
                <span>{t.hero.primaryCta}</span>
                <DirectionalArrow className="h-4 w-4 shrink-0" strokeWidth={2.4} />
              </button>

              <button
                type="button"
                onClick={onNavigateCars}
                className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white px-7 py-2.5 text-[14.5px] font-bold text-[#232427] transition-colors duration-150 hover:bg-[#FAF9F6] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01]"
              >
                {t.hero.secondaryCta}
              </button>
            </div>
          </div>

          {/* 2. QUIET FACTS BOX — Matches ContactPage Official Channels container */}
          <div className="mt-12 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-4 sm:mt-16 sm:rounded-3xl sm:p-6 lg:mt-20 lg:p-7">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:gap-5">
              {t.facts.map((fact) => (
                <div
                  key={fact.value}
                  className="flex flex-col justify-center rounded-2xl border-2 border-[#C6C0B4] bg-white p-4 text-center sm:p-5 md:text-start"
                >
                  <p className="text-[18px] font-bold tracking-tight text-[#232427] tabular-nums sm:text-[21px]">
                    {fact.value}
                  </p>
                  <p className="mt-1 text-[12.5px] font-medium leading-snug text-[#5D5E64] sm:text-[13.5px]">
                    {fact.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. REAL AMENITIES — Refined light cards matching Official Channels box */}
          <div className="mt-8 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] p-5 sm:mt-10 sm:rounded-3xl sm:p-8 lg:mt-12 lg:p-10">
            <div className="max-w-2xl text-center sm:text-start">
              <p className="text-[13px] font-semibold tracking-wide text-[#8F6309]">
                {t.amenitiesSection.kicker}
              </p>
              <h2
                className="mt-1.5 font-bold tracking-tight text-[#232427]"
                style={{
                  fontSize: 'clamp(1.4rem, 2.4vw, 2rem)',
                  lineHeight: isArabic ? 1.32 : 1.2,
                  textWrap: 'balance',
                }}
              >
                {t.amenitiesSection.heading}
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-7 md:grid-cols-3 lg:gap-5">
              {t.amenitiesSection.items.map((item) => (
                <div
                  key={item.number}
                  className="flex flex-col rounded-2xl border-2 border-[#C6C0B4] bg-white p-5 text-center sm:p-6 sm:text-start"
                >
                  <span className="text-[13.5px] font-bold text-[#9E731A] tabular-nums">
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
        </div>
      </section>

      {/* 4. SITE DIRECTORY BAND — Inset rounded architectural container */}
      <section className="bg-white px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-[1140px] rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-5 py-8 sm:rounded-3xl sm:px-9 sm:py-10 lg:px-12 lg:py-12">
          <p className="pb-4 text-[13px] font-bold tracking-wide text-[#5D5E64]">
            {t.gatewaySection.heading}
          </p>
          <div className="divide-y-2 divide-[#C6C0B4] border-y-2 border-[#C6C0B4]">
            {t.gatewaySection.items.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={gatewayHandlers[item.key]}
                className="group flex min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 py-5 text-start transition-colors duration-150 hover:bg-white/80 sm:px-3"
              >
                <div className="flex items-start gap-4">
                  <span className="pt-0.5 text-[13.5px] font-bold text-[#9E731A] tabular-nums">
                    {item.number}
                  </span>
                  <div>
                    <h3 className="text-[16.5px] font-bold text-[#232427] transition-colors group-hover:text-[#8F6309] sm:text-[18px]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[13.5px] font-medium leading-relaxed text-[#5A5B61] sm:text-[14px]">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <DirectionalArrow
                  className="h-5 w-5 shrink-0 text-[#3A3B3F] transition-transform duration-150 group-hover:text-[#8F6309] rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SHARED FOOTER — Identical across all pages with Snapchat & TikTok links */}
      <BramFooter lang={lang} />
    </div>
  );
}

export default HomePage;
