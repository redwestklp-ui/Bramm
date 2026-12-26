import { useEffect, useState } from 'react';
import { APARTMENTS_CONTENT } from '../data/apartmentsContent';
import type { ContactLang } from '../data/contactContent';

export interface LoadingScreenProps {
  lang: ContactLang;
  onComplete: () => void;
}

const MIN_DISPLAY_MS = 900;
const MAX_DISPLAY_MS = 5000;
const EXIT_DURATION_MS = 520;

// Keep background preload references alive so browser finishes downloading & caching everything
// even after the 5-second loading screen closes.
const backgroundPreloadQueue: HTMLImageElement[] = [];
let hasStartedBackgroundPreload = false;

function collectSiteAssetUrls(): string[] {
  const urls = new Set<string>(['/assets/aistudio/image_21a0227c.png']);

  for (const apt of APARTMENTS_CONTENT.ar.items) {
    if (apt.image) urls.add(apt.image);
    for (const photo of apt.gallery) {
      if (photo.src) urls.add(photo.src);
    }
  }

  return Array.from(urls);
}

function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    backgroundPreloadQueue.push(img);
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    }
  });
}

function waitForWindowLoad(): Promise<void> {
  if (typeof document === 'undefined' || document.readyState === 'complete') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const onLoad = () => {
      window.removeEventListener('load', onLoad);
      resolve();
    };
    window.addEventListener('load', onLoad, { once: true });
  });
}

function waitForFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return Promise.resolve();
  }
  return document.fonts.ready.then(() => undefined).catch(() => undefined);
}

export function LoadingScreen({ lang, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const isArabic = lang === 'ar';

  useEffect(() => {
    let cancelled = false;
    let exitingStarted = false;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const startedAt = performance.now();
    const assetUrls = collectSiteAssetUrls();
    const totalTasks = assetUrls.length + 2;
    let completedTasks = 0;

    const markTaskDone = () => {
      if (cancelled) return;
      completedTasks += 1;
      setProgress(Math.min(1, completedTasks / totalTasks));
    };

    // Start downloading all site assets (these promises keep running in the background after 5s)
    const imagePromises = hasStartedBackgroundPreload
      ? []
      : assetUrls.map((url) => preloadImage(url).finally(markTaskDone));
    hasStartedBackgroundPreload = true;

    const fontsPromise = waitForFonts().finally(markTaskDone);
    const windowLoadPromise = waitForWindowLoad().finally(markTaskDone);

    let exitTimer: number | undefined;
    let unmountTimer: number | undefined;
    let capTimer: number | undefined;

    const startExit = (forceComplete = false) => {
      if (cancelled || exitingStarted) return;
      exitingStarted = true;
      if (capTimer) window.clearTimeout(capTimer);
      setProgress(forceComplete ? 1 : Math.min(1, completedTasks / totalTasks || 1));

      const elapsed = performance.now() - startedAt;
      const waitMore = forceComplete ? 0 : Math.max(0, MIN_DISPLAY_MS - elapsed);

      exitTimer = window.setTimeout(() => {
        if (cancelled) return;
        setIsExiting(true);
        document.body.style.overflow = prevOverflow;

        unmountTimer = window.setTimeout(() => {
          if (!cancelled) onComplete();
        }, EXIT_DURATION_MS);
      }, waitMore);
    };

    // Close the loading screen after strictly 5 seconds while remaining images keep loading in background
    capTimer = window.setTimeout(() => startExit(true), MAX_DISPLAY_MS);

    // If everything finishes sooner than 5 seconds, exit cleanly right away
    Promise.all([...imagePromises, fontsPromise, windowLoadPromise]).finally(() =>
      startExit(false)
    );

    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      if (exitTimer) window.clearTimeout(exitTimer);
      if (unmountTimer) window.clearTimeout(unmountTimer);
      if (capTimer) window.clearTimeout(capTimer);
    };
  }, [onComplete]);

  const percent = Math.round(progress * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isArabic ? 'يرجى الانتظار' : 'Please wait'}
      dir={isArabic ? 'rtl' : 'ltr'}
      className={`alsadara-loader-overlay fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden px-5 py-8 sm:px-8 md:px-12 ${
        isExiting ? 'alsadara-loader-exit pointer-events-none' : ''
      }`}
      style={{
        fontFamily: isArabic
          ? '"Cairo", system-ui, -apple-system, sans-serif'
          : '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Soft ambient warm-gold halo behind centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(216, 164, 48,0.14)_0%,rgba(216, 164, 48,0.04)_48%,transparent_72%)] sm:h-[460px] sm:w-[460px] md:h-[560px] md:w-[560px]"
      />

      {/* Refined architectural corner frame (responsive inset, hidden on very narrow screens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 hidden rounded-3xl border border-[#C89119]/22 sm:block md:inset-7 lg:inset-10"
      >
        <span className="absolute -top-px -right-px h-7 w-7 rounded-tr-3xl border-t-2 border-r-2 border-[#C89119]/65 md:h-10 md:w-10" />
        <span className="absolute -top-px -left-px h-7 w-7 rounded-tl-3xl border-t-2 border-l-2 border-[#C89119]/65 md:h-10 md:w-10" />
        <span className="absolute -bottom-px -right-px h-7 w-7 rounded-br-3xl border-b-2 border-r-2 border-[#C89119]/65 md:h-10 md:w-10" />
        <span className="absolute -bottom-px -left-px h-7 w-7 rounded-bl-3xl border-b-2 border-l-2 border-[#C89119]/65 md:h-10 md:w-10" />
      </div>

      {/* Centerpiece Showcase Card */}
      <div className="alsadara-loader-content relative z-10 flex w-full max-w-[340px] flex-col items-center text-center sm:max-w-[440px] md:max-w-[500px] lg:max-w-[540px]">
        {/* Bram Hotel & Suites Official Logo */}
        <div className="mb-3 flex items-center justify-center sm:mb-4 md:mb-5">
          {!logoError ? (
            <img
              src="/assets/aistudio/image_21a0227c.png"
              alt="Bram Hotel & Suites"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-auto w-[196px] translate-y-1 object-contain select-none sm:w-[250px] sm:translate-y-1.5 md:w-[290px] lg:w-[330px]"
            />
          ) : (
            <span className="text-2xl font-extrabold tracking-tight text-[#3A3B3F] sm:text-3xl md:text-4xl">
              Bram Hotel &amp; Suites
            </span>
          )}
        </div>

        {/* Signature Flowing Liquid-Gold Silk Ribbon Emblem (enlarged slightly for balanced prominence) */}
        <div
          className="relative flex w-full items-center justify-center py-2"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 320 50"
            className="h-[36px] w-[240px] overflow-visible sm:h-[42px] sm:w-[295px] md:h-[48px] md:w-[350px] lg:h-[52px] lg:w-[395px]"
            fill="none"
          >
            <defs>
              <linearGradient id="bramSilkMain" x1="0" y1="25" x2="320" y2="25" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#BD7F01" stopOpacity="0" />
                <stop offset="20%" stopColor="#C89119" stopOpacity="0.78" />
                <stop offset="50%" stopColor="#F5DC89" stopOpacity="1" />
                <stop offset="80%" stopColor="#C89119" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#BD7F01" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="bramSilkSecondary" x1="0" y1="25" x2="320" y2="25" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4F5055" stopOpacity="0" />
                <stop offset="24%" stopColor="#4F5055" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#3A3B3F" stopOpacity="0.52" />
                <stop offset="76%" stopColor="#4F5055" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#4F5055" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="bramSilkGlow" x1="0" y1="25" x2="320" y2="25" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#EBC35F" stopOpacity="0" />
                <stop offset="50%" stopColor="#FFF8DF" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#EBC35F" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Secondary gunmetal silk curve (gentle counter-phase breathe) */}
            <path
              d="M6 27 C 64 42, 120 11, 160 25 C 200 39, 256 8, 314 23"
              stroke="url(#bramSilkSecondary)"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="alsadara-loader-silk-back"
            />

            {/* Primary antique-gold calligraphic wave curve + locked trailing sheen */}
            <g className="alsadara-loader-silk-front">
              <path
                d="M6 25 C 64 7, 120 43, 160 25 C 200 7, 256 43, 314 25"
                stroke="url(#bramSilkMain)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M6 25 C 64 7, 120 43, 160 25 C 200 7, 256 43, 314 25"
                stroke="url(#bramSilkGlow)"
                strokeWidth="3.4"
                strokeLinecap="round"
                pathLength="100"
                className="alsadara-loader-silk-sweep"
              />
            </g>

            {/* Minimal delicate horizon line + center diamond accent */}
            <line
              x1="44"
              y1="25"
              x2="276"
              y2="25"
              stroke="#C89119"
              strokeOpacity="0.18"
              strokeWidth="0.9"
            />
            <rect
              x="156.5"
              y="21.5"
              width="7"
              height="7"
              rx="1.5"
              transform="rotate(45 160 25)"
              fill="#F5DC89"
              stroke="#9E6D08"
              strokeWidth="1"
              className="alsadara-loader-pulse"
            />
          </svg>
        </div>

        {/* Clean Heading Text */}
        <p className="mt-5 text-[16.5px] font-extrabold tracking-tight text-[#3A3B3F] sm:mt-6 sm:text-[19px] md:text-[21px] lg:text-[23px]">
          {isArabic ? 'يرجى الانتظار' : 'Please wait'}
          <span className="alsadara-loader-dots inline-flex w-6 justify-start ps-1 text-[#BD7F01]" aria-hidden="true">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </p>

        {/* Sleek Architectural Gunmetal & Burnished-Gold Progress Bar */}
        <div className="mt-5 w-[248px] sm:mt-6 sm:w-[300px] md:w-[348px] lg:w-[388px]">
          <div className="relative rounded-full border-2 border-[#C89119]/55 bg-white/90 p-[4px] shadow-[0_10px_28px_-12px_rgba(35,36,39,0.28),inset_0_2px_4px_rgba(35,36,39,0.08)]">
            <div className="relative h-[8px] w-full overflow-hidden rounded-full bg-[#ECE7DC] sm:h-[9px]">
              <div
                className={`alsadara-loader-bar relative h-full overflow-hidden rounded-full transition-[width] duration-300 ease-out ${
                  isArabic ? 'ms-auto' : 'me-auto'
                }`}
                style={{
                  width: `${Math.max(8, percent)}%`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="alsadara-loader-shimmer absolute inset-0"
                />
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 h-[14px] w-[14px] -translate-y-1/2 rounded-full bg-[#FFF7DA] opacity-90 blur-[2px] ${
                    isArabic ? 'left-0' : 'right-0'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-center">
            <span
              dir="ltr"
              className="inline-flex min-w-[66px] items-center justify-center rounded-full border border-[#C89119]/45 bg-[#FAF7F1] px-3.5 py-0.5 text-[12px] font-extrabold tracking-[0.14em] tabular-nums text-[#8F6309] shadow-xs sm:text-[12.5px]"
            >
              {percent}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoadingScreen;
