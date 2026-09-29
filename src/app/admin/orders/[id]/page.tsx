import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ChevronLeft, Package, User, MapPin, CreditCard, Download } from 'lucide-react';
import { db } from '../../../../lib/db/data-store';
import OrderAdminControls from '../../../../components/admin/order-admin-controls';
import { getAdminSession, hasPermission } from '../../../../lib/auth/admin';
import { ShieldAlert } from 'lucide-react';

interface Props {
  params: { id: string };
}

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({ params }: Props) {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const canAccess =
    session.user.role === 'admin' ||
    hasPermission(session.user, 'orders:manage');

  if (!canAccess) {
    return (
      <div className="bg-white rounded-3xl border border-neutral-200 p-10 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-neutral-900">Access Restricted</h2>
        <p className="text-xs text-neutral-500">
          Your staff account does not have permission to view or manage individual order production assets.
        </p>
        <Link
          href="/admin"
          className="inline-block px-5 py-2.5 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-black transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const order = await db.getOrderById(params.id);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-black mb-2"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All Orders</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h1 className="text-3xl font-black text-[#141414]">
            Order #{order.orderNumber}
          </h1>
          <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-[#141414] text-white">
            {order.fulfillment.status}
          </span>
        </div>
        <p className="text-xs text-neutral-500 mt-1">
          Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
        </p>
      </div>

      {/* Admin Workflow Status Controls */}
      <OrderAdminControls order={order} />

      {/* Order Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Customer & Shipping */}
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
            <User className="w-4 h-4 text-[#FF5A36]" />
            <span>Customer & Delivery Details</span>
          </h3>

          <div className="text-xs text-neutral-600 space-y-2">
            <div>
              <span className="text-neutral-400 block font-semibold">Name</span>
              <span className="font-bold text-neutral-900 text-sm">{order.customer.name}</span>
            </div>
            <div>
              <span className="text-neutral-400 block font-semibold">Email & Phone</span>
              <span className="text-neutral-900 font-medium">
                {order.customer.email} · +91 {order.customer.phone}
              </span>
            </div>
            <div className="pt-2 border-t border-neutral-100">
              <span className="text-neutral-400 block font-semibold">Shipping Address</span>
              <p className="font-medium text-neutral-900">
                {order.shippingAddress.addressLine1}
                {order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </p>
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#FF5A36]" />
            <span>Financial & Payment Details</span>
          </h3>

          <div className="text-xs text-neutral-600 space-y-2">
            <div className="flex justify-between">
              <span>Provider</span>
              <span className="font-bold uppercase text-neutral-900">{order.payment.provider}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment Status</span>
              <span className="font-bold text-emerald-700 capitalize">{order.payment.status}</span>
            </div>
            {order.payment.razorpayPaymentId && (
              <div className="flex justify-between">
                <span>Razorpay Payment ID</span>
                <span className="font-mono text-neutral-900">{order.payment.razorpayPaymentId}</span>
              </div>
            )}
            <div className="pt-3 border-t border-neutral-100 space-y-1">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>₹{order.pricing.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <span>-₹{order.pricing.discount}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>₹{order.pricing.shipping}</span>
              </div>
              <div className="flex justify-between">
                <span>GST Tax</span>
                <span>₹{order.pricing.tax}</span>
              </div>
              <div className="flex justify-between font-black text-sm text-[#141414] pt-2 border-t border-neutral-100">
                <span>Grand Total</span>
                <span className="text-[#FF5A36]">₹{order.pricing.total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ordered Items Table */}
      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-neutral-100">
          <h3 className="font-extrabold text-sm text-[#141414]">Garment Line Items</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF7F0] border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
              <tr>
                <th className="py-3 px-6">Product Item</th>
                <th className="py-3 px-6">Silhouette</th>
                <th className="py-3 px-6">Color</th>
                <th className="py-3 px-6">Size</th>
                <th className="py-3 px-6">Quantity</th>
                <th className="py-3 px-6">Unit Price</th>
                <th className="py-3 px-6">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {order.items.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50/50">
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-neutral-100 rounded border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image} alt="" className="w-full h-full object-contain" />
                      </div>
                      <div>
                        <span className="font-bold text-neutral-900 block">{item.title}</span>
                        {item.customDesign && (
                          <span className="text-[10px] text-[#FF5A36] font-bold">
                            Print: {item.customDesign.printSides.toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 font-bold uppercase">{item.teeType}</td>
                  <td className="py-3.5 px-6 font-semibold">{item.color}</td>
                  <td className="py-3.5 px-6 font-black">{item.size}</td>
                  <td className="py-3.5 px-6 font-bold">{item.quantity}</td>
                  <td className="py-3.5 px-6">₹{item.unitPrice}</td>
                  <td className="py-3.5 px-6 font-black">₹{item.totalPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
