import React from 'react';
import { db } from '../../../lib/db/data-store';
import { getAdminSession } from '../../../lib/auth/admin';
import StaffManager from '../../../components/admin/staff-manager';
import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminStaffPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  if (session.user.role !== 'admin') {
    return (
      <div className="bg-white rounded-3xl border border-neutral-200 p-10 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-neutral-900">Super Admin Only</h2>
        <p className="text-xs text-neutral-500">
          Only master administrators have permission to invite, edit, or configure staff accounts and access privileges.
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

  const admins = await db.getAllUsers({ role: 'admin' });
  const staff = await db.getAllUsers({ role: 'staff' });

  return <StaffManager initialStaff={[...admins, ...staff]} />;
}
