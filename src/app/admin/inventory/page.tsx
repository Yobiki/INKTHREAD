import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '../../../lib/db/data-store';
import { getAdminSession, hasPermission } from '../../../lib/auth/admin';
import InventoryManager from '../../../components/admin/inventory-manager';
import { ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminInventoryPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  if (session.user.role !== 'admin' && !hasPermission(session.user, 'inventory:manage')) {
    return (
      <div className="bg-white rounded-3xl border border-neutral-200 p-10 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-neutral-900">Access Restricted</h2>
        <p className="text-xs text-neutral-500">
          Your staff account does not have permission to manage blank stock inventory.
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

  const blankTees = await db.getBlankTees();
  const { products } = await db.getProducts({ limit: 100 });

  return <InventoryManager initialBlankTees={blankTees} initialProducts={products} />;
}
