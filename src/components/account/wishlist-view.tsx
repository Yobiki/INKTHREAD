'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Sparkles, ArrowRight } from 'lucide-react';
import { Product } from '../../lib/types';
import { useAuth } from '../../lib/auth-context';
import ProductCard from '../product-card';

export default function WishlistView({ allProducts }: { allProducts: Product[] }) {
  const { user, isInWishlist } = useAuth();

  // Find products that are currently in the customer's wishlist
  const wishlistedProducts = allProducts.filter((p) => isInWishlist(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D5] mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">
            Personal Collection
          </span>
          <h1 className="text-3xl font-black text-[#141414] mt-1">My Wishlist</h1>
        </div>
        <span className="text-xs font-bold text-neutral-500 bg-white px-3 py-1.5 rounded-xl border border-neutral-200">
          {wishlistedProducts.length} Saved Items
        </span>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-[#141414] mb-2">Your wishlist is empty</h2>
          <p className="text-xs text-neutral-500 mb-6 leading-relaxed">
            Explore our curated catalog of streetwear graphic tees or design your own custom tee.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/shop"
              className="px-6 py-2.5 rounded-xl bg-[#141414] text-white text-xs font-extrabold hover:bg-black transition-colors"
            >
              Shop Trending Tees
            </Link>
            <Link
              href="/create-your-own"
              className="px-6 py-2.5 rounded-xl bg-[#FF5A36] text-white text-xs font-extrabold hover:bg-[#E04826] transition-colors"
            >
              Design Custom Tee
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlistedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
