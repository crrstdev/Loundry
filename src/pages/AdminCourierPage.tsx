import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileText,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Users,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { auth, googleProvider } from '../lib/firebase';
import {
  CHECKLIST_STATUS_LABELS,
  MALANG_DISTRICTS,
  ORDER_STATUS_LABELS,
  VERIFICATION_STATUS_LABELS,
  type AuditLogEntry,
  type CourierOrder,
  type CourierProfile,
  type InviteCodeSummary,
  type OrderStatus,
  type PickupChecklist,
} from '../types/courierPortal';
import { ApiError, apiFetch, formatDateTimeId, navigateApp } from '../utils/courierApi';

type AdminTab = 'couriers' | 'codes' | 'orders' | 'checklists' | 'logs';

interface AdminOverview {
  totalCouriers: number;
  pendingCouriers: number;
  verifiedCouriers: number;
  totalOrders: number;
  confirmedChecklists: number;
  activeInviteCodes: number;
}

export function AdminCourierPage() {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [idToken, setIdToken] = useState('');
  const [authReady, setAuthReady] = useState(false);
  const [adminError, setAdminError] = useState('');

  const [tab, setTab] = useState<AdminTab>('couriers');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [couriers, setCouriers] = useState<CourierProfile[]>([]);
  const [codes, setCodes] = useState<InviteCodeSummary[]>([]);
  const [orders, setOrders] = useState<CourierOrder[]>([]);
  const [checklists, setChecklists] = useState<PickupChecklist[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);

  const [latestPlainCode, setLatestPlainCode] = useState('');
  const [codeLabel, setCodeLabel] = useState('');
  const [codeDays, setCodeDays] = useState(7);
  const [checklistSearch, setChecklistSearch] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  // New Order Form
  const [newOrderName, setNewOrderName] = useState('');
  const [newOrderWa, setNewOrderWa] = useState('');
  const [newOrderAddress, setNewOrderAddress] = useState('');
  const [newOrderDistrict, setNewOrderDistrict] = useState<string>(MALANG_DISTRICTS[0]);
  const [newOrderService, setNewOrderService] = useState('Laundry Kiloan');
  const [newOrderDate, setNewOrderDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newOrderCourier, setNewOrderCourier] = useState('');

  const loadAll = useCallback(async (token: string) => {
    setAdminError('');
    try {
      const [ov, cr, cd, ord, chk, lg] = await Promise.all([
        apiFetch<{ stats: AdminOverview }>('/api/admin/overview', { bearerToken: token }),
        apiFetch<{ couriers: CourierProfile[] }>('/api/admin/couriers', { bearerToken: token }),
        apiFetch<{ codes: InviteCodeSummary[] }>('/api/admin/courier-codes', { bearerToken: token }),
        apiFetch<{ orders: CourierOrder[] }>('/api/admin/orders', { bearerToken: token }),
        apiFetch<{ checklists: PickupChecklist[] }>(
          `/api/admin/checklists${checklistSearch ? `?q=${encodeURIComponent(checklistSearch)}` : ''}`,
          { bearerToken: token }
        ),
        apiFetch<{ logs: AuditLogEntry[] }>('/api/admin/audit-logs', { bearerToken: token }),
      ]);
      setOverview(ov.stats);
      setCouriers(cr.couriers);
      setCodes(cd.codes);
      setOrders(ord.orders);
      setChecklists(chk.checklists);
      setLogs(lg.logs);
    } catch (err) {
      setAdminError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat panel admin. Pastikan Anda masuk dengan akun Google administrator.'
      );
    }
  }, [checklistSearch]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (user) {
        const tok = await user.getIdToken();
        setIdToken(tok);
        await loadAll(tok);
      } else {
        setIdToken('');
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadAll]);

  const handleGoogleSignIn = async () => {
    setAdminError('');
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const tok = await res.user.getIdToken(true);
      setIdToken(tok);
      await loadAll(tok);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Gagal masuk dengan Google.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIdToken('');
    setOverview(null);
  };

  const handleCourierAction = async (
    courierId: string,
    action: 'approve' | 'reject' | 'request-documents' | 'suspend' | 'activate' | 'deactivate',
    note?: string
  ) => {
    if (!idToken) return;
    setActionNotice('');
    try {
      await apiFetch(`/api/admin/couriers/${courierId}/${action}`, {
        method: 'POST',
        bearerToken: idToken,
        body: JSON.stringify({ note }),
      });
      setActionNotice(`Status kurir berhasil diperbarui (${action}).`);
      await loadAll(idToken);
    } catch (err) {
      setAdminError(err instanceof ApiError ? err.message : 'Gagal memperbarui status kurir.');
    }
  };

  const handleGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken) return;
    setActionNotice('');
    setLatestPlainCode('');
    try {
      const res = await apiFetch<{ plainCode: string }>('/api/admin/courier-codes', {
        method: 'POST',
        bearerToken: idToken,
        body: JSON.stringify({ label: codeLabel, expiresInDays: codeDays }),
      });
      setLatestPlainCode(res.plainCode);
      setCodeLabel('');
      setActionNotice('Kode undangan kurir berhasil dibuat. Salin sekarang karena hanya ditampilkan sekali.');
      await loadAll(idToken);
    } catch (err) {
      setAdminError(err instanceof ApiError ? err.message : 'Gagal membuat kode undangan.');
    }
  };

  const handleRevokeCode = async (id: string) => {
    if (!idToken) return;
    try {
      await apiFetch(`/api/admin/courier-codes/${id}/revoke`, {
        method: 'POST',
        bearerToken: idToken,
      });
      await loadAll(idToken);
    } catch (err) {
      setAdminError(err instanceof ApiError ? err.message : 'Gagal menonaktifkan kode.');
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken) return;
    setActionNotice('');
    try {
      await apiFetch('/api/admin/orders', {
        method: 'POST',
        bearerToken: idToken,
        body: JSON.stringify({
          customerName: newOrderName,
          customerWhatsapp: newOrderWa,
          customerAddress: newOrderAddress,
          district: newOrderDistrict,
          serviceName: newOrderService,
          pickupDate: newOrderDate,
          assignedCourierId: newOrderCourier,
        }),
      });
      setNewOrderName('');
      setNewOrderWa('');
      setNewOrderAddress('');
      setActionNotice('Pesanan baru berhasil ditambahkan ke antrean.');
      await loadAll(idToken);
    } catch (err) {
      setAdminError(err instanceof ApiError ? err.message : 'Gagal membuat pesanan.');
    }
  };

  const handleAssignCourier = async (orderId: string, courierId: string) => {
    if (!idToken || !courierId) return;
    try {
      await apiFetch(`/api/admin/orders/${orderId}/assign`, {
        method: 'POST',
        bearerToken: idToken,
        body: JSON.stringify({ courierId }),
      });
      setActionNotice(`Pesanan ${orderId} berhasil ditugaskan.`);
      await loadAll(idToken);
    } catch (err) {
      setAdminError(err instanceof ApiError ? err.message : 'Gagal menugaskan kurir.');
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!idToken) return;
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        bearerToken: idToken,
        body: JSON.stringify({ status }),
      });
      await loadAll(idToken);
    } catch (err) {
      setAdminError(err instanceof ApiError ? err.message : 'Gagal mengubah status pesanan.');
    }
  };

  const handleDownloadPdfAsAdmin = async (orderId: string) => {
    if (!idToken) return;
    try {
      const res = await fetch(`/api/courier/checklists/${orderId}/pdf`, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) throw new Error('PDF belum tersedia.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `PCL-CHECKLIST-${orderId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Gagal mengunduh PDF.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F6F8] flex items-center justify-center text-sm font-semibold text-[#32143F]">
        Memuat panel administrator...
      </div>
    );
  }

  if (!fbUser || !overview) {
    return (
      <div className="min-h-screen bg-[#DCCCF5]/45 px-4 py-12 text-[#32143F] flex flex-col justify-center">
        <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-8 shadow-[0_20px_50px_rgba(50,20,63,0.08)] text-center space-y-5">
          <div className="mx-auto inline-flex items-center gap-2 font-display text-lg font-extrabold">
            <BrandMark className="h-6 w-6" />
            <span>Admin PickupMe Laundry</span>
          </div>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE8FC] text-[#32143F]">
            <Shield className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-extrabold">Manajemen Kurir & Checklist</h1>
          <p className="text-sm text-[#32143F]/75">
            Masuk menggunakan akun Google administrator resmi untuk mengelola kode registrasi, verifikasi kurir, pesanan, dan log audit.
          </p>

          {adminError && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 text-left">
              {adminError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full min-h-[48px] rounded-full bg-[#32143F] px-6 text-sm font-bold text-white hover:bg-[#431c54]"
          >
            Masuk dengan Google Admin
          </button>

          {fbUser && (
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs font-semibold text-[#32143F]/70 underline"
            >
              Keluar dari {fbUser.email}
            </button>
          )}

          <div>
            <button
              type="button"
              onClick={() => navigateApp('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#32143F]/70 hover:text-[#32143F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const verifiedCouriers = couriers.filter((c) => c.verificationStatus === 'VERIFIED' && c.active);

  return (
    <div className="min-h-screen bg-[#F7F6F8] text-[#32143F]">
      <header className="sticky top-0 z-30 border-b border-[#32143F]/10 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold">
            <BrandMark className="h-7 w-7" />
            <span>PickupMe Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-semibold text-[#32143F]/70">
              {fbUser.email}
            </span>
            <button
              type="button"
              onClick={() => loadAll(idToken)}
              aria-label="Muat ulang data"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EFE8FC] hover:bg-[#DCCCF5]"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#FFC3A5]/60 px-4 text-xs font-bold hover:bg-[#FFC3A5]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total Kurir', value: overview.totalCouriers },
            { label: 'Menunggu Verifikasi', value: overview.pendingCouriers },
            { label: 'Kurir Aktif', value: overview.verifiedCouriers },
            { label: 'Total Pesanan', value: overview.totalOrders },
            { label: 'Checklist Sah', value: overview.confirmedChecklists },
            { label: 'Kode Aktif', value: overview.activeInviteCodes },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-white p-4 border border-[#32143F]/8">
              <p className="font-display text-2xl font-extrabold">{item.value}</p>
              <p className="text-[11px] font-semibold text-[#32143F]/65">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'couriers' as AdminTab, label: 'Manajemen Kurir', icon: Users },
            { id: 'codes' as AdminTab, label: 'Kode Registrasi', icon: KeyRound },
            { id: 'orders' as AdminTab, label: 'Pesanan & Penugasan', icon: ClipboardList },
            { id: 'checklists' as AdminTab, label: 'Checklist & PDF', icon: FileText },
            { id: 'logs' as AdminTab, label: 'Audit Log', icon: Shield },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 text-xs font-bold transition-colors ${
                  tab === t.id
                    ? 'bg-[#32143F] text-white'
                    : 'bg-white text-[#32143F] border border-[#32143F]/15 hover:bg-[#EFE8FC]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {adminError && (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {adminError}
          </div>
        )}
        {actionNotice && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 inline-flex w-full items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* TAB: COURIERS */}
        {tab === 'couriers' && (
          <section className="rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-4">
            <h2 className="font-display text-lg font-extrabold">Daftar Akun Kurir</h2>
            {couriers.length === 0 ? (
              <p className="text-sm text-[#32143F]/65">Belum ada calon kurir yang mendaftar.</p>
            ) : (
              <div className="space-y-3">
                {couriers.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-[#32143F]/10 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold">{c.fullName}</span>
                        <span className="rounded-full bg-[#EFE8FC] px-2.5 py-0.5 text-[11px] font-bold">
                          {VERIFICATION_STATUS_LABELS[c.verificationStatus]}
                        </span>
                      </div>
                      <p>{c.email} · {c.whatsapp}</p>
                      <p className="text-[#32143F]/70">{c.vehicleType} ({c.licensePlate}) · Area: {c.serviceArea}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {c.verificationStatus !== 'VERIFIED' && (
                        <button
                          type="button"
                          onClick={() => handleCourierAction(c.id, 'approve', 'Disetujui oleh admin')}
                          className="min-h-[34px] rounded-full bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Setujui
                        </button>
                      )}
                      {c.verificationStatus === 'PENDING_VERIFICATION' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCourierAction(c.id, 'request-documents', 'Mohon lengkapi foto dokumen identitas yang jelas.')}
                            className="min-h-[34px] rounded-full bg-[#FFC3A5] px-3.5 text-xs font-bold text-[#32143F]"
                          >
                            Minta Dokumen
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCourierAction(c.id, 'reject', 'Data belum memenuhi syarat.')}
                            className="min-h-[34px] rounded-full bg-red-100 px-3.5 text-xs font-bold text-red-800"
                          >
                            Tolak
                          </button>
                        </>
                      )}
                      {c.verificationStatus === 'VERIFIED' && c.active && (
                        <button
                          type="button"
                          onClick={() => handleCourierAction(c.id, 'suspend', 'Ditangguhkan sementara oleh admin.')}
                          className="min-h-[34px] rounded-full bg-amber-100 px-3.5 text-xs font-bold text-amber-900"
                        >
                          Tangguhkan
                        </button>
                      )}
                      {(c.verificationStatus === 'SUSPENDED' || c.verificationStatus === 'INACTIVE') && (
                        <button
                          type="button"
                          onClick={() => handleCourierAction(c.id, 'activate', 'Diaktifkan kembali.')}
                          className="min-h-[34px] rounded-full bg-emerald-600 px-3.5 text-xs font-bold text-white"
                        >
                          Aktifkan Kembali
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB: INVITE CODES */}
        {tab === 'codes' && (
          <section className="rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-5">
            <h2 className="font-display text-lg font-extrabold">Kode Registrasi Kurir (Sekali Pakai)</h2>
            <form onSubmit={handleGenerateCode} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Label (mis: Gelombang Lowokwaru)"
                value={codeLabel}
                onChange={(e) => setCodeLabel(e.target.value)}
                className="sm:col-span-2 rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
              />
              <input
                type="number"
                min={1}
                max={365}
                value={codeDays}
                onChange={(e) => setCodeDays(Math.max(1, Number(e.target.value) || 7))}
                aria-label="Masa berlaku dalam hari"
                className="rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#32143F] px-5 text-xs font-bold text-white hover:bg-[#431c54]"
              >
                <Plus className="h-4 w-4" />
                Buat Kode
              </button>
            </form>

            {latestPlainCode && (
              <div className="rounded-2xl bg-[#EFE8FC] border border-[#32143F]/20 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold">Kode Baru (salin sekarang, tidak ditampilkan lagi):</p>
                  <p className="mt-1 font-mono text-xl font-extrabold tracking-wider">{latestPlainCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(latestPlainCode)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#32143F] px-4 text-xs font-bold text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </button>
              </div>
            )}

            <div className="space-y-2 text-xs">
              {codes.length === 0 ? (
                <p className="text-[#32143F]/65">Belum ada kode undangan yang dibuat.</p>
              ) : (
                codes.map((code) => (
                  <div
                    key={code.id}
                    className="rounded-xl border border-[#32143F]/10 p-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-mono font-bold">{code.codeHint}</span> · {code.label}
                      <p className="text-[#32143F]/65">
                        Berlaku s/d {formatDateTimeId(code.expiresAt)} ·{' '}
                        {code.used ? 'Sudah Digunakan' : code.revoked ? 'Dinonaktifkan' : 'Aktif'}
                      </p>
                    </div>
                    {!code.used && !code.revoked && (
                      <button
                        type="button"
                        onClick={() => handleRevokeCode(code.id)}
                        className="rounded-full bg-red-100 px-3 py-1 font-bold text-red-800"
                      >
                        Nonaktifkan
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* TAB: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateOrder} className="rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-4">
              <h2 className="font-display text-lg font-extrabold">Tambah Pesanan & Tugaskan Kurir</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Nama Pelanggan"
                  value={newOrderName}
                  onChange={(e) => setNewOrderName(e.target.value)}
                  className="rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp Pelanggan"
                  value={newOrderWa}
                  onChange={(e) => setNewOrderWa(e.target.value)}
                  className="rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={newOrderDistrict}
                  onChange={(e) => setNewOrderDistrict(e.target.value)}
                  className="rounded-xl border border-[#32143F]/20 bg-white px-3.5 py-2.5 text-sm"
                >
                  {MALANG_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Alamat Lengkap"
                  value={newOrderAddress}
                  onChange={(e) => setNewOrderAddress(e.target.value)}
                  className="sm:col-span-2 rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Layanan"
                  value={newOrderService}
                  onChange={(e) => setNewOrderService(e.target.value)}
                  className="rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="date"
                  value={newOrderDate}
                  onChange={(e) => setNewOrderDate(e.target.value)}
                  className="rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={newOrderCourier}
                  onChange={(e) => setNewOrderCourier(e.target.value)}
                  className="rounded-xl border border-[#32143F]/20 bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="">-- Tugaskan nanti --</option>
                  {verifiedCouriers.map((c) => (
                    <option key={c.id} value={c.id}>{c.fullName} ({c.licensePlate})</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-full bg-[#32143F] px-6 text-xs font-bold text-white hover:bg-[#431c54]"
                >
                  Simpan Pesanan
                </button>
              </div>
            </form>

            <section className="rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-3">
              <h2 className="font-display text-lg font-extrabold">Daftar Pesanan</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-[#32143F]/65">Belum ada pesanan masuk.</p>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="rounded-2xl border border-[#32143F]/10 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <p className="font-display text-sm font-extrabold">
                        {ord.orderId} — {ord.customerName}
                      </p>
                      <p>{ord.serviceName} · {ord.district} · {ord.customerAddress}</p>
                      <p className="text-[#32143F]/70">
                        Kurir: <strong>{ord.courierName || 'Belum ditugaskan'}</strong> · Status: <strong>{ORDER_STATUS_LABELS[ord.status]}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={ord.assignedCourierId || ''}
                        onChange={(e) => handleAssignCourier(ord.orderId, e.target.value)}
                        className="rounded-xl border border-[#32143F]/20 bg-white px-3 py-1.5 text-xs"
                      >
                        <option value="">Pilih Kurir</option>
                        {verifiedCouriers.map((c) => (
                          <option key={c.id} value={c.id}>{c.fullName}</option>
                        ))}
                      </select>
                      <select
                        value={ord.status}
                        onChange={(e) => handleOrderStatus(ord.orderId, e.target.value as OrderStatus)}
                        className="rounded-xl border border-[#32143F]/20 bg-white px-3 py-1.5 text-xs"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                          <option key={st} value={st}>{ORDER_STATUS_LABELS[st]}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>
        )}

        {/* TAB: CHECKLISTS */}
        {tab === 'checklists' && (
          <section className="rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold">Arsip Checklist & PDF</h2>
              <div className="flex gap-2">
                <input
                  type="search"
                  placeholder="Cari ID pesanan / kode..."
                  value={checklistSearch}
                  onChange={(e) => setChecklistSearch(e.target.value)}
                  className="rounded-xl border border-[#32143F]/20 px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => loadAll(idToken)}
                  className="rounded-full bg-[#EFE8FC] px-4 py-1.5 text-xs font-bold"
                >
                  Cari
                </button>
              </div>
            </div>
            {checklists.length === 0 ? (
              <p className="text-sm text-[#32143F]/65">Belum ada checklist yang dibuat.</p>
            ) : (
              <div className="space-y-3 text-xs">
                {checklists.map((cl) => (
                  <div
                    key={cl.checklistId}
                    className="rounded-2xl border border-[#32143F]/10 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="font-display text-sm font-extrabold">
                        {cl.checklistNumber} ({cl.orderId})
                      </p>
                      <p>
                        Pelanggan: {cl.customerName} · Kurir: {cl.courierName} · Total: <strong>{cl.totalPieces} pcs</strong>
                      </p>
                      <p className="text-[#32143F]/65">
                        Status: {CHECKLIST_STATUS_LABELS[cl.status]} · Revisi: {cl.revisionCount}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => navigateApp(`/verify-checklist/${cl.documentCode}`)}
                        className="rounded-full bg-[#EFE8FC] px-3.5 py-2 font-bold"
                      >
                        Cek QR
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdfAsAdmin(cl.orderId)}
                        className="rounded-full bg-[#32143F] px-3.5 py-2 font-bold text-white"
                      >
                        Unduh PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB: AUDIT LOG */}
        {tab === 'logs' && (
          <section className="rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-3">
            <h2 className="font-display text-lg font-extrabold">Log Aktivitas & Audit</h2>
            {logs.length === 0 ? (
              <p className="text-sm text-[#32143F]/65">Belum ada aktivitas tercatat.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {logs.map((log) => (
                  <div
                    key={log.logId}
                    className="rounded-xl bg-[#F7F6F8] p-3 flex flex-wrap justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold">{log.action}</span> · {log.actorRole} · {log.targetType}:{log.targetId}
                      {log.note && <p className="text-[#32143F]/70 mt-0.5">{log.note}</p>}
                    </div>
                    <span className="text-[#32143F]/60">{formatDateTimeId(log.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
