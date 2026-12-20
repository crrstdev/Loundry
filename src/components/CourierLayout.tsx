import { useState, type ReactNode } from 'react';
import {
  CheckSquare,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  Truck,
  User,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { VERIFICATION_STATUS_LABELS, type CourierProfile } from '../types/courierPortal';
import { apiFetch, navigateApp } from '../utils/courierApi';

interface CourierLayoutProps {
  currentPath: string;
  courier: CourierProfile;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  { path: '/courier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/courier/orders', label: 'Pesanan Saya', icon: ClipboardList },
  { path: '/courier/checklist', label: 'Checklist Barang', icon: CheckSquare },
  { path: '/courier/orders?tab=pickup', label: 'Riwayat Penjemputan', icon: Truck },
  { path: '/courier/orders?tab=history', label: 'Riwayat Pengantaran', icon: PackageCheck },
  { path: '/courier/profile', label: 'Profil Kurir', icon: User },
];

export function CourierLayout({
  currentPath,
  courier,
  title,
  subtitle,
  children,
}: CourierLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await apiFetch('/api/courier/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error and proceed to login
    }
    navigateApp('/courier/login');
  };

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    navigateApp(path);
  };

  const isActive = (itemPath: string) => {
    if (itemPath === '/courier/checklist') {
      return currentPath.startsWith('/courier/checklist');
    }
    return currentPath === itemPath;
  };

  return (
    <div className="min-h-screen bg-[#F7F6F8] text-[#32143F] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#32143F]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu navigasi kurir"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE8FC] text-[#32143F] lg:hidden shrink-0"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => navigateApp('/courier/dashboard')}
              className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-extrabold tracking-tight text-[#32143F] whitespace-nowrap"
            >
              <BrandMark className="h-7 w-7 shrink-0" />
              <span>PickupMe Courier</span>
            </button>
          </div>

          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:inline-flex items-center rounded-full bg-[#EFE8FC] px-3 py-1 text-[11px] font-bold text-[#32143F]">
              {VERIFICATION_STATUS_LABELS[courier.verificationStatus]}
            </span>
            <div className="flex items-center gap-2.5 min-w-0">
              {courier.profilePhotoUrl ? (
                <img
                  src={courier.profilePhotoUrl}
                  alt={courier.fullName}
                  className="h-9 w-9 rounded-full object-cover border border-[#DCCCF5] shrink-0"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#32143F] text-xs font-bold text-white shrink-0">
                  {courier.fullName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="hidden md:block text-left min-w-0">
                <p className="truncate text-xs font-bold text-[#32143F]">{courier.fullName}</p>
                <p className="truncate text-[11px] text-[#32143F]/60">{courier.licensePlate}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#FFC3A5]/45 px-3.5 text-xs font-bold text-[#32143F] hover:bg-[#FFC3A5] transition-colors shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-60 shrink-0 flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-4 text-left text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#32143F] text-white shadow-sm'
                    : 'text-[#32143F]/80 hover:bg-[#EFE8FC] hover:text-[#32143F]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="mt-6 rounded-2xl bg-[#DCCCF5]/50 p-4 text-xs text-[#32143F]/80">
            <p className="font-bold text-[#32143F]">Area Malang Kota</p>
            <p className="mt-1">Bantuan admin operasional:</p>
            <a
              href="https://wa.me/6281299961712"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-bold text-[#32143F] underline"
            >
              WhatsApp 081299961712
            </a>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-[#32143F]/40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <nav
              className="h-full w-72 max-w-[85vw] bg-white p-5 shadow-xl flex flex-col gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#32143F]/10">
                <span className="font-display font-extrabold text-[#32143F]">PickupMe Courier</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="rounded-full p-1.5 hover:bg-[#EFE8FC]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNavClick(item.path)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-4 text-left text-sm font-semibold ${
                      active ? 'bg-[#32143F] text-white' : 'text-[#32143F] hover:bg-[#EFE8FC]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 space-y-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#32143F]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-[#32143F]/70">{subtitle}</p>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
