import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Tag,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import {
  MALANG_KOTA_DISTRICTS,
  OUTSIDE_AREA_ERROR_MESSAGE,
  OUTSIDE_AREA_OPTION,
  SelectedServiceDistrict,
  validateMalangKotaArea,
} from '../utils/areaValidation';
import {
  BookingFormInput,
  BookingValidationErrors,
  buildBookingSummary,
  formatServicePrice,
  ValidatedBookingSummary,
  validateBookingForm,
} from '../utils/whatsappBooking';

interface BookingPageProps {
  initialServiceId?: string;
  initialPromo?: boolean;
}

export function BookingPage({ initialServiceId, initialPromo = false }: BookingPageProps) {
  const todayIso = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState<BookingFormInput>({
    fullName: '',
    whatsapp: '',
    selectedDistrict: '',
    pickupAddress: '',
    addressLandmark: '',
    serviceId: initialServiceId || siteConfig.services[0].id,
    estimatedWeight: '',
    pickupDate: todayIso,
    pickupSlot: siteConfig.operatingHours.pickupSlots[0],
    notes: '',
    sameDeliveryAddress: true,
    deliveryAddress: '',
    applyPromo: siteConfig.promo.enabled && initialPromo,
  });

  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [summary, setSummary] = useState<ValidatedBookingSummary | null>(null);
  const summaryRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialServiceId && siteConfig.services.some((s) => s.id === initialServiceId)) {
      setForm((prev) => ({ ...prev, serviceId: initialServiceId }));
    }
  }, [initialServiceId]);

  useEffect(() => {
    if (initialPromo && siteConfig.promo.enabled) {
      setForm((prev) => ({ ...prev, applyPromo: true }));
    }
  }, [initialPromo]);

  const effectiveDeliveryAddress = form.sameDeliveryAddress
    ? form.pickupAddress
    : form.deliveryAddress;

  const liveAreaCheck =
    form.selectedDistrict || form.pickupAddress || form.deliveryAddress
      ? validateMalangKotaArea({
          selectedDistrict: form.selectedDistrict,
          pickupAddress: form.pickupAddress,
          deliveryAddress: effectiveDeliveryAddress,
        })
      : { valid: true, message: '' };

  const isOutsideAreaBlocked =
    !liveAreaCheck.valid && liveAreaCheck.message === OUTSIDE_AREA_ERROR_MESSAGE;

  const updateField = <K extends keyof BookingFormInput>(key: K, value: BookingFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSummary(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm(form);
    setErrors(validation.errors);

    if (!validation.valid) {
      setSummary(null);
      return;
    }

    const nextSummary = buildBookingSummary(form);
    setSummary(nextSummary);
    requestAnimationFrame(() => {
      summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <div className="bg-[#FFF8F1] min-h-screen py-12 lg:py-16">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        {/* Page Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#247B7A]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>Khusus Area Malang Kota</span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            Jadwalkan Penjemputan Laundry
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-600">
            Isi detail penjemputan di bawah ini. Kami akan memvalidasi area Malang Kota dan
            menyiapkan ringkasan pesanan otomatis ke WhatsApp PickupMe Laundry.
          </p>
        </div>

        {/* Booking Form Card */}
        <div className="mt-10 rounded-3xl bg-white p-6 sm:p-10 shadow-sm border border-slate-100">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Area Restriction Alert Banner */}
            {(isOutsideAreaBlocked || errors.area) && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-900"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    {isOutsideAreaBlocked ? OUTSIDE_AREA_ERROR_MESSAGE : errors.area}
                  </p>
                  <p className="mt-1 text-xs text-red-800">
                    Layanan antar-jemput saat ini hanya mencakup kecamatan Klojen, Blimbing,
                    Lowokwaru, Sukun, dan Kedungkandang (tidak melayani Kota Batu atau Kabupaten Malang).
                  </p>
                </div>
              </div>
            )}

            {/* 1. Nama Lengkap & 2. Nomor WhatsApp */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="booking-fullname" className="block text-sm font-semibold text-slate-900">
                  1. Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  id="booking-fullname"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Contoh: Rani Kusuma"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="booking-whatsapp" className="block text-sm font-semibold text-slate-900">
                  2. Nomor WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  id="booking-whatsapp"
                  type="tel"
                  value={form.whatsapp}
                  onChange={(e) => updateField('whatsapp', e.target.value)}
                  placeholder="081234567890"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                />
                {errors.whatsapp && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.whatsapp}
                  </p>
                )}
              </div>
            </div>

            {/* Area Selector (Malang Kota Validation) */}
            <div>
              <label htmlFor="booking-district" className="block text-sm font-semibold text-slate-900">
                Kecamatan Wilayah (Khusus Malang Kota) <span className="text-red-600">*</span>
              </label>
              <select
                id="booking-district"
                value={form.selectedDistrict}
                onChange={(e) =>
                  updateField('selectedDistrict', e.target.value as SelectedServiceDistrict)
                }
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
              >
                <option value="">Pilih Kecamatan di Malang Kota</option>
                {MALANG_KOTA_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    Kec. {district} (Malang Kota)
                  </option>
                ))}
                <option value={OUTSIDE_AREA_OPTION}>
                  Luar Malang Kota (Kota Batu / Kab. Malang / Lainnya)
                </option>
              </select>
            </div>

            {/* 3. Alamat Penjemputan & 4. Detail Patokan */}
            <div>
              <label htmlFor="booking-pickup-address" className="block text-sm font-semibold text-slate-900">
                3. Alamat Penjemputan (Malang Kota) <span className="text-red-600">*</span>
              </label>
              <textarea
                id="booking-pickup-address"
                rows={2}
                value={form.pickupAddress}
                onChange={(e) => updateField('pickupAddress', e.target.value)}
                placeholder="Contoh: Jl. Soekarno Hatta No. 45, Mojolangu, Lowokwaru, Malang Kota"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
              />
              {errors.pickupAddress && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.pickupAddress}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="booking-landmark" className="block text-sm font-semibold text-slate-900">
                4. Detail Alamat &amp; Patokan Lokasi <span className="text-red-600">*</span>
              </label>
              <input
                id="booking-landmark"
                type="text"
                value={form.addressLandmark}
                onChange={(e) => updateField('addressLandmark', e.target.value)}
                placeholder="Contoh: Rumah pagar putih, seberang minimarket / kos kamar No. 4"
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
              />
              {errors.addressLandmark && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.addressLandmark}
                </p>
              )}
            </div>

            {/* 5. Pilihan Layanan & 6. Estimasi Berat */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="booking-service" className="block text-sm font-semibold text-slate-900">
                  5. Pilihan Layanan Laundry <span className="text-red-600">*</span>
                </label>
                <select
                  id="booking-service"
                  value={form.serviceId}
                  onChange={(e) => updateField('serviceId', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                >
                  {siteConfig.services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} ({formatServicePrice(service)})
                    </option>
                  ))}
                </select>
                {errors.serviceId && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.serviceId}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="booking-weight" className="block text-sm font-semibold text-slate-900">
                  6. Estimasi Berat / Jumlah Pakaian <span className="text-red-600">*</span>
                </label>
                <input
                  id="booking-weight"
                  type="text"
                  value={form.estimatedWeight}
                  onChange={(e) => updateField('estimatedWeight', e.target.value)}
                  placeholder="Contoh: 5 kg atau 2 bed cover"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                />
                {errors.estimatedWeight && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.estimatedWeight}
                  </p>
                )}
              </div>
            </div>

            {/* 7. Jadwal Penjemputan */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="booking-date" className="block text-sm font-semibold text-slate-900">
                  7a. Tanggal Penjemputan <span className="text-red-600">*</span>
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={todayIso}
                  value={form.pickupDate}
                  onChange={(e) => updateField('pickupDate', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                />
                {errors.pickupDate && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.pickupDate}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="booking-slot" className="block text-sm font-semibold text-slate-900">
                  7b. Jam Penjemputan <span className="text-red-600">*</span>
                </label>
                <select
                  id="booking-slot"
                  value={form.pickupSlot}
                  onChange={(e) => updateField('pickupSlot', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                >
                  {siteConfig.operatingHours.pickupSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {errors.pickupSlot && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.pickupSlot}
                  </p>
                )}
              </div>
            </div>

            {/* 9. Alamat Pengantaran */}
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
              <label className="flex items-center gap-3 cursor-pointer text-sm font-semibold text-slate-900">
                <input
                  type="checkbox"
                  checked={form.sameDeliveryAddress}
                  onChange={(e) => updateField('sameDeliveryAddress', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#247B7A] focus:ring-[#247B7A]"
                />
                <span>9. Alamat pengantaran sama dengan alamat penjemputan</span>
              </label>

              {!form.sameDeliveryAddress && (
                <div className="mt-3">
                  <label
                    htmlFor="booking-delivery-address"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    Alamat Pengantaran (Khusus Malang Kota) <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="booking-delivery-address"
                    rows={2}
                    value={form.deliveryAddress}
                    onChange={(e) => updateField('deliveryAddress', e.target.value)}
                    placeholder="Contoh: Jl. Ijen No. 18, Klojen, Malang Kota"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                  />
                  {errors.deliveryAddress && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.deliveryAddress}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 8. Catatan Tambahan */}
            <div>
              <label htmlFor="booking-notes" className="block text-sm font-semibold text-slate-900">
                8. Catatan Tambahan (Opsional)
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Contoh: Pisahkan pakaian putih, parfum lembut, hubungi sebelum kurir tiba"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
              />
            </div>

            {/* Configurable Promo Claim Checkbox */}
            {siteConfig.promo.enabled && (
              <div className="rounded-2xl bg-[#FF9B88]/20 p-4 border border-[#FF9B88]/50">
                <label className="flex items-start gap-3 cursor-pointer text-sm text-slate-950">
                  <input
                    type="checkbox"
                    checked={form.applyPromo}
                    onChange={(e) => updateField('applyPromo', e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-400 text-[#D95E48] focus:ring-[#D95E48]"
                  />
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Klaim Promo: {siteConfig.promo.headline} (Kode: {siteConfig.promo.code})
                      </span>
                    </span>
                    <p className="mt-0.5 text-xs text-slate-700">
                      {siteConfig.promo.description}
                    </p>
                  </div>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={isOutsideAreaBlocked}
              className={`w-full min-h-[50px] rounded-full px-8 py-3.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 ${
                isOutsideAreaBlocked
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#FF9B88] text-slate-950 hover:bg-[#ff8a73] shadow-sm'
              }`}
            >
              Buat Ringkasan Pesanan &amp; Lanjut ke WhatsApp
            </button>
          </form>

          {/* Order Summary + Official WhatsApp API Redirect */}
          {summary && (
            <section
              ref={summaryRef}
              aria-label="Ringkasan Pesanan Laundry"
              className="mt-8 rounded-3xl bg-[#78D5D4]/20 p-6 sm:p-8 border border-[#78D5D4]"
            >
              <div className="flex items-center gap-2.5 text-[#247B7A]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Ringkasan Pesanan Anda
                </h2>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Nama Pelanggan</dt>
                  <dd className="font-semibold text-slate-950">{summary.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">WhatsApp</dt>
                  <dd className="font-semibold text-slate-950 tabular-nums">{summary.whatsapp}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Kecamatan (Malang Kota)</dt>
                  <dd className="font-semibold text-slate-950">{summary.district}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Layanan &amp; Tarif</dt>
                  <dd className="font-semibold text-slate-950">
                    {summary.serviceName} · {summary.priceLabel}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500">Alamat Penjemputan</dt>
                  <dd className="font-medium text-slate-900">
                    {summary.pickupAddress} ({summary.addressLandmark})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Estimasi Berat / Jumlah</dt>
                  <dd className="font-semibold text-slate-950">{summary.estimatedWeight}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Jadwal Penjemputan</dt>
                  <dd className="font-semibold text-slate-950">{summary.pickupSchedule}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500">Alamat Pengantaran</dt>
                  <dd className="font-medium text-slate-900">{summary.deliveryAddress}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500">Catatan Tambahan</dt>
                  <dd className="font-medium text-slate-900">{summary.notes}</dd>
                </div>
                {summary.promoAppliedLabel && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-[#D95E48]">Promo Diklaim</dt>
                    <dd className="font-bold text-slate-950">{summary.promoAppliedLabel}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-6 pt-5 border-t border-slate-900/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xs text-slate-700">
                  Klik tombol di samping untuk mengirim pesan booking otomatis melalui API WhatsApp resmi.
                </p>
                <a
                  href={summary.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#247B7A] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#1c6463] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Kirim Booking ke WhatsApp</span>
                </a>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
