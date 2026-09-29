import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { comparePassword, createCustomerToken, SESSION_COOKIE_NAME } from '../../../../lib/auth/customer';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const user = await db.findUserByEmail(email.trim().toLowerCase());
    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: 'Invalid email or password. If you registered via OTP, please sign in using OTP.' },
        { status: 401 }
      );
    }

    const matches = await comparePassword(password, user.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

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
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (err: any) {
    console.error('Password login error:', err);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
