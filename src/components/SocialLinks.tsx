import type { ContactLang } from '../data/contactContent';
import { useSiteContent } from '../context/SiteContentContext';

export const BRAM_SNAPCHAT_URL = 'https://www.snapchat.com/@bram.hotel6';
export const BRAM_TIKTOK_URL = 'https://www.tiktok.com/@bram.hotel6';
export const BRAM_SOCIAL_HANDLE = '@bram.hotel6';

/** Authentic modern Snapchat Ghost emblem inside its crisp rounded badge */
export function SnapchatBrandIcon({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-[#1B1B1D]/20 bg-[#FFFC00] p-1 ${
        className ?? 'h-7 w-7'
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="#FFFFFF"
        stroke="#1B1B1D"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-full w-full"
      >
        <path d="M12 2.4c-3.3 0-5.4 2.2-5.4 5.5 0 1 .1 2 .2 2.5-.5.2-1.1-.1-1.6-.1-.6 0-1.1.3-1.1.9 0 .5.4.9 1.1 1.1.6.2 1.2.4 1.3.8.1.4-.6 1.5-1.4 2.3-.8.8-1.9 1.2-2.2 1.5-.3.3-.2.9.4 1.1.7.2 1.5.3 2 .6.4.3.6 1 1.2 1.1.7.1 1.4-.3 2.5-.3 1.1 0 1.6.9 2.8.9s1.7-.9 2.8-.9c1.1 0 1.8.4 2.5.3.6-.1.8-.8 1.2-1.1.5-.3 1.3-.4 2-.6.6-.2.7-.8.4-1.1-.3-.3-1.4-.7-2.2-1.5-.8-.8-1.5-1.9-1.4-2.3.1-.4.7-.6 1.3-.8.7-.2 1.1-.6 1.1-1.1 0-.6-.5-.9-1.1-.9-.5 0-1.1.3-1.6.1.1-.5.2-1.5.2-2.5 0-3.3-2.1-5.5-5.4-5.5Z" />
      </svg>
    </span>
  );
}

/** Authentic modern TikTok note mark with subtle cyan/magenta chromatic offsets on light surface */
export function TikTokBrandIcon({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-[#3A3B3F]/20 bg-white p-1 ${
        className ?? 'h-7 w-7'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
        {/* Cyan offset layer */}
        <path
          d="M15.4 3.2c.4 2.1 1.7 3.7 3.7 4.2v2.4c-1.4-.04-2.7-.47-3.7-1.2v5.85a5.35 5.35 0 1 1-4.65-5.3v2.52a2.9 2.9 0 1 0 2.15 2.78V3.2h2.5Z"
          fill="#25F4EE"
          transform="translate(-0.75, -0.55)"
        />
        {/* Magenta offset layer */}
        <path
          d="M15.4 3.2c.4 2.1 1.7 3.7 3.7 4.2v2.4c-1.4-.04-2.7-.47-3.7-1.2v5.85a5.35 5.35 0 1 1-4.65-5.3v2.52a2.9 2.9 0 1 0 2.15 2.78V3.2h2.5Z"
          fill="#FE2C55"
          transform="translate(0.7, 0.5)"
        />
        {/* Crisp charcoal-black core mark */}
        <path
          d="M15.4 3.2c.4 2.1 1.7 3.7 3.7 4.2v2.4c-1.4-.04-2.7-.47-3.7-1.2v5.85a5.35 5.35 0 1 1-4.65-5.3v2.52a2.9 2.9 0 1 0 2.15 2.78V3.2h2.5Z"
          fill="#1B1B1D"
        />
      </svg>
    </span>
  );
}

export interface SocialLinksProps {
  lang: ContactLang;
  variant?: 'footer' | 'section';
}

export function SocialLinks({ lang, variant = 'footer' }: SocialLinksProps) {
  const { content } = useSiteContent();
  const isFooter = variant === 'footer';
  const footerCopy = content[lang].footer;

  const items = [
    {
      id: 'snapchat',
      href: content.shared.snapchatUrl || BRAM_SNAPCHAT_URL,
      label: footerCopy.snapchatLabel,
      handle: content.shared.socialHandle || BRAM_SOCIAL_HANDLE,
      icon: <SnapchatBrandIcon className={isFooter ? 'h-6 w-6 sm:h-7 sm:w-7' : 'h-7 w-7 sm:h-8 sm:w-8'} />,
    },
    {
      id: 'tiktok',
      href: content.shared.tiktokUrl || BRAM_TIKTOK_URL,
      label: footerCopy.tiktokLabel,
      handle: content.shared.socialHandle || BRAM_SOCIAL_HANDLE,
      icon: <TikTokBrandIcon className={isFooter ? 'h-6 w-6 sm:h-7 sm:w-7' : 'h-7 w-7 sm:h-8 sm:w-8'} />,
    },
  ];

  return (
    <div
      className={`flex flex-wrap items-center justify-center ${
        isFooter ? 'gap-2.5 sm:gap-3' : 'gap-3 sm:gap-4'
      }`}
    >
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.label} ${item.handle}`}
          className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#3A3B3F] bg-white font-bold text-[#232427] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#8F6309] hover:bg-[#FAF9F6] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BD7F01] ${
            isFooter
              ? 'min-h-[42px] px-4 py-1.5 text-[13px] sm:min-h-[44px] sm:px-5 sm:text-[13.5px]'
              : 'min-h-[48px] px-5 py-2 text-[14px] sm:min-h-[50px] sm:px-6 sm:text-[14.5px]'
          }`}
        >
          {item.icon}
          <span>{item.label}</span>
          {!isFooter && (
            <span
              dir="ltr"
              className="hidden text-[12.5px] font-semibold text-[#5D5E64] min-[420px]:inline"
            >
              {item.handle}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}
