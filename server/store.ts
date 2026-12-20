import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_BOOTSTRAP_EMAIL } from './security.ts';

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

export const DEFAULT_CHECKLIST_CATEGORIES = [
  'Kaos',
  'Kemeja',
  'Celana',
  'Jaket',
  'Pakaian Dalam',
  'Bed Cover',
  'Sprei',
  'Lainnya',
] as const;

export interface AdminRecord {
  uid: string;
  email: string;
  fullName: string;
  role: 'SUPERADMIN' | 'ADMIN';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CourierRecord {
  id: string;
  fullName: string;
  whatsapp: string;
  email: string;
  passwordHash: string;
  address: string;
  vehicleType: string;
  licensePlate: string;
  serviceArea: string;
  profilePhotoUrl: string;
  idDocumentRef: string;
  idDocumentDataUrl?: string;
  role: 'COURIER';
  verificationStatus: VerificationStatus;
  verificationNotes: string;
  active: boolean;
  registrationCodeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicCourierRecord extends Omit<CourierRecord, 'passwordHash' | 'idDocumentDataUrl'> {
  hasIdDocument: boolean;
}

export interface RegistrationCodeRecord {
  id: string;
  codeHash: string;
  codeHint: string;
  label: string;
  createdBy: string;
  expiresAt: string;
  used: boolean;
  usedBy: string;
  usedAt: string;
  revoked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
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
  orderType: 'PICKUP' | 'DELIVERY';
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CourierAssignmentRecord {
  id: string;
  orderId: string;
  courierId: string;
  assignedBy: string;
  status: 'ASSIGNED' | 'ACTIVE' | 'COMPLETED' | 'REASSIGNED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItemRecord {
  itemId: string;
  checklistId: string;
  category: string;
  quantity: number;
  condition: string;
  notes: string;
  photoDataUrl?: string;
  photoRef?: string;
  updatedAt: string;
}

export interface ChecklistRevisionRecord {
  revisionNumber: number;
  actorId: string;
  actorRole: 'COURIER' | 'ADMIN' | 'SUPERADMIN';
  reason: string;
  previousTotal: number;
  newTotal: number;
  changedAt: string;
}

export interface PickupChecklistRecord {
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
  revisions: ChecklistRevisionRecord[];
  confirmedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistDocumentRecord {
  documentCode: string;
  checklistId: string;
  orderId: string;
  courierId: string;
  fileName: string;
  fileHash: string;
  generatedAt: string;
  createdAt: string;
}

export interface ChecklistApprovalRecord {
  approvalId: string;
  checklistId: string;
  orderId: string;
  courierId: string;
  approverName: string;
  signatureDataUrl: string;
  signatureHash: string;
  ipHash: string;
  userAgent: string;
  approvedAt: string;
  createdAt: string;
}

export interface ChecklistVerificationRecord {
  documentCode: string;
  checklistNumber: string;
  status: 'VALID' | 'REVOKED';
  handoverDate: string;
  confirmationStatus: ChecklistStatus;
  authenticityHash: string;
  updatedAt: string;
}

export interface CourierAuditLogRecord {
  logId: string;
  actorId: string;
  actorRole: 'SUPERADMIN' | 'ADMIN' | 'COURIER' | 'SYSTEM';
  action: string;
  targetType: string;
  targetId: string;
  note: string;
  createdAt: string;
}

export interface PasswordResetRecord {
  id: string;
  courierId: string;
  tokenHash: string;
  expiresAt: string;
  used: boolean;
  createdAt: string;
}

export interface PortalDatabase {
  admins: AdminRecord[];
  couriers: CourierRecord[];
  courier_registration_codes: RegistrationCodeRecord[];
  orders: OrderRecord[];
  courier_assignments: CourierAssignmentRecord[];
  pickup_checklists: PickupChecklistRecord[];
  pickup_checklist_items: ChecklistItemRecord[];
  checklist_documents: ChecklistDocumentRecord[];
  checklist_approvals: ChecklistApprovalRecord[];
  checklist_verifications: ChecklistVerificationRecord[];
  courier_audit_logs: CourierAuditLogRecord[];
  password_resets: PasswordResetRecord[];
  revokedSessions: string[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'pickupme-portal.json');

function createEmptyDb(): PortalDatabase {
  const now = new Date().toISOString();
  return {
    admins: [
      {
        uid: 'admin-bootstrap',
        email: ADMIN_BOOTSTRAP_EMAIL,
        fullName: 'Administrator PickupMe Laundry',
        role: 'SUPERADMIN',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    couriers: [],
    courier_registration_codes: [],
    orders: [],
    courier_assignments: [],
    pickup_checklists: [],
    pickup_checklist_items: [],
    checklist_documents: [],
    checklist_approvals: [],
    checklist_verifications: [],
    courier_audit_logs: [],
    password_resets: [],
    revokedSessions: [],
  };
}

let memoryDb: PortalDatabase | null = null;

function resolveDbFilePath(): string {
  return process.env.PORTAL_DB_PATH
    ? path.resolve(process.env.PORTAL_DB_PATH)
    : DB_FILE;
}

export function loadDb(): PortalDatabase {
  if (memoryDb) return memoryDb;
  const targetFile = resolveDbFilePath();
  try {
    const dir = path.dirname(targetFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    }
    if (fs.existsSync(targetFile)) {
      const raw = fs.readFileSync(targetFile, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PortalDatabase>;
      const base = createEmptyDb();
      memoryDb = {
        ...base,
        ...parsed,
        admins: Array.isArray(parsed.admins) && parsed.admins.length > 0 ? parsed.admins : base.admins,
      };
      return memoryDb;
    }
  } catch {
    // Initialize fresh store if unreadable
  }
  memoryDb = createEmptyDb();
  saveDb(memoryDb);
  return memoryDb;
}

export function saveDb(db: PortalDatabase): void {
  memoryDb = db;
  const targetFile = resolveDbFilePath();
  const dir = path.dirname(targetFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  }
  const tmpFile = `${targetFile}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, targetFile);
}

export function resetMemoryDbForTests(): void {
  memoryDb = null;
}

export function toPublicCourier(courier: CourierRecord): PublicCourierRecord {
  const { passwordHash: _pw, idDocumentDataUrl: _doc, ...rest } = courier;
  return {
    ...rest,
    hasIdDocument: Boolean(courier.idDocumentDataUrl || courier.idDocumentRef),
  };
}

export function appendAuditLog(
  db: PortalDatabase,
  entry: Omit<CourierAuditLogRecord, 'logId' | 'createdAt'>
): void {
  db.courier_audit_logs.unshift({
    logId: `log-${crypto.randomUUID().slice(0, 12)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  // Cap in-file audit trail to latest 2,000 entries
  if (db.courier_audit_logs.length > 2000) {
    db.courier_audit_logs = db.courier_audit_logs.slice(0, 2000);
  }
}

export function buildOrderId(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `PML-${y}${m}${d}-${rand}`;
}

export function buildDocumentCode(orderId: string): string {
  const cleanOrder = orderId.replace(/[^A-Z0-9-]/gi, '').toUpperCase().slice(0, 24);
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DOC-${cleanOrder}-${rand}`;
}

export function buildChecklistNumber(orderId: string): string {
  const cleanOrder = orderId.replace(/[^A-Z0-9-]/gi, '').toUpperCase().slice(0, 24);
  return `CHK-${cleanOrder}`;
}

export function getVerificationMessageForStatus(status: VerificationStatus): string | null {
  if (status === 'PENDING_VERIFICATION' || status === 'NEEDS_DOCUMENTS') {
    return 'Akun Anda masih menunggu verifikasi administrator PickupMe Laundry.';
  }
  if (status === 'SUSPENDED' || status === 'INACTIVE') {
    return 'Akses akun Anda sedang dinonaktifkan. Silakan hubungi administrator.';
  }
  if (status === 'REJECTED') {
    return 'Pengajuan akun kurir Anda tidak disetujui. Silakan hubungi administrator.';
  }
  return null;
}

export function isCourierVerifiedAndActive(courier: CourierRecord): boolean {
  return courier.verificationStatus === 'VERIFIED' && courier.active === true;
}

export function sanitizeVerificationView(record: ChecklistVerificationRecord) {
  return {
    documentCode: record.documentCode,
    checklistNumber: record.checklistNumber,
    status: record.status,
    handoverDate: record.handoverDate,
    confirmationStatus: record.confirmationStatus,
    authenticityHash: record.authenticityHash,
    updatedAt: record.updatedAt,
  };
}
