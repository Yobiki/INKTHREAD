'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Ruler,
  Heart,
  ShoppingBag,
  Zap,
  Check,
  ChevronRight,
  Info,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product } from '../../lib/types';
import { useCart } from '../../lib/cart-context';
import { useAuth } from '../../lib/auth-context';
import ProductCard from '../product-card';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailView({ product, relatedProducts }: ProductDetailViewProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { toggleWishlist, isInWishlist } = useAuth();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Jet Black');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'L');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const isLiked = isInWishlist(product.id);
  const currentColorObj = product.colors.find((c) => c.name === selectedColor) || product.colors[0];

  // Variant stock checking
  const activeVariant = product.variants.find(
    (v) =>
      v.color.toLowerCase() === selectedColor.toLowerCase() &&
      v.size.toUpperCase() === selectedSize.toUpperCase()
  );
  const isOutOfStock = activeVariant ? activeVariant.stock <= 0 : false;
  const stockCount = activeVariant ? activeVariant.stock : 10;

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addItem({
      itemType: 'standard',
      productId: product.id,
      title: product.title,
      teeType: product.teeType,
      color: currentColorObj.name,
      colorHex: currentColorObj.hex,
      size: selectedSize,
      quantity,
      unitPrice: product.price,
      image: product.images[activeImageIndex] || product.images[0] || '/mockups/tee-regular-front.svg',
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    handleAddToCart();
    router.push('/checkout');
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      setPincodeStatus('Available! Express Delivery in 2–4 business days via Blue Dart.');
    } else {
      setPincodeStatus('Please enter a valid 6-digit Indian PIN code.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-xs text-neutral-500 mb-8">
        <button onClick={() => router.push('/')} className="hover:text-black transition-colors">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => router.push('/shop')} className="hover:text-black transition-colors">
          Shop
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button
          onClick={() => router.push(`/shop?category=${product.category}`)}
          className="hover:text-black capitalize transition-colors"
        >
          {product.category}
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111111] font-bold truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Main Grid: Gallery (7 Cols) & Buy Box (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
        {/* Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible shrink-0">
            {product.images.map((img, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-16 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                  activeImageIndex === idx
                    ? 'border-[#F65743] ring-2 ring-[#F65743]/30'
                    : 'border-neutral-200 hover:border-neutral-400 opacity-70'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="w-full h-full object-cover" />
              </motion.button>
            ))}
          </div>

          {/* Main Showcase Image with AnimatePresence */}
          <div className="relative aspect-[3/4] bg-[#F4EFE6] rounded-3xl overflow-hidden border border-[#E8E2D5] flex-grow shadow-sm">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImageIndex}
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="w-full h-full object-cover object-center"
              />
            </AnimatePresence>
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-[#F65743] text-white text-xs font-black uppercase tracking-wider rounded-lg shadow-sm">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        {/* Buy Box */}
        <div className="lg:col-span-5 space-y-6">
          {/* Title & Ratings */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#F65743]">
                {product.teeType.toUpperCase()} SILHOUETTE
              </span>
              <motion.button
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.85 }}
                onClick={() => toggleWishlist(product.id)}
                className={`p-2 rounded-full border transition-colors ${
                  isLiked
                    ? 'bg-red-50 text-[#F65743] border-red-200'
                    : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current text-[#F65743]' : ''}`} />
              </motion.button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#111111] leading-tight">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 bg-[#111111] text-white px-2 py-0.5 rounded-md text-xs font-bold">
                <span>{product.rating.toFixed(1)}</span>
                <Star className="w-3 h-3 fill-current text-amber-400" />
              </div>
              <span className="text-xs text-neutral-500 font-semibold">
                {product.reviewCount} Verified Buyer Reviews
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="p-4 rounded-2xl bg-[#FAF7F0] border border-[#E8E2D5] flex items-baseline justify-between">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-serif font-bold text-[#111111]">₹{product.price}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-sm text-neutral-400 line-through">
                  ₹{product.compareAtPrice}
                </span>
              )}
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
              Inclusive of GST & Taxes
            </span>
          </div>

          {/* Color Selector */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block mb-2.5">
              Fabric Color: <span className="text-[#F65743]">{selectedColor}</span>
            </label>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((c) => (
                <motion.button
                  key={c.name}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 transition-colors ${
                    selectedColor === c.name
                      ? 'border-[#F65743] bg-white shadow-sm'
                      : 'border-neutral-200 hover:border-neutral-300 bg-neutral-50'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-neutral-300"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span className="text-xs font-bold text-neutral-800">{c.name}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Size Selector with Size Chart Trigger */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700">
                Choose Size
              </label>
              <button
                onClick={() => setSizeChartOpen(true)}
                className="text-xs text-[#F65743] font-bold hover:underline flex items-center gap-1"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size Chart</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((s) => (
                <motion.button
                  key={s}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setSelectedSize(s)}
                  className={`w-12 h-12 rounded-xl text-sm font-bold border-2 transition-colors ${
                    selectedSize === s
                      ? 'border-[#111111] bg-[#111111] text-white shadow-md'
                      : 'border-neutral-200 hover:border-neutral-400 bg-white text-neutral-800'
                  }`}
                >
                  {s}
                </motion.button>
              ))}
            </div>

            {isOutOfStock ? (
              <p className="text-xs text-red-600 font-bold mt-2">
                Out of stock for this color & size combination.
              </p>
            ) : stockCount <= 5 ? (
              <p className="text-xs text-amber-600 font-bold mt-2">
                Hurry! Only {stockCount} items left in stock.
              </p>
            ) : null}
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-neutral-300 rounded-xl bg-white overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-neutral-600 hover:bg-neutral-100 font-bold"
                >
                  -
                </button>
                <span className="px-4 py-2.5 text-sm font-extrabold text-neutral-900">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(stockCount, q + 1))}
                  className="px-3.5 py-2.5 text-neutral-600 hover:bg-neutral-100 font-bold"
                >
                  +
                </button>
              </div>

              <motion.button
                whileHover={{ scale: isOutOfStock ? 1 : 1.02, y: isOutOfStock ? 0 : -1 }}
                whileTap={{ scale: isOutOfStock ? 1 : 0.98 }}
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 py-3.5 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-colors shadow-md ${
                  isAdded
                    ? 'bg-emerald-600 text-white'
                    : isOutOfStock
                    ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                    : 'bg-[#111111] hover:bg-black text-white'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5 text-[#F65743]" />
                    <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                  </>
                )}
              </motion.button>
            </div>

            <motion.button
              whileHover={{ scale: isOutOfStock ? 1 : 1.02, y: isOutOfStock ? 0 : -1 }}
              whileTap={{ scale: isOutOfStock ? 1 : 0.98 }}
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`w-full py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-colors shadow-md ${
                isOutOfStock
                  ? 'hidden'
                  : 'bg-[#F65743] hover:bg-[#E04834] text-white shadow-[#F65743]/30'
              }`}
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>Instant Buy Now</span>
            </motion.button>
          </div>

          {/* Delivery & PIN Code Checker */}
          <div className="pt-4 border-t border-neutral-200 space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
              Check PIN Code for Delivery Date
            </span>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit PIN Code"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="flex-1 px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:ring-2 focus:ring-[#F65743] focus:outline-none"
              />
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                className="px-5 py-2 bg-[#111111] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors"
              >
                Check
              </motion.button>
            </form>
            {pincodeStatus && (
              <p
                className={`text-xs font-semibold ${
                  pincodeStatus.startsWith('Available') ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {pincodeStatus}
              </p>
            )}
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-neutral-200 text-xs text-neutral-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#F65743] shrink-0" />
              <span>Free Delivery above ₹999</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#F65743] shrink-0" />
              <span>100% Combed Cotton</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#F65743] shrink-0" />
              <span>7-Day Replacement Policy</span>
            </div>
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#F65743] shrink-0" />
              <span>Made in India</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Care Specifications */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-3xl border border-[#E8E2D5] p-8 sm:p-12 mb-20 shadow-sm"
      >
        <h2 className="text-xl font-serif font-bold text-[#111111] mb-4">Fabric & Construction Details</h2>
        <p className="text-sm text-neutral-600 leading-relaxed max-w-3xl mb-8">
          {product.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-neutral-100">
          <div>
            <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold block mb-1">
              Fabric
            </span>
            <span className="text-sm font-extrabold text-neutral-900">{product.details.fabric}</span>
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold block mb-1">
              Weight / Density
            </span>
            <span className="text-sm font-extrabold text-neutral-900">{product.details.gsm} GSM French Terry</span>
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold block mb-1">
              Fit Profile
            </span>
            <span className="text-sm font-extrabold text-neutral-900">{product.details.fit}</span>
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold block mb-1">
              Wash Care
            </span>
            <span className="text-sm font-extrabold text-neutral-900">{product.details.care}</span>
          </div>
        </div>
      </motion.div>

      {/* Verified Reviews Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-3xl border border-[#E8E2D5] p-8 sm:p-12 mb-20 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-neutral-100">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#111111]">Customer Reviews</h2>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs font-bold text-neutral-700">
                {product.rating} out of 5 based on {product.reviewCount} orders
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {product.reviews.map((rev) => (
            <motion.div 
              key={rev.id} 
              whileHover={{ y: -3 }}
              className="p-5 rounded-2xl bg-[#FAF7F0] border border-[#E8E2D5] transition-shadow shadow-xs"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-neutral-900">{rev.name}</span>
                <span className="text-xs text-neutral-400">{rev.city}</span>
              </div>
              <div className="flex items-center gap-1 text-amber-500 mb-2">
                {[...Array(rev.rating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
                {rev.verified && (
                  <span className="ml-2 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    Verified Purchase
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">{rev.comment}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Related Products Carousel / Grid */}
      {relatedProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-2xl font-serif font-bold text-[#111111] mb-8">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Size Chart Modal with Framer Motion */}
      <AnimatePresence>
        {sizeChartOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeChartOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative z-10"
            >
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100 mb-4">
                <h3 className="font-serif font-bold text-xl text-[#111111]">T-Shirt Size Chart (Inches)</h3>
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSizeChartOpen(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:text-black"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <table className="w-full text-xs text-left mb-6">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
                    <th className="py-2">Size</th>
                    <th className="py-2">Chest (Inches)</th>
                    <th className="py-2">Length (Inches)</th>
                    <th className="py-2">Shoulder (Inches)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  <tr>
                    <td className="py-2.5 font-bold">S</td>
                    <td className="py-2.5">38"</td>
                    <td className="py-2.5">27"</td>
                    <td className="py-2.5">17.5"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-bold">M</td>
                    <td className="py-2.5">40"</td>
                    <td className="py-2.5">28"</td>
                    <td className="py-2.5">18.5"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-bold">L</td>
                    <td className="py-2.5">42"</td>
                    <td className="py-2.5">29"</td>
                    <td className="py-2.5">19.5"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-bold">XL</td>
                    <td className="py-2.5">44"</td>
                    <td className="py-2.5">30"</td>
                    <td className="py-2.5">20.5"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-bold">XXL</td>
                    <td className="py-2.5">46"</td>
                    <td className="py-2.5">31"</td>
                    <td className="py-2.5">21.5"</td>
                  </tr>
                </tbody>
              </table>

              <p className="text-[11px] text-neutral-500 leading-normal">
                * Note: For our Oversized Collection, tees have an intentional boxy drop-shoulder fit with 2–3 inches extra chest ease.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
