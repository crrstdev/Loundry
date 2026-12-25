import { ArrowRight, Home } from 'lucide-react';
import type { AppRoute } from '../components/Header';
import { useTranslation } from '../contexts/LanguageContext';

interface NotFoundPageProps {
  onNavigate: (path: AppRoute) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  const { language } = useTranslation();

  const links: Array<{ path: AppRoute; label: string }> = [
    { path: '/layanan', label: language === 'en' ? 'Services' : 'Layanan' },
    { path: '/laundry-kiloan', label: language === 'en' ? 'Laundry by Weight' : 'Laundry Kiloan' },
    { path: '/cuci-setrika', label: language === 'en' ? 'Wash & Iron' : 'Cuci Setrika' },
    { path: '/harga', label: language === 'en' ? 'Pricing' : 'Daftar Harga' },
    { path: '/blog', label: 'Blog' },
    { path: '/faq', label: 'FAQ' },
    { path: '/kontak', label: language === 'en' ? 'Contact' : 'Kontak' },
  ];

  return (
    <section className="bg-[#DCCCF5]/45 py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8 text-center">
        <p className="font-display text-7xl sm:text-8xl font-extrabold tracking-tight text-[#32143F]">
          404
        </p>
        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-[#32143F]">
          {language === 'en'
            ? 'Page not found'
            : 'Halaman tidak ditemukan'}
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-[#5C3D68]">
          {language === 'en'
            ? 'The page you requested is unavailable or may have been moved. Explore PickupMe Laundry Malang City using the links below.'
            : 'Maaf, halaman yang Anda buka tidak tersedia atau telah dipindahkan. Anda dapat kembali ke beranda atau menjelajahi informasi layanan PickupMe Laundry Malang Kota di bawah ini.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'en' ? 'Back to Home' : 'Kembali ke Beranda'}</span>
          </a>
          <a
            href="/booking"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/booking');
            }}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#EFE8FC]"
          >
            <span>{language === 'en' ? 'Book Laundry' : 'Pesan Laundry'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <nav aria-label="Navigasi alternatif" className="mt-10 flex flex-wrap items-center justify-center gap-5 text-sm font-bold text-[#32143F]">
          {links.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className="underline underline-offset-4 decoration-[#32143F]/30 hover:decoration-[#32143F]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
