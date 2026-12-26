import { ArrowLeft, ArrowRight, Clock, Tag } from 'lucide-react';
import { OFFERS_CONTENT, type OffersLang } from '../data/offersContent';

export interface HomeOffersSectionProps {
  lang: OffersLang;
  onViewAllOffers: () => void;
  onOpenOffer?: (offerId: string) => void;
}

/**
 * Compact homepage teaser section showcasing 3 curated AL SADARA offers
 * with a direct CTA to the full Offers page.
 */
export function HomeOffersSection({
  lang,
  onViewAllOffers,
  onOpenOffer,
}: HomeOffersSectionProps) {
  const t = OFFERS_CONTENT[lang];
  const isArabic = lang === 'ar';
  const DirectionalArrow = isArabic ? ArrowLeft : ArrowRight;

  // Show the featured SUV + 2 varied offers for balanced 3-card preview
  const teaserOffers = [
    t.offers[0],
    t.offers[2],
    t.offers[4],
  ].filter(Boolean);

  return (
    <section
      id="home-offers-teaser"
      dir={t.dir}
      className="w-full overflow-x-clip bg-[#F5F7FA] px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-[13px] font-bold text-[#4B8A00]">{t.homeTeaser.kicker}</p>
            <h2 className="mt-1 text-[24px] font-extrabold tracking-tight text-[#012B53] sm:text-[30px]">
              {t.homeTeaser.title}
            </h2>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#182230]/75">
              {t.homeTeaser.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onViewAllOffers}
            className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#4B8A00] bg-[#6EC704] px-5 py-2.5 text-[14px] font-bold text-[#012B53] transition-colors hover:bg-[#62B303] active:scale-[0.98]"
          >
            <span className="whitespace-nowrap">{t.homeTeaser.cta}</span>
            <DirectionalArrow className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {teaserOffers.map((offer) => (
            <article
              key={offer.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#DCE4EF] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-20px_rgba(1,43,83,0.26)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECEFF4]">
                <img
                  src={offer.image}
                  alt={offer.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-[#4B8A00]">
                      {offer.categoryLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#EBF7DA] px-2 py-0.5 text-[11.5px] font-bold text-[#012B53]">
                      <Tag className="h-3 w-3 shrink-0 text-[#4B8A00]" strokeWidth={2.4} />
                      {offer.badge}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[17.5px] font-extrabold text-[#012B53]">
                    {offer.carName}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-[#F5F7FA] px-3.5 py-2.5">
                    <span
                      dir="ltr"
                      className="text-[19px] font-extrabold tabular-nums text-[#012B53]"
                    >
                      {offer.discountedPrice} {t.currencyLabel}{' '}
                      <span className="text-[11.5px] font-bold text-[#012B53]/70">
                        {offer.priceUnit}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#182230]/70">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#012B53]" />
                      {offer.duration}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => (onOpenOffer ? onOpenOffer(offer.id) : onViewAllOffers())}
                  className="mt-4 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#012B53] bg-white px-4 py-2 text-[13.5px] font-bold text-[#012B53] transition-colors hover:bg-[#012B53] hover:text-white active:scale-[0.985]"
                >
                  <span>{t.homeTeaser.detailsCta}</span>
                  <DirectionalArrow className="h-4 w-4 shrink-0" strokeWidth={2.3} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HomeOffersSection;
