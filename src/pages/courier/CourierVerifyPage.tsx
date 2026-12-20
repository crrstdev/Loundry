import { useEffect, useState } from 'react';
import { Clock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { VERIFICATION_STATUS_LABELS, type VerificationStatus } from '../../types/courierPortal';
import { navigateApp } from '../../utils/courierApi';

interface VerifyState {
  fullName?: string;
  email?: string;
  status?: VerificationStatus;
  message?: string;
}

export function CourierVerifyPage() {
  const [state, setState] = useState<VerifyState>({
    status: 'PENDING_VERIFICATION',
    message: 'Akun Anda masih menunggu verifikasi administrator PickupMe Laundry.',
  });

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('pm_courier_verify_state');
      if (raw) {
        const parsed = JSON.parse(raw) as VerifyState;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // keep default state
    }
  }, []);

  const status = state.status || 'PENDING_VERIFICATION';
  const isBlocked = status === 'SUSPENDED' || status === 'INACTIVE' || status === 'REJECTED';
  const isVerified = status === 'VERIFIED';

  return (
    <div className="min-h-screen bg-[#DCCCF5]/45 px-4 py-12 text-[#32143F] flex flex-col justify-center">
      <div className="mx-auto w-full max-w-lg rounded-3xl bg-white p-8 shadow-[0_20px_50px_rgba(50,20,63,0.08)] text-center">
        <div className="mx-auto mb-4 inline-flex items-center gap-2 font-display text-lg font-extrabold">
          <BrandMark className="h-6 w-6" />
          <span>PickupMe Courier</span>
        </div>

        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
            isVerified
              ? 'bg-emerald-100 text-emerald-700'
              : isBlocked
              ? 'bg-red-100 text-red-700'
              : 'bg-[#FFC3A5]/45 text-[#32143F]'
          }`}
        >
          {isVerified ? (
            <ShieldCheck className="h-8 w-8" />
          ) : isBlocked ? (
            <ShieldAlert className="h-8 w-8" />
          ) : (
            <Clock className="h-8 w-8" />
          )}
        </div>

        <h1 className="mt-5 font-display text-2xl font-extrabold">
          {VERIFICATION_STATUS_LABELS[status] || 'Status Verifikasi Akun'}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#32143F]/80">
          {state.message || 'Akun Anda masih menunggu verifikasi administrator PickupMe Laundry.'}
        </p>

        {state.fullName && (
          <div className="mt-5 rounded-2xl bg-[#F7F6F8] p-4 text-left text-xs space-y-1">
            <p>
              <span className="font-bold">Nama:</span> {state.fullName}
            </p>
            {state.email && (
              <p>
                <span className="font-bold">Email:</span> {state.email}
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => navigateApp('/courier/login')}
            className="min-h-[44px] rounded-full bg-[#32143F] px-6 text-sm font-bold text-white hover:bg-[#431c54]"
          >
            Kembali ke Login Kurir
          </button>
          <a
            href="https://wa.me/6281299961712"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#EFE8FC] px-6 text-sm font-bold text-[#32143F] hover:bg-[#DCCCF5]"
          >
            Hubungi Admin WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
