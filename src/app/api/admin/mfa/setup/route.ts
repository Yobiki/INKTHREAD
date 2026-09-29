import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../../lib/db/data-store';
import { getAdminSession, generateTotpSecret, generateQrCodeDataUrl, generateBackupCodes } from '../../../../../lib/auth/admin';

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { secret, otpauth } = generateTotpSecret(session.user.email);
    const qrCode = await generateQrCodeDataUrl(otpauth);
    const backupCodes = generateBackupCodes();

    // Temporarily save secret
    session.user.mfaSecret = secret;
    session.user.mfaBackupCodes = backupCodes;
    await db.saveUser(session.user);

    return NextResponse.json({
      success: true,
      secret,
      qrCode,
      backupCodes,
    });
  } catch (err: any) {
    console.error('MFA setup error:', err);
    return NextResponse.json({ error: 'Failed to initiate MFA setup' }, { status: 500 });
  }
}
