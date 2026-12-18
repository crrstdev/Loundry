import { MessageCircle } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

export function FloatingWhatsAppButton() {
  const defaultMessage = encodeURIComponent(
    `Halo ${siteConfig.brandName}, saya ingin bertanya tentang layanan laundry antar-jemput di Malang Kota.`
  );
  const href = `https://wa.me/${siteConfig.whatsapp.number}?text=${defaultMessage}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp PickupMe Laundry"
      className="fixed bottom-4 right-4 z-30 inline-flex h-11 items-center gap-2 rounded-full bg-[#247B7A] px-3.5 sm:px-4 text-xs font-semibold text-white shadow-md transition-transform duration-150 hover:scale-105 hover:bg-[#1c6463] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline whitespace-nowrap">Chat WhatsApp</span>
    </a>
  );
}
