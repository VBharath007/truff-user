import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  passwordHash: string; // scrypt "salt:hash" — never exposed to client
  city: 'Madurai' | 'Bengaluru';
  defaultSport: string;
  avatarUrl?: string;
  otpHash?: string;
  otpExpiresAt?: number;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  city: 'Madurai' | 'Bengaluru';
  defaultSport: string;
  avatarUrl?: string;
  createdAt: string;
}

export const SESSION_COOKIE_NAME = 'turf_session';
const SESSION_SECRET =
  process.env.TURF_AUTH_SECRET || 'turf-arena-local-hmac-secret-2026-keep-safe';

export function hashSecret(value: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(value, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecret(value: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(value, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  if (raw.trim().startsWith('+')) return `+${digits}`;
  return digits ? `+${digits}` : '';
}

export function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    phoneVerified: u.phoneVerified,
    city: u.city,
    defaultSport: u.defaultSport,
    avatarUrl: u.avatarUrl,
    createdAt: u.createdAt,
  };
}

export function signSessionToken(userId: string): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${userId}.${exp}`;
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userId, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!userId || !Number.isFinite(exp) || Date.now() > exp) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${userId}.${expStr}`)
    .digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return userId;
}

async function getUsersDbPath(): Promise<string> {
  const candidates = [
    path.resolve(process.cwd(), '..', '..', 'data', 'users-db.json'),
    path.resolve(process.cwd(), 'data', 'users-db.json'),
    path.resolve(process.cwd(), '..', 'data', 'users-db.json'),
  ];
  for (const c of candidates) {
    try {
      await fs.access(path.dirname(c));
      return c;
    } catch {}
  }
  return candidates[0];
}

export async function readUsersDb(): Promise<{ users: StoredUser[] }> {
  const filePath = await getUsersDbPath();
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return { users: Array.isArray(parsed?.users) ? parsed.users : [] };
  } catch {
    return { users: [] };
  }
}

export async function writeUsersDb(db: { users: StoredUser[] }): Promise<void> {
  const filePath = await getUsersDbPath();
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(filePath), { recursive: true });
  await fs.writeFile(/*turbopackIgnore: true*/ filePath, JSON.stringify(db, null, 2), 'utf-8');
}

export async function getSessionUser(): Promise<StoredUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionToken(token);
  if (!userId) return null;
  const db = await readUsersDb();
  return db.users.find((u) => u.id === userId) || null;
}
