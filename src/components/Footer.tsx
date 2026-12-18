import { useState } from 'react';
import { Check, Instagram, MessageCircle } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import type { AppRoute } from './Header';

interface FooterProps {
  onNavigate: (path: AppRoute) => void;
}

const QUICK_LINKS: Array<{ label: string; path: AppRoute }> = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about-us' },
  { label: 'Services', path: '/services' },
  { label: 'Contact', path: '/contact' },
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms & Conditions', path: '/terms-conditions' },
];

export function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    e.preventDefault();
    onNavigate(path);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Masukkan alamat email yang valid.');
      return;
    }
    setNewsletterError('');
    setSubscribedEmail(trimmed);
    setEmail('');
  };

  return (
    <footer className="bg-[#FF9B88] text-slate-950 pt-14 pb-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Brand + Quick Links + Social Media */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="font-display text-xl font-bold tracking-tight text-slate-950 inline-block"
              >
                {siteConfig.brandName}
              </a>
              <p className="mt-3 text-sm leading-relaxed text-slate-900">
                Layanan laundry antar-jemput modern khusus wilayah {siteConfig.serviceAreaLabel}.
              </p>
              <p className="mt-3 text-xs font-semibold text-slate-900">
                {siteConfig.tagline}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold tracking-wide text-slate-950">Quick Links</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      className="text-slate-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 rounded"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold tracking-wide text-slate-950">Connect</h3>
              <div className="mt-3 flex flex-col gap-3 text-sm">
                <a
                  href={`https://wa.me/${siteConfig.whatsapp.number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-slate-900 hover:underline"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-slate-950">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{siteConfig.whatsapp.display}</span>
                </a>
                <a
                  href={siteConfig.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-slate-900 hover:underline"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-slate-950">
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{siteConfig.social.instagramHandle}</span>
                </a>
              </div>
              <p className="mt-4 text-xs text-slate-900">
                {siteConfig.operatingHours.days} · {siteConfig.operatingHours.hours}
              </p>
            </div>
          </div>

          {/* Right: Editorial White Newsletter Card matching reference */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl lg:rounded-tl-[44px] bg-white p-6 sm:p-8 shadow-sm">
              <h3 className="font-display text-lg font-bold text-slate-950">Newsletter</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Dapatkan info promo pencucian dan jadwal layanan terbaru di Malang Kota.
              </p>

              {subscribedEmail ? (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-3 rounded-2xl bg-[#78D5D4]/20 p-4 text-sm text-slate-900"
                >
                  <Check className="h-5 w-5 shrink-0 text-[#247B7A] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Terima kasih telah berlangganan.</p>
                    <p className="text-xs text-slate-700 mt-0.5">
                      Email {subscribedEmail} telah dicatat untuk pembaruan PickupMe Laundry.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Alamat Email
                    </label>
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Masukkan alamat email Anda"
                      className="w-full min-h-[44px] rounded-xl bg-slate-100 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 border border-transparent focus:border-[#247B7A] focus:bg-white focus:outline-none"
                    />
                    {newsletterError && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {newsletterError}
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-full bg-[#78D5D4] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 transition-colors hover:bg-[#66c7c6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                  >
                    Join Now
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-950/15 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-900">
          <p className="font-semibold">{siteConfig.footerTagline}</p>
          <p>© {new Date().getFullYear()} {siteConfig.brandName} · Malang Kota, Jawa Timur.</p>
        </div>
      </div>
    </footer>
  );
}
