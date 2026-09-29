'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Plus, Trash2, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../../lib/auth-context';
import { Address } from '../../../lib/types';

export default function AccountAddressesPage() {
  const { user, updateUser } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>(user?.addresses || []);
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !addressLine1 || !city || !pincode) return;

    setIsSaving(true);
    const newAddr: Address = {
      id: 'addr_' + Date.now(),
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      isDefault: addresses.length === 0,
    };

    const updated = [...addresses, newAddr];
    setAddresses(updated);
    updateUser({ addresses: updated });

    try {
      await fetch('/api/auth/session', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addresses: updated }),
      });
      setShowForm(false);
      setFullName('');
      setPhone('');
      setAddressLine1('');
      setAddressLine2('');
      setCity('');
      setPincode('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveAddress = async (id?: string) => {
    if (!id) return;
    const updated = addresses.filter((a) => a.id !== id);
    setAddresses(updated);
    updateUser({ addresses: updated });

    try {
      await fetch('/api/auth/session', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addresses: updated }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between pb-6 border-b border-[#E8E2D5]">
        <div>
          <Link
            href="/account"
            className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500 hover:text-black mb-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-3xl font-black text-[#141414]">Saved Delivery Addresses</h1>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 rounded-xl bg-[#141414] text-white text-xs font-bold hover:bg-black transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4 text-[#FF5A36]" />
          <span>{showForm ? 'Cancel' : 'Add New Address'}</span>
        </button>
      </div>

      {/* Add Address Form */}
      {showForm && (
        <form
          onSubmit={handleAddAddress}
          className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-sm space-y-4 animate-in fade-in"
        >
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-neutral-800">
            New Delivery Address
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Receiver's name"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-neutral-600 block mb-1">Address Line 1</label>
              <input
                type="text"
                required
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                placeholder="Flat / House No / Street"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                Area / Locality (Optional)
              </label>
              <input
                type="text"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                placeholder="Area or landmark"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">PIN Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="6-digit PIN"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#FF5A36] text-white text-xs font-bold hover:bg-[#E04826] transition-colors disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </form>
      )}

      {/* Address Cards List */}
      {addresses.length === 0 && !showForm ? (
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center max-w-md mx-auto">
          <MapPin className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h3 className="font-extrabold text-base text-neutral-900 mb-1">No addresses saved</h3>
          <p className="text-xs text-neutral-500 mb-4">
            Add your primary shipping address for speedy checkout.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-black text-sm text-neutral-900">{addr.fullName}</span>
                  {addr.isDefault && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {addr.addressLine1}
                  {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                  <br />
                  {addr.city}, {addr.state} - {addr.pincode}
                </p>
                <p className="text-xs text-neutral-500 mt-2 font-medium">Phone: +91 {addr.phone}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-neutral-100 flex justify-end">
                <button
                  onClick={() => handleRemoveAddress(addr.id)}
                  className="text-xs text-neutral-400 hover:text-red-600 flex items-center gap-1 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
