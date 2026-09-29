import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { calculateCustomTeeUnitPrice } from '../../../../lib/pricing/calculator';
import { PrintSide, TeeType } from '../../../../lib/types';

export async function POST(req: NextRequest) {
  try {
    const { teeType, printSides } = (await req.json()) as {
      teeType: TeeType;
      printSides: PrintSide;
    };

    if (!teeType || !printSides) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const pricing = await db.getPricingConfig();
    const result = calculateCustomTeeUnitPrice(teeType, printSides, pricing);

    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: 'Calculation error' }, { status: 500 });
  }
}
