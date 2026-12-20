import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import firebaseConfig from '../firebase-applet-config.json' with { type: 'json' };

export const ADMIN_BOOTSTRAP_EMAIL = (
  process.env.ADMIN_EMAIL || 'muhammadrizalramadhani017@gmail.com'
).toLowerCase();

export const ACCESS_COOKIE_NAME = 'pm_access_token';
export const REFRESH_COOKIE_NAME = 'pm_refresh_token';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const SECRET_FILE = path.join(DATA_DIR, 'runtime-secret');

function loadOrCreateSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    if (fs.existsSync(SECRET_FILE)) {
      const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SECRET_FILE, generated, { encoding: 'utf8', mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}

const SIGNING_SECRET = loadOrCreateSecret();
const CODE_PEPPER = process.env.INVITE_CODE_PEPPER || SIGNING_SECRET;

// Password hashing via scrypt with random salt
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

// Invite code normalization and HMAC-SHA256 hashing
export function normalizeInviteCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

export function hashInviteCode(code: string): string {
  return crypto
    .createHmac('sha256', CODE_PEPPER)
    .update(normalizeInviteCode(code))
    .digest('hex');
}

export function generateInviteCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  const year = new Date().getFullYear();
  return `PCL-CR-${year}-${suffix}`;
}

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function isValidId(value: string): boolean {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

export function normalizeWhatsApp(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

export function isValidImageDataUrl(value: unknown, maxBytes = 280_000): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > maxBytes) {
    return false;
  }
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
}

// Lightweight HMAC-SHA256 JWT-like tokens
export type TokenRole = 'COURIER' | 'ADMIN' | 'SUPERADMIN';

export interface SessionTokenPayload {
  sub: string;
  sid: string;
  jti: string;
  role: TokenRole;
  typ: 'access' | 'refresh';
  iat: number;
  exp: number;
}

function base64UrlEncode(value: string | Buffer): string {
  return Buffer.from(value)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64').toString('utf8');
}

export function signSessionToken(
  sub: string,
  sid: string,
  role: TokenRole,
  typ: 'access' | 'refresh'
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const ttlSec = typ === 'access' ? 60 * 15 : 60 * 60 * 24 * 7;
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadObj: SessionTokenPayload = {
    sub,
    sid,
    jti: crypto.randomUUID(),
    role,
    typ,
    iat: nowSec,
    exp: nowSec + ttlSec,
  };
  const payload = base64UrlEncode(JSON.stringify(payloadObj));
  const sig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${header}.${payload}.${sig}`;
}

export function verifySessionToken(
  token: string,
  expectedType: 'access' | 'refresh'
): SessionTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SIGNING_SECRET)
      .update(`${header}.${payload}`)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(base64UrlDecode(payload)) as SessionTokenPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!decoded || decoded.typ !== expectedType || decoded.exp <= nowSec) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const xfProto = req.headers['x-forwarded-proto'];
  if (typeof xfProto === 'string' && xfProto.split(',')[0].trim() === 'https') {
    return true;
  }
  return process.env.NODE_ENV === 'production';
}

function formatSetCookie(
  name: string,
  value: string,
  maxAgeSec: number,
  secure: boolean
): string {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAgeSec}`,
    'HttpOnly',
  ];
  if (secure) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  return attrs.join('; ');
}

export function setAuthCookies(
  req: Request,
  res: Response,
  accessToken: string,
  refreshToken: string
): void {
  const secure = isHttpsRequest(req);
  res.append('Set-Cookie', formatSetCookie(ACCESS_COOKIE_NAME, accessToken, 60 * 15, secure));
  res.append('Set-Cookie', formatSetCookie(REFRESH_COOKIE_NAME, refreshToken, 60 * 60 * 24 * 7, secure));
}

export function clearAuthCookies(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  res.append('Set-Cookie', formatSetCookie(ACCESS_COOKIE_NAME, '', 0, secure));
  res.append('Set-Cookie', formatSetCookie(REFRESH_COOKIE_NAME, '', 0, secure));
}

// Origin/CSRF guard on mutating cookie routes
export function csrfCheck(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }
  // Bearer token requests are not vulnerable to ambient cookie CSRF
  if (typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ')) {
    next();
    return;
  }
  // Custom header required on same-origin SPA mutations
  if (req.headers['x-requested-with'] === 'PickupMe') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (typeof origin === 'string' && typeof host === 'string') {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host.toString().split(',')[0].trim()) {
        next();
        return;
      }
    } catch {
      // fall through to reject
    }
  }
  res.status(403).json({ error: 'Permintaan tidak valid (gagal verifikasi asal permintaan).' });
}

// Sliding-window in-memory rate limiter
interface RateBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateBucket>();

export function createRateLimiter(bucketName: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';
    const key = `${bucketName}:${ip}`;
    const now = Date.now();
    const cutoff = now - windowMs;
    const entry = buckets.get(key) || { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
    if (entry.timestamps.length >= maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      res.status(429).json({
        error: 'Terlalu banyak percobaan. Silakan tunggu beberapa menit sebelum mencoba kembali.',
      });
      return;
    }
    entry.timestamps.push(now);
    buckets.set(key, entry);
    next();
  };
}

// Reset helper exported strictly for unit testing
export function resetRateLimiterBuckets(): void {
  buckets.clear();
}

// Firebase ID token verification via Node crypto + Google Secure Token x509 certs (zero IAM, zero extra deps)
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: { keys: Record<string, string>; expiresAt: number } | null = null;

async function fetchFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.keys;
  }
  const res = await fetch(FIREBASE_CERTS_URL);
  if (!res.ok) {
    throw new Error('Failed to fetch Firebase public certificates');
  }
  const keys = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const ttlMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 60 * 60 * 1000;
  cachedCerts = { keys, expiresAt: now + Math.min(ttlMs, 6 * 60 * 60 * 1000) };
  return keys;
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  name?: string;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser | null> {
  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, signatureB64] = parts;
    const header = JSON.parse(base64UrlDecode(headerB64)) as { alg?: string; kid?: string };
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
      return null;
    }

    const certs = await fetchFirebasePublicCerts();
    const cert = certs[header.kid];
    if (!cert) return null;

    const sigNormalized = signatureB64.replace(/-/g, '+').replace(/_/g, '/');
    const sigPad = sigNormalized.length % 4 === 0 ? '' : '='.repeat(4 - (sigNormalized.length % 4));
    const signatureBuf = Buffer.from(sigNormalized + sigPad, 'base64');

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    if (!verifier.verify(cert, signatureBuf)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      auth_time?: number;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    const projectId = firebaseConfig.projectId;
    if (
      payload.aud !== projectId ||
      payload.iss !== `https://securetoken.google.com/${projectId}` ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      payload.sub.length > 128 ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300 ||
      typeof payload.email !== 'string' ||
      payload.email_verified !== true
    ) {
      return null;
    }

    return {
      uid: payload.sub,
      email: payload.email.toLowerCase(),
      emailVerified: true,
      name: typeof payload.name === 'string' ? payload.name : undefined,
    };
  } catch {
    return null;
  }
}

export function getAppBaseUrl(req: Request): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/+$/, '');
  const proto = isHttpsRequest(req) ? 'https' : 'http';
  const host = (req.headers['x-forwarded-host'] || req.headers.host || 'pickupmelaundry.my.id')
    .toString()
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

export function safePdfFileName(orderId: string): string {
  const cleaned = orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'ORDER';
  return `PCL-CHECKLIST-${cleaned}.pdf`;
}
