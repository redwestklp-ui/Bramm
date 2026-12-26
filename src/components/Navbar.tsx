import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Home,
  Lock,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export type LanguageCode = 'ar' | 'en' | 'fr';
export type DrawerNavTab = 'home' | 'cars' | 'offers' | 'contact';

export interface NavbarProps {
  activeTab?: DrawerNavTab;
  lang?: 'ar' | 'en';
  onNavigate?: (tab: DrawerNavTab) => void;
  onBookClick?: () => void;
  onOpenAdmin?: () => void;
  onLanguageChange?: (lang: LanguageCode) => void;
  defaultLanguage?: LanguageCode;
}

const LANGUAGE_OPTIONS: {
  code: Extract<LanguageCode, 'ar' | 'en'>;
  shortLabel: string;
  nativeLabel: string;
}[] = [
  { code: 'ar', shortLabel: 'AR', nativeLabel: 'العربية' },
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English' },
];

/** Minimalist architectural curved divider: warm-ivory logo wing -> single gleaming antique-gold hairline arc -> satin gunmetal body.
 *  Always rendered at its natural 460:200 aspect ratio — never squished horizontally. */
function CurvedBrandRibbons() {
  return (
    <svg
      viewBox="0 0 460 200"
      preserveAspectRatio="xMaxYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="block h-full w-auto"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bramIvoryWing" x1="0" y1="0" x2="0" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#FAF7F1" />
          <stop offset="100%" stopColor="#F2ECE0" />
        </linearGradient>
        <linearGradient id="bramArcShadow" x1="250" y1="100" x2="350" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B1B1D" stopOpacity="0" />
          <stop offset="100%" stopColor="#1B1B1D" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="bramGoldHairline" x1="210" y1="200" x2="430" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#946303" />
          <stop offset="28%" stopColor="#C89119" />
          <stop offset="54%" stopColor="#F2D785" />
          <stop offset="80%" stopColor="#C89119" />
          <stop offset="100%" stopColor="#946303" />
        </linearGradient>
        <linearGradient id="bramSubtleSheen" x1="120" y1="200" x2="360" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EBC35F" stopOpacity="0" />
          <stop offset="50%" stopColor="#EBC35F" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#EBC35F" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft translucent diagonal satin gleam fading into gunmetal body */}
      <path
        d="M115 200 C240 200, 275 0, 385 0 L422 0 C318 0, 286 200, 178 200 Z"
        fill="url(#bramSubtleSheen)"
      />

      {/* Feathered architectural shadow along the left side of the ivory wing */}
      <path
        d="M196 200 C306 200, 336 0, 434 0 L452 0 C354 0, 324 200, 214 200 Z"
        fill="url(#bramArcShadow)"
      />

      {/* Pure warm-ivory showcase wing behind the logo on the right */}
      <path
        d="M214 200 C324 200, 354 0, 452 0 L460 0 L460 200 Z"
        fill="url(#bramIvoryWing)"
      />

      {/* Single razor-sharp gleaming burnished-gold dividing arc */}
      <path
        d="M212 200 C322 200, 352 0, 450 0"
        stroke="url(#bramGoldHairline)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Ultra-fine inner warm champagne echo line for hotel lobby-plaque depth */}
      <path
        d="M225 200 C335 200, 365 0, 460 0"
        stroke="#C89119"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Minimalist brushed satin-gold edge highlights along the capsule contour */
function CapsuleEdgeAccents() {
  return (
    <svg
      viewBox="0 0 1200 96"
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="topGoldLine" x1="120" y1="0" x2="980" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C89119" stopOpacity="0" />
          <stop offset="28%" stopColor="#EBC35F" stopOpacity="0.58" />
          <stop offset="56%" stopColor="#F5DE96" stopOpacity="0.72" />
          <stop offset="82%" stopColor="#C89119" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#C89119" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="topSatinWash" x1="0" y1="0" x2="0" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bottomGoldRim" x1="120" y1="96" x2="460" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A67410" stopOpacity="0" />
          <stop offset="40%" stopColor="#EBC35F" stopOpacity="0.88" />
          <stop offset="68%" stopColor="#C89119" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#A67410" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft top satin metallic sheen */}
      <rect x="0" y="0" width="1200" height="44" fill="url(#topSatinWash)" />
      {/* Clean fine brushed-gold top rim reflection */}
      <rect x="120" y="0.5" width="860" height="2.5" rx="1.25" fill="url(#topGoldLine)" />
      {/* Subtle bottom warm-gold illumination beneath the booking pill */}
      <rect x="130" y="92.5" width="320" height="3.5" rx="1.75" fill="url(#bottomGoldRim)" />
    </svg>
  );
}

export function Navbar({
  activeTab = 'home',
  lang,
  onNavigate,
  onBookClick,
  onOpenAdmin,
  onLanguageChange,
  defaultLanguage = 'ar',
}: NavbarProps) {
  const { content } = useSiteContent();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(defaultLanguage);
  const [logoError, setLogoError] = useState(false);
  const effectiveLang: 'ar' | 'en' = lang ?? (selectedLang === 'ar' ? 'ar' : 'en');
  const navCopy = content[effectiveLang].nav;
  const drawerLinks = [
    { id: 'home' as DrawerNavTab, label: navCopy.home.label, subtitle: navCopy.home.subtitle, icon: Home },
    { id: 'cars' as DrawerNavTab, label: navCopy.cars.label, subtitle: navCopy.cars.subtitle, icon: Building2 },
    { id: 'offers' as DrawerNavTab, label: navCopy.offers.label, subtitle: navCopy.offers.subtitle, icon: MapPin },
    { id: 'contact' as DrawerNavTab, label: navCopy.contact.label, subtitle: navCopy.contact.subtitle, icon: Phone },
  ];

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const langContainerRef = useRef<HTMLDivElement>(null);
  const langButtonRef = useRef<HTMLButtonElement>(null);

  const currentLangOption =
    LANGUAGE_OPTIONS.find((option) => option.code === selectedLang) ?? LANGUAGE_OPTIONS[0];

  // Close drawer or language dropdown on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (isLangOpen) {
          setIsLangOpen(false);
          langButtonRef.current?.focus();
          return;
        }
        if (isDrawerOpen) {
          setIsDrawerOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, isLangOpen]);

  // Close language dropdown on outside click
  useEffect(() => {
    if (!isLangOpen) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (langContainerRef.current && !langContainerRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLangOpen]);

  function handleSelectLanguage(code: Extract<LanguageCode, 'ar' | 'en'>) {
    setSelectedLang(code);
    setIsLangOpen(false);
    onLanguageChange?.(code);
  }

  // Lock body scroll and focus drawer close button when menu drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const timer = window.setTimeout(() => drawerCloseRef.current?.focus(), 60);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.clearTimeout(timer);
      };
    }
  }, [isDrawerOpen]);

  function handleBookingAction() {
    if (onBookClick) {
      onBookClick();
      return;
    }
    const target = document.getElementById('booking');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <>
      <header className="alsadara-nav-wrapper" dir="rtl">
        <div className="alsadara-nav-capsule">
          {/* Bottom subtle antique-gold glow positioned under the booking button area */}
          <div className="alsadara-nav-glow" aria-hidden="true" />

          {/* Clipped decorative border rim reflections + un-squished 3-color curved bands */}
          <div className="alsadara-edge-accent" aria-hidden="true">
            {/* Solid warm-ivory showcase wing behind the logo extending seamlessly from the curved gold arc */}
            <div
              className="absolute inset-y-0 right-0 w-[76px] bg-gradient-to-b from-white via-[#FAF7F1] to-[#F2ECE0] min-[430px]:w-[86px] sm:w-[104px] md:w-[128px] lg:w-[158px]"
            />

            {/* Minimalist architectural single-gold-arc divider (natural 460:200 aspect ratio) */}
            <div className="absolute inset-y-0 right-[72px] flex justify-end min-[430px]:right-[82px] sm:right-[100px] md:right-[124px] lg:right-[154px]">
              <CurvedBrandRibbons />
            </div>

            {/* Subtle top/bottom satin burnished-gold edge reflections */}
            <div className="absolute inset-0">
              <CapsuleEdgeAccents />
            </div>
          </div>

          {/* Primary Flex Layout inside the floating capsule (RTL: Right -> Left) */}
          <div className="relative z-10 flex h-full w-full items-center justify-between pr-3.5 pl-1.5 sm:pr-4 sm:pl-2.5 md:pr-5 md:pl-3 lg:pr-7 lg:pl-3.5">
            {/* A. Far Right — Bram Hotel & Suites Logo (slightly enlarged & optically lifted to center ink) */}
            <a
              href="#top"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('home');
                }
              }}
              aria-label="برام للشقق الفندقية — Bram Hotel & Suites"
              className="flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89119]"
            >
              {!logoError ? (
                <img
                  src="/assets/aistudio/image_21a0227c.png"
                  alt="Bram Hotel & Suites"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-auto w-[80px] -translate-y-[2px] object-contain select-none min-[412px]:w-[86px] min-[430px]:w-[92px] sm:w-[98px] md:w-[114px] md:-translate-y-[2.5px] lg:w-[134px] lg:-translate-y-[3px]"
                />
              ) : (
                <span className="whitespace-nowrap text-sm font-extrabold tracking-tight text-[#4F525B] md:text-lg">
                  Bram Hotel &amp; Suites
                </span>
              )}
            </a>

            {/* Controls Zone (Language Switcher | Booking Button | Hamburger Menu) */}
            <nav
              aria-label="التنقل الرئيسي"
              className="flex shrink-0 items-center gap-1.5 min-[412px]:gap-2 sm:gap-3 md:gap-4 lg:gap-5"
            >
              {/* Language Switcher Dropdown */}
              <div ref={langContainerRef} className="relative shrink-0">
                <button
                  ref={langButtonRef}
                  type="button"
                  onClick={() => setIsLangOpen((prev) => !prev)}
                  aria-label="تغيير اللغة"
                  aria-haspopup="listbox"
                  aria-expanded={isLangOpen}
                  aria-controls="alsadara-lang-menu"
                  className={`inline-flex h-[32px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border px-2 text-[10.5px] font-bold tracking-wide transition-all duration-180 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EBC35F] min-[412px]:h-[34px] min-[412px]:px-2.5 sm:h-[36px] sm:gap-1.5 sm:px-3 sm:text-[11.5px] md:h-[40px] md:px-3.5 md:text-[12.5px] lg:h-[44px] lg:gap-2 lg:px-4 lg:text-[13px] ${
                    isLangOpen
                      ? 'border-[#EBC35F] bg-[#48494E] text-[#F2D785] shadow-[0_0_12px_rgba(216, 164, 48,0.28),inset_0_1px_0_rgba(255, 248, 224,0.24)]'
                      : 'border-[#C89119]/65 bg-[#3A3B3F]/88 text-[#F4EFE6] shadow-[inset_0_1px_0_rgba(244,239,230,0.16)] hover:border-[#EBC35F] hover:bg-[#48494E] hover:text-[#F2D785]'
                  }`}
                >
                  <Globe
                    className="h-3.5 w-3.5 shrink-0 text-[#EBC35F] sm:h-4 sm:w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="leading-none">{currentLangOption.shortLabel}</span>
                  <ChevronDown
                    className={`hidden h-3 w-3 shrink-0 text-[#EBC35F]/85 transition-transform duration-180 min-[390px]:block sm:h-3.5 sm:w-3.5 ${
                      isLangOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                </button>

                {isLangOpen && (
                  <div
                    id="alsadara-lang-menu"
                    role="listbox"
                    aria-label="اختيار اللغة"
                    className="alsadara-dropdown-enter absolute left-0 top-[calc(100%+10px)] z-50 flex w-[164px] flex-col gap-2 overflow-hidden rounded-2xl border border-[#A87B1F]/75 bg-[#313236]/96 p-2 shadow-[0_18px_40px_-10px_rgba(16,16,18,0.62),inset_0_1px_0_rgba(244,239,230,0.14)] backdrop-blur-xl sm:w-[176px]"
                  >
                    {LANGUAGE_OPTIONS.map((option) => {
                      const isSelected = option.code === currentLangOption.code;
                      return (
                        <button
                          key={option.code}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => handleSelectLanguage(option.code)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border-[1.5px] px-3 py-2.5 text-start text-[13px] font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#EBC35F] ${
                            isSelected
                              ? 'border-[#D8A430]/85 bg-[#D8A430]/18 text-[#F2D785]'
                              : 'border-[#6F7177]/70 bg-[#3B3C41]/70 text-[#E6E4DF] hover:border-[#C89119]/70 hover:bg-[#45464C] hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className={`inline-flex h-6 w-7 items-center justify-center rounded-md text-[10px] font-extrabold tracking-wider ${
                                isSelected
                                  ? 'bg-[#D8A430]/28 text-[#F5DE96]'
                                  : 'bg-white/10 text-[#C9C6BF]'
                              }`}
                            >
                              {option.shortLabel}
                            </span>
                            <span>{option.nativeLabel}</span>
                          </span>
                          {isSelected && (
                            <Check className="h-4 w-4 shrink-0 text-[#EBC35F]" strokeWidth={2.5} aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Booking Button */}
              <button
                type="button"
                onClick={handleBookingAction}
                aria-label={navCopy.bookCta}
                className="alsadara-book-btn h-[32px] shrink-0 gap-1 px-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EBC35F] min-[412px]:px-3 sm:h-[36px] sm:gap-2 sm:px-4 md:h-[40px] md:gap-2.5 md:px-5 lg:h-[46px] lg:min-w-[235px] lg:gap-3 lg:px-6"
              >
                <ChevronRight
                  className="hidden h-2.5 w-2.5 shrink-0 text-[#1B1B1D] min-[355px]:block sm:h-3 sm:w-3 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4"
                  strokeWidth={2.8}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap text-[10.5px] font-extrabold leading-none tracking-tight text-[#1B1B1D] sm:text-[12.5px] md:text-[14px] lg:text-[16.5px]">
                  {navCopy.bookCta}
                </span>
              </button>

              {/* D. Far Left — Circular Gunmetal & Gold Hamburger Button */}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="فتح القائمة"
                aria-expanded={isDrawerOpen}
                aria-controls="alsadara-nav-drawer"
                className="alsadara-menu-btn h-[32px] w-[32px] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EBC35F] min-[412px]:h-[34px] min-[412px]:w-[34px] sm:h-[38px] sm:w-[38px] md:h-[40px] md:w-[40px] lg:h-[46px] lg:w-[46px]"
              >
                <span className="flex flex-col items-center justify-center gap-[3px] md:gap-[3.5px] lg:gap-[4px]" aria-hidden="true">
                  <span className="block h-[1.8px] w-[12px] rounded-full bg-[#EBC35F] sm:h-[2px] sm:w-[14px] md:h-[2.2px] md:w-[16px] lg:h-[2.4px] lg:w-[19px]" />
                  <span className="block h-[1.8px] w-[12px] rounded-full bg-[#EBC35F] sm:h-[2px] sm:w-[14px] md:h-[2.2px] md:w-[16px] lg:h-[2.4px] lg:w-[19px]" />
                  <span className="block h-[1.8px] w-[12px] rounded-full bg-[#EBC35F] sm:h-[2px] sm:w-[14px] md:h-[2.2px] md:w-[16px] lg:h-[2.4px] lg:w-[19px]" />
                </span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* RTL Slide-Out Navigation Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="قائمة التنقل" id="alsadara-nav-drawer" dir="rtl">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#1F1F21]/50 backdrop-blur-[2px] transition-opacity"
            onClick={() => {
              setIsDrawerOpen(false);
              menuButtonRef.current?.focus();
            }}
          />

          {/* Drawer Panel (anchored to left edge where hamburger sits) */}
          <aside className="fixed inset-y-0 left-0 flex w-[min(360px,88vw)] flex-col justify-between overflow-hidden border-r border-[#DFD8CA] bg-white shadow-[24px_0_60px_-18px_rgba(24,24,26,0.34)]">
            {/* Top Signature Accent Strip */}
            <div
              className="h-1.5 w-full shrink-0"
              style={{
                background: 'linear-gradient(90deg, #D8A430 0%, #4F5055 58%, #303034 100%)',
              }}
              aria-hidden="true"
            />

            <div className="flex flex-1 flex-col overflow-y-auto px-6 pt-5 pb-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[#EFEBE3] pb-5">
                <div className="flex flex-col">
                  <img
                    src="/assets/aistudio/image_21a0227c.png"
                    alt="Bram Hotel & Suites"
                    referrerPolicy="no-referrer"
                    className="h-auto w-[124px] object-contain"
                  />
                  <span className="mt-1.5 text-[11.5px] font-bold text-[#9E6D08]">
                    {navCopy.drawerMenuTitle}
                  </span>
                </div>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    menuButtonRef.current?.focus();
                  }}
                  aria-label="إغلاق القائمة"
                  className="alsadara-menu-btn h-10 w-10 shrink-0"
                >
                  <X className="h-5 w-5 text-[#EBC35F]" strokeWidth={2.2} />
                </button>
              </div>

              {/* Reordered, Interactive Drawer Navigation Links */}
              <nav aria-label="أقسام الموقع" className="mt-6">
                <ul className="flex flex-col gap-2.5">
                  {drawerLinks.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsDrawerOpen(false);
                            onNavigate?.(item.id);
                          }}
                          aria-current={isActive ? 'page' : undefined}
                          className={`group relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-start transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89119] ${
                            isActive
                              ? 'border-[#A87B1F] bg-[#414145] text-white shadow-[0_12px_26px_-14px_rgba(24,24,26,0.48)]'
                              : 'border-[#EFEBE3] bg-[#FAF8F4] text-[#3A3A3E] hover:border-[#C89119]/45 hover:bg-white hover:shadow-[0_10px_22px_-16px_rgba(24,24,26,0.24)]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <span
                              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                isActive
                                  ? 'bg-[#D8A430] text-[#1F1F21]'
                                  : 'bg-white text-[#414145] shadow-xs group-hover:bg-[#F7F0DF] group-hover:text-[#9E6D08]'
                              }`}
                            >
                              <Icon className="h-5 w-5" strokeWidth={2.2} />
                            </span>
                            <div className="min-w-0">
                              <span
                                className={`block truncate text-[15px] font-extrabold ${
                                  isActive ? 'text-[#EBC35F]' : 'text-[#3A3A3E]'
                                }`}
                              >
                                {item.label}
                              </span>
                              <span
                                className={`mt-0.5 block truncate text-[11.5px] font-medium ${
                                  isActive ? 'text-white/75' : 'text-[#4F5055]/65'
                                }`}
                              >
                                {item.subtitle}
                              </span>
                            </div>
                          </div>

                          <ChevronLeft
                            className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5 ${
                              isActive ? 'text-[#EBC35F]' : 'text-[#4F5055]/35 group-hover:text-[#9E6D08]'
                            }`}
                            strokeWidth={2.4}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            {/* Drawer Footer CTA */}
            <div className="shrink-0 border-t border-[#EFEBE3] bg-[#FAF8F4] px-6 py-5">
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    onOpenAdmin();
                  }}
                  className="group mb-3 flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-[#C6C0B4] bg-white px-4 py-2.5 text-start transition-all duration-150 hover:border-[#8F6309] hover:bg-[#FBF3DC]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89119]"
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#C89119]/40 bg-[#FAF7F1] text-[#8F6309] transition-colors group-hover:bg-[#E6BF5A]/30">
                      <Lock className="h-4 w-4" strokeWidth={2.3} />
                    </span>
                    <span className="text-[14px] font-extrabold text-[#232427]">
                      {navCopy.adminButton}
                    </span>
                  </span>
                  <ChevronLeft
                    className="h-4 w-4 text-[#4F5055]/45 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-[#8F6309]"
                    strokeWidth={2.4}
                  />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  handleBookingAction();
                }}
                className="alsadara-book-btn h-[52px] w-full gap-3 px-6"
              >
                <ChevronRight className="h-4 w-4 text-[#1B1B1D]" strokeWidth={2.6} />
                <span className="whitespace-nowrap text-[15.5px] font-extrabold text-[#1B1B1D]">{navCopy.bookCta}</span>
              </button>
              <p className="mt-3 text-center text-[11px] font-semibold text-[#4F5055]/55">
                {navCopy.drawerTagline}
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export default Navbar;
