import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { calculateOrderPricing } from '../../../../lib/pricing/calculator';
import { CartItem } from '../../../../lib/types';

export async function POST(req: NextRequest) {
  try {
    const { items, couponCode } = (await req.json()) as {
      items: CartItem[];
      couponCode?: string;
    };

    if (!items || !Array.isArray(items)) {
      return NextResponse.json({ error: 'Invalid cart payload' }, { status: 400 });
    }

    const pricingConfig = await db.getPricingConfig();
    const pricing = calculateOrderPricing(items, pricingConfig, couponCode);

    return NextResponse.json({
      success: true,
      pricing,
    });
  } catch (err: any) {
    console.error('Cart calculation error:', err);
    return NextResponse.json({ error: 'Calculation failed' }, { status: 500 });
  }
}
