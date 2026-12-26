import { useState } from 'react';
import {
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ConciergeBell,
  FileEdit,
  Globe,
  KeyRound,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Tag,
  TrendingUp,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  ADMIN_NAV_GROUPS,
  ADMIN_NAV_ITEMS,
  ADMIN_RESERVATIONS,
  type AdminLang,
  type AdminReservation,
  type AdminSectionId,
  type PaymentStatus,
  type ReservationStatus,
} from '../../data/adminMockData';
import { AdminViews } from './AdminViews';
import { useSiteContent } from '../../context/SiteContentContext';

export interface AdminPanelProps {
  onExit: () => void;
  onPreviewSite?: (target: 'home' | 'cars' | 'offers' | 'contact' | 'booking') => void;
}

const SECTION_ICONS: Record<AdminSectionId, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  reservations: ClipboardList,
  calendar: CalendarDays,
  apartments: Building2,
  pricing: TrendingUp,
  guests: Users,
  checkinout: KeyRound,
  offers: Tag,
  services: ConciergeBell,
  content: FileEdit,
  housekeeping: Wrench,
};

/** Exact curved ivory wing + gleaming antique-gold arc matching Navbar.tsx */
function AdminCapsuleArc() {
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
        <linearGradient id="bramAdminIvoryWing" x1="0" y1="0" x2="0" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#FAF7F1" />
          <stop offset="100%" stopColor="#F2ECE0" />
        </linearGradient>
        <linearGradient id="bramAdminArcShadow" x1="250" y1="100" x2="350" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B1B1D" stopOpacity="0" />
          <stop offset="100%" stopColor="#1B1B1D" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="bramAdminGoldHairline" x1="210" y1="200" x2="430" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#946303" />
          <stop offset="28%" stopColor="#C89119" />
          <stop offset="54%" stopColor="#F2D785" />
          <stop offset="80%" stopColor="#C89119" />
          <stop offset="100%" stopColor="#946303" />
        </linearGradient>
      </defs>

      <path
        d="M196 200 C306 200, 336 0, 434 0 L452 0 C354 0, 324 200, 214 200 Z"
        fill="url(#bramAdminArcShadow)"
      />
      <path
        d="M214 200 C324 200, 354 0, 452 0 L460 0 L460 200 Z"
        fill="url(#bramAdminIvoryWing)"
      />
      <path
        d="M212 200 C322 200, 352 0, 450 0"
        stroke="url(#bramAdminGoldHairline)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M225 200 C335 200, 365 0, 460 0"
        stroke="#C89119"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function AdminPanel({ onExit, onPreviewSite }: AdminPanelProps) {
  const { modifiedCount } = useSiteContent();
  const [section, setSection] = useState<AdminSectionId>('dashboard');
  const [lang, setLang] = useState<AdminLang>('ar');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [reservations, setReservations] = useState<AdminReservation[]>(ADMIN_RESERVATIONS);

  function handleUpdateReservationStatus(ref: string, status: ReservationStatus) {
    setReservations((prev) =>
      prev.map((r) => (r.ref === ref ? { ...r, status } : r))
    );
  }

  function handleUpdateReservationPayment(ref: string, payment: PaymentStatus) {
    setReservations((prev) =>
      prev.map((r) => (r.ref === ref ? { ...r, payment } : r))
    );
  }

  function handleSaveReservation(saved: AdminReservation) {
    setReservations((prev) => {
      const exists = prev.some((r) => r.ref === saved.ref);
      if (exists) {
        return prev.map((r) => (r.ref === saved.ref ? saved : r));
      }
      return [saved, ...prev];
    });
  }

  function handleDeleteReservation(ref: string) {
    setReservations((prev) => prev.filter((r) => r.ref !== ref));
  }

  const isAr = lang === 'ar';
  const ChevronDir = isAr ? ChevronLeft : ChevronRight;
  const activeMeta = ADMIN_NAV_ITEMS.find((n) => n.id === section) ?? ADMIN_NAV_ITEMS[0];

  function selectSection(id: AdminSectionId) {
    setSection(id);
    setIsDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSidebarContent(isMobile = false) {
    return (
      <div className="flex h-full flex-col bg-white text-[#232427]">
        {/* Signature Top Accent Strip (EXACT match to Navbar.tsx drawer) */}
        <div
          className="h-1.5 w-full shrink-0"
          style={{
            background: 'linear-gradient(90deg, #D8A430 0%, #4F5055 58%, #303034 100%)',
          }}
          aria-hidden="true"
        />

        {/* Drawer / Sidebar Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#EFEBE3] px-5 py-4">
          <div className="min-w-0">
            <img
              src="/assets/aistudio/image_21a0227c.png"
              alt="Bram Hotel & Suites"
              className="h-auto w-[112px] object-contain"
            />
            <p className="mt-1 text-[11.5px] font-bold text-[#9E6D08]">
              {isAr ? 'لوحة الإدارة الفندقية' : 'Hotel Management Panel'}
            </p>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
              className="alsadara-menu-btn h-10 w-10 shrink-0"
            >
              <X className="h-5 w-5 text-[#EBC35F]" strokeWidth={2.2} />
            </button>
          )}
        </div>

        {/* 18 Navigation Items — EXACT Navbar Drawer Style */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {ADMIN_NAV_GROUPS.map((grp) => {
            const items = ADMIN_NAV_ITEMS.filter((it) => it.group === grp.id);
            return (
              <div key={grp.id}>
                <p className="mb-2 px-2 text-[11px] font-extrabold tracking-wide text-[#8F6309]">
                  {isAr ? grp.ar : grp.en}
                </p>
                <ul className="space-y-1.5">
                  {items.map((item) => {
                    const Icon = SECTION_ICONS[item.id];
                    const active = item.id === section;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => selectSection(item.id)}
                          aria-current={active ? 'page' : undefined}
                          className={`group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-2.5 text-start transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89119] ${
                            active
                              ? 'border-[#A87B1F] bg-[#414145] text-white shadow-[0_12px_24px_-14px_rgba(24,24,26,0.48)]'
                              : 'border-[#EFEBE3] bg-[#FAF8F4] text-[#3A3A3E] hover:border-[#C89119]/50 hover:bg-white hover:shadow-[0_8px_18px_-14px_rgba(24,24,26,0.22)]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                active
                                  ? 'bg-[#D8A430] text-[#1F1F21]'
                                  : 'bg-white text-[#414145] shadow-xs group-hover:bg-[#F7F0DF] group-hover:text-[#9E6D08]'
                              }`}
                            >
                              <Icon className="h-4 w-4" strokeWidth={2.2} />
                            </span>
                            <span
                              className={`truncate text-[13px] font-extrabold ${
                                active ? 'text-[#EBC35F]' : 'text-[#3A3A3E]'
                              }`}
                            >
                              {isAr ? item.ar : item.en}
                            </span>
                          </span>

                          <span className="flex shrink-0 items-center gap-1.5">
                            {(() => {
                              const badgeCount =
                                item.id === 'reservations'
                                  ? reservations.length
                                  : item.id === 'content'
                                    ? modifiedCount > 0
                                      ? modifiedCount
                                      : undefined
                                    : item.badge;
                              if (!badgeCount) return null;
                              return (
                                <span
                                  className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                                    active
                                      ? 'bg-[#EBC35F]/20 text-[#F5DE96]'
                                      : 'border border-[#C89119]/45 bg-[#FBF3DC] text-[#8F6309]'
                                  }`}
                                >
                                  {badgeCount}
                                </span>
                              );
                            })()}
                            <ChevronDir
                              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                                active
                                  ? 'text-[#EBC35F]'
                                  : 'text-[#4F5055]/35 group-hover:text-[#9E6D08]'
                              }`}
                              strokeWidth={2.4}
                            />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Drawer / Sidebar Footer */}
        <div className="shrink-0 border-t border-[#EFEBE3] bg-[#FAF8F4] px-4 py-4">
          <button
            type="button"
            onClick={onExit}
            className="alsadara-book-btn h-[46px] w-full gap-2 px-5"
          >
            <LogOut className="h-4 w-4 text-[#1B1B1D]" strokeWidth={2.5} />
            <span className="whitespace-nowrap text-[14px] font-extrabold text-[#1B1B1D]">
              {isAr ? 'العودة للموقع العام' : 'Back to Public Site'}
            </span>
          </button>
          <p className="mt-2.5 text-center text-[11px] font-semibold text-[#4F5055]/60">
            {isAr ? 'معاينة شكلية · برام 2027' : 'Visual Preview · Bram 2027'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen w-full overflow-x-clip bg-white text-[#232427]"
      style={{
        fontFamily: isAr
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* 1. EXACT BRAM FLOATING CAPSULE TOP HEADER */}
      <header className="alsadara-nav-wrapper" dir="rtl">
        <div className="alsadara-nav-capsule !max-w-[1360px]">
          <div className="alsadara-nav-glow" aria-hidden="true" />

          {/* Ivory showcase wing + antique-gold dividing arc (EXACT match to public Navbar) */}
          <div className="alsadara-edge-accent" aria-hidden="true">
            <div className="absolute inset-y-0 right-0 w-[86px] bg-gradient-to-b from-white via-[#FAF7F1] to-[#F2ECE0] sm:w-[110px] md:w-[134px] lg:w-[158px]" />
            <div className="absolute inset-y-0 right-[82px] flex justify-end sm:right-[106px] md:right-[130px] lg:right-[154px]">
              <AdminCapsuleArc />
            </div>
          </div>

          <div className="relative z-10 flex h-full w-full items-center justify-between pr-3.5 pl-1.5 sm:pr-4 sm:pl-2.5 md:pr-5 md:pl-3 lg:pr-7 lg:pl-3.5">
            {/* Far Right — Official Bram Logo on Ivory Wing */}
            <button
              type="button"
              onClick={() => selectSection('dashboard')}
              className="flex shrink-0 cursor-pointer items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89119]"
              aria-label="برام للشقق الفندقية — لوحة الإدارة"
            >
              <img
                src="/assets/aistudio/image_21a0227c.png"
                alt="Bram Hotel & Suites"
                className="h-auto w-[80px] -translate-y-[2px] object-contain select-none sm:w-[98px] md:w-[114px] lg:w-[132px]"
              />
            </button>

            {/* Controls inside Gunmetal Capsule */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5 md:gap-3.5">
              {/* Visual Preview Badge (desktop/tablet) */}
              <span className="hidden items-center gap-1.5 rounded-full border border-[#C89119]/65 bg-[#3A3B3F]/88 px-3.5 py-1.5 text-[11.5px] font-bold text-[#F2D785] md:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5 text-[#EBC35F]" />
                <span>{isAr ? 'لوحة الإدارة · معاينة شكلية' : 'Admin · Visual Preview'}</span>
              </span>

              {/* Language Switcher Pill matching Navbar */}
              <button
                type="button"
                onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
                className="inline-flex h-[32px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#C89119]/65 bg-[#3A3B3F]/88 px-2.5 text-[11px] font-bold text-[#F4EFE6] transition-colors hover:border-[#EBC35F] hover:text-[#F2D785] sm:h-[36px] sm:px-3.5 sm:text-[12px] md:h-[40px] lg:h-[44px]"
              >
                <Globe className="h-3.5 w-3.5 text-[#EBC35F]" strokeWidth={2} />
                <span>{isAr ? 'EN' : 'AR'}</span>
              </button>

              {/* Exit Gold Pill matching Navbar "احجز الآن" */}
              <button
                type="button"
                onClick={onExit}
                className="alsadara-book-btn h-[32px] shrink-0 gap-1.5 px-3 whitespace-nowrap sm:h-[36px] sm:px-4 md:h-[40px] md:px-5 lg:h-[44px]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#1B1B1D]" strokeWidth={2.5} />
                <span className="text-[11px] font-extrabold text-[#1B1B1D] sm:text-[12.5px] md:text-[13.5px]">
                  {isAr ? 'الموقع العام' : 'Public Site'}
                </span>
              </button>

              {/* Circular Gunmetal & Gold Hamburger Button matching Navbar */}
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label={isAr ? 'فتح أقسام الإدارة' : 'Open admin menu'}
                className="alsadara-menu-btn h-[32px] w-[32px] shrink-0 sm:h-[38px] sm:w-[38px] md:h-[40px] md:w-[40px] lg:hidden"
              >
                <span className="flex flex-col items-center justify-center gap-[3px]" aria-hidden="true">
                  <span className="block h-[2px] w-[13px] rounded-full bg-[#EBC35F]" />
                  <span className="block h-[2px] w-[13px] rounded-full bg-[#EBC35F]" />
                  <span className="block h-[2px] w-[13px] rounded-full bg-[#EBC35F]" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. BODY: Architectural Sidebar + Pure White Workspace */}
      <div className="mx-auto flex w-full max-w-[1400px] items-start gap-6 px-3 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
        {/* Desktop Rounded Sidebar Frame matching Bram's border-2 #C6C0B4 signature */}
        <aside className="sticky top-[104px] hidden h-[calc(100vh-124px)] w-[280px] shrink-0 overflow-hidden rounded-3xl border-2 border-[#C6C0B4] bg-white shadow-[0_18px_40px_-24px_rgba(35,36,39,0.28)] lg:block">
          {renderSidebarContent(false)}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {isDrawerOpen && (
          <div className="fixed inset-0 z-[150] lg:hidden" role="dialog" aria-modal="true">
            <div
              className="fixed inset-0 bg-[#1F1F21]/55 backdrop-blur-[2px]"
              onClick={() => setIsDrawerOpen(false)}
            />
            <aside className="fixed inset-y-0 start-0 z-10 flex w-[min(320px,86vw)] flex-col overflow-hidden border-e-2 border-[#C6C0B4] bg-white shadow-2xl">
              {renderSidebarContent(true)}
            </aside>
          </div>
        )}

        {/* Main Content Workspace on Pure White Canvas */}
        <main className="min-w-0 flex-1">
          {/* Signature Centered / Editorial Page Header (exact HomePage/BookingPage feel) */}
          <div className="mb-5 flex flex-col items-center rounded-3xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-4 py-5 text-center sm:mb-7 sm:px-6 sm:py-7">
            <p className="text-[12.5px] font-bold tracking-wide text-[#8F6309]">
              {isAr ? 'برام للشقق الفندقية' : 'Bram Hotel & Suites'}
            </p>
            <h1
              className="mt-1.5 font-bold tracking-tight text-[#232427]"
              style={{
                fontSize: 'clamp(1.45rem, 2.8vw, 2.3rem)',
                lineHeight: isAr ? 1.3 : 1.18,
              }}
            >
              {isAr ? activeMeta.ar : activeMeta.en}
            </h1>
            <span
              aria-hidden="true"
              className="mt-3 h-[2px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#BD7F01] to-transparent"
            />
            <p className="mt-3 max-w-[600px] text-[12.5px] font-semibold leading-relaxed text-[#55565C] sm:text-[13.5px]">
              {isAr
                ? 'تابع تفاصيل شققك، وأدر تقارير الحجوزات والخدمات بكل سهولة من مكان واحد.'
                : 'Track your apartments, and manage booking reports and services effortlessly from one place.'}
            </p>
          </div>

          <AdminViews
            section={section}
            lang={lang}
            reservations={reservations}
            onSelectSection={selectSection}
            onPreviewSite={onPreviewSite}
            onUpdateReservationStatus={handleUpdateReservationStatus}
            onUpdateReservationPayment={handleUpdateReservationPayment}
            onSaveReservation={handleSaveReservation}
            onDeleteReservation={handleDeleteReservation}
          />

          {/* Clean Bram Admin Footer */}
          <footer className="mt-8 rounded-2xl border-2 border-[#C6C0B4] bg-[#FAF9F6] px-5 py-4 text-center text-[12px] font-bold text-[#55565C]">
            {isAr
              ? 'جميع الحقوق محفوظة لبرام للشقق الفندقية 2027'
              : 'All rights reserved to Bram Hotel & Suites 2027'}
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AdminPanel;
