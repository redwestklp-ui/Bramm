import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ContactLang } from '../data/contactContent';

export interface ScrollControlsProps {
  lang: ContactLang;
  hidden?: boolean;
}

export function ScrollControls({ lang, hidden = false }: ScrollControlsProps) {
  const isArabic = lang === 'ar';
  const [state, setState] = useState({
    visible: false,
    canScrollUp: false,
    canScrollDown: false,
  });

  const syncScrollState = useCallback(() => {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const viewportH = window.innerHeight || 0;
    const totalH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const maxScroll = Math.max(0, totalH - viewportH);

    const visible = maxScroll > 200 && scrollY > 120;
    const canScrollUp = scrollY > 60;
    const canScrollDown = scrollY < maxScroll - 60;

    setState((prev) =>
      prev.visible === visible &&
      prev.canScrollUp === canScrollUp &&
      prev.canScrollDown === canScrollDown
        ? prev
        : { visible, canScrollUp, canScrollDown }
    );
  }, []);

  useEffect(() => {
    syncScrollState();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncScrollState())
        : null;
    observer?.observe(document.body);
    window.addEventListener('scroll', syncScrollState, { passive: true });
    window.addEventListener('resize', syncScrollState, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', syncScrollState);
      window.removeEventListener('resize', syncScrollState);
    };
  }, [syncScrollState]);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function scrollToBottom() {
    const totalH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    window.scrollTo({ top: totalH, behavior: 'smooth' });
  }

  const show = !hidden && state.visible;

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      aria-label={isArabic ? 'أدوات التنقل الرأسي' : 'Vertical scroll controls'}
      className={`fixed end-3 bottom-[86px] z-30 flex flex-col items-center rounded-full border border-[#E6BF5A]/55 bg-[#232427]/90 p-1 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.42)] backdrop-blur-md transition-all duration-200 sm:end-5 sm:bottom-[96px] sm:p-1.5 lg:end-7 lg:bottom-[104px] ${
        show
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-3 opacity-0 pointer-events-none'
      }`}
    >
      <button
        type="button"
        onClick={scrollToTop}
        disabled={!state.canScrollUp}
        aria-label={isArabic ? 'الانتقال إلى أعلى الصفحة' : 'Scroll to top'}
        title={isArabic ? 'للأعلى' : 'Up'}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F3D88B] transition-colors duration-150 hover:bg-[#E6BF5A]/22 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E6BF5A] disabled:cursor-default disabled:opacity-30 sm:h-9 sm:w-9"
      >
        <ChevronUp className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.5} />
      </button>

      <span
        aria-hidden="true"
        className="my-0.5 h-[1px] w-4 rounded-full bg-[#E6BF5A]/35 sm:w-5"
      />

      <button
        type="button"
        onClick={scrollToBottom}
        disabled={!state.canScrollDown}
        aria-label={isArabic ? 'الانتقال إلى أسفل الصفحة' : 'Scroll to bottom'}
        title={isArabic ? 'للأسفل' : 'Down'}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F3D88B] transition-colors duration-150 hover:bg-[#E6BF5A]/22 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E6BF5A] disabled:cursor-default disabled:opacity-30 sm:h-9 sm:w-9"
      >
        <ChevronDown className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.5} />
      </button>
    </div>
  );
}

export default ScrollControls;
