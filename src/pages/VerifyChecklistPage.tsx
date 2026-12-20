import { useEffect, useState } from 'react';
import { ArrowLeft, ShieldAlert, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import {
  CHECKLIST_STATUS_LABELS,
  type VerificationSummary,
} from '../types/courierPortal';
import { ApiError, apiFetch, formatDateTimeId, navigateApp } from '../utils/courierApi';

interface VerifyChecklistPageProps {
  documentCode: string;
}

export function VerifyChecklistPage({ documentCode }: VerifyChecklistPageProps) {
  const [loading, setLoading] = useState(true);
  const [valid, setValid] = useState(false);
  const [verification, setVerification] = useState<VerificationSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiFetch<{ valid: boolean; verification: VerificationSummary }>(
      `/api/verify-checklist/${encodeURIComponent(documentCode)}`
    )
      .then((res) => {
        if (!active) return;
        setValid(res.valid);
        setVerification(res.verification);
      })
      .catch((err) => {
        if (!active) return;
        setValid(false);
        setError(
          err instanceof ApiError
            ? err.message
            : 'Dokumen checklist tidak ditemukan atau tidak valid.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [documentCode]);

  return (
    <div className="min-h-screen bg-[#DCCCF5]/45 px-4 py-12 text-[#32143F] flex flex-col justify-center">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateApp('/')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#32143F]/80 hover:text-[#32143F]"
          >
            <ArrowLeft className="h-4 w-4" />
            PickupMe Laundry
          </button>
          <div className="inline-flex items-center gap-2 font-display text-base font-extrabold">
            <BrandMark className="h-6 w-6" />
            <span>Verifikasi Dokumen</span>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-[0_20px_50px_rgba(50,20,63,0.08)]">
          {loading ? (
            <p className="text-center text-sm font-semibold text-[#32143F]/75">
              Memeriksa keaslian dokumen...
            </p>
          ) : valid && verification ? (
            <div className="space-y-5">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-9 w-9" />
                </div>
                <h1 className="mt-4 font-display text-2xl font-extrabold text-[#32143F]">
                  Dokumen Resmi & Valid
                </h1>
                <p className="mt-1 text-xs text-[#32143F]/70">
                  Bukti serah terima ini terdaftar pada sistem PickupMe Laundry Malang Kota.
                </p>
              </div>

              <dl className="rounded-2xl bg-[#F7F6F8] p-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#32143F]/65 font-medium">Status Dokumen</dt>
                  <dd className="font-bold text-emerald-700">{verification.status}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#32143F]/65 font-medium">Nomor Checklist</dt>
                  <dd className="font-bold text-[#32143F]">{verification.checklistNumber}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#32143F]/65 font-medium">Kode Dokumen</dt>
                  <dd className="font-mono text-xs font-bold text-[#32143F]">
                    {verification.documentCode}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#32143F]/65 font-medium">Tanggal Serah Terima</dt>
                  <dd className="font-semibold text-[#32143F]">
                    {formatDateTimeId(verification.handoverDate)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#32143F]/65 font-medium">Status Konfirmasi</dt>
                  <dd className="font-bold text-[#32143F]">
                    {CHECKLIST_STATUS_LABELS[verification.confirmationStatus]}
                  </dd>
                </div>
                <div className="border-t border-[#32143F]/10 pt-3">
                  <dt className="text-xs text-[#32143F]/65 font-medium">Sidik Keaslian (SHA-256)</dt>
                  <dd className="mt-1 break-all font-mono text-[11px] font-semibold text-[#32143F]">
                    {verification.authenticityHash}
                  </dd>
                </div>
              </dl>

              <p className="text-center text-[11px] text-[#32143F]/60">
                Demi privasi pelanggan, halaman verifikasi publik ini tidak menampilkan nama, alamat, email, maupun nomor telepon.
              </p>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-700">
                <ShieldAlert className="h-9 w-9" />
              </div>
              <h1 className="font-display text-2xl font-extrabold text-[#32143F]">
                Dokumen Tidak Terverifikasi
              </h1>
              <p className="text-sm text-[#32143F]/75">
                {error || 'Kode dokumen tidak terdaftar di sistem PickupMe Laundry.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
