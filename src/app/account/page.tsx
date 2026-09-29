import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { 
  Package, 
  Palette, 
  MapPin, 
  ShieldCheck, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { db } from '../../lib/db/data-store';
import { getCustomerSession } from '../../lib/auth/customer';
import { FadeIn, HoverCard } from '../../components/ui/motion';

export const dynamic = 'force-dynamic';

export default async function AccountDashboardPage() {
  const user = await getCustomerSession();
  if (!user) {
    redirect('/auth/login?redirect=/account');
  }

  const orders = await db.getUserOrders(user.id);
  const designs = await db.getUserDesigns(user.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 overflow-hidden">
      {/* Account Header */}
      <FadeIn direction="up">
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 mb-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#111111] text-white flex items-center justify-center font-bold text-2xl shadow-sm">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-serif font-bold text-[#111111]">{user.name}</h1>
                {user.emailVerified && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">{user.email} · +91 {user.phone}</p>
            </div>
          </div>

          {/* Quick Nav Badges */}
          <div className="flex flex-wrap gap-2">
            <Link
              href="/account/orders"
              className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-800 transition-all transform hover:-translate-y-0.5"
            >
              My Orders ({orders.length})
            </Link>
            <Link
              href="/account/designs"
              className="px-4 py-2 rounded-xl bg-[#F65743]/10 hover:bg-[#F65743]/20 text-xs font-bold text-[#F65743] transition-all transform hover:-translate-y-0.5"
            >
              Saved Designs ({designs.length})
            </Link>
            <Link
              href="/account/wishlist"
              className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-800 transition-all transform hover:-translate-y-0.5"
            >
              Wishlist ({user.wishlist?.length || 0})
            </Link>
          </div>
        </div>
      </FadeIn>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Recent Orders (8 Cols) */}
        <FadeIn direction="left" className="lg:col-span-8">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h2 className="font-serif font-bold text-xl text-[#111111] flex items-center gap-2">
                <Package className="w-5 h-5 text-[#F65743]" />
                <span>Recent Orders</span>
              </h2>
              <Link
                href="/account/orders"
                className="text-xs font-bold text-[#F65743] hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-xs text-neutral-500 mb-4">You have not placed any orders yet.</p>
                <Link
                  href="/shop"
                  className="px-6 py-2.5 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-black transition-all shadow-sm"
                >
                  Shop T-Shirts
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.slice(0, 3).map((order) => (
                  <HoverCard
                    key={order.id}
                    liftDistance={-3}
                    className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4 shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-200/80">
                      <div>
                        <span className="font-mono font-bold text-sm text-neutral-900 block">
                          #{order.orderNumber}
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-extrabold uppercase px-2.5 py-1 rounded bg-[#111111] text-white">
                          {order.fulfillment.status}
                        </span>
                        <Link
                          href={`/order-confirmation/${order.orderNumber}`}
                          className="text-xs font-bold text-[#F65743] hover:underline flex items-center gap-0.5"
                        >
                          Track <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-700">
                          {order.items.length} item{order.items.length > 1 ? 's' : ''}
                        </span>
                        <span className="text-neutral-400">·</span>
                        <span className="text-neutral-500 line-clamp-1 max-w-xs">
                          {order.items.map((i) => i.title).join(', ')}
                        </span>
                      </div>
                      <span className="font-bold text-sm text-[#111111]">₹{order.pricing.total}</span>
                    </div>
                  </HoverCard>
                ))}
              </div>
            )}
          </div>
        </FadeIn>

        {/* Account Shortcuts & Info (4 Cols) */}
        <FadeIn direction="right" className="lg:col-span-4 space-y-6">
          {/* Saved Custom Designs */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#F65743]" />
                <span>My Custom Studio</span>
              </h3>
              <Link href="/create-your-own" className="text-xs font-bold text-[#F65743] hover:underline">
                New Design
              </Link>
            </div>
            <p className="text-xs text-neutral-500">
              You have {designs.length} saved custom designs. Re-open any design to edit or reorder instantly.
            </p>
            <Link
              href="/account/designs"
              className="block w-full py-2.5 text-center rounded-xl border border-neutral-300 text-xs font-bold text-neutral-800 hover:bg-neutral-50 transition-colors"
            >
              Browse Saved Designs
            </Link>
          </div>

          {/* Addresses */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-base text-neutral-800 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#F65743]" />
              <span>Delivery Addresses</span>
            </h3>
            <p className="text-xs text-neutral-500">
              Manage your delivery addresses for seamless 1-click checkout.
            </p>
            <Link
              href="/account/addresses"
              className="block w-full py-2.5 text-center rounded-xl border border-neutral-300 text-xs font-bold text-neutral-800 hover:bg-neutral-50 transition-colors"
            >
              Manage Addresses
            </Link>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
