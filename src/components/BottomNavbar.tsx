import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export type BottomNavTab = 'home' | 'cars' | 'offers' | 'contact';

export interface BottomNavbarProps {
  activeTab?: BottomNavTab;
  lang?: 'ar' | 'en';
  onTabChange?: (tab: BottomNavTab) => void;
  onBookNowClick?: () => void;
}

/** Solid Home silhouette matching navbar icon geometry */
function HomeSolidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 2.8C13.3 2.8 12.65 3.07 12.16 3.55L3.1 12.45C2.55 12.99 2.93 13.92 3.7 13.92H5.6V23.2C5.6 24.42 6.58 25.4 7.8 25.4H20.2C21.42 25.4 22.4 24.42 22.4 23.2V13.92H24.3C25.07 13.92 25.45 12.99 24.9 12.45L15.84 3.55C15.35 3.07 14.7 2.8 14 2.8ZM11.3 23.8V17.9C11.3 16.68 12.28 15.7 13.5 15.7H14.5C15.72 15.7 16.7 16.68 16.7 17.9V23.8H11.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Solid luxury Hotel Apartments / Suites building silhouette */
function ApartmentsSolidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.5 3.2C5.34 3.2 4.4 4.14 4.4 5.3V23.4H2.8C2.25 23.4 1.8 23.85 1.8 24.4C1.8 24.95 2.25 25.4 2.8 25.4H25.2C25.75 25.4 26.2 24.95 26.2 24.4C26.2 23.85 25.75 23.4 25.2 23.4H23.6V9.2C23.6 8.04 22.66 7.1 21.5 7.1H17.8V5.3C17.8 4.14 16.86 3.2 15.7 3.2H6.5ZM8.2 7.2H10.5V9.5H8.2V7.2ZM11.8 7.2H14.1V9.5H11.8V7.2ZM8.2 11.4H10.5V13.7H8.2V11.4ZM11.8 11.4H14.1V13.7H11.8V11.4ZM8.2 15.6H10.5V17.9H8.2V15.6ZM11.8 15.6H14.1V17.9H11.8V15.6ZM19.2 11.2H21.2V13.2H19.2V11.2ZM19.2 15.1H21.2V17.1H19.2V15.1ZM19.2 19H21.2V21H19.2V19ZM9.5 23.4V20.5C9.5 19.84 10.04 19.3 10.7 19.3H11.6C12.26 19.3 12.8 19.84 12.8 20.5V23.4H9.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Solid Location Pin silhouette for موقعنا */
function LocationPinSolidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 2.6C8.86 2.6 4.7 6.72 4.7 11.8C4.7 17.35 11.3 23.56 13.06 25.07C13.6 25.54 14.4 25.54 14.94 25.07C16.7 23.56 23.3 17.35 23.3 11.8C23.3 6.72 19.14 2.6 14 2.6ZM14 15.4C12.01 15.4 10.4 13.79 10.4 11.8C10.4 9.81 12.01 8.2 14 8.2C15.99 8.2 17.6 9.81 17.6 11.8C17.6 13.79 15.99 15.4 14 15.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Solid Headset / Support silhouette for تواصل معنا */
function HeadsetSolidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Headband arc */}
      <path
        d="M5.4 14.5C5.4 9.5 9.25 5.4 14 5.4C18.75 5.4 22.6 9.5 22.6 14.5"
        stroke="currentColor"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      {/* Left earcup */}
      <rect x="3" y="12.6" width="4.4" height="7.8" rx="2.2" fill="currentColor" />
      {/* Right earcup */}
      <rect x="20.6" y="12.6" width="4.4" height="7.8" rx="2.2" fill="currentColor" />
      {/* Boom mic curving toward center chin */}
      <path
        d="M22.2 19.6C21.5 22.1 19.3 23.6 16.4 23.8"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <rect x="12.3" y="21.9" width="5.2" height="3.2" rx="1.6" fill="currentColor" />
    </svg>
  );
}

/** Refined satin burnished-gold contours & brushed gunmetal sheen */
function BottomRimAccents() {
  return (
    <svg
      viewBox="0 0 1200 72"
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="btmGoldTopHairline" x1="60" y1="0" x2="1140" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A67410" stopOpacity="0" />
          <stop offset="25%" stopColor="#C89119" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#E4BD5A" stopOpacity="0.88" />
          <stop offset="75%" stopColor="#C89119" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#A67410" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="btmGoldCornerLeft" x1="0" y1="36" x2="170" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2B64A" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#A87B1F" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#A87B1F" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="btmGoldCornerRight" x1="1200" y1="36" x2="1030" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2B64A" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#A87B1F" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#A87B1F" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="btmSatinTop" x1="0" y1="0" x2="0" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4EFE6" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#F4EFE6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="btmGoldFloorBar" x1="390" y1="72" x2="810" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E6D08" stopOpacity="0" />
          <stop offset="32%" stopColor="#C28C1A" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#EBC35F" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#C28C1A" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#9E6D08" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft satin brushed-metal sheen across upper half */}
      <rect x="0" y="0" width="1200" height="34" fill="url(#btmSatinTop)" />
      {/* Subtle architectural diagonal light edge */}
      <line x1="150" y1="0" x2="112" y2="72" stroke="#E4BD5A" strokeOpacity="0.07" strokeWidth="2" />
      <line x1="1050" y1="0" x2="1088" y2="72" stroke="#E4BD5A" strokeOpacity="0.07" strokeWidth="2" />
      {/* Symmetrical burnished-gold shoulder rims */}
      <path
        d="M4 40 C4 14, 24 2, 56 2 L170 2 C122 3.5, 74 4, 56 4.8 C27 5.5, 7 18, 6 40 Z"
        fill="url(#btmGoldCornerLeft)"
      />
      <path
        d="M1196 40 C1196 14, 1176 2, 1144 2 L1030 2 C1078 3.5, 1126 4, 1144 4.8 C1173 5.5, 1193 18, 1194 40 Z"
        fill="url(#btmGoldCornerRight)"
      />
      {/* Top brushed antique-gold hairline */}
      <rect x="60" y="0" width="1080" height="2" rx="1" fill="url(#btmGoldTopHairline)" />
      {/* Bottom centered burnished-gold accent beneath احجز الآن */}
      <rect x="390" y="69" width="420" height="3" rx="1.5" fill="url(#btmGoldFloorBar)" />
    </svg>
  );
}

export function BottomNavbar({
  activeTab: controlledTab,
  lang = 'ar',
  onTabChange,
  onBookNowClick,
}: BottomNavbarProps) {
  const { content } = useSiteContent();
  const navCopy = content[lang].nav;
  const [internalTab, setInternalTab] = useState<BottomNavTab>('home');
  const activeTab = controlledTab ?? internalTab;

  function handleSelect(tab: BottomNavTab) {
    if (controlledTab === undefined) {
      setInternalTab(tab);
    }
    onTabChange?.(tab);
  }

  return (
    <div className="alsadara-bottom-wrapper" dir="rtl">
      <nav aria-label="التنقل السفلي" className="alsadara-bottom-capsule">
        {/* Ambient champagne-gold glow radiating behind/below the center CTA */}
        <div className="alsadara-bottom-aura" aria-hidden="true" />
        <div className="alsadara-bottom-aura-top" aria-hidden="true" />

        {/* Smoked-glass sheen & brushed gold rim highlights */}
        <div className="alsadara-bottom-rim" aria-hidden="true">
          <BottomRimAccents />
        </div>

        {/* Exact RTL layout: الرئيسية | الشقق | [احجز الآن] | موقعنا | تواصل معنا */}
        <div className="relative z-10 flex h-full w-full items-center justify-between px-1.5 sm:px-3 md:px-4 lg:px-6">
          {/* 1. الرئيسية — Far Right */}
          <button
            type="button"
            data-active={activeTab === 'home'}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            aria-label="الرئيسية"
            onClick={() => handleSelect('home')}
            className="alsadara-bottom-item flex h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 sm:h-[40px] sm:flex-row sm:gap-1.5 sm:px-2 md:h-[42px] md:gap-2 lg:h-[46px] lg:gap-2.5"
          >
            <HomeSolidIcon className="h-[18px] w-[18px] shrink-0 sm:h-[19px] sm:w-[19px] md:h-[21px] md:w-[21px] lg:h-[24px] lg:w-[24px]" />
            <span className="hidden whitespace-nowrap text-[9.5px] font-bold leading-none min-[360px]:inline sm:text-[12.5px] md:text-[14px] lg:text-[16px]">
              {navCopy.home.label}
            </span>
          </button>

          <span className="h-5 w-px shrink-0 bg-gradient-to-b from-transparent via-[#E2B242]/35 to-transparent sm:h-5 md:h-6 lg:h-7" aria-hidden="true" />

          {/* 2. الشقق */}
          <button
            type="button"
            data-active={activeTab === 'cars'}
            aria-current={activeTab === 'cars' ? 'page' : undefined}
            aria-label={navCopy.cars.label}
            onClick={() => handleSelect('cars')}
            className="alsadara-bottom-item flex h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 sm:h-[40px] sm:flex-row sm:gap-1.5 sm:px-2 md:h-[42px] md:gap-2 lg:h-[46px] lg:gap-2.5"
          >
            <ApartmentsSolidIcon className="h-[18px] w-[18px] shrink-0 sm:h-[19px] sm:w-[19px] md:h-[21px] md:w-[21px] lg:h-[24px] lg:w-[24px]" />
            <span className="hidden whitespace-nowrap text-[9.5px] font-bold leading-none min-[360px]:inline sm:text-[12.5px] md:text-[14px] lg:text-[16px]">
              {navCopy.cars.label}
            </span>
          </button>

          <span className="h-5 w-px shrink-0 bg-gradient-to-b from-transparent via-[#D8A430]/42 to-transparent sm:h-5 md:h-6 lg:h-7" aria-hidden="true" />

          {/* 3. Center Focal CTA — احجز الآن */}
          <div className="flex shrink-0 items-center justify-center px-1 sm:px-2 md:px-2.5 lg:px-3">
            <button
              type="button"
              onClick={onBookNowClick}
              aria-label={navCopy.bottomBookCta}
              className="alsadara-bottom-cta h-[38px] shrink-0 gap-1 px-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EBC35F] min-[400px]:gap-1.5 min-[400px]:px-3 sm:h-[40px] sm:min-w-[144px] sm:gap-2 sm:px-4 md:h-[44px] md:min-w-[172px] md:gap-2.5 md:px-5 lg:h-[48px] lg:min-w-[218px] lg:gap-3.5 lg:px-7"
            >
              <ChevronRight
                className="hidden h-3 w-3 shrink-0 text-[#1F2024] min-[400px]:block sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 lg:h-[19px] lg:w-[19px]"
                strokeWidth={2.9}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap text-[10.5px] font-extrabold leading-none tracking-tight text-[#1F2024] min-[400px]:text-[11px] sm:text-[13.5px] md:text-[15px] lg:text-[17.5px]">
                {navCopy.bottomBookCta}
              </span>
            </button>
          </div>

          <span className="h-5 w-px shrink-0 bg-gradient-to-b from-transparent via-[#D8A430]/42 to-transparent sm:h-5 md:h-6 lg:h-7" aria-hidden="true" />

          {/* 4. موقعنا */}
          <button
            type="button"
            data-active={activeTab === 'offers'}
            aria-current={activeTab === 'offers' ? 'page' : undefined}
            aria-label={navCopy.offers.label}
            onClick={() => handleSelect('offers')}
            className="alsadara-bottom-item flex h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 sm:h-[40px] sm:flex-row sm:gap-1.5 sm:px-2 md:h-[42px] md:gap-2 lg:h-[46px] lg:gap-2.5"
          >
            <LocationPinSolidIcon className="h-[18px] w-[18px] shrink-0 sm:h-[19px] sm:w-[19px] md:h-[21px] md:w-[21px] lg:h-[24px] lg:w-[24px]" />
            <span className="hidden whitespace-nowrap text-[9.5px] font-bold leading-none min-[360px]:inline sm:text-[12.5px] md:text-[14px] lg:text-[16px]">
              {navCopy.offers.label}
            </span>
          </button>

          <span className="h-5 w-px shrink-0 bg-gradient-to-b from-transparent via-[#D8A430]/42 to-transparent sm:h-5 md:h-6 lg:h-7" aria-hidden="true" />

          {/* 5. تواصل معنا — Far Left */}
          <button
            type="button"
            data-active={activeTab === 'contact'}
            aria-current={activeTab === 'contact' ? 'page' : undefined}
            aria-label={navCopy.contact.label}
            onClick={() => handleSelect('contact')}
            className="alsadara-bottom-item flex h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 sm:h-[40px] sm:flex-row sm:gap-1.5 sm:px-2 md:h-[42px] md:gap-2 lg:h-[46px] lg:gap-2.5"
          >
            <HeadsetSolidIcon className="h-[18px] w-[18px] shrink-0 sm:h-[19px] sm:w-[19px] md:h-[21px] md:w-[21px] lg:h-[24px] lg:w-[24px]" />
            <span className="hidden whitespace-nowrap text-[9.5px] font-bold leading-none min-[360px]:inline sm:text-[12.5px] md:text-[14px] lg:text-[16px]">
              {navCopy.contact.label}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default BottomNavbar;
