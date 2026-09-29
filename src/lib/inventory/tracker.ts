import { db } from '../db/data-store';
import { CartItem, BlankTeeStockItem } from '../types';

export interface StockCheckResult {
  available: boolean;
  itemErrors: {
    cartItemId: string;
    title: string;
    requested: number;
    available: number;
    reason: string;
  }[];
}

export async function checkCartStock(items: CartItem[]): Promise<StockCheckResult> {
  const result: StockCheckResult = {
    available: true,
    itemErrors: [],
  };

  for (const item of items) {
    if (item.itemType === 'custom') {
      const blank = await db.getBlankTeeByType(item.teeType);
      if (!blank) {
        result.available = false;
        result.itemErrors.push({
          cartItemId: item.cartItemId,
          title: item.title,
          requested: item.quantity,
          available: 0,
          reason: `Blank t-shirt type "${item.teeType}" is currently unavailable.`,
        });
        continue;
      }

      const inv = blank.inventory.find(
        (i) =>
          i.color.toLowerCase() === item.color.toLowerCase() &&
          i.size.toUpperCase() === item.size.toUpperCase()
      );

      const availableQty = inv ? inv.quantity : 0;
      if (availableQty < item.quantity) {
        result.available = false;
        result.itemErrors.push({
          cartItemId: item.cartItemId,
          title: `${item.title} (${item.color}, Size ${item.size})`,
          requested: item.quantity,
          available: availableQty,
          reason: availableQty <= 0
            ? 'Out of stock for this color and size combination.'
            : `Only ${availableQty} items available in stock.`,
        });
      }
    } else if (item.itemType === 'standard' && item.productId) {
      const product = await db.getProductById(item.productId);
      if (!product || !product.isActive) {
        result.available = false;
        result.itemErrors.push({
          cartItemId: item.cartItemId,
          title: item.title,
          requested: item.quantity,
          available: 0,
          reason: 'Product is no longer available.',
        });
        continue;
      }

      const variant = product.variants.find(
        (v) =>
          v.color.toLowerCase() === item.color.toLowerCase() &&
          v.size.toUpperCase() === item.size.toUpperCase()
      );

      const availableQty = variant ? variant.stock : 0;
      if (availableQty < item.quantity) {
        result.available = false;
        result.itemErrors.push({
          cartItemId: item.cartItemId,
          title: `${product.title} (${item.color}, Size ${item.size})`,
          requested: item.quantity,
          available: availableQty,
          reason: availableQty <= 0
            ? 'Out of stock for this variant.'
            : `Only ${availableQty} left in stock.`,
        });
      }
    }
  }

  return result;
}

export async function deductCartStock(items: CartItem[]): Promise<boolean> {
  for (const item of items) {
    if (item.itemType === 'custom') {
      await db.updateBlankTeeStock(item.teeType, item.color, item.size, -item.quantity);
    } else if (item.itemType === 'standard' && item.productId) {
      const product = await db.getProductById(item.productId);
      if (product) {
        const variant = product.variants.find(
          (v) =>
            v.color.toLowerCase() === item.color.toLowerCase() &&
            v.size.toUpperCase() === item.size.toUpperCase()
        );
        if (variant) {
          variant.stock = Math.max(0, variant.stock - item.quantity);
          await db.saveProduct(product);
        }
      }
    }
  }
  return true;
}

export async function restoreCartStock(items: CartItem[]): Promise<boolean> {
  for (const item of items) {
    if (item.itemType === 'custom') {
      await db.updateBlankTeeStock(item.teeType, item.color, item.size, item.quantity);
    } else if (item.itemType === 'standard' && item.productId) {
      const product = await db.getProductById(item.productId);
      if (product) {
        const variant = product.variants.find(
          (v) =>
            v.color.toLowerCase() === item.color.toLowerCase() &&
            v.size.toUpperCase() === item.size.toUpperCase()
        );
        if (variant) {
          variant.stock += item.quantity;
          await db.saveProduct(product);
        }
      }
    }
  }
  return true;
}

export interface LowStockAlert {
  type: 'blank' | 'product';
  id: string;
  name: string;
  color: string;
  size: string;
  currentStock: number;
  threshold: number;
}

export async function getLowStockAlerts(): Promise<LowStockAlert[]> {
  const alerts: LowStockAlert[] = [];
  const blanks = await db.getBlankTees();

  for (const blank of blanks) {
    for (const inv of blank.inventory) {
      if (inv.quantity <= inv.lowStockThreshold) {
        alerts.push({
          type: 'blank',
          id: blank.id,
          name: `${blank.name} Blank`,
          color: inv.color,
          size: inv.size,
          currentStock: inv.quantity,
          threshold: inv.lowStockThreshold,
        });
      }
    }
  }

  const { products } = await db.getProducts({ limit: 100 });
  for (const p of products) {
    for (const v of p.variants) {
      if (v.stock <= 5) {
        alerts.push({
          type: 'product',
          id: p.id,
          name: p.title,
          color: v.color,
          size: v.size,
          currentStock: v.stock,
          threshold: 5,
        });
      }
    }
  }

  return alerts;
}
