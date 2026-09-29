import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { generateOTP } from '../../../../lib/auth/customer';
import { sendOtpNotification } from '../../../../lib/notifications/sender';

export async function POST(req: NextRequest) {
  try {
    const { identifier, type = 'email', purpose = 'login' } = await req.json();

    if (!identifier || typeof identifier !== 'string') {
      return NextResponse.json({ error: 'Valid email or phone number required' }, { status: 400 });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();

    // Generate 6-digit cryptographic OTP
    const otp = generateOTP();

    // Store hashed OTP in database with purpose & expiry
    await db.createOtpCode(cleanIdentifier, otp, purpose, req.ip);

    // Send via email or SMS provider
    await sendOtpNotification(cleanIdentifier, type as 'email' | 'phone', otp, purpose);

    // For ease of evaluation and seamless demo in local dev, provide dev hint in header or dev console
    console.log(`[AUTH DEMO] OTP for ${cleanIdentifier}: ${otp}`);

    return NextResponse.json({
      success: true,
      message: `Verification code sent to ${identifier}. Valid for 10 minutes.`,
      // For local testing convenience if no real SMS gateway configured:
      devHint: process.env.NODE_ENV !== 'production' ? `(Dev OTP: ${otp})` : undefined,
    });
  } catch (err: any) {
    console.error('Send OTP error:', err);
    return NextResponse.json({ error: 'Failed to send verification code' }, { status: 500 });
  }
}
