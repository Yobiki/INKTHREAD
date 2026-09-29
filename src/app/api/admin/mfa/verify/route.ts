import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../../lib/db/data-store';
import { verifyTotpToken, createAdminToken, ADMIN_COOKIE_NAME } from '../../../../../lib/auth/admin';

export async function POST(req: NextRequest) {
  try {
    const { userId, token: totpCode, isSetupVerification } = await req.json();

    if (!userId || !totpCode) {
      return NextResponse.json({ error: 'User ID and TOTP code required' }, { status: 400 });
    }

    const user = await db.findUserById(userId);
    if (!user || !user.mfaSecret) {
      return NextResponse.json({ error: 'MFA not initialized' }, { status: 400 });
    }

    // Verify token or check backup codes
    const isValid = verifyTotpToken(totpCode.trim(), user.mfaSecret);
    const isBackupCode = user.mfaBackupCodes?.includes(totpCode.trim().toUpperCase());

    if (!isValid && !isBackupCode) {
      return NextResponse.json({ error: 'Invalid authenticator code' }, { status: 400 });
    }

    // If using backup code, burn it
    if (isBackupCode) {
      user.mfaBackupCodes = user.mfaBackupCodes?.filter((c) => c !== totpCode.trim().toUpperCase());
    }

    if (isSetupVerification) {
      user.mfaEnabled = true;
    }
    await db.saveUser(user);

    // Issue verified admin session cookie
    const sessionToken = await createAdminToken(user, true);

    await db.addAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'ADMIN_MFA_SUCCESS',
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

    response.cookies.set(ADMIN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      maxAge: 12 * 60 * 60,
    });

    return response;
  } catch (err: any) {
    console.error('MFA verify error:', err);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
