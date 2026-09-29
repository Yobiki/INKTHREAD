'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Trash2,
  Edit2,
  Tag,
  ArrowRight,
  ShieldCheck,
  Truck,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../lib/cart-context';

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    itemCount,
    priceBreakdown,
    couponCode,
    applyCoupon,
    removeCoupon,
    couponError,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;

    setIsApplying(true);
    await applyCoupon(inputCoupon.trim());
    setIsApplying(false);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="w-20 h-20 rounded-full bg-white border border-[#E8E2D5] flex items-center justify-center mx-auto mb-6 shadow-sm"
        >
          <ShoppingBag className="w-10 h-10 text-neutral-400" />
        </motion.div>
        <h1 className="text-3xl font-serif font-bold text-[#111111] mb-2">Your Shopping Cart is Empty</h1>
        <p className="text-sm text-neutral-500 max-w-md mx-auto mb-8">
          You haven't added any items yet. Browse our curated streetwear collection or start designing a custom tee.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/create-your-own"
              className="block px-8 py-3.5 rounded-xl bg-[#F65743] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#E04834] transition-colors shadow-lg"
            >
              Create Custom T-Shirt
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/shop"
              className="block px-8 py-3.5 rounded-xl bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-black transition-colors"
            >
              Shop T-Shirts
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between pb-6 border-b border-[#E8E2D5] mb-8"
      >
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F65743]">
            Review Bag
          </span>
          <h1 className="text-3xl font-serif font-bold text-[#111111] mt-1">Shopping Cart ({itemCount} items)</h1>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-red-600 hover:underline"
        >
          Clear All Items
        </button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Cart Items List (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.cartItemId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30, height: 0, marginBottom: 0, padding: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl border border-[#E8E2D5] p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between shadow-xs overflow-hidden"
              >
                {/* Thumbnail */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="relative w-20 h-24 rounded-2xl bg-[#FAF7F0] border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image || '/mockups/tee-regular-front.svg'}
                      alt={item.title}
                      className="w-full h-full object-contain p-1"
                    />
                    {item.itemType === 'custom' && (
                      <span className="absolute bottom-1 left-1 right-1 text-[8px] font-black uppercase text-center bg-[#F65743] text-white py-0.5 rounded">
                        CUSTOM
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-sm text-[#111111] line-clamp-1">{item.title}</h3>
                    <div className="text-xs text-neutral-500 mt-1 space-y-0.5">
                      <p>
                        Color: <span className="font-semibold text-neutral-800">{item.color}</span>
                      </p>
                      <p>
                        Size: <span className="font-semibold text-neutral-800">{item.size}</span>
                        {item.printSides && (
                          <span> • Print: <span className="uppercase text-[#F65743] font-bold">{item.printSides}</span></span>
                        )}
                      </p>
                    </div>

                    {item.customDesignId && (
                      <Link
                        href={`/create-your-own?designId=${item.customDesignId}`}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F65743] hover:underline mt-2"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit Customization</span>
                      </Link>
                    )}
                  </div>
                </div>

                {/* Quantity & Pricing */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                  <span className="text-base font-serif font-bold text-[#111111]">₹{item.totalPrice}</span>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50">
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-neutral-200"
                      >
                        -
                      </motion.button>
                      <span className="px-3 py-1 text-xs font-extrabold">{item.quantity}</span>
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-neutral-200"
                      >
                        +
                      </motion.button>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.15, color: '#dc2626' }}
                      whileTap={{ scale: 0.85 }}
                      onClick={() => removeItem(item.cartItemId)}
                      className="p-1.5 text-neutral-400 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-bold text-neutral-600 hover:text-[#F65743] mt-4 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {/* Price Breakdown & Checkout Summary (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Coupon Box */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-neutral-700 mb-3 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-[#F65743]" />
              <span>Have a Promo Coupon?</span>
            </h3>

            {couponCode ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div>
                  <span className="font-mono font-bold text-xs text-emerald-800">{couponCode}</span>
                  <span className="text-[11px] text-emerald-700 block">Applied: -₹{priceBreakdown.discount}</span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code (e.g. INK10)"
                  value={inputCoupon}
                  onChange={(e) => setInputCoupon(e.target.value.toUpperCase())}
                  className="flex-1 px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  type="submit"
                  disabled={isApplying}
                  className="px-5 py-2 bg-[#111111] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors disabled:opacity-50"
                >
                  {isApplying ? 'Applying...' : 'Apply'}
                </motion.button>
              </form>
            )}

            {couponError && (
              <p className="text-xs text-red-600 font-semibold mt-2">{couponError}</p>
            )}
          </div>

          {/* Itemized Order Summary */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-base text-neutral-900">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-neutral-900">
                  ₹{priceBreakdown.subtotal - priceBreakdown.customizationCharges}
                </span>
              </div>

              {priceBreakdown.customizationCharges > 0 && (
                <div className="flex justify-between">
                  <span>DTG Customization Charges</span>
                  <span className="font-semibold text-neutral-900">
                    ₹{priceBreakdown.customizationCharges}
                  </span>
                </div>
              )}

              {priceBreakdown.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Promo Discount ({couponCode})</span>
                  <span>-₹{priceBreakdown.discount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping Delivery Fee</span>
                <span className="font-semibold text-neutral-900">
                  {priceBreakdown.shipping === 0 ? (
                    <span className="text-emerald-700 font-bold">FREE</span>
                  ) : (
                    `₹${priceBreakdown.shipping}`
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Estimated GST Tax ({priceBreakdown.taxRate}%)</span>
                <span className="font-semibold text-neutral-900">₹{priceBreakdown.tax}</span>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex justify-between text-lg font-serif font-bold text-[#111111]">
                <span>Total Amount</span>
                <span className="text-[#F65743]">₹{priceBreakdown.total}</span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push('/checkout')}
              className="w-full mt-4 py-4 rounded-xl bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 text-[#F65743]" />
            </motion.button>
          </div>

          {/* Assurance */}
          <div className="p-4 rounded-2xl bg-[#FAF7F0] border border-[#E8E2D5] space-y-2 text-xs text-neutral-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#F65743] shrink-0" />
              <span>Free Delivery on orders above ₹999</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#F65743] shrink-0" />
              <span>Secure Razorpay Encrypted Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
