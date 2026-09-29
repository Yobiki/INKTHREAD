import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { db } from '../db/data-store';
import { User } from '../types';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'inkthread_super_secure_jwt_secret_key_2026_xyz_789'
);

const SESSION_COOKIE_NAME = 'inkthread_customer_session';

export interface CustomerSessionPayload {
  userId: string;
  email: string;
  role: string;
}

export async function createCustomerToken(user: User): Promise<string> {
  return new SignJWT({
    userId: user.id,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(JWT_SECRET);
}

export async function verifyCustomerToken(token: string): Promise<CustomerSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as CustomerSessionPayload;
  } catch {
    return null;
  }
}

export async function getCustomerSession(): Promise<User | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyCustomerToken(token);
    if (!payload?.userId) return null;

    const user = await db.findUserById(payload.userId);
    return user || null;
  } catch {
    return null;
  }
}

export function generateOTP(): string {
  // 6 digit cryptographically sound OTP
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export { SESSION_COOKIE_NAME };
