import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { db } from '../db/data-store';
import { User, StaffPermission } from '../types';

const ADMIN_JWT_SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || 'inkthread_admin_ultra_secret_key_2026_manage_staff'
);

const ADMIN_COOKIE_NAME = 'inkthread_admin_session';

export interface AdminSessionPayload {
  userId: string;
  email: string;
  role: 'admin' | 'staff';
  permissions?: string[];
  mfaVerified?: boolean;
}

export async function createAdminToken(user: User, mfaVerified = false): Promise<string> {
  return new SignJWT({
    userId: user.id,
    email: user.email,
    role: user.role as 'admin' | 'staff',
    permissions: user.permissions || [],
    mfaVerified,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(ADMIN_JWT_SECRET);
}

export async function verifyAdminToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, ADMIN_JWT_SECRET);
    return payload as unknown as AdminSessionPayload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ user: User; payload: AdminSessionPayload } | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyAdminToken(token);
    if (!payload?.userId) return null;

    const user = await db.findUserById(payload.userId);
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) return null;

    return { user, payload };
  } catch {
    return null;
  }
}

export function generateTotpSecret(email: string): { secret: string; otpauth: string } {
  const secret = authenticator.generateSecret();
  const otpauth = authenticator.keyuri(email, 'INKTHREAD Admin', secret);
  return { secret, otpauth };
}

export async function generateQrCodeDataUrl(otpauthUrl: string): Promise<string> {
  return QRCode.toDataURL(otpauthUrl);
}

export function verifyTotpToken(token: string, secret: string): boolean {
  return authenticator.check(token, secret);
}

export function generateBackupCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const part1 = Math.random().toString(36).substring(2, 6).toUpperCase();
    const part2 = Math.random().toString(36).substring(2, 6).toUpperCase();
    codes.push(`${part1}-${part2}`);
  }
  return codes;
}

export function hasPermission(
  user: { role: string; permissions?: string[] },
  permission: StaffPermission
): boolean {
  if (user.role === 'admin') return true;
  if (!user.permissions) return false;
  if (user.permissions.includes('all')) return true;
  return user.permissions.includes(permission);
}

export { ADMIN_COOKIE_NAME };
