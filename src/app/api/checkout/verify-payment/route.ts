import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { verifyRazorpaySignature } from '../../../../lib/payment/razorpay';
import { deductCartStock } from '../../../../lib/inventory/tracker';
import { sendOrderConfirmationNotification } from '../../../../lib/notifications/sender';
import { CartItem } from '../../../../lib/types';

export async function POST(req: NextRequest) {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      await req.json();

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: 'Missing payment parameters' }, { status: 400 });
    }

    const order = await db.getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Prevent duplicate verification
    if (order.payment.status === 'captured') {
      return NextResponse.json({ success: true, orderNumber: order.orderNumber });
    }

    // Verify HMAC-SHA256 signature
    const isValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      await db.updateOrderPayment(order.id, {
        status: 'failed',
        razorpayOrderId,
        razorpayPaymentId,
        failureReason: 'Signature verification mismatch',
      });
      return NextResponse.json({ error: 'Payment signature verification failed' }, { status: 400 });
    }

    // Update order payment to captured & fulfillment status to confirmed
    const updatedOrder = await db.updateOrderPayment(order.id, {
      status: 'captured',
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (updatedOrder) {
      // Deduct inventory
      const cartItemsForStock: CartItem[] = order.items.map((i) => ({
        cartItemId: i.id,
        itemType: i.itemType,
        productId: i.productId,
        title: i.title,
        teeType: i.teeType,
        color: i.color,
        size: i.size,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        totalPrice: i.totalPrice,
        image: i.image,
      }));
      await deductCartStock(cartItemsForStock);

      // Send notifications (Email and SMS)
      await sendOrderConfirmationNotification(updatedOrder);
    }

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
    });
  } catch (err: any) {
    console.error('Payment verification error:', err);
    return NextResponse.json({ error: 'Internal payment verification error' }, { status: 500 });
  }
}
