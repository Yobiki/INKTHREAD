'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Star, ShoppingBag, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product } from '../lib/types';
import { useCart } from '../lib/cart-context';
import { useAuth } from '../lib/auth-context';

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { toggleWishlist, isInWishlist } = useAuth();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Black');
  const [isAdded, setIsAdded] = useState(false);

  const isLiked = isInWishlist(product.id);
  const discountPercent = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Default to first available size
    const size = product.sizes[0] || 'L';
    const colorObj = product.colors.find((c) => c.name === selectedColor) || product.colors[0];

    addItem({
      itemType: 'standard',
      productId: product.id,
      title: product.title,
      teeType: product.teeType,
      color: colorObj?.name || 'Standard',
      colorHex: colorObj?.hex || '#141414',
      size,
      quantity: 1,
      unitPrice: product.price,
      image: product.images[0] || '/mockups/tee-regular-front.svg',
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product.id);
  };

  return (
    <motion.div 
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      className="group relative bg-white rounded-2xl border border-[#E8E2D5] overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-300"
    >
      {/* Product Image Frame */}
      <Link href={`/shop/${product.slug}`} className="relative aspect-[3/4] bg-[#F4EFE6] overflow-hidden block">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {product.badge && (
            <motion.span 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase tracking-wider bg-[#F65743] text-white shadow-sm"
            >
              {product.badge}
            </motion.span>
          )}
          {discountPercent > 0 && (
            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#111111] text-white shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Button with micro-spring */}
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          onClick={handleWishlistToggle}
          className={`absolute top-3 right-3 z-10 p-2.5 rounded-full backdrop-blur-md transition-colors shadow-sm ${
            isLiked
              ? 'bg-red-50 text-[#F65743]'
              : 'bg-white/80 text-neutral-600 hover:text-[#F65743] hover:bg-white'
          }`}
          aria-label="Save to Wishlist"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current text-[#F65743]' : ''}`} />
        </motion.button>

        {/* Product Image Preview with Smooth Zoom */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0] || '/mockups/tee-regular-front.svg'}
          alt={product.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Quick Add overlay button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleQuickAdd}
          disabled={isAdded}
          className={`absolute bottom-3 left-3 right-3 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md ${
            isAdded
              ? 'bg-emerald-600 text-white'
              : 'bg-[#111111]/90 text-white hover:bg-[#F65743] backdrop-blur-sm sm:opacity-0 sm:group-hover:opacity-100 sm:translate-y-2 sm:group-hover:translate-y-0'
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4" />
              <span>Added to Cart!</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>Quick Add</span>
            </>
          )}
        </motion.button>
      </Link>

      {/* Product Details */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Category & Rating */}
        <div className="flex items-center justify-between text-xs text-neutral-500 mb-1.5">
          <span className="capitalize font-medium">{product.category}</span>
          <div className="flex items-center gap-1 text-amber-500 font-semibold">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-neutral-400">({product.reviewCount})</span>
          </div>
        </div>

        {/* Product Title */}
        <Link href={`/shop/${product.slug}`} className="block mb-2">
          <h3 className="font-bold text-sm text-[#111111] group-hover:text-[#F65743] transition-colors line-clamp-1">
            {product.title}
          </h3>
        </Link>

        {/* Pricing */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-base font-extrabold text-[#111111]">₹{product.price}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-neutral-400 line-through">₹{product.compareAtPrice}</span>
          )}
        </div>

        {/* Color swatches & sizes */}
        <div className="mt-auto pt-2 border-t border-[#E8E2D5]/50 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((c) => (
              <motion.button
                key={c.name}
                whileHover={{ scale: 1.25 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedColor(c.name);
                }}
                className={`w-4 h-4 rounded-full border transition-all ${
                  selectedColor === c.name ? 'ring-2 ring-[#F65743] scale-110' : 'border-neutral-300'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] text-neutral-400">+{product.colors.length - 4}</span>
            )}
          </div>

          <div className="text-[10px] font-semibold text-neutral-500 uppercase">
            {product.sizes.join(' · ')}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
