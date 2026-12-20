import { useEffect, useState } from 'react';
import { Calendar, CheckSquare, FileText, MapPin } from 'lucide-react';
import { CourierLayout } from '../../components/CourierLayout';
import {
  CHECKLIST_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  type CourierOrder,
  type CourierProfile,
} from '../../types/courierPortal';
import { ApiError, apiFetch, navigateApp } from '../../utils/courierApi';

type OrderFilter = 'all' | 'pickup' | 'delivery' | 'history';

export function CourierOrdersPage() {
  const [courier, setCourier] = useState<CourierProfile | null>(null);
  const [orders, setOrders] = useState<CourierOrder[]>([]);
  const [filter, setFilter] = useState<OrderFilter>(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'pickup' || tab === 'delivery' || tab === 'history') return tab;
    return 'all';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [profileRes, ordersRes] = await Promise.all([
          apiFetch<{ courier: CourierProfile }>('/api/courier/profile'),
          apiFetch<{ orders: CourierOrder[] }>(`/api/courier/orders?filter=${filter}`),
        ]);
        if (!active) return;
        setCourier(profileRes.courier);
        setOrders(ordersRes.orders);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          navigateApp('/courier/login');
          return;
        }
        if (err instanceof ApiError && err.status === 403) {
          navigateApp('/courier/verify');
          return;
        }
        setError(err instanceof Error ? err.message : 'Gagal memuat daftar pesanan.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [filter]);

  if (!courier && loading) {
    return (
      <div className="min-h-screen bg-[#F7F6F8] flex items-center justify-center text-sm font-semibold text-[#32143F]">
        Memuat pesanan kurir...
      </div>
    );
  }
  if (!courier) return null;

  const tabs: Array<{ id: OrderFilter; label: string }> = [
    { id: 'all', label: 'Semua' },
    { id: 'pickup', label: 'Penjemputan' },
    { id: 'delivery', label: 'Pengantaran' },
    { id: 'history', label: 'Riwayat' },
  ];

  return (
    <CourierLayout
      currentPath="/courier/orders"
      courier={courier}
      title="Pesanan Saya"
      subtitle="Daftar seluruh penugasan penjemputan dan pengantaran khusus untuk akun Anda."
    >
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[40px] rounded-full px-5 text-xs font-bold transition-colors ${
              filter === tab.id
                ? 'bg-[#32143F] text-white'
                : 'bg-white text-[#32143F] border border-[#32143F]/15 hover:bg-[#EFE8FC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-sm text-[#32143F]/70">
          Memuat daftar pesanan...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center border border-[#32143F]/8">
          <p className="font-display text-base font-bold text-[#32143F]">
            Tidak ada pesanan pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.orderId}
              className="rounded-3xl bg-white p-5 sm:p-6 border border-[#32143F]/8 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-extrabold text-[#32143F]">
                    {order.orderId}
                  </span>
                  <span className="rounded-full bg-[#EFE8FC] px-3 py-0.5 text-[11px] font-bold text-[#32143F]">
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  {order.checklist && (
                    <span className="rounded-full bg-[#FFC3A5]/45 px-3 py-0.5 text-[11px] font-bold text-[#32143F]">
                      {CHECKLIST_STATUS_LABELS[order.checklist.status]} · {order.checklist.totalPieces} pcs
                    </span>
                  )}
                </div>

                <p className="text-sm font-bold text-[#32143F]">
                  {order.customerName} — {order.serviceName}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#32143F]/75">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {order.district}
                    {order.subdistrict ? `, ${order.subdistrict}` : ''} · {order.customerAddress}
                  </span>
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#32143F]/65">
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {order.pickupDate || '-'} {order.pickupSlot ? `(${order.pickupSlot})` : ''}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateApp(`/courier/checklist/${order.orderId}`)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#32143F] px-5 text-xs font-bold text-white hover:bg-[#431c54]"
                >
                  <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{order.checklist ? 'Buka Checklist' : 'Mulai Checklist Barang'}</span>
                </button>
                {order.checklist && (
                  <button
                    type="button"
                    onClick={() => navigateApp(`/courier/checklist/${order.orderId}/pdf`)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#EFE8FC] px-4 text-xs font-bold text-[#32143F] hover:bg-[#DCCCF5]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Lihat PDF</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </CourierLayout>
  );
}
