import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getAdminSession } from '../../../../lib/auth/admin';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const logs = await db.getAuditLogs(150);
    return NextResponse.json({ logs });
  } catch {
    return NextResponse.json({ error: 'Failed to retrieve audit logs' }, { status: 500 });
  }
}
