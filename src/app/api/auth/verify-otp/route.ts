import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { createCustomerToken, SESSION_COOKIE_NAME } from '../../../../lib/auth/customer';
import { User } from '../../../../lib/types';

export async function POST(req: NextRequest) {
  try {
    const { identifier, otpCode, purpose = 'login', name, phone } = await req.json();

    if (!identifier || !otpCode) {
      return NextResponse.json({ error: 'Missing identifier or OTP code' }, { status: 400 });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();

    // Verify OTP
    const verification = await db.verifyOtpCode(cleanIdentifier, otpCode.trim(), purpose);
    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.reason || 'Invalid or expired OTP code' },
        { status: 400 }
      );
    }

    // Find existing user by email or phone
    const isEmail = cleanIdentifier.includes('@');
    let user = isEmail
      ? await db.findUserByEmail(cleanIdentifier)
      : await db.findUserByPhone(cleanIdentifier);

    if (!user) {
      // Create new customer account
      const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      user = {
        id: userId,
        name: name || (isEmail ? cleanIdentifier.split('@')[0] : 'Customer'),
        email: isEmail ? cleanIdentifier : '',
        phone: !isEmail ? cleanIdentifier : phone || '',
        emailVerified: isEmail,
        phoneVerified: !isEmail,
        role: 'customer',
        addresses: [],
        wishlist: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await db.saveUser(user);
    } else {
      // Mark contact as verified
      if (isEmail) user.emailVerified = true;
      else user.phoneVerified = true;
      if (name && !user.name) user.name = name;
      if (phone && !user.phone) user.phone = phone;
      await db.saveUser(user);
    }

    // Issue JWT cookie
    const token = await createCustomerToken(user);
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        role: user.role,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (err: any) {
    console.error('Verify OTP error:', err);
    return NextResponse.json({ error: 'Failed to verify OTP' }, { status: 500 });
  }
}
