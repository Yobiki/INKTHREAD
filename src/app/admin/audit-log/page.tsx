import React from 'react';
import { db } from '../../../lib/db/data-store';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession, hasPermission } from '../../../lib/auth/admin';
import { ShieldCheck, Clock, User, ShieldAlert } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminAuditLogPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  if (session.user.role !== 'admin' && !hasPermission(session.user, 'audit:read')) {
    return (
      <div className="bg-white rounded-3xl border border-neutral-200 p-10 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-black text-neutral-900">Access Restricted</h2>
        <p className="text-xs text-neutral-500">
          Your staff account does not have permission to view security audit logs.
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

  const logs = await db.getAuditLogs(100);

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
          Compliance & Traceability
        </span>
        <h1 className="text-3xl font-black text-[#141414] mt-1">Security Audit Trail</h1>
        <p className="text-xs text-neutral-500 mt-1">
          Immutable event log of administrative actions, pricing edits, stock overrides, and login sessions.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF7F0] border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
              <tr>
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6">Actor</th>
                <th className="py-3 px-6">Action</th>
                <th className="py-3 px-6">Entity</th>
                <th className="py-3 px-6">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-neutral-50/50">
                  <td className="py-3 px-6 text-neutral-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('en-IN', {
                      dateStyle: 'short',
                      timeStyle: 'medium',
                    })}
                  </td>
                  <td className="py-3 px-6 font-semibold text-neutral-800">
                    <span className="block">{log.actorEmail}</span>
                    <span className="text-[10px] text-neutral-400 uppercase font-bold">{log.actorRole}</span>
                  </td>
                  <td className="py-3 px-6">
                    <span className="font-mono font-bold text-[#FF5A36] text-[11px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-6 font-mono text-neutral-600">
                    {log.entityType} ({log.entityId})
                  </td>
                  <td className="py-3 px-6 text-neutral-500 max-w-xs truncate font-mono text-[10px]">
                    {log.details ? JSON.stringify(log.details) : '—'}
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
