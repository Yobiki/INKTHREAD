import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getAdminSession } from '../../../../lib/auth/admin';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const pricing = await db.getPricingConfig();
    return NextResponse.json({ pricing });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch pricing' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const newConfig = await req.json();
    const updated = await db.updatePricingConfig(newConfig);

    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'PRICING_CONFIG_UPDATE',
      entityType: 'PRICING',
      entityId: 'pricing_global',
    });

    return NextResponse.json({ success: true, pricing: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update pricing' }, { status: 500 });
  }
}
