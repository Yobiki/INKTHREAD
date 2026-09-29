import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '../../../lib/db/data-store';
import { getAdminSession, hasPermission } from '../../../lib/auth/admin';
import { Printer, Filter, ExternalLink, ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersListPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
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
          Your staff account does not have the &quot;orders:manage&quot; permission required to view orders or print assets.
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

  const currentStatus = searchParams.status || 'all';
  const orders = await db.getAllOrders({
    status: currentStatus !== 'all' ? currentStatus : undefined,
  });

  const statuses = [
    { id: 'all', label: 'All Orders' },
    { id: 'placed', label: 'Placed' },
    { id: 'confirmed', label: 'Confirmed (Payment)' },
    { id: 'printing', label: 'Printing Queue' },
    { id: 'qc', label: 'Quality Check' },
    { id: 'packed', label: 'Packed' },
    { id: 'shipped', label: 'Shipped' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
            Fulfillment Queue
          </span>
          <h1 className="text-3xl font-black text-[#141414] mt-1">Orders & Dispatch</h1>
        </div>
        <span className="text-xs font-bold text-neutral-500 bg-white px-3.5 py-1.5 rounded-xl border border-neutral-200 shadow-sm">
          {orders.length} Orders in Queue
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {statuses.map((s) => (
          <Link
            key={s.id}
            href={s.id === 'all' ? '/admin/orders' : `/admin/orders?status=${s.id}`}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
              currentStatus === s.id
                ? 'bg-[#141414] text-white'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF7F0] border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
              <tr>
                <th className="py-3 px-6">Order ID</th>
                <th className="py-3 px-6">Date</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6">Garment Items</th>
                <th className="py-3 px-6">Total (INR)</th>
                <th className="py-3 px-6">Order Status</th>
                <th className="py-3 px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-400">
                    No orders found in &quot;{currentStatus}&quot; status.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const hasCustom = order.items.some((i) => i.itemType === 'custom' || Boolean(i.customDesign));

                  return (
                    <tr key={order.id} className="hover:bg-neutral-50/50">
                      <td className="py-3.5 px-6 font-mono font-bold text-neutral-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5 px-6 text-neutral-500">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="font-bold text-neutral-900 block">
                          {order.shippingAddress.fullName}
                        </span>
                        <span className="text-[10px] text-neutral-400">
                          {order.shippingAddress.city}, {order.shippingAddress.state}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="font-semibold text-neutral-800">
                          {order.items.length} items
                        </span>
                        {hasCustom && (
                          <span className="ml-2 text-[10px] font-bold bg-[#FF5A36]/10 text-[#FF5A36] px-1.5 py-0.5 rounded">
                            Custom Print
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 font-bold text-neutral-900">
                        ₹{order.pricing.total}
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase ${
                            order.fulfillment.status === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.fulfillment.status === 'printing'
                              ? 'bg-purple-100 text-purple-800'
                              : order.fulfillment.status === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.fulfillment.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="px-3 py-1.5 rounded-lg bg-neutral-900 text-white font-bold text-xs hover:bg-black transition-colors inline-flex items-center gap-1.5"
                        >
                          <span>Manage</span>
                          <ExternalLink className="w-3 h-3 text-[#FF5A36]" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
