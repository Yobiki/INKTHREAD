import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/db/data-store';
import { getAdminSession, hasPermission } from '../../../lib/auth/admin';
import { Product } from '../../../lib/types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;
    const sort = searchParams.get('sort') || undefined;
    const isFeatured = searchParams.get('isFeatured') === 'true' ? true : undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : undefined;
    const skip = searchParams.get('skip') ? parseInt(searchParams.get('skip')!, 10) : undefined;

    const result = await db.getProducts({
      category,
      search,
      sort,
      isFeatured,
      limit,
      skip,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session || !hasPermission(session.user, 'products:manage')) {
      return NextResponse.json(
        { error: 'Forbidden. You do not have permission to add or edit products.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      id,
      title,
      slug: customSlug,
      description,
      price,
      comparePrice,
      category,
      teeType,
      images,
      variants,
      tags = [],
      material = '100% Combed Compact Cotton, 240 GSM',
      careInstructions = 'Machine wash cold inside-out, do not iron on print',
      isFeatured = false,
      isActive = true,
      badges = [],
    } = body;

    if (!title || !price || !category || !teeType) {
      return NextResponse.json(
        { error: 'Title, price, category, and T-shirt silhouette are required.' },
        { status: 400 }
      );
    }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: 'At least one product image is required.' },
        { status: 400 }
      );
    }

    const slug = (
      customSlug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    ) + (id ? '' : `-${Math.random().toString(36).substring(2, 5)}`);

    const existingProduct = id ? await db.getProductById(id) : null;

    const product: Product = {
      id: id || `prod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      slug: existingProduct ? existingProduct.slug : slug,
      title,
      description: description || 'Premium heavyweight graphic streetwear t-shirt.',
      price: Number(price),
      compareAtPrice: comparePrice ? Number(comparePrice) : undefined,
      category: category.toLowerCase() as any,
      teeType,
      images,
      badge: badges && badges.length > 0 ? badges[0] : undefined,
      colors: variants && variants.length > 0
        ? Array.from(new Set(variants.map((v: any) => v.color))).map((cName: any) => {
            const match = variants.find((v: any) => v.color === cName);
            return { name: cName, hex: match?.colorHex || '#141414' };
          })
        : [{ name: 'Jet Black', hex: '#141414' }],
      sizes: variants && variants.length > 0
        ? Array.from(new Set(variants.map((v: any) => v.size)))
        : ['S', 'M', 'L', 'XL', '2XL'],
      variants: Array.isArray(variants) && variants.length > 0
        ? variants.map((v: any) => ({
            sku: v.sku || `SKU-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            color: v.color || 'Jet Black',
            size: v.size || 'M',
            stock: Number(v.stock) || 0,
            price: Number(v.price) || Number(price),
          }))
        : [
            { sku: `INK-${teeType.toUpperCase()}-BLK-M`, color: 'Jet Black', size: 'M', stock: 50, price: Number(price) },
            { sku: `INK-${teeType.toUpperCase()}-BLK-L`, color: 'Jet Black', size: 'L', stock: 50, price: Number(price) },
            { sku: `INK-${teeType.toUpperCase()}-BLK-XL`, color: 'Jet Black', size: 'XL', stock: 50, price: Number(price) },
          ],
      details: {
        fabric: material,
        fit: teeType === 'oversized' ? 'Oversized Streetwear Fit (Drop Shoulder)' : 'Regular Classic Fit',
        care: careInstructions,
        gsm: teeType === 'oversized' ? 240 : 180,
      },
      rating: existingProduct?.rating || 4.9,
      reviewCount: existingProduct?.reviewCount || 0,
      reviews: existingProduct?.reviews || [],
      seo: existingProduct?.seo || {
        title: `${title} - INKTHREAD`,
        description: description || title,
        keywords: [title.toLowerCase(), category],
      },
      isFeatured: Boolean(isFeatured),
      isNewArrival: true,
      isBestSeller: Boolean(badges && badges.includes('BESTSELLER')),
      isActive: isActive !== false,
      createdAt: existingProduct?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await db.saveProduct(product);

    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: id ? 'PRODUCT_UPDATED' : 'PRODUCT_CREATED',
      entityType: 'PRODUCT',
      entityId: saved.id,
      details: { title: saved.title, price: saved.price, category: saved.category },
    });

    return NextResponse.json({ success: true, product: saved });
  } catch (err: any) {
    console.error('Error saving product:', err);
    return NextResponse.json({ error: 'Failed to save product' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session || !hasPermission(session.user, 'products:manage')) {
      return NextResponse.json(
        { error: 'Forbidden. You do not have permission to delete products.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await req.json();
        id = body.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    const existing = await db.getProductById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const deleted = await db.deleteProduct(id);

    if (deleted) {
      await db.addAuditLog({
        actorId: session.user.id,
        actorEmail: session.user.email,
        actorRole: session.user.role,
        action: 'PRODUCT_DELETED',
        entityType: 'PRODUCT',
        entityId: id,
        details: { title: existing.title, slug: existing.slug },
      });
      return NextResponse.json({ success: true, id });
    } else {
      return NextResponse.json({ error: 'Could not delete product' }, { status: 500 });
    }
  } catch (err: any) {
    console.error('Error deleting product:', err);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
