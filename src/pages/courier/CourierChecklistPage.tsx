import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { CourierLayout } from '../../components/CourierLayout';
import { SignaturePad } from '../../components/SignaturePad';
import {
  CHECKLIST_STATUS_LABELS,
  type ChecklistApproval,
  type ChecklistItem,
  type CourierOrder,
  type CourierProfile,
  type PickupChecklist,
} from '../../types/courierPortal';
import {
  ApiError,
  apiFetch,
  compressImageToDataUrl,
  formatDateTimeId,
  navigateApp,
} from '../../utils/courierApi';

interface CourierChecklistPageProps {
  orderId?: string;
}

export function CourierChecklistPage({ orderId }: CourierChecklistPageProps) {
  const [courier, setCourier] = useState<CourierProfile | null>(null);
  const [assignedOrders, setAssignedOrders] = useState<CourierOrder[]>([]);
  const [order, setOrder] = useState<CourierOrder | null>(null);
  const [checklist, setChecklist] = useState<PickupChecklist | null>(null);
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [approval, setApproval] = useState<ChecklistApproval | null>(null);

  const [hasBleedingRisk, setHasBleedingRisk] = useState(false);
  const [separatedByRisk, setSeparatedByRisk] = useState(false);
  const [hasPriorDamage, setHasPriorDamage] = useState(false);
  const [hasSpecialRequest, setHasSpecialRequest] = useState(false);
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [revisionReason, setRevisionReason] = useState('');

  const [approverName, setApproverName] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const profileRes = await apiFetch<{ courier: CourierProfile }>('/api/courier/profile');
        if (!active) return;
        setCourier(profileRes.courier);

        if (!orderId) {
          const ordersRes = await apiFetch<{ orders: CourierOrder[] }>('/api/courier/orders?filter=all');
          if (!active) return;
          setAssignedOrders(ordersRes.orders);
          setLoading(false);
          return;
        }

        const existing = await apiFetch<{
          checklist: PickupChecklist | null;
          items: ChecklistItem[];
          order: CourierOrder;
          approval: ChecklistApproval | null;
        }>(`/api/courier/checklists/${orderId}`);

        let data = existing;
        if (!existing.checklist) {
          data = await apiFetch<{
            checklist: PickupChecklist;
            items: ChecklistItem[];
            order: CourierOrder;
            approval: ChecklistApproval | null;
          }>('/api/courier/checklists', {
            method: 'POST',
            body: JSON.stringify({ orderId }),
          });
        }

        if (!active) return;
        setOrder(data.order);
        setChecklist(data.checklist);
        setItems(data.items);
        setApproval(data.approval);
        setApproverName(data.approval?.approverName || data.order.customerName || '');
        if (data.checklist) {
          setHasBleedingRisk(data.checklist.hasBleedingRisk);
          setSeparatedByRisk(data.checklist.separatedByRisk);
          setHasPriorDamage(data.checklist.hasPriorDamage);
          setHasSpecialRequest(data.checklist.hasSpecialRequest);
          setInspectionNotes(data.checklist.inspectionNotes || '');
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          navigateApp('/courier/login');
          return;
        }
        if (err instanceof ApiError && err.status === 403) {
          setError(err.message);
        } else {
          setError(err instanceof Error ? err.message : 'Gagal memuat checklist barang.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [orderId]);

  const totalPieces = items.reduce(
    (sum, item) => sum + (Number.isFinite(item.quantity) && item.quantity > 0 ? Math.floor(item.quantity) : 0),
    0
  );

  const updateItem = (idx: number, patch: Partial<ChecklistItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      {
        itemId: `new-${Date.now()}-${prev.length}`,
        checklistId: checklist?.checklistId || '',
        category: '',
        quantity: 0,
        condition: 'Baik',
        notes: '',
      },
    ]);
  };

  const removeItemRow = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePhotoUpload = async (idx: number, file: File | undefined) => {
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.65);
      updateItem(idx, { photoDataUrl: dataUrl, photoRef: file.name });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto barang.');
    }
  };

  const handleSave = async (withConfirmSubmit = false) => {
    if (!orderId || !checklist) return;
    setError('');
    setSuccess('');

    if (checklist.status === 'PICKUP_CONFIRMED' && revisionReason.trim().length < 4) {
      setError('Checklist sudah dikonfirmasi. Isi alasan koreksi (minimal 4 karakter) sebelum menyimpan revisi.');
      return;
    }

    setSaving(true);
    try {
      const saved = await apiFetch<{ checklist: PickupChecklist; items: ChecklistItem[] }>(
        `/api/courier/checklists/${orderId}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            items,
            hasBleedingRisk,
            separatedByRisk,
            hasPriorDamage,
            hasSpecialRequest,
            inspectionNotes,
            revisionReason: checklist.status === 'PICKUP_CONFIRMED' ? revisionReason : undefined,
          }),
        }
      );
      setChecklist(saved.checklist);
      setItems(saved.items);
      setRevisionReason('');

      if (withConfirmSubmit) {
        const conf = await apiFetch<{ checklist: PickupChecklist }>(
          `/api/courier/checklists/${orderId}/confirm`,
          { method: 'POST' }
        );
        setChecklist(conf.checklist);
        setSuccess('Checklist tersimpan dan siap untuk tanda tangan persetujuan pelanggan.');
      } else {
        setSuccess(
          saved.checklist.status === 'PICKUP_CONFIRMED'
            ? 'Koreksi berhasil disimpan dan tercatat di riwayat revisi.'
            : 'Draft checklist berhasil disimpan.'
        );
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan checklist.');
    } finally {
      setSaving(false);
    }
  };

  const handleCustomerApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !checklist) return;
    setError('');
    setSuccess('');

    if (totalPieces <= 0) {
      setError('Masukkan minimal 1 jumlah barang sebelum konfirmasi serah terima.');
      return;
    }
    if (!approverName.trim() || !signatureDataUrl) {
      setError('Nama pelanggan dan tanda tangan digital wajib dilengkapi.');
      return;
    }

    setSaving(true);
    try {
      // Save latest items first
      await apiFetch(`/api/courier/checklists/${orderId}`, {
        method: 'PUT',
        body: JSON.stringify({
          items,
          hasBleedingRisk,
          separatedByRisk,
          hasPriorDamage,
          hasSpecialRequest,
          inspectionNotes,
          revisionReason: checklist.status === 'PICKUP_CONFIRMED' ? 'Pembaruan tanda tangan pelanggan' : undefined,
        }),
      });
      const res = await apiFetch<{
        checklist: PickupChecklist;
        approval: ChecklistApproval;
        order: CourierOrder;
      }>(`/api/courier/checklists/${orderId}/approval`, {
        method: 'POST',
        body: JSON.stringify({
          approverName: approverName.trim(),
          signatureDataUrl,
        }),
      });
      setChecklist(res.checklist);
      setApproval(res.approval);
      setOrder(res.order);
      setSuccess('Serah terima berhasil dikonfirmasi (PICKUP_CONFIRMED). Dokumen PDF & QR siap digunakan.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan persetujuan pelanggan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !courier) {
    return (
      <div className="min-h-screen bg-[#F7F6F8] flex items-center justify-center text-sm font-semibold text-[#32143F]">
        Memuat checklist barang...
      </div>
    );
  }
  if (!courier) return null;

  // Selector screen when visiting /courier/checklist without :orderId
  if (!orderId) {
    return (
      <CourierLayout
        currentPath="/courier/checklist"
        courier={courier}
        title="Checklist Barang Pickup"
        subtitle="Pilih pesanan yang ditugaskan untuk mulai mencatat jumlah dan kondisi cucian pelanggan."
      >
        {assignedOrders.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center border border-[#32143F]/8">
            <p className="font-display font-bold">Belum ada pesanan yang ditugaskan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {assignedOrders.map((ord) => (
              <div
                key={ord.orderId}
                className="rounded-3xl bg-white p-5 border border-[#32143F]/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="font-display text-sm font-extrabold">{ord.orderId}</span>
                  <p className="mt-1 text-base font-bold">{ord.customerName}</p>
                  <p className="text-xs text-[#32143F]/70">
                    {ord.serviceName} · {ord.district}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateApp(`/courier/checklist/${ord.orderId}`)}
                  className="min-h-[42px] rounded-full bg-[#32143F] px-5 text-xs font-bold text-white hover:bg-[#431c54]"
                >
                  Buka Checklist
                </button>
              </div>
            ))}
          </div>
        )}
      </CourierLayout>
    );
  }

  return (
    <CourierLayout
      currentPath={`/courier/checklist/${orderId}`}
      courier={courier}
      title={`Checklist ${orderId}`}
      subtitle={
        order
          ? `${order.customerName} · ${order.serviceName} · ${order.district}`
          : 'Pencatatan dan serah terima barang pelanggan.'
      }
    >
      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 inline-flex w-full items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {checklist && order && (
        <div className="space-y-6">
          {/* Status Header */}
          <div className="rounded-3xl bg-white p-5 border border-[#32143F]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#EFE8FC] px-3 py-1 text-xs font-bold text-[#32143F]">
                  {CHECKLIST_STATUS_LABELS[checklist.status]}
                </span>
                <span className="text-xs font-semibold text-[#32143F]/70">
                  Kode Dokumen: <strong>{checklist.documentCode}</strong>
                </span>
              </div>
              <p className="text-xs text-[#32143F]/70">
                Total Barang: <strong className="text-[#32143F] text-sm">{totalPieces} pcs</strong> · Revisi: {checklist.revisionCount}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigateApp(`/courier/checklist/${orderId}/pdf`)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#EFE8FC] px-4 text-xs font-bold text-[#32143F] hover:bg-[#DCCCF5]"
              >
                <FileText className="h-3.5 w-3.5" />
                Pratinjau PDF
              </button>
              <a
                href={`/api/courier/checklists/${orderId}/pdf`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFC3A5]/60 px-4 text-xs font-bold text-[#32143F] hover:bg-[#FFC3A5]"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh PDF
              </a>
            </div>
          </div>

          {/* Dynamic Garment Table */}
          <section className="rounded-3xl bg-white p-5 sm:p-6 border border-[#32143F]/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold">Daftar Rincian Barang</h2>
              <button
                type="button"
                onClick={addItemRow}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#EFE8FC] px-4 text-xs font-bold text-[#32143F] hover:bg-[#DCCCF5]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Baris
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#32143F]/15 text-[#32143F]/70 uppercase tracking-wider">
                    <th className="py-2.5 pr-3">Kategori</th>
                    <th className="py-2.5 pr-3 w-24">Jumlah (pcs)</th>
                    <th className="py-2.5 pr-3 w-36">Kondisi</th>
                    <th className="py-2.5 pr-3">Catatan</th>
                    <th className="py-2.5 pr-3 w-24">Foto</th>
                    <th className="py-2.5 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#32143F]/10">
                  {items.map((item, idx) => (
                    <tr key={item.itemId}>
                      <td className="py-2.5 pr-3">
                        <input
                          type="text"
                          value={item.category}
                          onChange={(e) => updateItem(idx, { category: e.target.value })}
                          placeholder="Jenis pakaian"
                          className="w-full rounded-xl border border-[#32143F]/20 px-2.5 py-2 text-xs font-semibold focus:border-[#32143F] focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-3">
                        <input
                          type="number"
                          min={0}
                          max={5000}
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(idx, { quantity: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className="w-full rounded-xl border border-[#32143F]/20 px-2.5 py-2 text-xs font-bold text-center focus:border-[#32143F] focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={item.condition}
                          onChange={(e) => updateItem(idx, { condition: e.target.value })}
                          className="w-full rounded-xl border border-[#32143F]/20 bg-white px-2.5 py-2 text-xs focus:border-[#32143F] focus:outline-none"
                        >
                          <option value="Baik">Baik</option>
                          <option value="Ada Noda">Ada Noda</option>
                          <option value="Risiko Luntur">Risiko Luntur</option>
                          <option value="Rusak / Sobek Awal">Rusak / Sobek Awal</option>
                          <option value="Perlu Perhatian">Perlu Perhatian</option>
                        </select>
                      </td>
                      <td className="py-2.5 pr-3">
                        <input
                          type="text"
                          value={item.notes}
                          onChange={(e) => updateItem(idx, { notes: e.target.value })}
                          placeholder="Opsional"
                          className="w-full rounded-xl border border-[#32143F]/20 px-2.5 py-2 text-xs focus:border-[#32143F] focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-3">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#F7F6F8] px-2.5 py-2 text-[11px] font-bold text-[#32143F] hover:bg-[#EFE8FC]">
                          <Camera className="h-3.5 w-3.5" />
                          <span>{item.photoDataUrl ? 'Ganti' : 'Foto'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => handlePhotoUpload(idx, e.target.files?.[0])}
                            className="sr-only"
                          />
                        </label>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          aria-label={`Hapus baris ${item.category || idx + 1}`}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#EFE8FC]/70 font-display text-sm font-extrabold text-[#32143F]">
                    <td className="py-3 pl-3 rounded-l-xl">TOTAL KESELURUHAN</td>
                    <td className="py-3 text-center">{totalPieces} pcs</td>
                    <td colSpan={4} className="rounded-r-xl"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* 4 Special Inspection Questions */}
          <section className="rounded-3xl bg-white p-5 sm:p-6 border border-[#32143F]/10 space-y-4">
            <h2 className="font-display text-lg font-extrabold">Pemeriksaan Khusus</h2>
            <div className="space-y-3 text-sm">
              {[
                {
                  label: '1. Apakah terdapat pakaian yang berisiko luntur?',
                  value: hasBleedingRisk,
                  set: setHasBleedingRisk,
                },
                {
                  label: '2. Apakah pakaian berisiko luntur sudah dipisahkan dalam kantong khusus?',
                  value: separatedByRisk,
                  set: setSeparatedByRisk,
                },
                {
                  label: '3. Apakah terdapat kerusakan atau noda awal sebelum dicuci?',
                  value: hasPriorDamage,
                  set: setHasPriorDamage,
                },
                {
                  label: '4. Apakah terdapat permintaan penanganan khusus dari pelanggan?',
                  value: hasSpecialRequest,
                  set: setHasSpecialRequest,
                },
              ].map((q) => (
                <div
                  key={q.label}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-2xl bg-[#F7F6F8] p-3.5"
                >
                  <span className="font-medium text-[#32143F]">{q.label}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => q.set(true)}
                      className={`min-h-[34px] rounded-full px-4 text-xs font-bold ${
                        q.value ? 'bg-[#32143F] text-white' : 'bg-white text-[#32143F] border border-[#32143F]/20'
                      }`}
                    >
                      Ya
                    </button>
                    <button
                      type="button"
                      onClick={() => q.set(false)}
                      className={`min-h-[34px] rounded-full px-4 text-xs font-bold ${
                        !q.value ? 'bg-[#32143F] text-white' : 'bg-white text-[#32143F] border border-[#32143F]/20'
                      }`}
                    >
                      Tidak
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {hasBleedingRisk && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <p className="font-bold">Peringatan Risiko Luntur Aktif</p>
                  <p className="text-xs mt-0.5">
                    Pastikan pakaian berisiko luntur telah dipisahkan dan diberi penanda jelas sebelum dibawa ke outlet pencucian.
                  </p>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-bold text-[#32143F]">
                Catatan Tambahan Pemeriksaan
              </label>
              <textarea
                id="chk-notes"
                rows={3}
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                placeholder="Catatan kondisi khusus, warna, merek, atau instruksi pelanggan..."
                className="mt-1.5 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
              />
            </div>

            {checklist.status === 'PICKUP_CONFIRMED' && (
              <div className="rounded-2xl border border-[#FFC3A5] bg-[#FFC3A5]/20 p-4">
                <label htmlFor="chk-rev" className="block text-xs font-bold text-[#32143F]">
                  Alasan Koreksi / Revisi (wajib karena sudah dikonfirmasi)
                </label>
                <input
                  id="chk-rev"
                  type="text"
                  value={revisionReason}
                  onChange={(e) => setRevisionReason(e.target.value)}
                  placeholder="Misal: Koreksi hitung ulang kaos bersama pelanggan"
                  className="mt-1.5 w-full rounded-xl border border-[#32143F]/20 bg-white px-3.5 py-2 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(false)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#EFE8FC] px-6 text-xs font-bold text-[#32143F] hover:bg-[#DCCCF5] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {checklist.status === 'PICKUP_CONFIRMED' ? 'Simpan Koreksi' : 'Simpan Draft'}
              </button>
              {checklist.status !== 'PICKUP_CONFIRMED' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#32143F] px-6 text-xs font-bold text-white hover:bg-[#431c54] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Konfirmasi Siap Serah Terima
                </button>
              )}
            </div>
          </section>

          {/* Digital Customer Approval */}
          <section className="rounded-3xl bg-white p-5 sm:p-6 border border-[#32143F]/10 space-y-4">
            <h2 className="font-display text-lg font-extrabold">Persetujuan Digital Pelanggan</h2>
            {approval && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 text-xs space-y-1 text-emerald-950">
                  <p className="font-bold text-sm">Serah Terima Telah Disetujui</p>
                  <p>Disetujui oleh: <strong>{approval.approverName}</strong></p>
                  <p>Waktu: {formatDateTimeId(approval.approvedAt)}</p>
                  <p className="font-mono text-[11px] break-all">
                    Hash: {approval.signatureHash.slice(0, 28)}...
                  </p>
                </div>
                {approval.signatureDataUrl && (
                  <img
                    src={approval.signatureDataUrl}
                    alt="Tanda tangan digital pelanggan"
                    className="h-20 w-44 rounded-xl border border-emerald-200 bg-white object-contain p-1"
                  />
                )}
              </div>
            )}

            <form onSubmit={handleCustomerApproval} className="space-y-4">
              <div>
                <label htmlFor="apr-name" className="block text-xs font-bold text-[#32143F]">
                  Nama Pelanggan / Perwakilan yang Menyerahkan *
                </label>
                <input
                  id="apr-name"
                  type="text"
                  required
                  value={approverName}
                  onChange={(e) => setApproverName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>

              <SignaturePad onChange={setSignatureDataUrl} disabled={saving} />

              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto min-h-[48px] rounded-full bg-[#32143F] px-8 text-sm font-bold text-white hover:bg-[#431c54] disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Tanda Tangan & Sahkan Pickup'}
              </button>
            </form>
          </section>

          {/* Revision Log */}
          {checklist.revisions && checklist.revisions.length > 0 && (
            <section className="rounded-3xl bg-white p-5 sm:p-6 border border-[#32143F]/10 space-y-3">
              <h2 className="font-display text-base font-extrabold">Riwayat Revisi Checklist</h2>
              <div className="space-y-2 text-xs">
                {checklist.revisions.map((rev) => (
                  <div key={rev.revisionNumber} className="rounded-xl bg-[#F7F6F8] p-3 flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-bold">Revisi #{rev.revisionNumber}</span> — {rev.reason} ({rev.previousTotal} pcs → {rev.newTotal} pcs)
                    </div>
                    <span className="text-[#32143F]/60">{formatDateTimeId(rev.changedAt)}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </CourierLayout>
  );
}
