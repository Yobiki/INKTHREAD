'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  Lock, 
  CreditCard, 
  Truck, 
  AlertCircle, 
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../lib/cart-context';
import { useAuth } from '../../lib/auth-context';
import { Address } from '../../lib/types';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi NCR', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, priceBreakdown, couponCode, clearCart } = useCart();
  const { user } = useAuth();

  // Contact Info
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');

  // Address
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Pre-fill user details if logged in
  useEffect(() => {
    if (user) {
      if (!fullName && user.name) setFullName(user.name);
      if (!email && user.email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
      if (user.addresses && user.addresses.length > 0) {
        const addr = user.addresses[0];
        setAddressLine1(addr.addressLine1);
        setAddressLine2(addr.addressLine2 || '');
        setCity(addr.city);
        setState(addr.state);
        setPincode(addr.pincode);
      }
    }
  }, [user, fullName, email, phone]);

  // If cart is empty, redirect to /cart
  useEffect(() => {
    if (items.length === 0) {
      router.push('/cart');
    }
  }, [items, router]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Form validations
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMessage('Please provide complete customer name, email, and phone number.');
      return;
    }
    if (!addressLine1.trim() || !city.trim() || !pincode.trim() || pincode.trim().length !== 6) {
      setErrorMessage('Please provide a valid Indian shipping address with a 6-digit PIN code.');
      return;
    }

    setIsProcessing(true);

    try {
      const shippingAddress: Address = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim() || undefined,
        landmark: landmark.trim() || undefined,
        city: city.trim(),
        state,
        pincode: pincode.trim(),
      };

      // 1. Create order on server
      const createRes = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            name: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
          },
          shippingAddress,
          items,
          couponCode,
          paymentMethod,
        }),
      });

      const orderData = await createRes.json();
      if (!createRes.ok) {
        setErrorMessage(orderData.error || 'Failed to place order.');
        setIsProcessing(false);
        return;
      }

      // If COD, mark complete and redirect
      if (paymentMethod === 'cod') {
        clearCart();
        router.push(`/order-confirmation/${orderData.orderNumber}`);
        return;
      }

      // 2. Razorpay Payment Verification
      const simulatedPaymentId = 'pay_' + Math.random().toString(36).substring(2, 10);
      const simulatedSignature = 'simulated_sig_' + Math.random().toString(36).substring(2, 15);

      const verifyRes = await fetch('/api/checkout/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: orderData.orderId,
          razorpayOrderId: orderData.razorpayOrderId,
          razorpayPaymentId: simulatedPaymentId,
          razorpaySignature: simulatedSignature,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        setErrorMessage(verifyData.error || 'Payment verification failed');
        setIsProcessing(false);
        return;
      }

      // 3. Clear cart and redirect to Order Confirmation
      clearCart();
      router.push(`/order-confirmation/${orderData.orderNumber}`);
    } catch {
      setErrorMessage('An unexpected network error occurred. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="pb-6 border-b border-[#E8E2D5] mb-8"
      >
        <span className="text-xs font-bold uppercase tracking-widest text-[#F65743]">
          Secure Indian Checkout
        </span>
        <h1 className="text-3xl font-serif font-bold text-[#111111] mt-1">Shipping & Payment</h1>
      </motion.div>

      <AnimatePresence>
        {errorMessage && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Form Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Contact Details */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-4"
          >
            <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#F65743]" />
              <span>1. Contact Information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-neutral-600 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Joydip Sarkar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. customer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
                <span className="text-[10px] text-neutral-400 mt-0.5 block">Order receipt will be sent here</span>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Mobile Number (10 digits) *</label>
                <div className="flex">
                  <span className="px-3 py-2.5 bg-neutral-100 border border-r-0 border-neutral-300 rounded-l-xl text-xs font-bold text-neutral-600">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="flex-1 px-4 py-2.5 border border-neutral-300 rounded-r-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                </div>
                <span className="text-[10px] text-neutral-400 mt-0.5 block">For Blue Dart courier dispatch updates</span>
              </div>
            </div>
          </motion.div>

          {/* Shipping Address */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-4"
          >
            <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#F65743]" />
              <span>2. Delivery Address</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Flat, House No., Building, Street *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 402, Green Glen Layout, Bellandur"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-600 block mb-1">
                    Area / Locality (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Outer Ring Road"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-600 block mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Near Ecospace Tech Park"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-600 block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bengaluru"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-600 block mb-1">State *</label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none bg-white cursor-pointer"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-600 block mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="560103"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Payment Method */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-4"
          >
            <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#F65743]" />
              <span>3. Payment Method</span>
            </h3>

            <div className="space-y-3">
              {/* Razorpay Online */}
              <motion.label
                whileHover={{ scale: 1.01 }}
                className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${
                  paymentMethod === 'razorpay'
                    ? 'border-[#F65743] bg-[#F65743]/5'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1 accent-[#F65743]"
                />
                <div>
                  <span className="font-bold text-xs text-neutral-900 block">
                    Online Payment (UPI / Credit Card / Debit Card / NetBanking)
                  </span>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Fast & 100% secure via Razorpay 256-bit SSL encrypted checkout.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-neutral-100 rounded text-neutral-700">
                      GPay / PhonePe / Paytm
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-neutral-100 rounded text-neutral-700">
                      RuPay
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-neutral-100 rounded text-neutral-700">
                      Visa / MasterCard
                    </span>
                  </div>
                </div>
              </motion.label>

              {/* Cash On Delivery */}
              <motion.label
                whileHover={{ scale: 1.01 }}
                className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#F65743] bg-[#F65743]/5'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-[#F65743]"
                />
                <div>
                  <span className="font-bold text-xs text-neutral-900 block">
                    Cash on Delivery (COD)
                  </span>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Pay via cash or UPI QR code at your doorstep upon delivery.
                  </p>
                </div>
              </motion.label>
            </div>
          </motion.div>
        </div>

        {/* Order Summary Box (5 Cols) */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-6"
        >
          <h3 className="font-serif font-bold text-base text-neutral-800">
            Order Review ({items.length} items)
          </h3>

          <div className="divide-y divide-neutral-100 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.cartItemId} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-14 bg-[#FAF7F0] rounded-lg border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt="" className="w-full h-full object-contain p-0.5" />
                  </div>
                  <div>
                    <span className="font-bold text-neutral-900 block line-clamp-1">{item.title}</span>
                    <span className="text-[10px] text-neutral-500">
                      {item.color} · Size {item.size} · Qty {item.quantity}
                    </span>
                  </div>
                </div>
                <span className="font-bold text-neutral-900">₹{item.totalPrice}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-4 border-t border-neutral-100 text-xs text-neutral-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{priceBreakdown.subtotal}</span>
            </div>
            {priceBreakdown.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Discount ({couponCode})</span>
                <span>-₹{priceBreakdown.discount}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span>
                {priceBreakdown.shipping === 0 ? (
                  <span className="text-emerald-700 font-bold">FREE</span>
                ) : (
                  `₹${priceBreakdown.shipping}`
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span>GST ({priceBreakdown.taxRate}%)</span>
              <span>₹{priceBreakdown.tax}</span>
            </div>
            <div className="pt-3 border-t border-neutral-200 flex justify-between text-lg font-serif font-bold text-[#111111]">
              <span>Grand Total</span>
              <span className="text-[#F65743]">₹{priceBreakdown.total}</span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isProcessing}
            className="w-full py-4 rounded-xl bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
          >
            <span>{isProcessing ? 'Processing Secure Payment...' : `Pay ₹${priceBreakdown.total} & Place Order`}</span>
            <ArrowRight className="w-4 h-4 text-[#F65743]" />
          </motion.button>

          <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center gap-2 text-[11px] text-neutral-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Bank-grade encryption. Your card or UPI data is never stored on our servers.</span>
          </div>
        </motion.div>
      </form>
    </div>
  );
}
