import React from 'react';
import { db } from '../../../lib/db/data-store';
import { getAdminSession, hasPermission } from '../../../lib/auth/admin';
import CmsEditor from '../../../components/admin/cms-editor';
import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminCmsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const canAccess =
    session.user.role === 'admin' ||
    hasPermission(session.user, 'website:manage') ||
    hasPermission(session.user, 'cms:manage');

  if (!canAccess) {
    return (
      <div className="bg-white rounded-3xl border border-neutral-200 p-10 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-neutral-900">Access Restricted</h2>
        <p className="text-xs text-neutral-500">
          Your staff account does not have permission to modify storefront branding, hero photography, menu, or policies.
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

  const settings = await db.getSiteSettings();

  return <CmsEditor initialSettings={settings} />;
}
