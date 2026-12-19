import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';

export function BackToTop() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`fixed bottom-[76px] right-4 md:bottom-20 md:right-5 z-30 transition-all duration-200 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <div className="group relative flex items-center">
        <span
          role="tooltip"
          className="hidden md:block pointer-events-none absolute right-14 whitespace-nowrap rounded-full bg-[#32143F] px-3 py-1.5 text-[11px] font-bold text-white shadow-md opacity-0 translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0"
        >
          {t.floating.backToTopTooltip}
        </span>

        <button
          type="button"
          onClick={scrollToTop}
          title={t.floating.backToTopTooltip}
          aria-label={t.floating.backToTopAria}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#DCCCF5] text-[#32143F] border border-[#32143F]/10 shadow-[0_8px_22px_rgba(50,20,63,0.18)] transition-transform duration-150 hover:bg-[#32143F] hover:text-white hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
