import { useState } from 'react';
import {
  Check,
  ClipboardList,
  Copy,
  MessageCircle,
  RotateCcw,
  Save,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import {
  buildChecklistWhatsAppUrl,
  calculateTotalChecklistItems,
  ChecklistFormatLabels,
  CourierChecklistData,
  createDefaultCourierChecklist,
  formatCourierChecklistText,
  loadCourierChecklist,
  saveCourierChecklist,
} from '../utils/courierChecklist';

interface CourierChecklistCardProps {
  compact?: boolean;
}

export function CourierChecklistCard({ compact = false }: CourierChecklistCardProps) {
  const { t } = useTranslation();
  const c = t.legal.checklist;

  const [data, setData] = useState<CourierChecklistData>(() => loadCourierChecklist());
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const totalItems = calculateTotalChecklistItems(data.items);

  const formatLabels: ChecklistFormatLabels = {
    title: c.title.toUpperCase(),
    colNo: c.colNo,
    colItem: c.colItem,
    colQty: c.colQty,
    colCondition: c.colCondition,
    itemNames: c.items,
    totalLabel: c.totalLabel,
    bleedingRiskLabel: c.bleedingRiskLabel,
    bleedingYes: c.bleedingYes,
    bleedingNo: c.bleedingNo,
    specialLabel: c.specialLabel,
    customerApprovedLabel: c.customerApprovedLabel,
    approvedYes: c.approvedYes,
    approvedPending: c.approvedPending,
    courierNameLabel: c.courierNameLabel,
    dateLabel: c.dateLabel,
    timeLabel: c.timeLabel,
  };

  const updateItem = (index: number, patch: { quantity?: number; condition?: string }) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((row, idx) =>
        idx === index
          ? {
              ...row,
              quantity:
                patch.quantity !== undefined
                  ? Math.max(0, Math.floor(Number(patch.quantity) || 0))
                  : row.quantity,
              condition: patch.condition !== undefined ? patch.condition : row.condition,
            }
          : row
      ),
    }));
    setSavedFeedback(false);
  };

  const updateMeta = <K extends keyof CourierChecklistData>(
    key: K,
    value: CourierChecklistData[K]
  ) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setSavedFeedback(false);
  };

  const handleSave = () => {
    const saved = saveCourierChecklist(data);
    setData(saved);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  const handleCopy = async () => {
    const formatted = formatCourierChecklistText(data, formatLabels);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 2500);
    } catch {
      // Fallback ignored gracefully in restricted clipboard contexts
    }
  };

  const handleReset = () => {
    const fresh = createDefaultCourierChecklist();
    setData(fresh);
    saveCourierChecklist(fresh);
    setSavedFeedback(false);
  };

  const waUrl = buildChecklistWhatsAppUrl(data, formatLabels, siteConfig.whatsapp.number);

  return (
    <section
      id="courier-checklist"
      aria-labelledby="courier-checklist-heading"
      className={`rounded-[32px] border border-[#DCCCF5] bg-[#F7F6F8] ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-9'
      } text-[#32143F] shadow-[0_14px_40px_rgba(50,20,63,0.05)]`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#5C3D68]">
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.eyebrow}</span>
          </p>
          <h2
            id="courier-checklist-heading"
            className={`mt-2 font-display font-extrabold tracking-tight text-[#32143F] ${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {c.title}
          </h2>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5C3D68]">{c.subtitle}</p>
        </div>

        <div className="rounded-2xl bg-[#32143F] px-5 py-3 text-white text-center shrink-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#DCCCF5]">
            {c.totalLabel}
          </p>
          <p
            data-testid="checklist-total-items"
            className="font-display text-2xl font-extrabold tabular-nums"
          >
            {totalItems}
          </p>
        </div>
      </div>

      {/* Checklist Table (responsive scroll on narrow screens) */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-[#32143F]/10 bg-white">
        <table className="w-full min-w-[500px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-[#EFE8FC] text-xs font-bold uppercase tracking-wider text-[#32143F]">
              <th className="w-12 px-3.5 py-3">{c.colNo}</th>
              <th className="px-3.5 py-3">{c.colItem}</th>
              <th className="w-28 px-3.5 py-3">{c.colQty}</th>
              <th className="px-3.5 py-3">{c.colCondition}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#32143F]/10">
            {data.items.map((row, idx) => (
              <tr key={row.key} className="hover:bg-[#F7F6F8]/70 transition-colors">
                <td className="px-3.5 py-2.5 font-bold text-[#5C3D68] tabular-nums">{row.no}</td>
                <td className="px-3.5 py-2.5 font-semibold text-[#32143F]">
                  {c.items[row.key]}
                </td>
                <td className="px-3.5 py-2">
                  <input
                    type="number"
                    min={0}
                    max={999}
                    inputMode="numeric"
                    aria-label={`${c.items[row.key]} ${c.colQty}`}
                    value={row.quantity}
                    onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                    className="w-20 rounded-xl border border-[#32143F]/15 bg-[#F7F6F8] px-3 py-1.5 text-sm font-bold text-[#32143F] tabular-nums focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  />
                </td>
                <td className="px-3.5 py-2">
                  <input
                    type="text"
                    aria-label={`${c.items[row.key]} ${c.colCondition}`}
                    value={row.condition}
                    onChange={(e) => updateItem(idx, { condition: e.target.value })}
                    placeholder={c.conditionPlaceholder}
                    className="w-full rounded-xl border border-[#32143F]/15 bg-[#F7F6F8] px-3 py-1.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Additional Handover Metadata */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 border border-[#32143F]/8">
          <p className="text-xs font-bold text-[#32143F]">{c.bleedingRiskLabel}</p>
          <div className="mt-2.5 flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#32143F] cursor-pointer">
              <input
                type="radio"
                name="bleedingRisk"
                checked={data.bleedingRisk === 'no'}
                onChange={() => updateMeta('bleedingRisk', 'no')}
                className="h-4 w-4 accent-[#32143F]"
              />
              <span>{c.bleedingNo}</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#32143F] cursor-pointer">
              <input
                type="radio"
                name="bleedingRisk"
                checked={data.bleedingRisk === 'yes'}
                onChange={() => updateMeta('bleedingRisk', 'yes')}
                className="h-4 w-4 accent-[#32143F]"
              />
              <span>{c.bleedingYes}</span>
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-[#32143F]/8">
          <label htmlFor="cl-special" className="block text-xs font-bold text-[#32143F]">
            {c.specialLabel}
          </label>
          <input
            id="cl-special"
            type="text"
            value={data.specialItemsNote}
            onChange={(e) => updateMeta('specialItemsNote', e.target.value)}
            placeholder={c.specialPlaceholder}
            className="mt-2 w-full rounded-xl border border-[#32143F]/15 bg-[#F7F6F8] px-3 py-2 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
          />
        </div>

        <div>
          <label htmlFor="cl-courier" className="block text-xs font-bold text-[#32143F]">
            {c.courierNameLabel}
          </label>
          <input
            id="cl-courier"
            type="text"
            value={data.courierName}
            onChange={(e) => updateMeta('courierName', e.target.value)}
            placeholder={c.courierNamePlaceholder}
            className="mt-1.5 w-full rounded-xl border border-[#32143F]/15 bg-white px-3.5 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="cl-date" className="block text-xs font-bold text-[#32143F]">
              {c.dateLabel}
            </label>
            <input
              id="cl-date"
              type="date"
              value={data.handoverDate}
              onChange={(e) => updateMeta('handoverDate', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#32143F]/15 bg-white px-3 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
            />
          </div>
          <div>
            <label htmlFor="cl-time" className="block text-xs font-bold text-[#32143F]">
              {c.timeLabel}
            </label>
            <input
              id="cl-time"
              type="time"
              value={data.handoverTime}
              onChange={(e) => updateMeta('handoverTime', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#32143F]/15 bg-white px-3 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
            />
          </div>
        </div>
      </div>

      {/* Customer Approval Checkbox */}
      <label className="mt-4 flex items-center gap-3 rounded-2xl bg-[#EFE8FC] px-4 py-3 text-sm font-semibold text-[#32143F] cursor-pointer">
        <input
          type="checkbox"
          checked={data.customerApproved}
          onChange={(e) => updateMeta('customerApproved', e.target.checked)}
          className="h-4 w-4 accent-[#32143F] rounded"
        />
        <span>
          {c.customerApprovedLabel}:{' '}
          <strong className="font-extrabold">
            {data.customerApproved ? c.approvedYes : c.approvedPending}
          </strong>
        </span>
      </label>

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-colors"
        >
          {savedFeedback ? <Check className="h-4 w-4 text-[#FFC3A5]" /> : <Save className="h-4 w-4" />}
          <span>{savedFeedback ? c.savedToast : c.saveBtn}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-white border border-[#32143F]/20 px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#EFE8FC] transition-colors"
        >
          {copiedFeedback ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
          <span>{copiedFeedback ? c.copiedToast : c.copyBtn}</span>
        </button>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#FFC3A5] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#ffb48f] transition-colors"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>{c.sendWaBtn}</span>
        </a>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#5C3D68] hover:text-[#32143F] hover:bg-white/70 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{c.resetBtn}</span>
        </button>
      </div>

      <p className="mt-3 text-xs text-[#5C3D68]">{c.storageNote}</p>
    </section>
  );
}
