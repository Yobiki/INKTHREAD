import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getCustomerSession } from '../../../../lib/auth/customer';
import { calculateCustomTeeUnitPrice } from '../../../../lib/pricing/calculator';
import { DesignSpec, PrintSide, SavedDesign, TeeType } from '../../../../lib/types';

export async function POST(req: NextRequest) {
  try {
    const user = await getCustomerSession();
    const body = await req.json();

    const {
      teeType,
      colorName,
      colorHex,
      size,
      printSides,
      spec,
      name,
    } = body as {
      teeType: TeeType;
      colorName: string;
      colorHex: string;
      size: string;
      printSides: PrintSide;
      spec: DesignSpec;
      name?: string;
    };

    if (!teeType || !colorName || !size || !printSides || !spec) {
      return NextResponse.json({ error: 'Missing design fields' }, { status: 400 });
    }

    const pricing = await db.getPricingConfig();
    const { unitPrice } = calculateCustomTeeUnitPrice(teeType, printSides, pricing);

    const designId = 'ds_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    // Save design
    const savedDesign: SavedDesign = {
      id: designId,
      userId: user?.id,
      guestSessionId: !user ? 'guest_' + Date.now() : undefined,
      name: name || `Custom ${teeType.toUpperCase()} Tee`,
      teeType,
      colorName,
      colorHex,
      size,
      printSides,
      spec,
      previews: {
        front: `/mockups/tee-${teeType === 'oversized' ? 'oversized' : 'regular'}-front.svg`,
        back: `/mockups/tee-${teeType === 'oversized' ? 'oversized' : 'regular'}-back.svg`,
      },
      productionAssets: {
        frontPrintUrl: spec.front?.elements?.find((el) => el.type === 'image')?.content,
        backPrintUrl: spec.back?.elements?.find((el) => el.type === 'image')?.content,
        dpi: 300,
      },
      priceEstimate: unitPrice,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.saveDesign(savedDesign);

    return NextResponse.json({
      success: true,
      design: savedDesign,
    });
  } catch (err: any) {
    console.error('Error saving design:', err);
    return NextResponse.json({ error: 'Failed to save design specification' }, { status: 500 });
  }
}
