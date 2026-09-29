import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminSession } from '../../../lib/auth/admin';
import AdminMfaSetupForm from '../../../components/admin/mfa-setup-form';

export const dynamic = 'force-dynamic';

export default async function AdminMfaSetupPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  return <AdminMfaSetupForm user={session.user} />;
}
