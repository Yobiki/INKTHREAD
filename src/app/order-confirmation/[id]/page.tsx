import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, Package, MapPin, CreditCard } from 'lucide-react';
import { db } from '../../../lib/db/data-store';
import OrderTimeline from '../../../components/order-timeline';
import { FadeIn, ScaleIn } from '../../../components/ui/motion';

interface Props {
  params: { id: string };
}

export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({ params }: Props) {
  const order = await db.getOrderById(params.id);
  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 overflow-hidden">
      {/* Confirmation Header Banner */}
      <ScaleIn>
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-8 text-center shadow-xs">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#F65743]">
            Order Confirmed
          </span>
          <h1 className="text-3xl font-serif font-bold text-[#111111] mt-1 mb-2">
            Thank you, {order.customer.name}!
          </h1>
          <p className="text-sm text-neutral-500 max-w-md mx-auto">
            We have received your order #{order.orderNumber}. An order receipt has been sent to{' '}
            <span className="font-bold text-neutral-800">{order.customer.email}</span>.
          </p>

          <div className="mt-6 pt-6 border-t border-neutral-100 flex flex-wrap justify-center gap-6 text-xs text-neutral-600">
            <div>
              <span className="text-neutral-400 block font-semibold">Order Number</span>
              <span className="font-mono font-bold text-neutral-900 text-sm">#{order.orderNumber}</span>
            </div>
            <div>
              <span className="text-neutral-400 block font-semibold">Payment Status</span>
              <span className="font-bold text-emerald-700 capitalize">{order.payment.status}</span>
            </div>
            <div>
              <span className="text-neutral-400 block font-semibold">Total Paid</span>
              <span className="font-bold text-[#111111] text-sm">₹{order.pricing.total}</span>
            </div>
          </div>
        </div>
      </ScaleIn>

      {/* Live Order Timeline */}
      <FadeIn direction="up">
        <OrderTimeline
          currentStatus={order.fulfillment.status}
          timeline={order.fulfillment.timeline}
          courierName={order.fulfillment.courierName}
          trackingNumber={order.fulfillment.trackingNumber}
          trackingUrl={order.fulfillment.trackingUrl}
        />
      </FadeIn>

      {/* Order Details & Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Ordered Items */}
        <FadeIn direction="left">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs space-y-4 h-full">
            <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2">
              <Package className="w-4 h-4 text-[#F65743]" />
              <span>Items in this Order ({order.items.length})</span>
            </h3>

            <div className="divide-y divide-neutral-100">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-[#FAF7F0] rounded-xl border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt="" className="w-full h-full object-contain p-0.5" />
                    </div>
                    <div>
                      <span className="font-bold text-neutral-900 block line-clamp-1">{item.title}</span>
                      <span className="text-[10px] text-neutral-500">
                        {item.color} · Size {item.size} · Qty {item.quantity}
                      </span>
                      {item.customDesign && (
                        <span className="text-[10px] font-bold text-[#F65743] block">
                          Print: {item.customDesign.printSides.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="font-bold text-neutral-900">₹{item.totalPrice}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-neutral-100 text-xs space-y-1 text-neutral-600">
              <div className="flex justify-between">
                <span>Items Total</span>
                <span>₹{order.pricing.subtotal}</span>
              </div>
              {order.pricing.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Discount</span>
                  <span>-₹{order.pricing.discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{order.pricing.shipping === 0 ? 'FREE' : `₹${order.pricing.shipping}`}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#111111] pt-2 border-t border-neutral-100">
                <span>Total Amount</span>
                <span className="text-[#F65743]">₹{order.pricing.total}</span>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Shipping & Payment Information */}
        <FadeIn direction="right">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs space-y-6 h-full">
            <div>
              <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-[#F65743]" />
                <span>Delivery Address</span>
              </h3>
              <div className="text-xs text-neutral-600 space-y-1">
                <p className="font-bold text-neutral-900">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </p>
                <p className="pt-1 text-neutral-400">Phone: +91 {order.shippingAddress.phone}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100">
              <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2 mb-3">
                <CreditCard className="w-4 h-4 text-[#F65743]" />
                <span>Payment Details</span>
              </h3>
              <div className="text-xs text-neutral-600 space-y-1">
                <p>Method: <span className="font-bold text-neutral-900 uppercase">{order.payment.provider}</span></p>
                {order.payment.razorpayPaymentId && (
                  <p>Transaction ID: <span className="font-mono">{order.payment.razorpayPaymentId}</span></p>
                )}
                {order.payment.paidAt && (
                  <p>Paid On: {new Date(order.payment.paidAt).toLocaleString('en-IN')}</p>
                )}
              </div>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Action Buttons */}
      <FadeIn direction="up">
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link
            href="/account"
            className="px-8 py-3.5 rounded-xl bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-black transition-all transform hover:-translate-y-0.5 shadow-sm text-center"
          >
            View My Orders & History
          </Link>
          <Link
            href="/shop"
            className="px-8 py-3.5 rounded-xl bg-[#F65743] hover:bg-[#E04826] text-white font-bold text-xs uppercase tracking-wider transition-all transform hover:-translate-y-0.5 shadow-md text-center"
          >
            Continue Shopping
          </Link>
        </div>
      </FadeIn>
    </div>
  );
}
