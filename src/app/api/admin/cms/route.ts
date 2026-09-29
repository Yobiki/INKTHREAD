import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/db/data-store';
import { getAdminSession, hasPermission } from '../../../../lib/auth/admin';

export async function GET() {
  try {
    const settings = await db.getSiteSettings();
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const canEditWebsite =
      session.user.role === 'admin' ||
      hasPermission(session.user, 'website:manage') ||
      hasPermission(session.user, 'cms:manage') ||
      hasPermission(session.user, 'seo:manage');

    if (!canEditWebsite) {
      return NextResponse.json(
        { error: 'Forbidden. You do not have permission to modify website content or settings.' },
        { status: 403 }
      );
    }

    const newSettings = await req.json();
    const updated = await db.updateSiteSettings(newSettings);

    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'CMS_SETTINGS_UPDATE',
      entityType: 'CMS',
      entityId: 'site_settings',
    });

    return NextResponse.json({ success: true, settings: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
