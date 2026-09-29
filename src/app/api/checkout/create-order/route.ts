import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getCustomerSession } from '../../../../lib/auth/customer';
import { calculateOrderPricing } from '../../../../lib/pricing/calculator';
import { checkCartStock } from '../../../../lib/inventory/tracker';
import { createRazorpayOrder, getRazorpayKeyId } from '../../../../lib/payment/razorpay';
import { Address, CartItem, Order, OrderItem } from '../../../../lib/types';

export async function POST(req: NextRequest) {
  try {
    const user = await getCustomerSession();
    const body = await req.json();

    const {
      customer,
      shippingAddress,
      items,
      couponCode,
      paymentMethod = 'razorpay',
    } = body as {
      customer: { name: string; email: string; phone: string };
      shippingAddress: Address;
      items: CartItem[];
      couponCode?: string;
      paymentMethod?: 'razorpay' | 'cod';
    };

    if (!customer?.name || !customer?.email || !customer?.phone) {
      return NextResponse.json({ error: 'Customer contact details required' }, { status: 400 });
    }

    if (!shippingAddress?.addressLine1 || !shippingAddress?.city || !shippingAddress?.pincode) {
      return NextResponse.json({ error: 'Complete delivery address required' }, { status: 400 });
    }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // 1. Strict Server-Side Stock Recheck
    const stockCheck = await checkCartStock(items);
    if (!stockCheck.available) {
      return NextResponse.json(
        {
          error: 'Some items in your cart are currently out of stock.',
          stockErrors: stockCheck.itemErrors,
        },
        { status: 400 }
      );
    }

    // 2. Strict Server-Side Price Calculation (Never trust client prices)
    const pricingConfig = await db.getPricingConfig();
    const serverPricing = calculateOrderPricing(items, pricingConfig, couponCode);

    // 3. Generate Order Identifiers
    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `IT-${new Date().getFullYear()}-${uniqueNum}`;
    const orderId = 'ord_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    // 4. Create Razorpay Payment Order
    const rzpOrder = await createRazorpayOrder(serverPricing.total, orderNumber, {
      customerEmail: customer.email,
      orderNumber,
    });

    // 5. Transform Cart Items to Immutable Order Items
    const orderItems: OrderItem[] = items.map((ci) => ({
      id: 'oi_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      itemType: ci.itemType,
      productId: ci.productId,
      title: ci.title,
      teeType: ci.teeType,
      color: ci.color,
      size: ci.size,
      quantity: ci.quantity,
      unitPrice: ci.unitPrice,
      totalPrice: ci.totalPrice,
      image: ci.image,
      customDesign:
        ci.itemType === 'custom' && ci.customDesignId
          ? {
              designId: ci.customDesignId,
              printSides: ci.printSides || 'front',
              frontPreviewUrl: ci.customPreviews?.front || ci.image,
              backPreviewUrl: ci.customPreviews?.back || ci.image,
              frontProductionAssetUrl:
                ci.customSpec?.front?.elements?.find((el: any) => el.type === 'image')?.content,
              backProductionAssetUrl:
                ci.customSpec?.back?.elements?.find((el: any) => el.type === 'image')?.content,
              spec: ci.customSpec || { front: { elements: [] }, back: { elements: [] } },
            }
          : undefined,
    }));

    // 6. Build Order Object
    const newOrder: Order = {
      id: orderId,
      orderNumber,
      userId: user?.id,
      customer,
      shippingAddress,
      items: orderItems,
      pricing: serverPricing,
      payment: {
        provider: paymentMethod,
        status: paymentMethod === 'cod' ? 'authorized' : 'pending',
        razorpayOrderId: rzpOrder.id,
      },
      fulfillment: {
        status: 'placed',
        timeline: [
          {
            status: 'placed',
            label: 'Order Placed',
            timestamp: new Date().toISOString(),
            note: 'Order created and pending payment confirmation.',
          },
        ],
      },
      audit: [
        {
          action: 'ORDER_CREATED',
          timestamp: new Date().toISOString(),
          performedBy: customer.email,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.createOrder(newOrder);

    return NextResponse.json({
      success: true,
      orderId: newOrder.id,
      orderNumber: newOrder.orderNumber,
      amount: serverPricing.total,
      currency: 'INR',
      razorpayOrderId: rzpOrder.id,
      razorpayKeyId: getRazorpayKeyId(),
      customer,
    });
  } catch (err: any) {
    console.error('Create order error:', err);
    return NextResponse.json({ error: 'Failed to initiate order checkout' }, { status: 500 });
  }
}
