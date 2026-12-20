import { useState } from 'react';
import { ArrowLeft, KeyRound, LogIn } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { ApiError, apiFetch, navigateApp } from '../../utils/courierApi';

export function CourierLoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await apiFetch('/api/courier/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      navigateApp('/courier/dashboard');
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && err.payload?.verificationStatus) {
        const courierMeta = (err.payload.courier as Record<string, string> | undefined) || {};
        sessionStorage.setItem(
          'pm_courier_verify_state',
          JSON.stringify({
            fullName: courierMeta.fullName || '',
            email: courierMeta.email || identifier,
            status: String(err.payload.verificationStatus),
            message: err.message,
          })
        );
        setError(err.message);
        return;
      }
      setError(err instanceof ApiError ? err.message : 'Gagal masuk. Periksa kembali kredensial Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/courier/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail }),
      });
      setInfo(res.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim permintaan reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#DCCCF5]/45 px-4 py-12 text-[#32143F] flex flex-col justify-center">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateApp('/')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#32143F]/80 hover:text-[#32143F]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Beranda
          </button>
          <div className="inline-flex items-center gap-2 font-display text-lg font-extrabold">
            <BrandMark className="h-6 w-6" />
            <span>PickupMe Courier</span>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-7 sm:p-8 shadow-[0_20px_50px_rgba(50,20,63,0.08)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFE8FC] text-[#32143F]">
            {resetMode ? <KeyRound className="h-6 w-6" /> : <LogIn className="h-6 w-6" />}
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight">
            {resetMode ? 'Lupa Password Kurir' : 'Masuk Portal Kurir'}
          </h1>
          <p className="mt-1 text-sm text-[#32143F]/70">
            {resetMode
              ? 'Masukkan email terdaftar untuk meminta bantuan reset password dari administrator.'
              : 'Khusus kurir PickupMe Laundry yang telah terverifikasi dan aktif.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          {info && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
              {info}
            </div>
          )}

          {!resetMode ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="cl-id" className="block text-xs font-bold text-[#32143F]">
                  Email atau Nomor WhatsApp
                </label>
                <input
                  id="cl-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="kurir@email.com atau 0812xxxxxxxx"
                  className="mt-1.5 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cl-pass" className="block text-xs font-bold text-[#32143F]">
                  Password
                </label>
                <input
                  id="cl-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setInfo('');
                    setResetMode(true);
                  }}
                  className="text-xs font-semibold text-[#32143F]/75 hover:text-[#32143F] underline"
                >
                  Lupa password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-full bg-[#32143F] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#431c54] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Memverifikasi...' : 'Masuk Dashboard Kurir'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetRequest} className="mt-6 space-y-4">
              <div>
                <label htmlFor="cl-reset-email" className="block text-xs font-bold text-[#32143F]">
                  Email Terdaftar
                </label>
                <input
                  id="cl-reset-email"
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#32143F]/20 px-3.5 py-2.5 text-sm focus:border-[#32143F] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-full bg-[#32143F] px-6 py-3 text-sm font-bold text-white hover:bg-[#431c54] disabled:opacity-60"
              >
                {submitting ? 'Mengirim...' : 'Kirim Permintaan Reset'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setInfo('');
                  setResetMode(false);
                }}
                className="w-full rounded-full bg-[#EFE8FC] px-6 py-2.5 text-xs font-bold text-[#32143F]"
              >
                Kembali ke Login
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#32143F]/10 pt-5 text-center space-y-2 text-xs text-[#32143F]/75">
            <p>
              Punya kode undangan kurir?{' '}
              <button
                type="button"
                onClick={() => navigateApp('/courier/register')}
                className="font-bold text-[#32143F] underline"
              >
                Daftar Kurir
              </button>
            </p>
            <p>
              <button
                type="button"
                onClick={() => navigateApp('/admin')}
                className="text-[#32143F]/60 hover:text-[#32143F] underline"
              >
                Masuk sebagai Administrator
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
