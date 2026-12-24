import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { generateChecklistPdf } from './server/pdfGenerator.ts';
import {
  ACCESS_COOKIE_NAME,
  ADMIN_BOOTSTRAP_EMAIL,
  clearAuthCookies,
  createRateLimiter,
  csrfCheck,
  generateInviteCode,
  getAppBaseUrl,
  hashInviteCode,
  hashPassword,
  isValidEmail,
  isValidId,
  isValidImageDataUrl,
  normalizeWhatsApp,
  REFRESH_COOKIE_NAME,
  safePdfFileName,
  sanitizeText,
  setAuthCookies,
  sha256Hex,
  signSessionToken,
  verifyFirebaseIdToken,
  verifyPassword,
  verifySessionToken,
} from './server/security.ts';
import {
  appendAuditLog,
  buildChecklistNumber,
  buildDocumentCode,
  buildOrderId,
  DEFAULT_CHECKLIST_CATEGORIES,
  getVerificationMessageForStatus,
  isCourierVerifiedAndActive,
  loadDb,
  sanitizeVerificationView,
  saveDb,
  toPublicCourier,
  type AdminRecord,
  type ChecklistItemRecord,
  type CourierRecord,
  type OrderStatus,
  type PickupChecklistRecord,
} from './server/store.ts';
import {
  CANONICAL_ORIGIN,
  REDIRECT_ROUTES,
  hasNoindexBookingParams,
  isPrivateNoindexPath,
  normalizeCleanPath,
} from './src/config/seoConfig.ts';
import {
  generateBlogSitemapXml,
  generatePagesSitemapXml,
  generateRobotsTxt,
  generateSitemapIndexXml,
  injectSeoIntoHtml,
  resolveSeoForRequest,
} from './src/utils/seoSchemas.ts';

interface AuthContext {
  kind: 'courier' | 'admin';
  id: string;
  role: 'COURIER' | 'ADMIN' | 'SUPERADMIN';
  sid?: string;
  courier?: CourierRecord;
  admin?: AdminRecord;
}

declare global {
  namespace Express {
    interface Request {
      authCtx?: AuthContext;
    }
  }
}

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function resolveAdminFromBearer(req: Request): Promise<AdminRecord | null> {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const decoded = await verifyFirebaseIdToken(token);
  if (!decoded) return null;

  const db = loadDb();
  const existing = db.admins.find(
    (a) => a.active && (a.uid === decoded.uid || a.email.toLowerCase() === decoded.email)
  );
  if (existing) {
    if (existing.uid === 'admin-bootstrap' && decoded.email === ADMIN_BOOTSTRAP_EMAIL) {
      existing.uid = decoded.uid;
      existing.fullName = decoded.name || existing.fullName;
      existing.updatedAt = new Date().toISOString();
      saveDb(db);
    }
    return existing;
  }

  if (decoded.email === ADMIN_BOOTSTRAP_EMAIL) {
    const now = new Date().toISOString();
    const admin: AdminRecord = {
      uid: decoded.uid,
      email: decoded.email,
      fullName: decoded.name || 'Administrator PickupMe Laundry',
      role: 'SUPERADMIN',
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    db.admins.push(admin);
    saveDb(db);
    return admin;
  }
  return null;
}

function resolveCourierFromCookie(req: Request): { courier: CourierRecord; sid: string } | null {
  const token = req.cookies?.[ACCESS_COOKIE_NAME];
  if (typeof token !== 'string' || !token) return null;
  const payload = verifySessionToken(token, 'access');
  if (!payload || payload.role !== 'COURIER') return null;
  const db = loadDb();
  if (db.revokedSessions.includes(payload.sid)) return null;
  const courier = db.couriers.find((c) => c.id === payload.sub);
  if (!courier) return null;
  return { courier, sid: payload.sid };
}

function revokeAllCourierSessions(db: ReturnType<typeof loadDb>, courierId: string): void {
  const marker = `revoked-all:${courierId}:${Date.now()}`;
  db.revokedSessions.push(marker);
  // Keep direct courier-level revocation token active by checking active/status on every request
  if (db.revokedSessions.length > 5000) {
    db.revokedSessions = db.revokedSessions.slice(-2000);
  }
}

async function requireCourierAuth(
  req: Request,
  res: Response,
  next: NextFunction,
  requireVerifiedActive = true
): Promise<void> {
  const resolved = resolveCourierFromCookie(req);
  if (!resolved) {
    res.status(401).json({ error: 'Sesi Anda telah berakhir. Silakan login kembali.' });
    return;
  }
  if (requireVerifiedActive && !isCourierVerifiedAndActive(resolved.courier)) {
    const msg =
      getVerificationMessageForStatus(resolved.courier.verificationStatus) ||
      'Akses akun Anda sedang dinonaktifkan. Silakan hubungi administrator.';
    res.status(403).json({
      error: msg,
      verificationStatus: resolved.courier.verificationStatus,
      active: resolved.courier.active,
    });
    return;
  }
  req.authCtx = {
    kind: 'courier',
    id: resolved.courier.id,
    role: 'COURIER',
    sid: resolved.sid,
    courier: resolved.courier,
  };
  next();
}

async function requireCourierOrAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const admin = await resolveAdminFromBearer(req);
  if (admin) {
    req.authCtx = { kind: 'admin', id: admin.uid, role: admin.role, admin };
    next();
    return;
  }
  await requireCourierAuth(req, res, next, true);
}

async function requireAdminAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const admin = await resolveAdminFromBearer(req);
  if (!admin) {
    res.status(401).json({ error: 'Akses administrator diperlukan. Silakan masuk dengan akun Google admin.' });
    return;
  }
  req.authCtx = { kind: 'admin', id: admin.uid, role: admin.role, admin };
  next();
}

function buildDefaultChecklistItems(checklistId: string): ChecklistItemRecord[] {
  const now = new Date().toISOString();
  return DEFAULT_CHECKLIST_CATEGORIES.map((category, index) => ({
    itemId: `${checklistId}-item-${index + 1}`,
    checklistId,
    category,
    quantity: 0,
    condition: 'Baik',
    notes: '',
    updatedAt: now,
  }));
}

function computeTotalPieces(items: ChecklistItemRecord[]): number {
  return items.reduce((sum, item) => sum + (Number.isFinite(item.quantity) && item.quantity > 0 ? Math.floor(item.quantity) : 0), 0);
}

function syncVerificationRecord(
  db: ReturnType<typeof loadDb>,
  checklist: PickupChecklistRecord,
  orderId: string,
  fileHash?: string
): void {
  const now = new Date().toISOString();
  const baseHash = fileHash || sha256Hex(`${checklist.documentCode}:${orderId}:${checklist.status}:${checklist.totalPieces}:${checklist.confirmedAt}`);
  const existing = db.checklist_verifications.find((v) => v.documentCode === checklist.documentCode);
  const record = {
    documentCode: checklist.documentCode,
    checklistNumber: checklist.checklistNumber,
    status: 'VALID' as const,
    handoverDate: checklist.confirmedAt || checklist.updatedAt,
    confirmationStatus: checklist.status,
    authenticityHash: baseHash,
    updatedAt: now,
  };
  if (existing) {
    Object.assign(existing, record);
  } else {
    db.checklist_verifications.push(record);
  }
}

export function createApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers & canonical SEO redirects / robots headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');

    // Canonical host redirect (only when accessed on www.pickupmelaundry.my.id)
    const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase().split(':')[0];
    if (hostHeader === 'www.pickupmelaundry.my.id') {
      res.redirect(301, `${CANONICAL_ORIGIN}${req.originalUrl}`);
      return;
    }

    // 301 redirects for legacy/alias public URLs
    const cleanPath = normalizeCleanPath(req.path);
    const redirectTarget = REDIRECT_ROUTES[cleanPath];
    if (redirectTarget && req.method === 'GET') {
      const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      res.redirect(301, `${redirectTarget}${qs}`);
      return;
    }

    // Prevent indexing of private portals, API responses, and booking URLs with transaction params
    const queryStr = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    if (isPrivateNoindexPath(cleanPath) || hasNoindexBookingParams(cleanPath, queryStr)) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    next();
  });

  // Dynamic robots.txt and XML sitemaps
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateRobotsTxt());
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateSitemapIndexXml());
  });

  app.get('/sitemap-pages.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generatePagesSitemapXml());
  });

  app.get('/sitemap-blog.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(generateBlogSitemapXml());
  });

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));

  // CSRF check on mutating API calls
  app.use('/api', csrfCheck);

  const registerLimiter = createRateLimiter('courier-register', 8, 15 * 60 * 1000);
  const loginLimiter = createRateLimiter('courier-login', 12, 15 * 60 * 1000);
  const resetLimiter = createRateLimiter('courier-reset', 6, 15 * 60 * 1000);
  const verifyLimiter = createRateLimiter('verify-qr', 60, 60 * 1000);
  const bookingIntakeLimiter = createRateLimiter('booking-intake', 20, 15 * 60 * 1000);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'PickupMe Laundry Portal API' });
  });

  // Real customer booking intake into order queue (no PII exposed publicly)
  app.post('/api/orders/from-booking', bookingIntakeLimiter, (req, res) => {
    const customerName = sanitizeText(req.body?.customerName, 120);
    const customerWhatsapp = normalizeWhatsApp(sanitizeText(req.body?.customerWhatsapp, 24));
    const customerAddress = sanitizeText(req.body?.customerAddress, 300);
    const district = sanitizeText(req.body?.district, 80);
    const subdistrict = sanitizeText(req.body?.subdistrict, 80);
    const serviceName = sanitizeText(req.body?.serviceName, 120);
    const pickupDate = sanitizeText(req.body?.pickupDate, 40);
    const pickupSlot = sanitizeText(req.body?.pickupSlot, 80);
    const notes = sanitizeText(req.body?.notes, 400);
    const estimatedTotal = Number(req.body?.estimatedTotal || 0);

    if (!customerName || !customerWhatsapp || !customerAddress || !district || !serviceName) {
      res.status(400).json({ error: 'Data pesanan belum lengkap.' });
      return;
    }

    const db = loadDb();
    const now = new Date().toISOString();
    const orderId = buildOrderId();
    const order = {
      orderId,
      customerName,
      customerWhatsapp,
      customerAddress,
      district,
      subdistrict,
      serviceName,
      pickupDate,
      pickupSlot,
      estimatedTotal: Number.isFinite(estimatedTotal) && estimatedTotal >= 0 ? Math.round(estimatedTotal) : 0,
      notes,
      assignedCourierId: '',
      orderType: 'PICKUP' as const,
      status: 'PENDING_ASSIGNMENT' as OrderStatus,
      createdAt: now,
      updatedAt: now,
    };
    db.orders.unshift(order);
    appendAuditLog(db, {
      actorId: 'customer-booking',
      actorRole: 'SYSTEM',
      action: 'ORDER_CREATED_FROM_BOOKING',
      targetType: 'order',
      targetId: orderId,
      note: `${district} - ${serviceName}`,
    });
    saveDb(db);
    res.status(201).json({ orderId });
  });

  // ---------------------------------------------------------------------------
  // COURIER AUTHENTICATION & PROFILE
  // ---------------------------------------------------------------------------
  app.post('/api/courier/register', registerLimiter, (req, res) => {
    const fullName = sanitizeText(req.body?.fullName, 120);
    const whatsapp = normalizeWhatsApp(sanitizeText(req.body?.whatsapp, 24));
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';
    const address = sanitizeText(req.body?.address, 300);
    const vehicleType = sanitizeText(req.body?.vehicleType, 60);
    const licensePlate = sanitizeText(req.body?.licensePlate, 24).toUpperCase();
    const serviceArea = sanitizeText(req.body?.serviceArea, 120);
    const registrationCode = sanitizeText(req.body?.registrationCode, 40);
    const profilePhotoRaw = req.body?.profilePhotoDataUrl;
    const idDocRaw = req.body?.idDocumentDataUrl;
    const idDocName = sanitizeText(req.body?.idDocumentName, 120);

    if (
      fullName.length < 2 ||
      whatsapp.length < 10 ||
      !isValidEmail(email) ||
      password.length < 8 ||
      address.length < 5 ||
      !vehicleType ||
      !licensePlate ||
      !serviceArea ||
      !registrationCode
    ) {
      res.status(400).json({ error: 'Mohon lengkapi seluruh kolom wajib pendaftaran kurir (password minimal 8 karakter).' });
      return;
    }

    if (confirmPassword && password !== confirmPassword) {
      res.status(400).json({ error: 'Konfirmasi password tidak sesuai.' });
      return;
    }

    const db = loadDb();
    const codeHash = hashInviteCode(registrationCode);
    const codeEntry = db.courier_registration_codes.find((c) => c.codeHash === codeHash);
    if (!codeEntry) {
      res.status(400).json({ error: 'Kode registrasi kurir tidak valid.' });
      return;
    }
    if (codeEntry.revoked) {
      res.status(400).json({ error: 'Kode registrasi kurir telah dinonaktifkan administrator.' });
      return;
    }
    if (codeEntry.used) {
      res.status(400).json({ error: 'Kode registrasi kurir sudah pernah digunakan.' });
      return;
    }
    if (new Date(codeEntry.expiresAt).getTime() < Date.now()) {
      res.status(400).json({ error: 'Kode registrasi kurir telah kedaluwarsa.' });
      return;
    }

    const duplicate = db.couriers.find((c) => c.email === email || c.whatsapp === whatsapp);
    if (duplicate) {
      res.status(409).json({ error: 'Email atau nomor WhatsApp sudah terdaftar sebagai akun kurir.' });
      return;
    }

    const profilePhotoUrl = isValidImageDataUrl(profilePhotoRaw, 350_000) ? profilePhotoRaw : '';
    const idDocumentDataUrl = isValidImageDataUrl(idDocRaw, 450_000) ? idDocRaw : undefined;
    const now = new Date().toISOString();
    const courierId = `cr-${crypto.randomUUID().slice(0, 12)}`;

    const courier: CourierRecord = {
      id: courierId,
      fullName,
      whatsapp,
      email,
      passwordHash: hashPassword(password),
      address,
      vehicleType,
      licensePlate,
      serviceArea,
      profilePhotoUrl,
      idDocumentRef: idDocumentDataUrl ? idDocName || `id-${courierId}` : '',
      idDocumentDataUrl,
      role: 'COURIER',
      verificationStatus: 'PENDING_VERIFICATION',
      verificationNotes: 'Pendaftaran baru menunggu peninjauan administrator.',
      active: false,
      registrationCodeId: codeEntry.id,
      createdAt: now,
      updatedAt: now,
    };

    // Single-use invite code consumed immediately
    codeEntry.used = true;
    codeEntry.usedBy = courierId;
    codeEntry.usedAt = now;
    codeEntry.updatedAt = now;

    db.couriers.unshift(courier);
    appendAuditLog(db, {
      actorId: courierId,
      actorRole: 'COURIER',
      action: 'COURIER_REGISTERED',
      targetType: 'courier',
      targetId: courierId,
      note: `Kode undangan ${codeEntry.codeHint} digunakan`,
    });
    saveDb(db);

    res.status(201).json({
      message: 'Akun Anda masih menunggu verifikasi administrator PickupMe Laundry.',
      courier: toPublicCourier(courier),
    });
  });

  app.post('/api/courier/login', loginLimiter, (req, res) => {
    const identifier = sanitizeText(req.body?.identifier || req.body?.email, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!identifier || !password) {
      res.status(400).json({ error: 'Masukkan email atau nomor WhatsApp serta password.' });
      return;
    }

    const db = loadDb();
    const lower = identifier.toLowerCase();
    const normalizedWa = normalizeWhatsApp(identifier);
    const courier = db.couriers.find(
      (c) => c.email === lower || (normalizedWa.length >= 9 && c.whatsapp === normalizedWa)
    );

    if (!courier || !verifyPassword(password, courier.passwordHash)) {
      res.status(401).json({ error: 'Email/WhatsApp atau password salah.' });
      return;
    }

    const blockedMsg = getVerificationMessageForStatus(courier.verificationStatus);
    if (blockedMsg || !courier.active) {
      const msg = blockedMsg || 'Akses akun Anda sedang dinonaktifkan. Silakan hubungi administrator.';
      res.status(403).json({
        error: msg,
        verificationStatus: courier.verificationStatus,
        active: courier.active,
        courier: {
          fullName: courier.fullName,
          email: courier.email,
          verificationStatus: courier.verificationStatus,
          verificationNotes: courier.verificationNotes,
        },
      });
      return;
    }

    const sid = crypto.randomUUID();
    const accessToken = signSessionToken(courier.id, sid, 'COURIER', 'access');
    const refreshToken = signSessionToken(courier.id, sid, 'COURIER', 'refresh');
    setAuthCookies(req, res, accessToken, refreshToken);

    appendAuditLog(db, {
      actorId: courier.id,
      actorRole: 'COURIER',
      action: 'COURIER_LOGIN',
      targetType: 'courier',
      targetId: courier.id,
      note: 'Login berhasil',
    });
    saveDb(db);

    res.json({
      courier: toPublicCourier(courier),
    });
  });

  app.post('/api/courier/refresh', (req, res) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (typeof refreshToken !== 'string' || !refreshToken) {
      res.status(401).json({ error: 'Sesi tidak ditemukan.' });
      return;
    }
    const payload = verifySessionToken(refreshToken, 'refresh');
    if (!payload || payload.role !== 'COURIER') {
      clearAuthCookies(req, res);
      res.status(401).json({ error: 'Sesi telah kedaluwarsa.' });
      return;
    }
    const db = loadDb();
    if (db.revokedSessions.includes(payload.sid)) {
      clearAuthCookies(req, res);
      res.status(401).json({ error: 'Sesi telah dicabut.' });
      return;
    }
    const courier = db.couriers.find((c) => c.id === payload.sub);
    if (!courier || !isCourierVerifiedAndActive(courier)) {
      clearAuthCookies(req, res);
      res.status(403).json({
        error: 'Akses akun Anda sedang dinonaktifkan. Silakan hubungi administrator.',
      });
      return;
    }
    const newAccess = signSessionToken(courier.id, payload.sid, 'COURIER', 'access');
    const newRefresh = signSessionToken(courier.id, payload.sid, 'COURIER', 'refresh');
    setAuthCookies(req, res, newAccess, newRefresh);
    res.json({ ok: true, courier: toPublicCourier(courier) });
  });

  app.post('/api/courier/logout', (req, res) => {
    const accessToken = req.cookies?.[ACCESS_COOKIE_NAME];
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    const db = loadDb();
    const acc = typeof accessToken === 'string' ? verifySessionToken(accessToken, 'access') : null;
    const ref = typeof refreshToken === 'string' ? verifySessionToken(refreshToken, 'refresh') : null;
    const sid = acc?.sid || ref?.sid;
    if (sid && !db.revokedSessions.includes(sid)) {
      db.revokedSessions.push(sid);
      saveDb(db);
    }
    clearAuthCookies(req, res);
    res.json({ ok: true });
  });

  app.post('/api/courier/forgot-password', resetLimiter, (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Masukkan alamat email yang valid.' });
      return;
    }
    const db = loadDb();
    const courier = db.couriers.find((c) => c.email === email);
    if (courier) {
      const token = crypto.randomBytes(24).toString('hex');
      const now = new Date();
      db.password_resets.push({
        id: `rst-${crypto.randomUUID().slice(0, 12)}`,
        courierId: courier.id,
        tokenHash: sha256Hex(token),
        expiresAt: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
        used: false,
        createdAt: now.toISOString(),
      });
      appendAuditLog(db, {
        actorId: courier.id,
        actorRole: 'COURIER',
        action: 'PASSWORD_RESET_REQUESTED',
        targetType: 'courier',
        targetId: courier.id,
        note: 'Permintaan reset password diterima',
      });
      saveDb(db);
    }
    // Always return neutral confirmation to prevent account enumeration
    res.json({
      message:
        'Jika email terdaftar, administrator PickupMe Laundry akan membantu mengirimkan tautan reset password melalui WhatsApp resmi (081299961712).',
    });
  });

  app.post('/api/courier/reset-password', resetLimiter, (req, res) => {
    const token = sanitizeText(req.body?.token, 128);
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!token || newPassword.length < 8) {
      res.status(400).json({ error: 'Token reset dan password baru (minimal 8 karakter) wajib diisi.' });
      return;
    }
    const db = loadDb();
    const tokenHash = sha256Hex(token);
    const entry = db.password_resets.find((r) => r.tokenHash === tokenHash && !r.used);
    if (!entry || new Date(entry.expiresAt).getTime() < Date.now()) {
      res.status(400).json({ error: 'Token reset tidak valid atau sudah kedaluwarsa.' });
      return;
    }
    const courier = db.couriers.find((c) => c.id === entry.courierId);
    if (!courier) {
      res.status(404).json({ error: 'Akun kurir tidak ditemukan.' });
      return;
    }
    courier.passwordHash = hashPassword(newPassword);
    courier.updatedAt = new Date().toISOString();
    entry.used = true;
    revokeAllCourierSessions(db, courier.id);
    appendAuditLog(db, {
      actorId: courier.id,
      actorRole: 'COURIER',
      action: 'PASSWORD_RESET_COMPLETED',
      targetType: 'courier',
      targetId: courier.id,
      note: 'Password berhasil diperbarui',
    });
    saveDb(db);
    res.json({ message: 'Password berhasil diperbarui. Silakan login kembali.' });
  });

  app.get('/api/courier/profile', (req, res, next) => requireCourierAuth(req, res, next, false), (req, res) => {
    const courier = req.authCtx!.courier!;
    res.json({ courier: toPublicCourier(courier) });
  });

  app.put('/api/courier/profile', (req, res, next) => requireCourierAuth(req, res, next, true), (req, res) => {
    const db = loadDb();
    const courier = db.couriers.find((c) => c.id === req.authCtx!.id);
    if (!courier) {
      res.status(404).json({ error: 'Profil kurir tidak ditemukan.' });
      return;
    }
    const vehicleType = sanitizeText(req.body?.vehicleType, 60);
    const licensePlate = sanitizeText(req.body?.licensePlate, 24).toUpperCase();
    const address = sanitizeText(req.body?.address, 300);
    if (vehicleType) courier.vehicleType = vehicleType;
    if (licensePlate) courier.licensePlate = licensePlate;
    if (address.length >= 5) courier.address = address;
    if (req.body?.profilePhotoDataUrl && isValidImageDataUrl(req.body.profilePhotoDataUrl, 350_000)) {
      courier.profilePhotoUrl = req.body.profilePhotoDataUrl;
    }
    courier.updatedAt = new Date().toISOString();
    saveDb(db);
    res.json({ courier: toPublicCourier(courier) });
  });

  // ---------------------------------------------------------------------------
  // COURIER DASHBOARD & ORDERS
  // ---------------------------------------------------------------------------
  app.get('/api/courier/dashboard', (req, res, next) => requireCourierAuth(req, res, next, true), (req, res) => {
    const db = loadDb();
    const courierId = req.authCtx!.id;
    const myOrders = db.orders.filter((o) => o.assignedCourierId === courierId);
    const today = new Date().toISOString().slice(0, 10);

    const assignedPickupsToday = myOrders.filter(
      (o) => o.orderType === 'PICKUP' && (o.pickupDate === today || ['ASSIGNED', 'PICKUP_IN_PROGRESS'].includes(o.status))
    ).length;
    const waitingChecklists = myOrders.filter((o) => {
      if (!['ASSIGNED', 'PICKUP_IN_PROGRESS'].includes(o.status)) return false;
      const cl = db.pickup_checklists.find((c) => c.orderId === o.orderId);
      return !cl || cl.status !== 'PICKUP_CONFIRMED';
    }).length;
    const pickupsConfirmed = db.pickup_checklists.filter(
      (c) => c.courierId === courierId && c.status === 'PICKUP_CONFIRMED'
    ).length;
    const ordersToDeliver = myOrders.filter((o) => o.status === 'OUT_FOR_DELIVERY').length;
    const completedOrders = myOrders.filter((o) => o.status === 'COMPLETED').length;

    res.json({
      stats: {
        assignedPickupsToday,
        waitingChecklists,
        pickupsConfirmed,
        ordersToDeliver,
        completedOrders,
      },
      orders: myOrders.slice(0, 20),
    });
  });

  app.get('/api/courier/orders', (req, res, next) => requireCourierAuth(req, res, next, true), (req, res) => {
    const db = loadDb();
    const courierId = req.authCtx!.id;
    const filter = sanitizeText(req.query.filter, 32) || 'all';
    let orders = db.orders.filter((o) => o.assignedCourierId === courierId);

    if (filter === 'pickup') {
      orders = orders.filter((o) => ['ASSIGNED', 'PICKUP_IN_PROGRESS', 'PICKUP_CONFIRMED'].includes(o.status));
    } else if (filter === 'delivery') {
      orders = orders.filter((o) => o.status === 'OUT_FOR_DELIVERY');
    } else if (filter === 'history') {
      orders = orders.filter((o) => ['COMPLETED', 'CANCELLED'].includes(o.status));
    }

    const enriched = orders.map((order) => {
      const checklist = db.pickup_checklists.find((c) => c.orderId === order.orderId);
      return {
        ...order,
        checklist: checklist
          ? {
              checklistId: checklist.checklistId,
              checklistNumber: checklist.checklistNumber,
              documentCode: checklist.documentCode,
              status: checklist.status,
              totalPieces: checklist.totalPieces,
            }
          : null,
      };
    });

    res.json({ orders: enriched });
  });

  // ---------------------------------------------------------------------------
  // COURIER CHECKLISTS, APPROVAL & PDF
  // ---------------------------------------------------------------------------
  app.post('/api/courier/checklists', (req, res, next) => requireCourierOrAdmin(req, res, next), (req, res) => {
    const orderId = sanitizeText(req.body?.orderId, 64);
    if (!isValidId(orderId)) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }

    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    if (!order) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }

    if (req.authCtx!.kind === 'courier' && order.assignedCourierId !== req.authCtx!.id) {
      res.status(403).json({ error: 'Pesanan ini tidak ditugaskan kepada Anda.' });
      return;
    }

    const existing = db.pickup_checklists.find((c) => c.orderId === orderId);
    if (existing) {
      const items = db.pickup_checklist_items.filter((i) => i.checklistId === existing.checklistId);
      const approval = db.checklist_approvals.find((a) => a.checklistId === existing.checklistId) || null;
      res.json({ checklist: existing, items, order, approval });
      return;
    }

    const now = new Date().toISOString();
    const checklistId = `chk-${crypto.randomUUID().slice(0, 12)}`;
    const documentCode = buildDocumentCode(orderId);
    const checklist: PickupChecklistRecord = {
      checklistId,
      checklistNumber: buildChecklistNumber(orderId),
      orderId,
      courierId: order.assignedCourierId || req.authCtx!.id,
      documentCode,
      totalPieces: 0,
      hasBleedingRisk: false,
      separatedByRisk: false,
      hasPriorDamage: false,
      hasSpecialRequest: false,
      inspectionNotes: '',
      status: 'DRAFT',
      revisionCount: 0,
      revisions: [],
      confirmedAt: '',
      createdAt: now,
      updatedAt: now,
    };
    const items = buildDefaultChecklistItems(checklistId);
    db.pickup_checklists.unshift(checklist);
    db.pickup_checklist_items.push(...items);

    if (order.status === 'ASSIGNED') {
      order.status = 'PICKUP_IN_PROGRESS';
      order.updatedAt = now;
    }

    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'CHECKLIST_CREATED',
      targetType: 'checklist',
      targetId: checklistId,
      note: `Order ${orderId}`,
    });
    saveDb(db);

    res.status(201).json({ checklist, items, order, approval: null });
  });

  app.get('/api/courier/checklists/:orderId', (req, res, next) => requireCourierOrAdmin(req, res, next), (req, res) => {
    const orderId = sanitizeText(req.params.orderId, 64);
    if (!isValidId(orderId)) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }
    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    if (!order) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }
    if (req.authCtx!.kind === 'courier' && order.assignedCourierId !== req.authCtx!.id) {
      res.status(403).json({ error: 'Anda tidak memiliki akses ke checklist pesanan ini.' });
      return;
    }

    let checklist = db.pickup_checklists.find((c) => c.orderId === orderId);
    if (!checklist) {
      res.json({ checklist: null, items: [], order, approval: null, document: null });
      return;
    }
    const items = db.pickup_checklist_items.filter((i) => i.checklistId === checklist!.checklistId);
    const approval = db.checklist_approvals.find((a) => a.checklistId === checklist!.checklistId) || null;
    const document = db.checklist_documents.find((d) => d.checklistId === checklist!.checklistId) || null;
    res.json({ checklist, items, order, approval, document });
  });

  app.put('/api/courier/checklists/:orderId', (req, res, next) => requireCourierOrAdmin(req, res, next), (req, res) => {
    const orderId = sanitizeText(req.params.orderId, 64);
    if (!isValidId(orderId)) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }
    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    const checklist = db.pickup_checklists.find((c) => c.orderId === orderId);
    if (!order || !checklist) {
      res.status(404).json({ error: 'Checklist tidak ditemukan.' });
      return;
    }
    if (req.authCtx!.kind === 'courier' && order.assignedCourierId !== req.authCtx!.id) {
      res.status(403).json({ error: 'Anda tidak memiliki akses untuk mengubah checklist ini.' });
      return;
    }

    const revisionReason = sanitizeText(req.body?.revisionReason, 300);
    if (checklist.status === 'PICKUP_CONFIRMED' && revisionReason.length < 4) {
      res.status(400).json({
        error: 'Checklist sudah dikonfirmasi. Masukkan alasan koreksi (minimal 4 karakter) agar tercatat di log revisi.',
      });
      return;
    }

    const rawItems = Array.isArray(req.body?.items) ? req.body.items : null;
    const now = new Date().toISOString();
    const previousTotal = checklist.totalPieces;

    if (rawItems) {
      const normalized: ChecklistItemRecord[] = rawItems.slice(0, 60).map((raw: Record<string, unknown>, idx: number) => {
        const category = sanitizeText(raw.category, 80) || 'Lainnya';
        const qtyRaw = Number(raw.quantity ?? 0);
        const quantity = Number.isFinite(qtyRaw) && qtyRaw >= 0 ? Math.min(5000, Math.floor(qtyRaw)) : 0;
        const condition = sanitizeText(raw.condition, 160) || 'Baik';
        const notes = sanitizeText(raw.notes, 300);
        const photoDataUrl = isValidImageDataUrl(raw.photoDataUrl, 250_000) ? raw.photoDataUrl : undefined;
        const photoRef = sanitizeText(raw.photoRef, 120) || (photoDataUrl ? `foto-${idx + 1}.jpg` : undefined);
        const itemId =
          typeof raw.itemId === 'string' && isValidId(raw.itemId)
            ? raw.itemId
            : `${checklist.checklistId}-item-${idx + 1}-${crypto.randomBytes(2).toString('hex')}`;
        return {
          itemId,
          checklistId: checklist.checklistId,
          category,
          quantity,
          condition,
          notes,
          photoDataUrl,
          photoRef,
          updatedAt: now,
        };
      });

      // Replace items for this checklist
      db.pickup_checklist_items = db.pickup_checklist_items.filter(
        (i) => i.checklistId !== checklist.checklistId
      );
      db.pickup_checklist_items.push(...normalized);
      checklist.totalPieces = computeTotalPieces(normalized);
    }

    if (typeof req.body?.hasBleedingRisk === 'boolean') checklist.hasBleedingRisk = req.body.hasBleedingRisk;
    if (typeof req.body?.separatedByRisk === 'boolean') checklist.separatedByRisk = req.body.separatedByRisk;
    if (typeof req.body?.hasPriorDamage === 'boolean') checklist.hasPriorDamage = req.body.hasPriorDamage;
    if (typeof req.body?.hasSpecialRequest === 'boolean') checklist.hasSpecialRequest = req.body.hasSpecialRequest;
    if (typeof req.body?.inspectionNotes === 'string') {
      checklist.inspectionNotes = sanitizeText(req.body.inspectionNotes, 1000);
    }

    if (checklist.status === 'PICKUP_CONFIRMED' || revisionReason) {
      checklist.revisionCount += 1;
      checklist.revisions.push({
        revisionNumber: checklist.revisionCount,
        actorId: req.authCtx!.id,
        actorRole: req.authCtx!.role,
        reason: revisionReason || 'Perubahan data checklist',
        previousTotal,
        newTotal: checklist.totalPieces,
        changedAt: now,
      });
    }

    checklist.updatedAt = now;
    syncVerificationRecord(db, checklist, order.orderId);
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: revisionReason ? 'CHECKLIST_REVISED' : 'CHECKLIST_UPDATED',
      targetType: 'checklist',
      targetId: checklist.checklistId,
      note: revisionReason || `Total ${checklist.totalPieces} pcs`,
    });
    saveDb(db);

    const items = db.pickup_checklist_items.filter((i) => i.checklistId === checklist.checklistId);
    res.json({ checklist, items });
  });

  app.post('/api/courier/checklists/:orderId/confirm', (req, res, next) => requireCourierOrAdmin(req, res, next), (req, res) => {
    const orderId = sanitizeText(req.params.orderId, 64);
    if (!isValidId(orderId)) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }
    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    const checklist = db.pickup_checklists.find((c) => c.orderId === orderId);
    if (!order || !checklist) {
      res.status(404).json({ error: 'Checklist tidak ditemukan.' });
      return;
    }
    if (req.authCtx!.kind === 'courier' && order.assignedCourierId !== req.authCtx!.id) {
      res.status(403).json({ error: 'Anda tidak memiliki akses ke pesanan ini.' });
      return;
    }
    if (checklist.totalPieces <= 0) {
      res.status(400).json({ error: 'Masukkan minimal 1 jumlah barang sebelum mengajukan konfirmasi.' });
      return;
    }

    checklist.status = checklist.status === 'PICKUP_CONFIRMED' ? 'PICKUP_CONFIRMED' : 'SUBMITTED';
    checklist.updatedAt = new Date().toISOString();
    syncVerificationRecord(db, checklist, order.orderId);
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'CHECKLIST_SUBMITTED',
      targetType: 'checklist',
      targetId: checklist.checklistId,
      note: `Siap dikonfirmasi pelanggan (${checklist.totalPieces} pcs)`,
    });
    saveDb(db);

    res.json({ checklist });
  });

  app.post('/api/courier/checklists/:orderId/approval', (req, res, next) => requireCourierOrAdmin(req, res, next), async (req, res) => {
    const orderId = sanitizeText(req.params.orderId, 64);
    const approverName = sanitizeText(req.body?.approverName, 120);
    const signatureDataUrl = req.body?.signatureDataUrl;

    if (!isValidId(orderId)) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }
    if (approverName.length < 2) {
      res.status(400).json({ error: 'Nama pelanggan yang menyetujui wajib diisi.' });
      return;
    }
    if (!isValidImageDataUrl(signatureDataUrl, 300_000)) {
      res.status(400).json({ error: 'Tanda tangan digital pelanggan pada layar wajib dibubuhkan.' });
      return;
    }

    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    const checklist = db.pickup_checklists.find((c) => c.orderId === orderId);
    if (!order || !checklist) {
      res.status(404).json({ error: 'Checklist tidak ditemukan.' });
      return;
    }
    if (req.authCtx!.kind === 'courier' && order.assignedCourierId !== req.authCtx!.id) {
      res.status(403).json({ error: 'Anda tidak memiliki akses ke pesanan ini.' });
      return;
    }
    if (checklist.totalPieces <= 0) {
      res.status(400).json({ error: 'Jumlah barang harus lebih dari 0 pcs sebelum persetujuan pelanggan.' });
      return;
    }

    const now = new Date().toISOString();
    const ipRaw =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';
    const approval = {
      approvalId: `apr-${crypto.randomUUID().slice(0, 12)}`,
      checklistId: checklist.checklistId,
      orderId: order.orderId,
      courierId: checklist.courierId,
      approverName,
      signatureDataUrl,
      signatureHash: sha256Hex(signatureDataUrl),
      ipHash: sha256Hex(ipRaw).slice(0, 24),
      userAgent: sanitizeText(req.headers['user-agent'], 180),
      approvedAt: now,
      createdAt: now,
    };

    db.checklist_approvals = db.checklist_approvals.filter((a) => a.checklistId !== checklist.checklistId);
    db.checklist_approvals.push(approval);

    checklist.status = 'PICKUP_CONFIRMED';
    checklist.confirmedAt = now;
    checklist.updatedAt = now;
    order.status = 'PICKUP_CONFIRMED';
    order.updatedAt = now;

    // Generate PDF hash metadata and non-PII QR verification entry
    const courierRec = db.couriers.find((c) => c.id === checklist.courierId);
    const items = db.pickup_checklist_items.filter((i) => i.checklistId === checklist.checklistId);
    let fileHash = sha256Hex(`${checklist.documentCode}:${order.orderId}:${approval.signatureHash}:${now}`);
    if (courierRec) {
      try {
        const verifyUrl = `${getAppBaseUrl(req)}/verify-checklist/${checklist.documentCode}`;
        const pdfRes = await generateChecklistPdf({
          order,
          courier: toPublicCourier(courierRec),
          checklist,
          items,
          approval,
          verifyUrl,
        });
        fileHash = pdfRes.fileHash;
      } catch {
        // Fallback hash already computed
      }
    }

    const docRecord = {
      documentCode: checklist.documentCode,
      checklistId: checklist.checklistId,
      orderId: order.orderId,
      courierId: checklist.courierId,
      fileName: safePdfFileName(order.orderId),
      fileHash,
      generatedAt: now,
      createdAt: now,
    };
    db.checklist_documents = db.checklist_documents.filter((d) => d.checklistId !== checklist.checklistId);
    db.checklist_documents.push(docRecord);

    syncVerificationRecord(db, checklist, order.orderId, fileHash);
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'PICKUP_CONFIRMED',
      targetType: 'checklist',
      targetId: checklist.checklistId,
      note: `Disetujui digital oleh ${approverName} (${checklist.totalPieces} pcs)`,
    });
    saveDb(db);

    res.json({ checklist, approval, document: docRecord, order });
  });

  app.get('/api/courier/checklists/:orderId/pdf', (req, res, next) => requireCourierOrAdmin(req, res, next), async (req, res) => {
    const orderId = sanitizeText(req.params.orderId, 64);
    if (!isValidId(orderId)) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }
    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    const checklist = db.pickup_checklists.find((c) => c.orderId === orderId);
    if (!order || !checklist) {
      res.status(404).json({ error: 'Checklist atau pesanan tidak ditemukan.' });
      return;
    }
    if (req.authCtx!.kind === 'courier' && order.assignedCourierId !== req.authCtx!.id) {
      res.status(403).json({ error: 'Anda tidak memiliki akses ke dokumen PDF ini.' });
      return;
    }

    const courierRec = db.couriers.find((c) => c.id === checklist.courierId);
    const publicCourier = courierRec
      ? toPublicCourier(courierRec)
      : {
          id: checklist.courierId,
          fullName: 'Kurir PickupMe Laundry',
          whatsapp: '6281299961712',
          email: '-',
          address: 'Malang Kota',
          vehicleType: 'Motor',
          licensePlate: '-',
          serviceArea: 'Malang Kota',
          profilePhotoUrl: '',
          idDocumentRef: '',
          role: 'COURIER' as const,
          verificationStatus: 'VERIFIED' as const,
          verificationNotes: '',
          active: true,
          registrationCodeId: '',
          createdAt: checklist.createdAt,
          updatedAt: checklist.updatedAt,
          hasIdDocument: false,
        };

    const items = db.pickup_checklist_items.filter((i) => i.checklistId === checklist.checklistId);
    const approval = db.checklist_approvals.find((a) => a.checklistId === checklist.checklistId) || null;
    const verifyUrl = `${getAppBaseUrl(req)}/verify-checklist/${checklist.documentCode}`;

    try {
      const pdfResult = await generateChecklistPdf({
        order,
        courier: publicCourier,
        checklist,
        items,
        approval,
        verifyUrl,
      });

      const disposition = req.query.view === '1' ? 'inline' : 'attachment';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${disposition}; filename="${pdfResult.fileName}"`);
      res.setHeader('X-Document-Hash', pdfResult.fileHash);
      res.setHeader('Cache-Control', 'no-store');
      res.send(pdfResult.buffer);
    } catch {
      res.status(500).json({ error: 'Gagal membuat dokumen PDF checklist.' });
    }
  });

  // ---------------------------------------------------------------------------
  // PUBLIC NON-PII QR VERIFICATION
  // ---------------------------------------------------------------------------
  app.get('/api/verify-checklist/:documentCode', verifyLimiter, (req, res) => {
    const documentCode = sanitizeText(req.params.documentCode, 64);
    if (!isValidId(documentCode)) {
      res.status(400).json({ valid: false, error: 'Kode dokumen tidak valid.' });
      return;
    }
    const db = loadDb();
    const record = db.checklist_verifications.find((v) => v.documentCode === documentCode);
    if (!record) {
      res.status(404).json({
        valid: false,
        error: 'Dokumen checklist tidak ditemukan atau belum terdaftar.',
      });
      return;
    }
    res.json({
      valid: record.status === 'VALID',
      verification: sanitizeVerificationView(record),
    });
  });

  // ---------------------------------------------------------------------------
  // ADMIN COURIER MANAGEMENT API (Google Sign-In Firebase ID Token required)
  // ---------------------------------------------------------------------------
  app.get('/api/admin/me', requireAdminAuth, (req, res) => {
    res.json({ admin: req.authCtx!.admin });
  });

  app.get('/api/admin/overview', requireAdminAuth, (_req, res) => {
    const db = loadDb();
    res.json({
      stats: {
        totalCouriers: db.couriers.length,
        pendingCouriers: db.couriers.filter((c) => c.verificationStatus === 'PENDING_VERIFICATION' || c.verificationStatus === 'NEEDS_DOCUMENTS').length,
        verifiedCouriers: db.couriers.filter((c) => c.verificationStatus === 'VERIFIED' && c.active).length,
        totalOrders: db.orders.length,
        confirmedChecklists: db.pickup_checklists.filter((c) => c.status === 'PICKUP_CONFIRMED').length,
        activeInviteCodes: db.courier_registration_codes.filter(
          (c) => !c.used && !c.revoked && new Date(c.expiresAt).getTime() >= Date.now()
        ).length,
      },
    });
  });

  app.get('/api/admin/couriers', requireAdminAuth, (_req, res) => {
    const db = loadDb();
    res.json({
      couriers: db.couriers.map((c) => toPublicCourier(c)),
    });
  });

  const handleCourierStatusChange = (
    actionName: string,
    nextStatus: CourierRecord['verificationStatus'],
    nextActive: boolean,
    revokeSessions: boolean
  ) => {
    return (req: Request, res: Response) => {
      const courierId = sanitizeText(req.params.id, 128);
      if (!isValidId(courierId)) {
        res.status(400).json({ error: 'ID kurir tidak valid.' });
        return;
      }
      const db = loadDb();
      const courier = db.couriers.find((c) => c.id === courierId);
      if (!courier) {
        res.status(404).json({ error: 'Kurir tidak ditemukan.' });
        return;
      }
      const note = sanitizeText(req.body?.note, 400);
      courier.verificationStatus = nextStatus;
      courier.active = nextActive;
      if (note) courier.verificationNotes = note;
      courier.updatedAt = new Date().toISOString();
      if (revokeSessions) {
        revokeAllCourierSessions(db, courier.id);
      }
      appendAuditLog(db, {
        actorId: req.authCtx!.id,
        actorRole: req.authCtx!.role,
        action: actionName,
        targetType: 'courier',
        targetId: courier.id,
        note: note || `Status menjadi ${nextStatus}`,
      });
      saveDb(db);
      res.json({ courier: toPublicCourier(courier) });
    };
  };

  app.post('/api/admin/couriers/:id/approve', requireAdminAuth, handleCourierStatusChange('COURIER_APPROVED', 'VERIFIED', true, false));
  app.post('/api/admin/couriers/:id/reject', requireAdminAuth, handleCourierStatusChange('COURIER_REJECTED', 'REJECTED', false, true));
  app.post('/api/admin/couriers/:id/request-documents', requireAdminAuth, handleCourierStatusChange('COURIER_NEEDS_DOCUMENTS', 'NEEDS_DOCUMENTS', false, true));
  app.post('/api/admin/couriers/:id/suspend', requireAdminAuth, handleCourierStatusChange('COURIER_SUSPENDED', 'SUSPENDED', false, true));
  app.post('/api/admin/couriers/:id/activate', requireAdminAuth, handleCourierStatusChange('COURIER_ACTIVATED', 'VERIFIED', true, false));
  app.post('/api/admin/couriers/:id/deactivate', requireAdminAuth, handleCourierStatusChange('COURIER_DEACTIVATED', 'INACTIVE', false, true));

  app.get('/api/admin/courier-codes', requireAdminAuth, (_req, res) => {
    const db = loadDb();
    res.json({
      codes: db.courier_registration_codes.map((c) => ({
        id: c.id,
        codeHint: c.codeHint,
        label: c.label,
        expiresAt: c.expiresAt,
        used: c.used,
        usedBy: c.usedBy,
        usedAt: c.usedAt,
        revoked: c.revoked,
        createdAt: c.createdAt,
      })),
    });
  });

  app.post('/api/admin/courier-codes', requireAdminAuth, (req, res) => {
    const expiresDaysRaw = Number(req.body?.expiresInDays ?? 7);
    const expiresInDays = Number.isFinite(expiresDaysRaw) ? Math.min(365, Math.max(1, Math.floor(expiresDaysRaw))) : 7;
    const label = sanitizeText(req.body?.label, 100);

    const db = loadDb();
    let plainCode = generateInviteCode();
    let attempts = 0;
    while (db.courier_registration_codes.some((c) => c.codeHash === hashInviteCode(plainCode)) && attempts < 10) {
      plainCode = generateInviteCode();
      attempts += 1;
    }

    const now = new Date();
    const id = `code-${crypto.randomUUID().slice(0, 12)}`;
    const record = {
      id,
      codeHash: hashInviteCode(plainCode),
      codeHint: `${plainCode.slice(0, 12)}****`,
      label: label || 'Undangan Kurir PickupMe',
      createdBy: req.authCtx!.id,
      expiresAt: new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000).toISOString(),
      used: false,
      usedBy: '',
      usedAt: '',
      revoked: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    db.courier_registration_codes.unshift(record);
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'INVITE_CODE_CREATED',
      targetType: 'registration_code',
      targetId: id,
      note: `Berlaku ${expiresInDays} hari`,
    });
    saveDb(db);

    res.status(201).json({
      plainCode,
      code: {
        id: record.id,
        codeHint: record.codeHint,
        label: record.label,
        expiresAt: record.expiresAt,
        used: record.used,
        revoked: record.revoked,
        createdAt: record.createdAt,
      },
    });
  });

  app.post('/api/admin/courier-codes/:id/revoke', requireAdminAuth, (req, res) => {
    const codeId = sanitizeText(req.params.id, 128);
    if (!isValidId(codeId)) {
      res.status(400).json({ error: 'ID kode tidak valid.' });
      return;
    }
    const db = loadDb();
    const code = db.courier_registration_codes.find((c) => c.id === codeId);
    if (!code) {
      res.status(404).json({ error: 'Kode tidak ditemukan.' });
      return;
    }
    code.revoked = true;
    code.updatedAt = new Date().toISOString();
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'INVITE_CODE_REVOKED',
      targetType: 'registration_code',
      targetId: code.id,
      note: code.codeHint,
    });
    saveDb(db);
    res.json({ ok: true });
  });

  app.get('/api/admin/orders', requireAdminAuth, (_req, res) => {
    const db = loadDb();
    const orders = db.orders.map((order) => {
      const checklist = db.pickup_checklists.find((c) => c.orderId === order.orderId);
      const courier = order.assignedCourierId
        ? db.couriers.find((c) => c.id === order.assignedCourierId)
        : undefined;
      return {
        ...order,
        courierName: courier ? courier.fullName : '',
        checklistStatus: checklist?.status || null,
        documentCode: checklist?.documentCode || null,
        totalPieces: checklist?.totalPieces ?? null,
      };
    });
    res.json({ orders });
  });

  app.post('/api/admin/orders', requireAdminAuth, (req, res) => {
    const customerName = sanitizeText(req.body?.customerName, 120);
    const customerWhatsapp = normalizeWhatsApp(sanitizeText(req.body?.customerWhatsapp, 24));
    const customerAddress = sanitizeText(req.body?.customerAddress, 300);
    const district = sanitizeText(req.body?.district, 80);
    const subdistrict = sanitizeText(req.body?.subdistrict, 80);
    const serviceName = sanitizeText(req.body?.serviceName, 120);
    const pickupDate = sanitizeText(req.body?.pickupDate, 40) || new Date().toISOString().slice(0, 10);
    const pickupSlot = sanitizeText(req.body?.pickupSlot, 80) || 'Pagi (08:00 - 11:00)';
    const notes = sanitizeText(req.body?.notes, 400);
    const estimatedTotal = Number(req.body?.estimatedTotal || 0);
    const assignedCourierId = sanitizeText(req.body?.assignedCourierId, 128);

    if (!customerName || !customerWhatsapp || !customerAddress || !district || !serviceName) {
      res.status(400).json({ error: 'Nama pelanggan, WhatsApp, alamat, kecamatan, dan layanan wajib diisi.' });
      return;
    }

    const db = loadDb();
    if (assignedCourierId) {
      const courier = db.couriers.find((c) => c.id === assignedCourierId && isCourierVerifiedAndActive(c));
      if (!courier) {
        res.status(400).json({ error: 'Kurir yang dipilih belum terverifikasi atau sedang tidak aktif.' });
        return;
      }
    }

    const now = new Date().toISOString();
    const orderId = buildOrderId();
    const order = {
      orderId,
      customerName,
      customerWhatsapp,
      customerAddress,
      district,
      subdistrict,
      serviceName,
      pickupDate,
      pickupSlot,
      estimatedTotal: Number.isFinite(estimatedTotal) && estimatedTotal >= 0 ? Math.round(estimatedTotal) : 0,
      notes,
      assignedCourierId,
      orderType: 'PICKUP' as const,
      status: (assignedCourierId ? 'ASSIGNED' : 'PENDING_ASSIGNMENT') as OrderStatus,
      createdAt: now,
      updatedAt: now,
    };
    db.orders.unshift(order);
    if (assignedCourierId) {
      db.courier_assignments.unshift({
        id: `asg-${crypto.randomUUID().slice(0, 12)}`,
        orderId,
        courierId: assignedCourierId,
        assignedBy: req.authCtx!.id,
        status: 'ASSIGNED',
        createdAt: now,
        updatedAt: now,
      });
    }
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'ORDER_CREATED',
      targetType: 'order',
      targetId: orderId,
      note: `${customerName} (${district})`,
    });
    saveDb(db);
    res.status(201).json({ order });
  });

  app.post('/api/admin/orders/:orderId/assign', requireAdminAuth, (req, res) => {
    const orderId = sanitizeText(req.params.orderId, 64);
    const courierId = sanitizeText(req.body?.courierId, 128);
    if (!isValidId(orderId) || !isValidId(courierId)) {
      res.status(400).json({ error: 'ID pesanan atau kurir tidak valid.' });
      return;
    }
    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    const courier = db.couriers.find((c) => c.id === courierId);
    if (!order || !courier) {
      res.status(404).json({ error: 'Pesanan atau kurir tidak ditemukan.' });
      return;
    }
    if (!isCourierVerifiedAndActive(courier)) {
      res.status(400).json({ error: 'Hanya kurir terverifikasi dan aktif yang dapat menerima tugas.' });
      return;
    }
    const now = new Date().toISOString();
    order.assignedCourierId = courier.id;
    if (order.status === 'PENDING_ASSIGNMENT') {
      order.status = 'ASSIGNED';
    }
    order.updatedAt = now;

    // Update existing checklist courier owner if drafted
    const checklist = db.pickup_checklists.find((c) => c.orderId === orderId);
    if (checklist) {
      checklist.courierId = courier.id;
      checklist.updatedAt = now;
    }

    db.courier_assignments.unshift({
      id: `asg-${crypto.randomUUID().slice(0, 12)}`,
      orderId,
      courierId: courier.id,
      assignedBy: req.authCtx!.id,
      status: 'ASSIGNED',
      createdAt: now,
      updatedAt: now,
    });
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'ORDER_ASSIGNED',
      targetType: 'order',
      targetId: orderId,
      note: `Ditugaskan ke ${courier.fullName}`,
    });
    saveDb(db);
    res.json({ order });
  });

  app.put('/api/admin/orders/:orderId/status', requireAdminAuth, (req, res) => {
    const orderId = sanitizeText(req.params.orderId, 64);
    const status = sanitizeText(req.body?.status, 40) as OrderStatus;
    const allowed: OrderStatus[] = [
      'PENDING_ASSIGNMENT',
      'ASSIGNED',
      'PICKUP_IN_PROGRESS',
      'PICKUP_CONFIRMED',
      'PROCESSING',
      'OUT_FOR_DELIVERY',
      'COMPLETED',
      'CANCELLED',
    ];
    if (!isValidId(orderId) || !allowed.includes(status)) {
      res.status(400).json({ error: 'ID pesanan atau status tidak valid.' });
      return;
    }
    const db = loadDb();
    const order = db.orders.find((o) => o.orderId === orderId);
    if (!order) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }
    order.status = status;
    if (status === 'OUT_FOR_DELIVERY') {
      order.orderType = 'DELIVERY';
    }
    order.updatedAt = new Date().toISOString();
    appendAuditLog(db, {
      actorId: req.authCtx!.id,
      actorRole: req.authCtx!.role,
      action: 'ORDER_STATUS_UPDATED',
      targetType: 'order',
      targetId: orderId,
      note: `Status -> ${status}`,
    });
    saveDb(db);
    res.json({ order });
  });

  app.get('/api/admin/checklists', requireAdminAuth, (req, res) => {
    const db = loadDb();
    const q = sanitizeText(req.query.q, 64).toLowerCase();
    const courierFilter = sanitizeText(req.query.courierId, 128);
    const dateFilter = sanitizeText(req.query.date, 20);

    let list = db.pickup_checklists.map((cl) => {
      const order = db.orders.find((o) => o.orderId === cl.orderId);
      const courier = db.couriers.find((c) => c.id === cl.courierId);
      const approval = db.checklist_approvals.find((a) => a.checklistId === cl.checklistId);
      return {
        ...cl,
        customerName: order?.customerName || '-',
        courierName: courier?.fullName || '-',
        approverName: approval?.approverName || '',
      };
    });

    if (q) {
      list = list.filter(
        (c) =>
          c.orderId.toLowerCase().includes(q) ||
          c.checklistNumber.toLowerCase().includes(q) ||
          c.documentCode.toLowerCase().includes(q) ||
          c.customerName.toLowerCase().includes(q)
      );
    }
    if (courierFilter) {
      list = list.filter((c) => c.courierId === courierFilter);
    }
    if (dateFilter) {
      list = list.filter((c) => c.createdAt.slice(0, 10) === dateFilter);
    }
    res.json({ checklists: list });
  });

  app.get('/api/admin/audit-logs', requireAdminAuth, (_req, res) => {
    const db = loadDb();
    res.json({ logs: db.courier_audit_logs.slice(0, 150) });
  });

  // Unknown API routes return JSON 404
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const gscVerification = process.env.GOOGLE_SITE_VERIFICATION || '';

  const getOriginalPathname = (req: Request): string =>
    req.originalUrl.split('?')[0].split('#')[0] || '/';

  const getOriginalQuery = (req: Request): string =>
    req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';

  const isHtmlPageRequest = (req: Request): boolean => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    const reqPath = getOriginalPathname(req);
    if (
      reqPath.startsWith('/api/') ||
      reqPath.startsWith('/@') ||
      reqPath.startsWith('/src/') ||
      reqPath.startsWith('/assets/') ||
      reqPath.startsWith('/node_modules/')
    ) {
      return false;
    }
    // Skip requests for static files with an extension (e.g. .js, .css, .webp, .svg, .ico)
    const lastSegment = reqPath.split('/').pop() || '';
    if (lastSegment.includes('.')) return false;
    const accept = String(req.headers.accept || '');
    return !accept || accept.includes('text/html') || accept.includes('*/*');
  };

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (!isHtmlPageRequest(req)) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const meta = resolveSeoForRequest(getOriginalPathname(req), getOriginalQuery(req));
        if (meta.robots === 'noindex, nofollow') {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        const finalHtml = injectSeoIntoHtml(transformed, meta, gscVerification);
        res.status(meta.statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(finalHtml);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const hashedAssetsDir = path.join(distDir, 'assets');
    if (fs.existsSync(hashedAssetsDir)) {
      app.use(
        '/assets',
        express.static(hashedAssetsDir, {
          maxAge: '1y',
          immutable: true,
        })
      );
    }
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
      })
    );
    app.use((req, res, next) => {
      if (!isHtmlPageRequest(req)) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        res.status(404).send('Build belum tersedia.');
        return;
      }
      const rawHtml = fs.readFileSync(indexFile, 'utf-8');
      const meta = resolveSeoForRequest(getOriginalPathname(req), getOriginalQuery(req));
      if (meta.robots === 'noindex, nofollow') {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      const finalHtml = injectSeoIntoHtml(rawHtml, meta, gscVerification);
      res
        .status(meta.statusCode)
        .set({
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
        })
        .send(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PickupMe Laundry server berjalan pada http://0.0.0.0:${PORT}`);
  });
}

// Start server only when executed directly (allows importing createApp in unit tests)
const isMain = process.argv[1]?.endsWith('server.ts') || process.argv[1]?.endsWith('server.js');
if (isMain) {
  startServer().catch((err) => {
    console.error('Gagal menjalankan server:', err);
    process.exit(1);
  });
}
