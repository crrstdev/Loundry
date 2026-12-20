import { useEffect, useState } from 'react';
import { Save, ShieldCheck, Upload } from 'lucide-react';
import { CourierLayout } from '../../components/CourierLayout';
import { VERIFICATION_STATUS_LABELS, type CourierProfile } from '../../types/courierPortal';
import { ApiError, apiFetch, compressImageToDataUrl, navigateApp } from '../../utils/courierApi';

export function CourierProfilePage() {
  const [courier, setCourier] = useState<CourierProfile | null>(null);
  const [vehicleType, setVehicleType] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [address, setAddress] = useState('');
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch<{ courier: CourierProfile }>('/api/courier/profile')
      .then((res) => {
        if (!active) return;
        setCourier(res.courier);
        setVehicleType(res.courier.vehicleType);
        setLicensePlate(res.courier.licensePlate);
        setAddress(res.courier.address);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          navigateApp('/courier/login');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 512, 0.72);
      setProfilePhotoDataUrl(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca foto.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await apiFetch<{ courier: CourierProfile }>('/api/courier/profile', {
        method: 'PUT',
        body: JSON.stringify({
          vehicleType,
          licensePlate,
          address,
          profilePhotoDataUrl: profilePhotoDataUrl || undefined,
        }),
      });
      setCourier(res.courier);
      setProfilePhotoDataUrl('');
      setMessage('Profil kurir berhasil diperbarui.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSaving(false);
    }
  };

  if (!courier) {
    return (
      <div className="min-h-screen bg-[#F7F6F8] flex items-center justify-center text-sm font-semibold text-[#32143F]">
        Memuat profil kurir...
      </div>
    );
  }

  return (
    <CourierLayout
      currentPath="/courier/profile"
      courier={courier}
      title="Profil Kurir"
      subtitle="Informasi akun, kendaraan operasional, dan status verifikasi resmi PickupMe Laundry."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-4">
          <div className="flex items-center gap-4">
            {courier.profilePhotoUrl ? (
              <img
                src={courier.profilePhotoUrl}
                alt={courier.fullName}
                className="h-16 w-16 rounded-full object-cover border-2 border-[#DCCCF5]"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#32143F] text-lg font-extrabold text-white">
                {courier.fullName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-display text-lg font-extrabold">{courier.fullName}</p>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-bold text-emerald-800">
                <ShieldCheck className="h-3 w-3" />
                {VERIFICATION_STATUS_LABELS[courier.verificationStatus]}
              </span>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#32143F]/10 pt-4 text-xs">
            <p><span className="font-bold">Email:</span> {courier.email}</p>
            <p><span className="font-bold">WhatsApp:</span> {courier.whatsapp}</p>
            <p><span className="font-bold">Area Layanan:</span> {courier.serviceArea}</p>
            <p><span className="font-bold">Dokumen Identitas:</span> {courier.hasIdDocument ? 'Tersimpan' : 'Belum diunggah'}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="lg:col-span-2 rounded-3xl bg-white p-6 border border-[#32143F]/10 space-y-4">
          <h2 className="font-display text-lg font-extrabold">Perbarui Data Kendaraan & Foto</h2>
          {error && <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">{error}</div>}
          {message && <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800">{message}</div>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pr-veh" className="block text-xs font-bold">Jenis Kendaraan</label>
              <input
                id="pr-veh"
                type="text"
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pr-plate" className="block text-xs font-bold">Nomor Polisi</label>
              <input
                id="pr-plate"
                type="text"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm uppercase"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-addr" className="block text-xs font-bold">Alamat Domisili</label>
            <textarea
              id="pr-addr"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#EFE8FC] px-4 py-2 text-xs font-bold text-[#32143F] hover:bg-[#DCCCF5]">
            <Upload className="h-3.5 w-3.5" />
            <span>{profilePhotoDataUrl ? 'Foto Baru Dipilih' : 'Ganti Foto Profil'}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhoto} className="sr-only" />
          </label>

          <div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#32143F] px-6 text-xs font-bold text-white hover:bg-[#431c54] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </CourierLayout>
  );
}
