import { siteConfig } from '../config/siteConfig';

export type ChecklistItemKey =
  | 'tops'
  | 'pants'
  | 'underwear'
  | 'jacket'
  | 'bedCover'
  | 'bedsheet'
  | 'other';

export interface CourierChecklistItem {
  no: number;
  key: ChecklistItemKey;
  quantity: number;
  condition: string;
}

export interface CourierChecklistData {
  items: CourierChecklistItem[];
  bleedingRisk: 'yes' | 'no';
  specialItemsNote: string;
  customerApproved: boolean;
  courierName: string;
  handoverDate: string;
  handoverTime: string;
  updatedAt?: string;
}

export const COURIER_CHECKLIST_STORAGE_KEY = 'pickupme_courier_checklist';

export function createDefaultCourierChecklist(): CourierChecklistData {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return {
    items: [
      { no: 1, key: 'tops', quantity: 0, condition: '' },
      { no: 2, key: 'pants', quantity: 0, condition: '' },
      { no: 3, key: 'underwear', quantity: 0, condition: '' },
      { no: 4, key: 'jacket', quantity: 0, condition: '' },
      { no: 5, key: 'bedCover', quantity: 0, condition: '' },
      { no: 6, key: 'bedsheet', quantity: 0, condition: '' },
      { no: 7, key: 'other', quantity: 0, condition: '' },
    ],
    bleedingRisk: 'no',
    specialItemsNote: '',
    customerApproved: false,
    courierName: '',
    handoverDate: dateStr,
    handoverTime: `${hh}:${mm}`,
  };
}

export function calculateTotalChecklistItems(items: CourierChecklistItem[]): number {
  return items.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? Math.floor(item.quantity) : 0;
    return sum + qty;
  }, 0);
}

export function loadCourierChecklist(): CourierChecklistData {
  if (typeof window === 'undefined') {
    return createDefaultCourierChecklist();
  }
  try {
    const raw = window.localStorage.getItem(COURIER_CHECKLIST_STORAGE_KEY);
    if (!raw) return createDefaultCourierChecklist();
    const parsed = JSON.parse(raw) as Partial<CourierChecklistData>;
    const defaults = createDefaultCourierChecklist();
    if (!Array.isArray(parsed.items) || parsed.items.length !== 7) {
      return defaults;
    }
    return {
      ...defaults,
      ...parsed,
      items: defaults.items.map((def, idx) => ({
        ...def,
        quantity: Math.max(0, Math.floor(Number(parsed.items?.[idx]?.quantity) || 0)),
        condition: typeof parsed.items?.[idx]?.condition === 'string' ? parsed.items[idx].condition : '',
      })),
    };
  } catch {
    return createDefaultCourierChecklist();
  }
}

export function saveCourierChecklist(data: CourierChecklistData): CourierChecklistData {
  const stamped: CourierChecklistData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COURIER_CHECKLIST_STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  return stamped;
}

export interface ChecklistFormatLabels {
  title: string;
  colNo: string;
  colItem: string;
  colQty: string;
  colCondition: string;
  itemNames: Record<ChecklistItemKey, string>;
  totalLabel: string;
  bleedingRiskLabel: string;
  bleedingYes: string;
  bleedingNo: string;
  specialLabel: string;
  customerApprovedLabel: string;
  approvedYes: string;
  approvedPending: string;
  courierNameLabel: string;
  dateLabel: string;
  timeLabel: string;
}

export function formatCourierChecklistText(
  data: CourierChecklistData,
  labels: ChecklistFormatLabels
): string {
  const total = calculateTotalChecklistItems(data.items);
  const rows = data.items.map((item) => {
    const cond = item.condition.trim() || '-';
    return `${item.no}. ${labels.itemNames[item.key]} | ${item.quantity} | ${cond}`;
  });

  const lines = [
    '━━━━━━━━━━━━━━━━━━━━',
    labels.title,
    '━━━━━━━━━━━━━━━━━━━━',
    `${labels.colNo} | ${labels.colItem} | ${labels.colQty} | ${labels.colCondition}`,
    ...rows,
    '',
    `${labels.totalLabel}: ${total}`,
    `${labels.bleedingRiskLabel}: ${data.bleedingRisk === 'yes' ? labels.bleedingYes : labels.bleedingNo}`,
    `${labels.specialLabel}: ${data.specialItemsNote.trim() || '-'}`,
    `${labels.customerApprovedLabel}: ${data.customerApproved ? labels.approvedYes : labels.approvedPending}`,
    `${labels.courierNameLabel}: ${data.courierName.trim() || '-'}`,
    `${labels.dateLabel}: ${data.handoverDate || '-'}`,
    `${labels.timeLabel}: ${data.handoverTime || '-'}`,
    '━━━━━━━━━━━━━━━━━━━━',
  ];
  return lines.join('\n');
}

export function buildChecklistWhatsAppUrl(
  data: CourierChecklistData,
  labels: ChecklistFormatLabels,
  whatsappNumber: string = siteConfig.whatsapp.number
): string {
  const text = formatCourierChecklistText(data, labels);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}
