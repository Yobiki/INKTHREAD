import React from 'react';
import { db } from '../../../lib/db/data-store';
import WishlistView from '../../../components/account/wishlist-view';

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const { products } = await db.getProducts({ limit: 100 });

  return <WishlistView allProducts={products} />;
}
