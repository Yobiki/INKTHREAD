import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Package, ExternalLink, ChevronLeft } from 'lucide-react';
import { db } from '../../../lib/db/data-store';
import { getCustomerSession } from '../../../lib/auth/customer';

export const dynamic = 'force-dynamic';

export default async function AccountOrdersPage() {
  const user = await getCustomerSession();
  if (!user) {
    redirect('/auth/login?redirect=/account/orders');
  }

  const orders = await db.getUserOrders(user.id);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between pb-6 border-b border-[#E8E2D5]">
        <div>
          <Link
            href="/account"
            className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500 hover:text-black mb-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-3xl font-black text-[#141414]">My Orders ({orders.length})</h1>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
          <Package className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h3 className="font-extrabold text-base text-neutral-900 mb-1">No orders found</h3>
          <p className="text-xs text-neutral-500 mb-6">You haven't made any purchases yet.</p>
          <Link
            href="/shop"
            className="px-6 py-2.5 rounded-xl bg-[#141414] text-white text-xs font-bold hover:bg-black transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-neutral-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-sm text-[#141414]">
                      #{order.orderNumber}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#FF5A36] text-white">
                      {order.fulfillment.status}
                    </span>
                  </div>
                  <span className="text-xs text-neutral-400 mt-1 block">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-neutral-400 uppercase font-semibold block">Total</span>
                    <span className="font-black text-base text-[#141414]">₹{order.pricing.total}</span>
                  </div>
                  <Link
                    href={`/order-confirmation/${order.orderNumber}`}
                    className="px-4 py-2 rounded-xl bg-[#141414] text-white text-xs font-bold hover:bg-black transition-colors flex items-center gap-1.5"
                  >
                    <span>Track Order</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Items List */}
              <div className="divide-y divide-neutral-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-14 bg-[#FAF7F0] rounded-xl border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image} alt="" className="w-full h-full object-contain p-0.5" />
                      </div>
                      <div>
                        <span className="font-bold text-neutral-900 block">{item.title}</span>
                        <span className="text-[11px] text-neutral-500">
                          {item.color} · Size {item.size} · Quantity {item.quantity}
                        </span>
                      </div>
                    </div>
                    <span className="font-bold text-neutral-900">₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
