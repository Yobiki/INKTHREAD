import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { 
  IndianRupee, 
  Package, 
  Printer, 
  AlertTriangle, 
  ArrowUpRight, 
  ExternalLink,
  ChevronRight 
} from 'lucide-react';
import { db } from '../../lib/db/data-store';
import { getAdminSession, hasPermission } from '../../lib/auth/admin';
import { Layers, Tag, Globe, Users, Layout } from 'lucide-react';
import { getLowStockAlerts } from '../../lib/inventory/tracker';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const orders = await db.getAllOrders();
  const lowStockAlerts = await getLowStockAlerts();

  const totalRevenue = orders
    .filter((o) => o.payment.status === 'captured')
    .reduce((acc, o) => acc + o.pricing.total, 0);

  const printQueueOrders = orders.filter(
    (o) => o.fulfillment.status === 'confirmed' || o.fulfillment.status === 'printing'
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
          Command Center
        </span>
        <h1 className="text-3xl font-black text-[#141414] mt-1">Production & Store Overview</h1>
      </div>

            {/* Quick Access Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(session?.user.role === 'admin' || hasPermission(session?.user || { role: '' }, 'products:manage')) && (
          <Link
            href="/admin/products"
            className="p-5 bg-white rounded-3xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-neutral-900 block group-hover:text-[#FF5A36] transition-colors">
                  Product Catalog
                </span>
                <span className="text-[11px] text-neutral-400">Add, edit, delete & upload imagery</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}

        {(session?.user.role === 'admin' || hasPermission(session?.user || { role: '' }, 'website:manage') || hasPermission(session?.user || { role: '' }, 'cms:manage')) && (
          <Link
            href="/admin/cms"
            className="p-5 bg-white rounded-3xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Layout className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-neutral-900 block group-hover:text-[#FF5A36] transition-colors">
                  Website, Logo & Menu
                </span>
                <span className="text-[11px] text-neutral-400">Customize brand, hero & navigation</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}

        {(session?.user.role === 'admin' || hasPermission(session?.user || { role: '' }, 'pricing:manage')) && (
          <Link
            href="/admin/pricing"
            className="p-5 bg-white rounded-3xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-neutral-900 block group-hover:text-[#FF5A36] transition-colors">
                  Pricing & Coupons
                </span>
                <span className="text-[11px] text-neutral-400">Garment rates & promo discounts</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}

        {(session?.user.role === 'admin' || hasPermission(session?.user || { role: '' }, 'orders:manage')) && (
          <Link
            href="/admin/orders"
            className="p-5 bg-white rounded-3xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-neutral-900 block group-hover:text-[#FF5A36] transition-colors">
                  Fulfillment & Orders
                </span>
                <span className="text-[11px] text-neutral-400">DTG queue & print production assets</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}

        {(session?.user.role === 'admin' || hasPermission(session?.user || { role: '' }, 'seo:manage')) && (
          <Link
            href="/admin/seo"
            className="p-5 bg-white rounded-3xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-neutral-900 block group-hover:text-[#FF5A36] transition-colors">
                  Technical SEO
                </span>
                <span className="text-[11px] text-neutral-400">Meta tags, snippet & search console</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}

        {session?.user.role === 'admin' && (
          <Link
            href="/admin/staff"
            className="p-5 bg-white rounded-3xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-neutral-900 text-white flex items-center justify-center">
                <Users className="w-5 h-5 text-[#FF5A36]" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-neutral-900 block group-hover:text-[#FF5A36] transition-colors">
                  Staff & Role Assignment
                </span>
                <span className="text-[11px] text-neutral-400">Assign roles & operational permissions</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              ₹
            </div>
          </div>
          <span className="text-3xl font-black text-[#141414]">₹{totalRevenue.toLocaleString('en-IN')}</span>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
            From {orders.length} total orders
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Print Queue</span>
            <div className="w-8 h-8 rounded-lg bg-[#FF5A36]/10 text-[#FF5A36] flex items-center justify-center font-bold">
              <Printer className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-black text-[#141414]">{printQueueOrders.length}</span>
          <span className="text-[11px] text-neutral-500 font-semibold mt-1 block">
            Awaiting DTG print or QC
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-black text-[#141414]">{orders.length}</span>
          <span className="text-[11px] text-neutral-500 font-semibold mt-1 block">
            All-time placed orders
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Low Stock Warnings</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <span className="text-3xl font-black text-[#141414]">{lowStockAlerts.length}</span>
          <span className="text-[11px] text-amber-700 font-semibold mt-1 block">
            Blanks / Variants below threshold
          </span>
        </div>
      </div>

      {/* Print Queue Quick Action */}
      {printQueueOrders.length > 0 && (
        <div className="bg-[#141414] text-[#FAF7F0] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">
              Action Required
            </span>
            <h3 className="text-xl font-black">
              {printQueueOrders.length} order{printQueueOrders.length > 1 ? 's' : ''} in the Active Printing Queue
            </h3>
            <p className="text-xs text-neutral-400">
              Download 300 DPI production assets and update status to Quality Check or Shipped.
            </p>
          </div>
          <Link
            href="/admin/orders?status=confirmed"
            className="px-6 py-3 rounded-xl bg-[#FF5A36] text-white text-xs font-extrabold uppercase tracking-wider hover:bg-[#E04826] transition-colors shrink-0 text-center"
          >
            Open Print Queue
          </Link>
        </div>
      )}

      {/* Recent Orders Table */}
      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#141414]">Recent Store Orders</h3>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-[#FF5A36] hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF7F0] border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
              <tr>
                <th className="py-3 px-6">Order</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6">Items</th>
                <th className="py-3 px-6">Total</th>
                <th className="py-3 px-6">Payment</th>
                <th className="py-3 px-6">Workflow Status</th>
                <th className="py-3 px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="hover:bg-neutral-50/50">
                  <td className="py-3.5 px-6 font-mono font-bold text-neutral-900">
                    #{order.orderNumber}
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="font-bold text-neutral-900 block">{order.customer.name}</span>
                    <span className="text-[10px] text-neutral-400">{order.customer.phone}</span>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="font-semibold text-neutral-700">
                      {order.items.length} item{order.items.length > 1 ? 's' : ''}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 font-extrabold text-neutral-900">₹{order.pricing.total}</td>
                  <td className="py-3.5 px-6">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        order.payment.status === 'captured'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {order.payment.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="px-2.5 py-1 rounded bg-[#141414] text-white text-[10px] font-bold uppercase">
                      {order.fulfillment.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-6">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-xs font-bold text-[#FF5A36] hover:underline"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
