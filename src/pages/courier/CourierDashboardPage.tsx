import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Package,
  Truck,
} from 'lucide-react';
import { CourierLayout } from '../../components/CourierLayout';
import {
  ORDER_STATUS_LABELS,
  type CourierOrder,
  type CourierProfile,
} from '../../types/courierPortal';
import { ApiError, apiFetch, navigateApp } from '../../utils/courierApi';

interface DashboardStats {
  assignedPickupsToday: number;
  waitingChecklists: number;
  pickupsConfirmed: number;
  ordersToDeliver: number;
  completedOrders: number;
}

export function CourierDashboardPage() {
  const [courier, setCourier] = useState<CourierProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<CourierOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [profileRes, dashRes] = await Promise.all([
          apiFetch<{ courier: CourierProfile }>('/api/courier/profile'),
          apiFetch<{ stats: DashboardStats; orders: CourierOrder[] }>('/api/courier/dashboard'),
        ]);
        if (!active) return;
        setCourier(profileRes.courier);
        setStats(dashRes.stats);
        setOrders(dashRes.orders);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          navigateApp('/courier/login');
          return;
        }
        if (err instanceof ApiError && err.status === 403) {
          sessionStorage.setItem(
            'pm_courier_verify_state',
            JSON.stringify({
              status: String(err.payload?.verificationStatus || 'SUSPENDED'),
              message: err.message,
            })
          );
          navigateApp('/courier/verify');
          return;
        }
        setError(err instanceof Error ? err.message : 'Gagal memuat dashboard kurir.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F6F8] flex items-center justify-center text-sm font-semibold text-[#32143F]">
        Memuat dashboard kurir...
      </div>
    );
  }

  if (!courier) {
    return null;
  }

  const statCards = [
    { label: 'Penjemputan Hari Ini', value: stats?.assignedPickupsToday ?? 0, icon: Truck, bg: 'bg-[#EFE8FC]' },
    { label: 'Menunggu Checklist', value: stats?.waitingChecklists ?? 0, icon: Clock, bg: 'bg-[#FFC3A5]/40' },
    { label: 'Pickup Dikonfirmasi', value: stats?.pickupsConfirmed ?? 0, icon: ClipboardCheck, bg: 'bg-emerald-50' },
    { label: 'Pesanan Siap Diantar', value: stats?.ordersToDeliver ?? 0, icon: Package, bg: 'bg-sky-50' },
    { label: 'Pesanan Selesai', value: stats?.completedOrders ?? 0, icon: CheckCircle2, bg: 'bg-white' },
  ];

  return (
    <CourierLayout
      currentPath="/courier/dashboard"
      courier={courier}
      title={`Halo, ${courier.fullName.split(' ')[0]}`}
      subtitle="Ringkasan tugas penjemputan, checklist barang, dan pengantaran PickupMe Laundry Malang Kota."
    >
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* 5 KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-3xl ${card.bg} border border-[#32143F]/8 p-5 shadow-xs`}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#32143F] shadow-xs">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-[#32143F]">{card.value}</p>
              <p className="mt-1 text-xs font-semibold text-[#32143F]/70">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Assigned Orders */}
      <section className="rounded-3xl bg-white p-6 border border-[#32143F]/8 shadow-xs">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-lg font-extrabold">Pesanan Ditugaskan</h2>
          <button
            type="button"
            onClick={() => navigateApp('/courier/orders')}
            className="text-xs font-bold text-[#32143F] underline"
          >
            Lihat Semua
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[#F7F6F8] p-8 text-center">
            <p className="text-sm font-semibold text-[#32143F]">
              Belum ada pesanan yang ditugaskan saat ini.
            </p>
            <p className="mt-1 text-xs text-[#32143F]/65">
              Tugas penjemputan atau pengantaran dari administrator akan muncul otomatis di sini.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#32143F]/10 p-4 hover:bg-[#FAF8FD] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-extrabold text-[#32143F]">
                      {order.orderId}
                    </span>
                    <span className="rounded-full bg-[#EFE8FC] px-2.5 py-0.5 text-[11px] font-bold text-[#32143F]">
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#32143F]">
                    {order.customerName} — {order.serviceName}
                  </p>
                  <p className="text-xs text-[#32143F]/70 truncate">
                    {order.district} · {order.customerAddress}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateApp(`/courier/checklist/${order.orderId}`)}
                    className="min-h-[40px] rounded-full bg-[#32143F] px-5 text-xs font-bold text-white hover:bg-[#431c54]"
                  >
                    Mulai Checklist Barang
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </CourierLayout>
  );
}
