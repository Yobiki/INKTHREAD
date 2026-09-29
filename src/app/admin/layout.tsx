import React from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Printer, 
  Package, 
  Tag, 
  FileText, 
  Globe, 
  Users, 
  ShieldCheck, 
  LogOut, 
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { getAdminSession, hasPermission } from '../../lib/auth/admin';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  // If user is not logged in, render child page (login handles authentication)
  if (!session) {
    return <div className="min-h-screen bg-[#FAF7F0]">{children}</div>;
  }

  const allNavLinks = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, permission: 'any' },
    { label: 'Orders & Print Queue', href: '/admin/orders', icon: Printer, permission: 'orders:manage' },
    { label: 'Product Catalog', href: '/admin/products', icon: Layers, permission: 'products:manage' },
    { label: 'Blank Stock Matrix', href: '/admin/inventory', icon: Package, permission: 'inventory:manage' },
    { label: 'Pricing & Coupons', href: '/admin/pricing', icon: Tag, permission: 'pricing:manage' },
    { label: 'Website & CMS', href: '/admin/cms', icon: FileText, permission: 'website:manage' },
    { label: 'Technical SEO', href: '/admin/seo', icon: Globe, permission: 'seo:manage' },
    { label: 'Staff & Roles', href: '/admin/staff', icon: Users, permission: 'staff:manage' },
    { label: 'Audit Log', href: '/admin/audit-log', icon: ShieldCheck, permission: 'audit:read' },
  ];

  const navLinks = allNavLinks.filter((item) => {
    if (session.user.role === 'admin') return true;
    if (item.permission === 'any') return true;
    if (item.permission === 'website:manage') {
      return (
        hasPermission(session.user, 'website:manage') ||
        hasPermission(session.user, 'cms:manage')
      );
    }
    return hasPermission(session.user, item.permission as any);
  });

  return (
    <div className="min-h-screen bg-[#F4EFE6] flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-[#141414] text-[#FAF7F0] shrink-0 flex flex-col justify-between border-r border-neutral-800">
        <div>
          {/* Admin Header */}
          <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FF5A36] text-white flex items-center justify-center font-black text-base">
                IT
              </div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                INK<span className="text-[#FF5A36]">ADMIN</span>
              </span>
            </Link>
            <Link
              href="/"
              target="_blank"
              className="text-neutral-400 hover:text-white"
              title="Open Live Storefront"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          {/* Current Staff Badge */}
          <div className="px-6 py-4 bg-neutral-900/60 border-b border-neutral-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 uppercase font-bold block">Operator</span>
              <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded ${
                session.user.role === 'admin' ? 'bg-[#FF5A36] text-white' : 'bg-neutral-800 text-neutral-300'
              }`}>
                {session.user.role === 'admin' ? 'Super Admin' : 'Staff'}
              </span>
            </div>
            <span className="text-xs font-bold text-white truncate block mt-0.5">{session.user.name}</span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-neutral-400 font-medium truncate">
                {session.user.role === 'admin'
                  ? 'Master Access'
                  : `${(session.user.permissions || []).length} active permissions`}
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#FF5A36]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-neutral-800 space-y-2">
          <Link
            href="/admin/mfa-setup"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-800/50 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Setup TOTP MFA</span>
          </Link>

          <form action="/api/admin/logout" method="POST">
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Admin Content Canvas */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto max-w-7xl">
        {children}
      </main>
    </div>
  );
}
