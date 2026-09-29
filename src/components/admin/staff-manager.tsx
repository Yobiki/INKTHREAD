'use client';

import React, { useState } from 'react';
import { User, Role, StaffPermission } from '../../lib/types';
import {
  Users,
  Shield,
  Plus,
  Key,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Trash2,
  X,
  Lock,
  Layers,
  Tag,
  Printer,
  Globe,
  Layout,
  Package,
  ShieldCheck
} from 'lucide-react';

interface StaffManagerProps {
  initialStaff: User[];
}

interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  role: Role;
  permissions: StaffPermission[];
  badgeColor: string;
}

const ROLE_TEMPLATES: RoleTemplate[] = [
  {
    id: 'super_admin',
    name: 'Super Administrator',
    description: 'Master access to everything: website, products, pricing, orders, SEO & staff.',
    role: 'admin',
    permissions: [
      'orders:manage',
      'products:manage',
      'inventory:manage',
      'pricing:manage',
      'website:manage',
      'cms:manage',
      'seo:manage',
      'staff:manage',
      'audit:read',
    ],
    badgeColor: 'bg-[#141414] text-white',
  },
  {
    id: 'product_manager',
    name: 'Product & Catalog Manager',
    description: 'Add products, edit details, upload product images, delete products, and manage stock.',
    role: 'staff',
    permissions: ['products:manage', 'inventory:manage'],
    badgeColor: 'bg-blue-100 text-blue-800',
  },
  {
    id: 'pricing_manager',
    name: 'Pricing & Coupon Manager',
    description: 'Edit garment base prices, DTG print charges, and manage discount promo coupons.',
    role: 'staff',
    permissions: ['pricing:manage'],
    badgeColor: 'bg-emerald-100 text-emerald-800',
  },
  {
    id: 'fulfillment_operator',
    name: 'Order & Printing Fulfillment Operator',
    description: 'Manage order statuses, DTG printing queue, and download high-res production assets.',
    role: 'staff',
    permissions: ['orders:manage'],
    badgeColor: 'bg-amber-100 text-amber-800',
  },
  {
    id: 'seo_specialist',
    name: 'SEO & Marketing Specialist',
    description: 'Optimize technical SEO, meta titles, Google Search Console, and store announcements.',
    role: 'staff',
    permissions: ['seo:manage', 'cms:manage'],
    badgeColor: 'bg-purple-100 text-purple-800',
  },
  {
    id: 'website_manager',
    name: 'Store & Website Manager',
    description: 'Change website logo, hero image banner, header navigation menu, and brand colors.',
    role: 'staff',
    permissions: ['website:manage', 'cms:manage'],
    badgeColor: 'bg-rose-100 text-rose-800',
  },
  {
    id: 'custom',
    name: 'Custom Role',
    description: 'Pick and choose specific custom permissions using individual checkboxes below.',
    role: 'staff',
    permissions: [],
    badgeColor: 'bg-neutral-100 text-neutral-800',
  },
];

const AVAILABLE_PERMISSIONS: { id: StaffPermission; label: string; description: string; icon: any }[] = [
  {
    id: 'products:manage',
    label: 'Add, Edit & Delete Products',
    description: 'Upload product photos, configure variants, pricing, and remove catalog items.',
    icon: Layers,
  },
  {
    id: 'pricing:manage',
    label: 'Pricing & Promo Coupons',
    description: 'Edit blank prices, print fees, create & delete discount codes.',
    icon: Tag,
  },
  {
    id: 'orders:manage',
    label: 'Orders & DTG Printing Queue',
    description: 'Update shipment status, track courier, and download production print assets.',
    icon: Printer,
  },
  {
    id: 'website:manage',
    label: 'Website Logo, Hero & Menu',
    description: 'Upload brand logo, replace hero banner photography, and edit header menu links.',
    icon: Layout,
  },
  {
    id: 'seo:manage',
    label: 'Technical SEO & Meta Tags',
    description: 'Manage default meta tags, Google Search Console, and search snippet preview.',
    icon: Globe,
  },
  {
    id: 'inventory:manage',
    label: 'Blank Garment Stock Matrix',
    description: 'Adjust available plain T-shirt inventory counts across colors and sizes.',
    icon: Package,
  },
  {
    id: 'cms:manage',
    label: 'Store Policies & Announcements',
    description: 'Update shipping, refund, privacy policies, and company contact info.',
    icon: ShieldCheck,
  },
  {
    id: 'audit:read',
    label: 'Security & Audit Logs',
    description: 'Inspect activity logs, administrative changes, and operator logins.',
    icon: Shield,
  },
];

export default function StaffManager({ initialStaff }: StaffManagerProps) {
  const [staffList, setStaffList] = useState<User[]>(initialStaff);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('product_manager');
  const [selectedPermissions, setSelectedPermissions] = useState<StaffPermission[]>([
    'products:manage',
    'inventory:manage',
  ]);

  // Edit Modal State
  const [editingMember, setEditingMember] = useState<User | null>(null);
  const [editRole, setEditRole] = useState<Role>('staff');
  const [editPermissions, setEditPermissions] = useState<string[]>([]);
  const [editPassword, setEditPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Status & Delete
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tmpl = ROLE_TEMPLATES.find((t) => t.id === templateId);
    if (tmpl) {
      setSelectedPermissions(tmpl.permissions);
    }
  };

  const togglePermission = (permId: StaffPermission) => {
    setSelectedTemplateId('custom');
    setSelectedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const toggleEditPermission = (permId: string) => {
    setEditPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    setIsAdding(true);
    setMessage(null);
    setError(null);

    const isSuperAdmin = selectedTemplateId === 'super_admin';
    const role: Role = isSuperAdmin ? 'admin' : 'staff';
    const perms = isSuperAdmin ? ['all'] : selectedPermissions;

    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role,
          permissions: perms,
        }),
      });

      const data = await res.json();

      if (res.ok && data.user) {
        setStaffList((prev) => [...prev, data.user]);
        setName('');
        setEmail('');
        setPhone('');
        setPassword('');
        setSelectedTemplateId('product_manager');
        setSelectedPermissions(['products:manage', 'inventory:manage']);
        setMessage(`Staff account for ${data.user.name} created successfully!`);
      } else {
        setError(data.error || 'Failed to create staff account.');
      }
    } catch {
      setError('Network error creating staff member.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleOpenEdit = (member: User) => {
    setEditingMember(member);
    setEditRole(member.role);
    setEditPermissions(member.permissions || []);
    setEditPassword('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    setIsUpdating(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/staff', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingMember.id,
          role: editRole,
          permissions: editRole === 'admin' ? ['all'] : editPermissions,
          password: editPassword || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        setStaffList((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        setMessage(`Updated permissions for ${editingMember.name} successfully.`);
        setEditingMember(null);
      } else {
        setError(data.error || 'Failed to update staff member.');
      }
    } catch {
      setError('Network error updating staff permissions.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteStaff = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/staff?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        setStaffList((prev) => prev.filter((u) => u.id !== id));
        setDeleteConfirmId(null);
        setMessage('Staff member deleted successfully.');
      } else {
        alert(data.error || 'Failed to delete staff member.');
      }
    } catch {
      alert('Network error deleting staff account.');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
            Role-Based Access Control
          </span>
          <h2 className="text-3xl font-black text-[#141414] mt-1">Staff Members & Assigned Roles</h2>
          <p className="text-xs text-neutral-500 mt-1">
            Assign granular operational permissions to staff (Product Catalog, Pricing, Orders, SEO, Website).
          </p>
        </div>
      </div>

      {message && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Staff Members List */}
      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#141414] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#FF5A36]" />
            <span>Active Team Accounts ({staffList.length})</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF7F0] border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
              <tr>
                <th className="py-3.5 px-6">Staff Member</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Assigned Permissions</th>
                <th className="py-3.5 px-6">MFA Security</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {staffList.map((member) => {
                const isAdmin = member.role === 'admin';
                const perms = member.permissions || [];

                return (
                  <tr key={member.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                          {member.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-extrabold text-neutral-900 block">{member.name}</span>
                          <span className="text-[10px] text-neutral-500 font-mono block">{member.email}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase ${
                          isAdmin ? 'bg-[#141414] text-white shadow-xs' : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        {isAdmin ? 'Administrator' : 'Staff Member'}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      {isAdmin ? (
                        <span className="font-extrabold text-[#FF5A36] text-xs flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5" />
                          <span>Full Master Access</span>
                        </span>
                      ) : perms.length === 0 ? (
                        <span className="text-neutral-400 italic text-[11px]">Read Only / Dashboard</span>
                      ) : (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {perms.map((p) => {
                            const found = AVAILABLE_PERMISSIONS.find((ap) => ap.id === p);
                            return (
                              <span
                                key={p}
                                className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 text-[10px] font-bold"
                              >
                                {found ? found.label.split('&')[0].trim() : p}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-6">
                      {member.mfaEnabled ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          Active 2FA
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded">
                          Disabled
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(member)}
                          className="p-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-100 transition-colors"
                          title="Edit Permissions"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {member.email !== 'admin@inkthread.in' && (
                          deleteConfirmId === member.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDeleteStaff(member.id)}
                                className="px-2 py-1 bg-red-600 text-white text-[10px] font-bold rounded hover:bg-red-700"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 bg-neutral-200 text-neutral-700 text-[10px] font-bold rounded"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(member.id)}
                              className="p-2 rounded-lg border border-neutral-200 text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete Staff"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Staff Member Form */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h3 className="font-black text-base text-[#141414] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#FF5A36]" />
            <span>Add New Staff Account & Assign Role</span>
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Create login credentials and choose which modules (Products, Pricing, Orders, SEO, Website) this member can control.
          </p>
        </div>

        <form onSubmit={handleAddStaff} className="space-y-6">
          {/* Identity Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@inkthread.in"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Temporary Password *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Role Template Selector */}
          <div className="pt-2">
            <label className="text-xs font-black uppercase tracking-wider text-neutral-700 block mb-2">
              Select Role Template / Responsibilities
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ROLE_TEMPLATES.map((tmpl) => {
                const isSelected = selectedTemplateId === tmpl.id;
                return (
                  <div
                    key={tmpl.id}
                    onClick={() => handleTemplateChange(tmpl.id)}
                    className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#FF5A36] bg-[#FF5A36]/5 shadow-sm'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-extrabold text-xs text-neutral-900">{tmpl.name}</span>
                        {isSelected && <span className="w-2 h-2 rounded-full bg-[#FF5A36]" />}
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-relaxed">{tmpl.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Granular Checkboxes */}
          {selectedTemplateId !== 'super_admin' && (
            <div className="pt-2">
              <label className="text-xs font-black uppercase tracking-wider text-neutral-700 block mb-2">
                Granular Permissions Included:
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {AVAILABLE_PERMISSIONS.map((perm) => {
                  const isChecked = selectedPermissions.includes(perm.id);
                  const Icon = perm.icon;

                  return (
                    <label
                      key={perm.id}
                      className={`flex items-start gap-3 p-3 rounded-2xl border transition-colors cursor-pointer ${
                        isChecked
                          ? 'border-neutral-900 bg-neutral-900/5'
                          : 'border-neutral-200 bg-white hover:bg-neutral-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => togglePermission(perm.id)}
                        className="accent-[#FF5A36] rounded mt-0.5"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-xs text-neutral-900">
                          <Icon className="w-3.5 h-3.5 text-[#FF5A36]" />
                          <span>{perm.label}</span>
                        </div>
                        <p className="text-[10.5px] text-neutral-500 mt-0.5">{perm.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-neutral-100 flex justify-end">
            <button
              type="submit"
              disabled={isAdding}
              className="px-7 py-3 rounded-2xl bg-[#141414] hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider transition-all disabled:opacity-50 shadow-sm"
            >
              {isAdding ? 'Creating Account...' : 'Create Staff Member'}
            </button>
          </div>
        </form>
      </div>

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF5A36]">
                  Modify Permissions
                </span>
                <h3 className="text-xl font-black text-[#141414]">
                  Edit {editingMember.name}
                </h3>
              </div>
              <button
                onClick={() => setEditingMember(null)}
                className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Role Type</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as Role)}
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
                >
                  <option value="staff">Staff Member</option>
                  <option value="admin">Super Administrator (Full Master Access)</option>
                </select>
              </div>

              {editRole === 'staff' && (
                <div>
                  <label className="text-xs font-bold text-neutral-600 block mb-2">
                    Assigned Capabilities
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                    {AVAILABLE_PERMISSIONS.map((perm) => (
                      <label
                        key={perm.id}
                        className="flex items-center gap-2 p-2.5 rounded-xl border border-neutral-200 text-xs cursor-pointer hover:bg-neutral-50"
                      >
                        <input
                          type="checkbox"
                          checked={editPermissions.includes(perm.id)}
                          onChange={() => toggleEditPermission(perm.id)}
                          className="accent-[#FF5A36] rounded"
                        />
                        <span className="font-semibold text-neutral-800">{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Reset Password (Leave blank to keep current)
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-6 py-2 rounded-xl bg-[#141414] hover:bg-black text-white text-xs font-bold transition-all disabled:opacity-50"
                >
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
