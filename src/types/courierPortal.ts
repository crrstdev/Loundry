export type VerificationStatus =
  | 'PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'INACTIVE'
  | 'NEEDS_DOCUMENTS';

export type OrderStatus =
  | 'PENDING_ASSIGNMENT'
  | 'ASSIGNED'
  | 'PICKUP_IN_PROGRESS'
  | 'PICKUP_CONFIRMED'
  | 'PROCESSING'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export type ChecklistStatus = 'DRAFT' | 'SUBMITTED' | 'PICKUP_CONFIRMED';

export interface CourierProfile {
  id: string;
  fullName: string;
  whatsapp: string;
  email: string;
  address: string;
  vehicleType: string;
  licensePlate: string;
  serviceArea: string;
  profilePhotoUrl: string;
  idDocumentRef: string;
  hasIdDocument?: boolean;
  role: 'COURIER';
  verificationStatus: VerificationStatus;
  verificationNotes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CourierOrder {
  orderId: string;
  customerName: string;
  customerWhatsapp: string;
  customerAddress: string;
  district: string;
  subdistrict: string;
  serviceName: string;
  pickupDate: string;
  pickupSlot: string;
  estimatedTotal: number;
  notes: string;
  assignedCourierId: string;
  courierName?: string;
  orderType: 'PICKUP' | 'DELIVERY';
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  checklist?: {
    checklistId: string;
    checklistNumber: string;
    documentCode: string;
    status: ChecklistStatus;
    totalPieces: number;
  } | null;
  checklistStatus?: ChecklistStatus | null;
  documentCode?: string | null;
  totalPieces?: number | null;
}

export interface ChecklistItem {
  itemId: string;
  checklistId: string;
  category: string;
  quantity: number;
  condition: string;
  notes: string;
  photoDataUrl?: string;
  photoRef?: string;
  updatedAt?: string;
}

export interface ChecklistRevision {
  revisionNumber: number;
  actorId: string;
  actorRole: 'COURIER' | 'ADMIN' | 'SUPERADMIN';
  reason: string;
  previousTotal: number;
  newTotal: number;
  changedAt: string;
}

export interface PickupChecklist {
  checklistId: string;
  checklistNumber: string;
  orderId: string;
  courierId: string;
  documentCode: string;
  totalPieces: number;
  hasBleedingRisk: boolean;
  separatedByRisk: boolean;
  hasPriorDamage: boolean;
  hasSpecialRequest: boolean;
  inspectionNotes: string;
  status: ChecklistStatus;
  revisionCount: number;
  revisions: ChecklistRevision[];
  confirmedAt: string;
  createdAt: string;
  updatedAt: string;
  customerName?: string;
  courierName?: string;
  approverName?: string;
}

export interface ChecklistApproval {
  approvalId: string;
  checklistId: string;
  orderId: string;
  approverName: string;
  signatureDataUrl: string;
  signatureHash: string;
  approvedAt: string;
}

export interface ChecklistDocumentMeta {
  documentCode: string;
  checklistId: string;
  orderId: string;
  fileName: string;
  fileHash: string;
  generatedAt: string;
}

export interface VerificationSummary {
  documentCode: string;
  checklistNumber: string;
  status: 'VALID' | 'REVOKED';
  handoverDate: string;
  confirmationStatus: ChecklistStatus;
  authenticityHash: string;
  updatedAt: string;
}

export interface InviteCodeSummary {
  id: string;
  codeHint: string;
  label: string;
  expiresAt: string;
  used: boolean;
  usedBy?: string;
  usedAt?: string;
  revoked: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  logId: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  note: string;
  createdAt: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_ASSIGNMENT: 'Menunggu Kurir',
  ASSIGNED: 'Ditugaskan',
  PICKUP_IN_PROGRESS: 'Proses Jemput',
  PICKUP_CONFIRMED: 'Serah Terima Sah',
  PROCESSING: 'Sedang Dicuci',
  OUT_FOR_DELIVERY: 'Siap Diantar',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  PENDING_VERIFICATION: 'Menunggu Verifikasi',
  VERIFIED: 'Terverifikasi Aktif',
  REJECTED: 'Ditolak',
  SUSPENDED: 'Ditangguhkan',
  INACTIVE: 'Nonaktif',
  NEEDS_DOCUMENTS: 'Perlu Dokumen',
};

export const CHECKLIST_STATUS_LABELS: Record<ChecklistStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Menunggu TTD Pelanggan',
  PICKUP_CONFIRMED: 'Serah Terima Terkonfirmasi',
};

export const MALANG_DISTRICTS = [
  'Lowokwaru',
  'Klojen',
  'Blimbing',
  'Sukun',
  'Kedungkandang',
] as const;
