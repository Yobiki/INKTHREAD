import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { UPLOAD_DIR } from '../../../../../../lib/upload/sanitizer';
import { db } from '../../../../../../lib/db/data-store';
import { DesignElement, Order, OrderItem } from '../../../../../../lib/types';

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
};

async function servePrintFile(
  order: Order,
  item: OrderItem,
  side: 'front' | 'back',
  elements: DesignElement[]
) {
  const width = 1200;
  const height = 1500;

  let elementsSvg = '';

  for (const el of elements) {
    if (el.type === 'text') {
      const cx = (el.x / 100) * width;
      const cy = (el.y / 100) * height;
      const scale = el.scaleX || 1;
      const fontSize = Math.round((el.fontSize || 32) * 2.8 * scale);
      const rotation = el.rotation || 0;
      const anchor = el.textAlign === 'center' ? 'middle' : el.textAlign === 'right' ? 'end' : 'start';

      elementsSvg += `
      <text
        x="${cx}"
        y="${cy}"
        font-family="${escapeXml(el.fontFamily || 'sans-serif')}"
        font-size="${fontSize}"
        font-weight="${el.fontWeight || 'bold'}"
        fill="${el.fillColor || '#ffffff'}"
        text-anchor="${anchor}"
        letter-spacing="${el.letterSpacing || 0}"
        opacity="${el.opacity ?? 1}"
        transform="rotate(${rotation}, ${cx}, ${cy})"
      >${escapeXml(el.content || '')}</text>`;
    } else if (el.type === 'image') {
      const cx = (el.x / 100) * width;
      const cy = (el.y / 100) * height;
      const elWidth = (el.width / 100) * width * (el.scaleX || 1);
      const elHeight = (el.height / 100) * height * (el.scaleY || 1);
      const x = cx - elWidth / 2;
      const y = cy - elHeight / 2;
      const rotation = el.rotation || 0;

      let imageHref = el.content;
      if (imageHref.startsWith('/uploads/')) {
        const filename = path.basename(imageHref);
        const localPath = path.join(UPLOAD_DIR, filename);
        if (fs.existsSync(localPath)) {
          const buf = await fs.promises.readFile(localPath);
          const ext = path.extname(filename).toLowerCase();
          const mime = MIME_MAP[ext] || 'image/png';
          imageHref = `data:${mime};base64,${buf.toString('base64')}`;
        }
      }

      elementsSvg += `
      <image
        href="${imageHref}"
        x="${x}"
        y="${y}"
        width="${elWidth}"
        height="${elHeight}"
        preserveAspectRatio="xMidYMid meet"
        opacity="${el.opacity ?? 1}"
        transform="rotate(${rotation}, ${cx}, ${cy})"
      />`;
    }
  }

  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&amp;family=Oswald:wght@400;700&amp;family=Playfair+Display:wght@700&amp;family=Montserrat:wght@700&amp;display=swap');
    </style>
  </defs>
  <!-- INKTHREAD DTG Production Print Area: 12" x 15" at 100 DPI (1200x1500) -->
  <!-- Transparent background for direct-to-garment apparel printing -->
  ${elementsSvg}
</svg>`;

  const buffer = Buffer.from(svgContent, 'utf-8');
  const filename = `Order_${order.orderNumber}_${side}_PrintLayout.svg`;

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length.toString(),
    },
  });
}

async function serveMockupFile(
  order: Order,
  item: OrderItem,
  side: 'front' | 'back',
  elements: DesignElement[]
) {
  const teeType = item.teeType === 'oversized' ? 'oversized' : 'regular';
  const mockupPath = path.join(process.cwd(), 'public', 'mockups', `tee-${teeType}-${side}.svg`);

  let baseSvg = '';
  if (fs.existsSync(mockupPath)) {
    baseSvg = await fs.promises.readFile(mockupPath, 'utf-8');
  }

  const filename = `Order_${order.orderNumber}_${side}_Mockup.svg`;
  const buffer = Buffer.from(baseSvg, 'utf-8');

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length.toString(),
    },
  });
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await Promise.resolve(params);
    const orderId = resolvedParams.id;
    const { searchParams } = new URL(req.url);

    const side = (searchParams.get('side') || 'front').toLowerCase() as 'front' | 'back';
    const mode = (searchParams.get('mode') || 'artwork').toLowerCase(); // 'artwork' | 'printfile' | 'mockup'
    const itemId = searchParams.get('itemId');

    // Retrieve order
    let order: Order | null = await db.getOrderById(orderId);
    if (!order) {
      const allOrders = await db.getAllOrders();
      order = allOrders.find((o) => o.orderNumber === orderId || o.id === orderId) || null;
    }

    if (!order) {
      return new NextResponse('Order not found', { status: 404 });
    }

    // Find custom item
    let customItem: OrderItem | undefined;
    if (itemId) {
      customItem = order.items.find((i) => i.id === itemId);
    }
    if (!customItem) {
      customItem = order.items.find((i) => i.itemType === 'custom' && i.customDesign);
    }

    if (!customItem || !customItem.customDesign) {
      return new NextResponse('No custom design found in this order', { status: 404 });
    }

    const design = customItem.customDesign;
    const sideSpec = design.spec?.[side];
    const elements: DesignElement[] = sideSpec?.elements || [];

    // MODE 1: ARTWORK (Original uploaded customer file)
    if (mode === 'artwork') {
      const imageEl = elements.find((el) => el.type === 'image');
      if (!imageEl || !imageEl.content) {
        return servePrintFile(order, customItem, side, elements);
      }

      const contentUrl = imageEl.content;
      if (contentUrl.startsWith('/uploads/')) {
        const filename = path.basename(contentUrl);
        const filePath = path.join(UPLOAD_DIR, filename);

        if (fs.existsSync(filePath)) {
          const buffer = await fs.promises.readFile(filePath);
          const ext = path.extname(filename).toLowerCase() || '.png';
          const mimeType = MIME_MAP[ext] || 'image/png';
          const downloadName = `Order_${order.orderNumber}_${side}_artwork${ext}`;

          return new NextResponse(buffer, {
            headers: {
              'Content-Type': mimeType,
              'Content-Disposition': `attachment; filename="${downloadName}"`,
              'Content-Length': buffer.length.toString(),
            },
          });
        }
      }

      return servePrintFile(order, customItem, side, elements);
    }

    // MODE 2: MOCKUP
    if (mode === 'mockup') {
      return serveMockupFile(order, customItem, side, elements);
    }

    // MODE 3: PRINT FILE
    return servePrintFile(order, customItem, side, elements);
  } catch (err: any) {
    console.error('Error generating production asset:', err);
    return new NextResponse('Internal Server Error generating production asset', { status: 500 });
  }
}
