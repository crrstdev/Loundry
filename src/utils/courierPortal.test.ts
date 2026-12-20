import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  generateInviteCode,
  hashInviteCode,
  hashPassword,
  isValidId,
  normalizeInviteCode,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '../../server/security.ts';
import { generateChecklistPdf } from '../../server/pdfGenerator.ts';
import {
  buildChecklistNumber,
  buildDocumentCode,
  DEFAULT_CHECKLIST_CATEGORIES,
  loadDb,
  resetMemoryDbForTests,
  sanitizeVerificationView,
  saveDb,
} from '../../server/store.ts';

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('KurirAman#2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('KurirAman#2026', hash), true);
  assert.equal(verifyPassword('SalahPassword', hash), false);
  assert.equal(verifyPassword('KurirAman#2026', 'invalid-format'), false);
});

test('invite code generator produces PCL-CR-YYYY-XXXX and deterministic normalized HMAC hash', () => {
  const code = generateInviteCode();
  assert.match(code, /^PCL-CR-\d{4}-[A-Z0-9]{4}$/);
  assert.equal(normalizeInviteCode(`  ${code.toLowerCase()}  `), code);
  assert.equal(hashInviteCode(code), hashInviteCode(` ${code.toLowerCase()} `));
  assert.notEqual(hashInviteCode(code), code);
});

test('session token signing enforces token type and rejects tampered signatures', () => {
  const access = signSessionToken('cr-123', 'sid-1', 'COURIER', 'access');
  const refresh = signSessionToken('cr-123', 'sid-1', 'COURIER', 'refresh');
  assert.equal(verifySessionToken(access, 'access')?.sub, 'cr-123');
  assert.equal(verifySessionToken(access, 'refresh'), null);
  assert.equal(verifySessionToken(refresh, 'refresh')?.sid, 'sid-1');
  assert.equal(verifySessionToken(`${access}tampered`, 'access'), null);
});

test('isValidId blocks path traversal and oversized strings', () => {
  assert.equal(isValidId('PML-261219-AB12'), true);
  assert.equal(isValidId('../etc/passwd'), false);
  assert.equal(isValidId('a'.repeat(129)), false);
  assert.equal(isValidId(''), false);
});

test('public QR verification sanitizer strips any accidental PII keys', () => {
  const sanitized = sanitizeVerificationView({
    documentCode: 'DOC-PML-123',
    checklistNumber: 'CHK-PML-123',
    status: 'VALID',
    handoverDate: '2026-12-19T10:00:00.000Z',
    confirmationStatus: 'PICKUP_CONFIRMED',
    authenticityHash: 'abcdef1234567890abcdef',
    updatedAt: '2026-12-19T10:00:00.000Z',
  });
  const keys = Object.keys(sanitized);
  assert.deepEqual(keys.sort(), [
    'authenticityHash',
    'checklistNumber',
    'confirmationStatus',
    'documentCode',
    'handoverDate',
    'status',
    'updatedAt',
  ]);
});

test('default checklist has 8 garment categories and PDF generator emits valid A4 %PDF buffer', async () => {
  assert.equal(DEFAULT_CHECKLIST_CATEGORIES.length, 8);
  assert.ok(DEFAULT_CHECKLIST_CATEGORIES.includes('Kaos'));
  assert.ok(DEFAULT_CHECKLIST_CATEGORIES.includes('Bed Cover'));
  assert.ok(DEFAULT_CHECKLIST_CATEGORIES.includes('Lainnya'));

  const orderId = 'PML-261219-TEST';
  const docCode = buildDocumentCode(orderId);
  const res = await generateChecklistPdf({
    order: {
      orderId,
      customerName: 'Uji Pelanggan',
      customerWhatsapp: '6281234567890',
      customerAddress: 'Jl. Soekarno Hatta No. 10',
      district: 'Lowokwaru',
      subdistrict: 'Mojolangu',
      serviceName: 'Laundry Kiloan',
      pickupDate: '2026-12-19',
      pickupSlot: 'Pagi',
      estimatedTotal: 44500,
      notes: 'Tes PDF',
      assignedCourierId: 'cr-test',
      orderType: 'PICKUP',
      status: 'PICKUP_CONFIRMED',
      createdAt: '2026-12-19T08:00:00.000Z',
      updatedAt: '2026-12-19T08:30:00.000Z',
    },
    courier: {
      id: 'cr-test',
      fullName: 'Budi Kurir',
      whatsapp: '6281299961712',
      email: 'budi@pickupmelaundry.my.id',
      address: 'Lowokwaru, Malang Kota',
      vehicleType: 'Sepeda Motor',
      licensePlate: 'N 4321 ML',
      serviceArea: 'Lowokwaru',
      profilePhotoUrl: '',
      idDocumentRef: '',
      role: 'COURIER',
      verificationStatus: 'VERIFIED',
      verificationNotes: '',
      active: true,
      registrationCodeId: 'code-1',
      createdAt: '2026-12-19T07:00:00.000Z',
      updatedAt: '2026-12-19T07:00:00.000Z',
      hasIdDocument: false,
    },
    checklist: {
      checklistId: 'chk-test',
      checklistNumber: buildChecklistNumber(orderId),
      orderId,
      courierId: 'cr-test',
      documentCode: docCode,
      totalPieces: 7,
      hasBleedingRisk: true,
      separatedByRisk: true,
      hasPriorDamage: false,
      hasSpecialRequest: false,
      inspectionNotes: 'Kaos merah berisiko luntur dipisah.',
      status: 'PICKUP_CONFIRMED',
      revisionCount: 0,
      revisions: [],
      confirmedAt: '2026-12-19T08:30:00.000Z',
      createdAt: '2026-12-19T08:10:00.000Z',
      updatedAt: '2026-12-19T08:30:00.000Z',
    },
    items: [
      { itemId: 'i1', checklistId: 'chk-test', category: 'Kaos', quantity: 5, condition: 'Baik', notes: '', updatedAt: '2026-12-19T08:10:00.000Z' },
      { itemId: 'i2', checklistId: 'chk-test', category: 'Celana', quantity: 2, condition: 'Risiko Luntur', notes: 'Pisah', updatedAt: '2026-12-19T08:10:00.000Z' },
    ],
    approval: null,
    verifyUrl: `https://pickupmelaundry.my.id/verify-checklist/${docCode}`,
  });

  assert.equal(res.fileName, `PCL-CHECKLIST-${orderId}.pdf`);
  assert.equal(res.buffer.subarray(0, 4).toString('ascii'), '%PDF');
  assert.ok(res.fileHash.length === 64);
});

test('portal store persists atomically to isolated temp path with zero default mock orders', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pm-portal-'));
  const tmpDb = path.join(tmpDir, 'db.json');
  const prevEnv = process.env.PORTAL_DB_PATH;
  process.env.PORTAL_DB_PATH = tmpDb;
  resetMemoryDbForTests();

  try {
    const db = loadDb();
    assert.equal(db.orders.length, 0);
    assert.equal(db.couriers.length, 0);
    assert.equal(db.admins.length, 1);
    saveDb(db);
    assert.equal(fs.existsSync(tmpDb), true);
  } finally {
    process.env.PORTAL_DB_PATH = prevEnv;
    resetMemoryDbForTests();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
