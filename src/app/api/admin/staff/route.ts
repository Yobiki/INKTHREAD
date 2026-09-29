import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '../../../../lib/db/data-store';
import { getAdminSession } from '../../../../lib/auth/admin';
import { Role, User } from '../../../../lib/types';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admins = await db.getAllUsers({ role: 'admin' });
    const staff = await db.getAllUsers({ role: 'staff' });
    return NextResponse.json({ staff: [...admins, ...staff] });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Only super administrators can create staff accounts.' }, { status: 401 });
    }

    const { name, email, phone, password, role = 'staff', permissions = [] } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password required' }, { status: 400 });
    }

    const existing = await db.findUserByEmail(email.trim().toLowerCase());
    if (existing) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser: User = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      name,
      email: email.trim().toLowerCase(),
      phone: phone || '',
      emailVerified: true,
      phoneVerified: true,
      passwordHash,
      role: role as Role,
      permissions: role === 'admin' ? ['all'] : permissions,
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.saveUser(newUser);

    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'STAFF_USER_CREATED',
      entityType: 'USER',
      entityId: newUser.id,
      details: { role, permissions: newUser.permissions },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        permissions: newUser.permissions,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create staff member' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Only super administrators can modify staff permissions.' }, { status: 401 });
    }

    const body = await req.json();
    const { id, name, phone, role, permissions, password } = body;

    if (!id) {
      return NextResponse.json({ error: 'Staff User ID is required.' }, { status: 400 });
    }

    const user = await db.findUserById(id);
    if (!user) {
      return NextResponse.json({ error: 'Staff user not found.' }, { status: 404 });
    }

    const updates: Partial<User> = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (role !== undefined) {
      updates.role = role as Role;
      if (role === 'admin') {
        updates.permissions = ['all'];
      }
    }
    if (permissions !== undefined && updates.role !== 'admin') {
      updates.permissions = permissions;
    }

    if (password && password.trim().length >= 6) {
      const salt = await bcrypt.genSalt(10);
      updates.passwordHash = await bcrypt.hash(password.trim(), salt);
    }

    const updated = await db.updateUser(id, updates);

    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'STAFF_USER_UPDATED',
      entityType: 'USER',
      entityId: id,
      details: { updates: { ...updates, passwordHash: undefined } },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update staff member' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Only super administrators can delete staff.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await req.json();
        id = body.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json({ error: 'Staff User ID is required.' }, { status: 400 });
    }

    if (id === session.user.id) {
      return NextResponse.json({ error: 'Cannot delete your own admin account.' }, { status: 400 });
    }

    const targetUser = await db.findUserById(id);
    if (!targetUser) {
      return NextResponse.json({ error: 'Staff user not found.' }, { status: 404 });
    }

    if (targetUser.email === 'admin@inkthread.in') {
      return NextResponse.json({ error: 'The primary system administrator account cannot be deleted.' }, { status: 403 });
    }

    await db.deleteUser(id);

    await db.addAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'STAFF_USER_DELETED',
      entityType: 'USER',
      entityId: id,
      details: { email: targetUser.email, name: targetUser.name },
    });

    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to delete staff member' }, { status: 500 });
  }
}
