import React, { Suspense } from 'react';
import { db } from '../../lib/db/data-store';
import ShopCatalog from '../../components/shop/shop-catalog';

export const revalidate = 60;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { category?: string; search?: string };
}) {
  const { products } = await db.getProducts({ limit: 100 });

  return (
    <div className="min-h-screen py-6">
      <Suspense fallback={<div className="text-center py-20 text-sm text-neutral-500 font-bold">Loading Collections...</div>}>
        <ShopCatalog
          initialProducts={products}
          initialCategory={searchParams.category || 'all'}
          initialSearch={searchParams.search || ''}
        />
      </Suspense>
    </div>
  );
}
