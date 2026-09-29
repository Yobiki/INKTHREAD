import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getAdminSession } from '../../../../lib/auth/admin';
import { OrderStatus } from '../../../../lib/types';
import { sendOrderStatusUpdateNotification } from '../../../../lib/notifications/sender';

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : undefined;

    const orders = await db.getAllOrders({ status, limit });
    return NextResponse.json({ orders });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orderId, status, note, courierName, trackingNumber, trackingUrl } = await req.json();

    if (!orderId || !status) {
      return NextResponse.json({ error: 'Order ID and status required' }, { status: 400 });
    }

    const updated = await db.updateOrderStatus(
      orderId,
      status as OrderStatus,
      note || `Status changed to ${status}`,
      session.user.email,
      { courierName, trackingNumber, trackingUrl }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Send customer notification
    await sendOrderStatusUpdateNotification(updated, status, note);

    // Audit log
    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: `ORDER_STATUS_CHANGED_${status.toUpperCase()}`,
      entityType: 'ORDER',
      entityId: orderId,
      details: { note, courierName, trackingNumber },
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    console.error('Update order error:', err);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
