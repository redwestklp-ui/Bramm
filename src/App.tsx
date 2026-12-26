import { useCallback, useState } from 'react';
import { Navbar, type LanguageCode } from './components/Navbar';
import { BottomNavbar, type BottomNavTab } from './components/BottomNavbar';
import { ContactPage } from './components/ContactPage';
import { OffersPage } from './components/OffersPage';
import { CarsPage } from './components/CarsPage';
import { HomePage } from './components/HomePage';
import { BookingPage } from './components/BookingPage';
import { LoadingScreen } from './components/LoadingScreen';
import { ScrollControls } from './components/ScrollControls';
import { AdminAuthModal } from './components/admin/AdminAuthModal';
import { AdminPanel } from './components/admin/AdminPanel';
import { SiteContentProvider } from './context/SiteContentContext';
import { ApartmentsProvider } from './context/ApartmentsContext';
import { PeriodRulesProvider } from './context/PeriodRulesContext';
import { OffersProvider } from './context/OffersContext';
import type { ContactLang } from './data/contactContent';
import type { OfferItem } from './data/offersContent';

export default function App() {
  const [notice, setNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BottomNavTab>('home');
  const [siteLang, setSiteLang] = useState<ContactLang>('ar');
  const [pendingOfferId, setPendingOfferId] = useState<string | null>(null);
  const [showLoader, setShowLoader] = useState(true);
  const [isBookingView, setIsBookingView] = useState(false);
  const [bookingAptId, setBookingAptId] = useState<string | null>(null);
  const [bookingSessionKey, setBookingSessionKey] = useState(0);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  function showBriefNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? null : current));
    }, 2800);
  }

  function scrollTopSmooth() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleLanguageChange(lang: LanguageCode) {
    if (lang === 'ar') {
      setSiteLang('ar');
      showBriefNotice('تم اختيار اللغة العربية');
    } else if (lang === 'en') {
      setSiteLang('en');
      showBriefNotice('Language switched to English');
    } else {
      setSiteLang('en');
      showBriefNotice('Language switched to English (FR coming soon)');
    }
  }

  function openBookingPage(apartmentId?: string | null) {
    setBookingAptId(apartmentId ?? null);
    setBookingSessionKey((k) => k + 1);
    setIsBookingView(true);
    scrollTopSmooth();
  }

  function handleBookClick() {
    openBookingPage(null);
  }

  function handleBookOffer(_offer: OfferItem) {
    openBookingPage(null);
  }

  function handleBottomTabChange(tab: BottomNavTab) {
    setIsBookingView(false);
    setActiveTab(tab);
    scrollTopSmooth();
  }

  function handlePreviewFromAdmin(target: 'home' | 'cars' | 'offers' | 'contact' | 'booking') {
    setIsAdminView(false);
    if (target === 'booking') {
      openBookingPage(null);
    } else {
      setIsBookingView(false);
      setActiveTab(target);
      scrollTopSmooth();
    }
  }

  return (
    <SiteContentProvider>
      <ApartmentsProvider>
      <PeriodRulesProvider>
      <OffersProvider>
      {isAdminView ? (
        <AdminPanel
          onExit={() => {
            setIsAdminView(false);
            scrollTopSmooth();
          }}
          onPreviewSite={handlePreviewFromAdmin}
        />
      ) : (
        <div id="top" className="min-h-screen bg-white" dir={siteLang === 'ar' ? 'rtl' : 'ltr'}>
          <Navbar
            activeTab={isBookingView ? undefined : activeTab}
            lang={siteLang}
            onNavigate={handleBottomTabChange}
            onBookClick={handleBookClick}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
            onLanguageChange={handleLanguageChange}
          />

      <main className="mt-4 sm:mt-5">
        {isBookingView ? (
          <BookingPage
            key={bookingSessionKey}
            lang={siteLang}
            initialApartmentId={bookingAptId}
            onActionNotice={showBriefNotice}
          />
        ) : (
          <>
            {activeTab === 'offers' && (
              <OffersPage
                lang={siteLang}
                onActionNotice={showBriefNotice}
                onNavigateContact={() => {
                  setActiveTab('contact');
                  scrollTopSmooth();
                }}
                onNavigateCars={() => {
                  setActiveTab('cars');
                  scrollTopSmooth();
                }}
                onBookOffer={handleBookOffer}
                initialOfferId={pendingOfferId}
                onClearInitialOffer={() => setPendingOfferId(null)}
              />
            )}

            {activeTab === 'cars' && (
              <CarsPage
                lang={siteLang}
                onActionNotice={showBriefNotice}
                onNavigateContact={() => {
                  setActiveTab('contact');
                  scrollTopSmooth();
                }}
                onBookNow={(apt) => openBookingPage(apt?.id ?? null)}
              />
            )}

            {activeTab === 'contact' && (
              <ContactPage
                lang={siteLang}
                onActionNotice={showBriefNotice}
              />
            )}

            {activeTab === 'home' && (
              <HomePage
                lang={siteLang}
                onOpenBooking={() => openBookingPage(null)}
                onNavigateCars={() => {
                  setActiveTab('cars');
                  scrollTopSmooth();
                }}
                onNavigateOffers={() => {
                  setActiveTab('offers');
                  scrollTopSmooth();
                }}
                onNavigateContact={() => {
                  setActiveTab('contact');
                  scrollTopSmooth();
                }}
              />
            )}
          </>
        )}
      </main>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-24 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 truncate rounded-full border-2 border-[#C6C0B4] bg-white/95 px-5 py-2.5 text-sm font-bold text-[#232427] shadow-[0_12px_30px_-10px_rgba(35,36,39,0.22)] backdrop-blur-md"
        >
          {notice}
        </div>
      )}

      <ScrollControls lang={siteLang} hidden={showLoader} />

      <BottomNavbar
        activeTab={isBookingView ? undefined : activeTab}
        lang={siteLang}
        onTabChange={handleBottomTabChange}
        onBookNowClick={handleBookClick}
      />

      <AdminAuthModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onAuthenticated={() => {
          setIsAdminModalOpen(false);
          setIsAdminView(true);
          scrollTopSmooth();
        }}
      />

      {showLoader && (
        <LoadingScreen lang={siteLang} onComplete={handleLoaderComplete} />
      )}
        </div>
      )}
      </OffersProvider>
      </PeriodRulesProvider>
      </ApartmentsProvider>
    </SiteContentProvider>
  );
}
