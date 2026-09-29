import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getCustomerSession } from '../../../../lib/auth/customer';

export async function GET() {
  try {
    const user = await getCustomerSession();
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
      },
    });
  } catch {
    return NextResponse.json({ authenticated: false, user: null });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCustomerSession();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    if (body.wishlist) {
      user.wishlist = body.wishlist;
    }
    if (body.addresses) {
      user.addresses = body.addresses;
    }
    if (body.name) {
      user.name = body.name;
    }

    await db.saveUser(user);

    return NextResponse.json({ success: true, user });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update session' }, { status: 500 });
  }
}
