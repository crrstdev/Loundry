import { useEffect, useState } from 'react';
import { ArrowLeft, Download, Printer, Share2 } from 'lucide-react';
import { CourierLayout } from '../../components/CourierLayout';
import type { CourierProfile } from '../../types/courierPortal';
import { ApiError, apiFetch, navigateApp } from '../../utils/courierApi';

interface CourierPdfPageProps {
  orderId: string;
}

export function CourierPdfPage({ orderId }: CourierPdfPageProps) {
  const [courier, setCourier] = useState<CourierProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareNote, setShareNote] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch<{ courier: CourierProfile }>('/api/courier/profile')
      .then((res) => {
        if (!active) return;
        setCourier(res.courier);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          navigateApp('/courier/login');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const viewUrl = `/api/courier/checklists/${orderId}/pdf?view=1`;
  const downloadUrl = `/api/courier/checklists/${orderId}/pdf`;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/courier/checklist/${orderId}/pdf`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Checklist PickupMe ${orderId}`,
          text: `Bukti serah terima laundry pesanan ${orderId}`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setShareNote('Tautan dokumen berhasil disalin.');
      }
    } catch {
      // User cancelled share dialog
    }
  };

  if (loading || !courier) {
    return (
      <div className="min-h-screen bg-[#F7F6F8] flex items-center justify-center text-sm font-semibold text-[#32143F]">
        Memuat pratinjau PDF...
      </div>
    );
  }

  return (
    <CourierLayout
      currentPath={`/courier/checklist/${orderId}/pdf`}
      courier={courier}
      title={`Dokumen PDF ${orderId}`}
      subtitle="Bukti serah terima barang laundry resmi lengkap dengan kode QR verifikasi."
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigateApp(`/courier/checklist/${orderId}`)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-white border border-[#32143F]/20 px-4 text-xs font-bold text-[#32143F] hover:bg-[#EFE8FC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Checklist
        </button>
        <a
          href={downloadUrl}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#32143F] px-5 text-xs font-bold text-white hover:bg-[#431c54]"
        >
          <Download className="h-3.5 w-3.5" />
          Unduh PDF
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#EFE8FC] px-4 text-xs font-bold text-[#32143F] hover:bg-[#DCCCF5]"
        >
          <Printer className="h-3.5 w-3.5" />
          Cetak
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#FFC3A5]/60 px-4 text-xs font-bold text-[#32143F] hover:bg-[#FFC3A5]"
        >
          <Share2 className="h-3.5 w-3.5" />
          Bagikan
        </button>
      </div>

      {shareNote && <p className="text-xs font-semibold text-emerald-700">{shareNote}</p>}

      <div className="overflow-hidden rounded-3xl border border-[#32143F]/15 bg-white shadow-sm">
        <iframe
          src={viewUrl}
          title={`PDF Checklist ${orderId}`}
          className="h-[72vh] w-full"
        />
      </div>
    </CourierLayout>
  );
}
