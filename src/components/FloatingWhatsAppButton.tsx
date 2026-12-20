import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import type { AppRoute } from './Header';

interface FloatingWhatsAppButtonProps {
  onNavigate: (path: AppRoute) => void;
}

export function FloatingWhatsAppButton({ onNavigate }: FloatingWhatsAppButtonProps) {
  const { t } = useTranslation();
  const defaultMessage = encodeURIComponent(t.whatsappMessages.floatingPrefill);
  const waHref = `https://wa.me/${siteConfig.whatsapp.number}?text=${defaultMessage}`;

  return (
    <>
      {/* Desktop compact floating WhatsApp button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.floating.whatsappAria}
        className="hidden md:inline-flex fixed bottom-5 right-5 z-30 h-12 items-center gap-2 rounded-full bg-[#32143F] ring-1 ring-white/20 px-5 text-xs font-bold tracking-wide text-white shadow-[0_10px_28px_rgba(50,20,63,0.28)] transition-transform duration-150 hover:scale-105 hover:bg-[#441d55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCCCF5] focus-visible:ring-offset-2"
      >
        <MessageCircle className="h-4 w-4 text-[#FFC3A5] shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{t.floating.whatsappLabel}</span>
      </a>

      {/* Mobile sticky bottom booking + WhatsApp action bar */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[#32143F]/10 bg-white/95 backdrop-blur-md px-4 py-2.5 shadow-[0_-6px_24px_rgba(50,20,63,0.08)]">
        <div className="flex items-center gap-2.5">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.floating.whatsappAria}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFE8FC] text-[#32143F] hover:bg-[#DCCCF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F]"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => onNavigate('/booking')}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#32143F] px-5 text-xs font-bold uppercase tracking-wider text-white active:scale-[0.98]"
          >
            <span>{t.floating.mobileBookCta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
