'use client';

import React, { useState } from 'react';
import { PricingConfig, Coupon } from '../../lib/types';
import { Save, Plus, Trash2, CheckCircle2, IndianRupee, Tag } from 'lucide-react';

export default function PricingEditor({ initialConfig }: { initialConfig: PricingConfig }) {
  const [config, setConfig] = useState<PricingConfig>(initialConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // New coupon form state
  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState<'percentage' | 'flat'>('percentage');
  const [newValue, setNewValue] = useState<number>(10);
  const [newMinOrder, setNewMinOrder] = useState<number>(999);
  const [newMaxDiscount, setNewMaxDiscount] = useState<number>(300);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        setMessage('Pricing and promotional rules saved successfully!');
      } else {
        setMessage('Failed to save pricing configuration.');
      }
    } catch {
      setMessage('Network error saving pricing.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    const newCoupon: Coupon = {
      code: newCode.trim().toUpperCase(),
      discountType: newType,
      value: newValue,
      minOrderValue: newMinOrder,
      maxDiscount: newType === 'percentage' ? newMaxDiscount : undefined,
      validUntil: '2026-12-31T23:59:59.000Z',
      usageLimit: 500,
      timesUsed: 0,
      isActive: true,
    };

    setConfig({
      ...config,
      coupons: [...config.coupons, newCoupon],
    });

    setNewCode('');
  };

  const handleRemoveCoupon = (code: string) => {
    setConfig({
      ...config,
      coupons: config.coupons.filter((c) => c.code !== code),
    });
  };

  const handleToggleCoupon = (code: string) => {
    setConfig({
      ...config,
      coupons: config.coupons.map((c) =>
        c.code === code ? { ...c, isActive: !c.isActive } : c
      ),
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">
            Revenue & Margins
          </span>
          <h2 className="text-2xl font-black text-[#141414]">Dynamic Pricing & Discounts</h2>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-[#141414] text-white text-xs font-bold hover:bg-black transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4 text-[#FF5A36]" />
          <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Base Garment Prices */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800">
          Base Blank Garment Prices (₹)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Regular Silhouette (₹)
            </label>
            <input
              type="number"
              value={config.basePrices.regular}
              onChange={(e) =>
                setConfig({
                  ...config,
                  basePrices: { ...config.basePrices, regular: Number(e.target.value) },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Oversized 240 GSM (₹)
            </label>
            <input
              type="number"
              value={config.basePrices.oversized}
              onChange={(e) =>
                setConfig({
                  ...config,
                  basePrices: { ...config.basePrices, oversized: Number(e.target.value) },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Full Sleeve Heavyweight (₹)
            </label>
            <input
              type="number"
              value={config.basePrices.full_sleeve}
              onChange={(e) =>
                setConfig({
                  ...config,
                  basePrices: { ...config.basePrices, full_sleeve: Number(e.target.value) },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* DTG Printing Charges */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800">
          DTG Industrial Printing Charges (₹)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Front Print Only (₹)
            </label>
            <input
              type="number"
              value={config.printCharges.front}
              onChange={(e) =>
                setConfig({
                  ...config,
                  printCharges: { ...config.printCharges, front: Number(e.target.value) },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Back Print Only (₹)
            </label>
            <input
              type="number"
              value={config.printCharges.back}
              onChange={(e) =>
                setConfig({
                  ...config,
                  printCharges: { ...config.printCharges, back: Number(e.target.value) },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Both Sides Front + Back (₹)
            </label>
            <input
              type="number"
              value={config.printCharges.both}
              onChange={(e) =>
                setConfig({
                  ...config,
                  printCharges: { ...config.printCharges, both: Number(e.target.value) },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Shipping & GST */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800">
          Shipping & Indian GST
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Free Shipping Min Threshold (₹)
            </label>
            <input
              type="number"
              value={config.freeShippingThreshold}
              onChange={(e) =>
                setConfig({ ...config, freeShippingThreshold: Number(e.target.value) })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Standard Shipping Fee (₹)
            </label>
            <input
              type="number"
              value={config.standardShippingFee}
              onChange={(e) =>
                setConfig({ ...config, standardShippingFee: Number(e.target.value) })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Apparel GST Rate (%)
            </label>
            <input
              type="number"
              value={config.gstPercentage}
              onChange={(e) =>
                setConfig({ ...config, gstPercentage: Number(e.target.value) })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Coupons & Promo Codes */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#FF5A36]" />
          <span>Active Promo Codes & Coupons</span>
        </h3>

        {/* Existing Coupons List */}
        <div className="space-y-3">
          {config.coupons.map((c) => (
            <div
              key={c.code}
              className="p-4 rounded-2xl border border-neutral-200 bg-[#FAF7F0] flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-sm text-[#141414] bg-white px-2 py-0.5 rounded border border-neutral-300">
                    {c.code}
                  </span>
                  <span className="text-xs font-bold text-[#FF5A36]">
                    {c.discountType === 'percentage' ? `${c.value}% OFF` : `₹${c.value} FLAT OFF`}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 mt-1">
                  Min Order: ₹{c.minOrderValue}
                  {c.maxDiscount ? ` • Max Cap: ₹${c.maxDiscount}` : ''} • Used: {c.timesUsed} times
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleCoupon(c.code)}
                  className={`text-xs font-bold px-3 py-1 rounded-lg ${
                    c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {c.isActive ? 'Active' : 'Disabled'}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveCoupon(c.code)}
                  className="p-1.5 text-neutral-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Create Coupon Form */}
        <form onSubmit={handleAddCoupon} className="pt-4 border-t border-neutral-100 space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-600 block">
            Add New Promotional Coupon
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="CODE (e.g. INK10)"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              className="px-3 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as any)}
              className="px-3 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat Cash (₹)</option>
            </select>
            <input
              type="number"
              placeholder="Value"
              value={newValue}
              onChange={(e) => setNewValue(Number(e.target.value))}
              className="px-3 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
            />
            <input
              type="number"
              placeholder="Min Order (₹)"
              value={newMinOrder}
              onChange={(e) => setNewMinOrder(Number(e.target.value))}
              className="px-3 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#FF5A36] text-white rounded-xl text-xs font-bold hover:bg-[#E04826] transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
