import { useState } from 'react';
import { ArrowLeft, ShieldCheck, Upload, UserPlus } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { MALANG_DISTRICTS } from '../../types/courierPortal';
import { ApiError, apiFetch, compressImageToDataUrl, navigateApp } from '../../utils/courierApi';

export function CourierRegisterPage() {
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [vehicleType, setVehicleType] = useState('Sepeda Motor');
  const [licensePlate, setLicensePlate] = useState('');
  const [serviceArea, setServiceArea] = useState('Lowokwaru, Klojen');
  const [registrationCode, setRegistrationCode] = useState('');
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState('');
  const [idDocumentDataUrl, setIdDocumentDataUrl] = useState('');
  const [idDocumentName, setIdDocumentName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'photo' | 'id'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressImageToDataUrl(file, target === 'photo' ? 512 : 840, 0.72);
      if (target === 'photo') {
        setProfilePhotoDataUrl(dataUrl);
      } else {
        setIdDocumentDataUrl(dataUrl);
        setIdDocumentName(file.name);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses file gambar.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak sama.');
      return;
    }
    if (!registrationCode.trim()) {
      setError('Kode registrasi undangan kurir wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string; courier: { fullName: string; email: string; verificationStatus: string } }>(
        '/api/courier/register',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName,
            whatsapp,
            email,
            password,
            confirmPassword,
            address,
            vehicleType,
            licensePlate,
            serviceArea,
            registrationCode,
            profilePhotoDataUrl,
            idDocumentDataUrl,
            idDocumentName,
          }),
        }
      );
      sessionStorage.setItem(
        'pm_courier_verify_state',
        JSON.stringify({
          fullName: res.courier.fullName,
          email: res.courier.email,
          status: res.courier.verificationStatus,
          message: res.message,
        })
      );
      navigateApp('/courier/verify');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim pendaftaran kurir.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#DCCCF5]/45 px-4 py-10 text-[#32143F]">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateApp('/')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#32143F]/80 hover:text-[#32143F]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Beranda PickupMe
          </button>
          <div className="inline-flex items-center gap-2 font-display text-lg font-extrabold">
            <BrandMark className="h-6 w-6" />
            <span>PickupMe Courier</span>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_20px_50px_rgba(50,20,63,0.08)]">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EFE8FC] text-[#32143F]">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight">
                Registrasi Calon Kurir
              </h1>
              <p className="mt-1 text-sm text-[#32143F]/70">
                Pendaftaran bersifat khusus undangan. Masukkan kode registrasi resmi dari administrator PickupMe Laundry.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="rounded-2xl bg-[#EFE8FC]/65 p-4 border border-[#DCCCF5]">
              <label htmlFor="cr-code" className="block text-xs font-bold uppercase tracking-wider text-[#32143F]">
                Kode Registrasi Undangan *
              </label>
              <input
                id="cr-code"
                type="text"
                required
                value={registrationCode}
                onChange={(e) => setRegistrationCode(e.target.value.toUpperCase())}
                placeholder="Contoh: PCL-CR-2026-XXXX"
                className="mt-1.5 w-full rounded-xl border border-[#32143F]/20 bg-white px-3.5 py-2.5 text-sm font-bold tracking-wider uppercase focus:border-[#32143F] focus:outline-none"
              />
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#32143F]/70">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Kode hanya berlaku satu kali dan diverifikasi secara terenkripsi.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cr-name" className="block text-xs font-bold text-[#32143F]">
                  Nama Lengkap *
                </label>
                <input
                  id="cr-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cr-wa" className="block text-xs font-bold text-[#32143F]">
                  Nomor WhatsApp *
                </label>
                <input
                  id="cr-wa"
                  type="tel"
                  required
                  placeholder="0812xxxxxxxx"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cr-email" className="block text-xs font-bold text-[#32143F]">
                  Email *
                </label>
                <input
                  id="cr-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cr-area" className="block text-xs font-bold text-[#32143F]">
                  Area Layanan Malang Kota *
                </label>
                <select
                  id="cr-area"
                  value={serviceArea}
                  onChange={(e) => setServiceArea(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                >
                  <option value="Seluruh Malang Kota">Seluruh Malang Kota</option>
                  <option value="Lowokwaru, Klojen">Lowokwaru & Klojen</option>
                  {MALANG_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cr-pass" className="block text-xs font-bold text-[#32143F]">
                  Password (min. 8 karakter) *
                </label>
                <input
                  id="cr-pass"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cr-pass2" className="block text-xs font-bold text-[#32143F]">
                  Konfirmasi Password *
                </label>
                <input
                  id="cr-pass2"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cr-vehicle" className="block text-xs font-bold text-[#32143F]">
                  Jenis Kendaraan *
                </label>
                <select
                  id="cr-vehicle"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                >
                  <option value="Sepeda Motor">Sepeda Motor</option>
                  <option value="Sepeda Motor (Box)">Sepeda Motor (Box)</option>
                  <option value="Mobil">Mobil</option>
                </select>
              </div>
              <div>
                <label htmlFor="cr-plate" className="block text-xs font-bold text-[#32143F]">
                  Nomor Polisi / Plat *
                </label>
                <input
                  id="cr-plate"
                  type="text"
                  required
                  placeholder="N 1234 AB"
                  value={licensePlate}
                  onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm uppercase focus:border-[#32143F] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cr-address" className="block text-xs font-bold text-[#32143F]">
                Alamat Domisili *
              </label>
              <textarea
                id="cr-address"
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Nama jalan, nomor rumah, kelurahan, Malang Kota"
                className="mt-1 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#32143F]/30 bg-[#F7F6F8] p-4 text-center hover:bg-[#EFE8FC]/50">
                <Upload className="h-5 w-5 text-[#32143F]/70" aria-hidden="true" />
                <span className="mt-1.5 text-xs font-bold">Foto Profil Kurir</span>
                <span className="text-[11px] text-[#32143F]/60">
                  {profilePhotoDataUrl ? 'Foto siap diunggah' : 'PNG / JPG / WEBP'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFileChange(e, 'photo')}
                  className="sr-only"
                />
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#32143F]/30 bg-[#F7F6F8] p-4 text-center hover:bg-[#EFE8FC]/50">
                <Upload className="h-5 w-5 text-[#32143F]/70" aria-hidden="true" />
                <span className="mt-1.5 text-xs font-bold">Dokumen Identitas (KTP / SIM)</span>
                <span className="text-[11px] text-[#32143F]/60 truncate max-w-full">
                  {idDocumentName || 'Hanya diakses administrator'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFileChange(e, 'id')}
                  className="sr-only"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] rounded-full bg-[#32143F] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#431c54] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran Kurir'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#32143F]/70">
            Sudah memiliki akun kurir?{' '}
            <button
              type="button"
              onClick={() => navigateApp('/courier/login')}
              className="font-bold text-[#32143F] underline"
            >
              Masuk di sini
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
