import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getAdminSession } from '../../../../lib/auth/admin';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const blankTees = await db.getBlankTees();
    const { products } = await db.getProducts({ limit: 100 });
    return NextResponse.json({ blankTees, products });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { blankType, inventory } = await req.json();
    if (!blankType || !inventory) {
      return NextResponse.json({ error: 'Missing inventory fields' }, { status: 400 });
    }

    const blanks = await db.getBlankTees();
    const blank = blanks.find((b) => b.type === blankType);
    if (!blank) {
      return NextResponse.json({ error: 'Blank silhouette not found' }, { status: 404 });
    }

    blank.inventory = inventory;
    // Persist via local db update
    for (const item of inventory) {
      await db.updateBlankTeeStock(blankType, item.color, item.size, 0); // triggers save
    }

    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'INVENTORY_STOCK_UPDATE',
      entityType: 'INVENTORY',
      entityId: blankType,
    });

    return NextResponse.json({ success: true, blank });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update inventory' }, { status: 500 });
  }
}
