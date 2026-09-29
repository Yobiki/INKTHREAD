import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '../../../../lib/db/data-store';
import { createAdminToken, ADMIN_COOKIE_NAME } from '../../../../lib/auth/admin';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await db.findUserByEmail(cleanEmail);

    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      return NextResponse.json({ error: 'Unauthorized credentials' }, { status: 401 });
    }

    if (!user.passwordHash) {
      return NextResponse.json({ error: 'Password not set for this account' }, { status: 401 });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      await db.addAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'FAILED_ADMIN_LOGIN_PASSWORD',
        entityType: 'AUTH',
        entityId: user.id,
      });
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    // Check if MFA is enabled
    if (user.mfaEnabled && user.mfaSecret) {
      return NextResponse.json({
        requireMfa: true,
        userId: user.id,
        email: user.email,
      });
    }

    // Issue Admin Session Cookie
    const token = await createAdminToken(user, true);
    await db.addAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'ADMIN_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId: user.id,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    const isHttps = req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      maxAge: 12 * 60 * 60, // 12 hours
    });

    return response;
  } catch (err: any) {
    console.error('Admin login error:', err);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
