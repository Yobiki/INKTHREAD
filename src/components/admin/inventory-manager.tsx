'use client';

import React, { useState } from 'react';
import { BlankTee, Product } from '../../lib/types';
import { Package, AlertTriangle, Save, RefreshCw, CheckCircle2 } from 'lucide-react';

interface InventoryManagerProps {
  initialBlankTees: BlankTee[];
  initialProducts: Product[];
}

export default function InventoryManager({
  initialBlankTees,
  initialProducts,
}: InventoryManagerProps) {
  const [blankTees, setBlankTees] = useState<BlankTee[]>(initialBlankTees);
  const [selectedType, setSelectedType] = useState<string>('oversized');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const activeBlank = blankTees.find((b) => b.type === selectedType) || blankTees[0];

  const handleStockChange = (sku: string, newQty: number) => {
    const qty = Math.max(0, newQty);
    setBlankTees((prev) =>
      prev.map((b) => {
        if (b.type !== selectedType) return b;
        return {
          ...b,
          inventory: b.inventory.map((item) =>
            item.sku === sku ? { ...item, quantity: qty } : item
          ),
        };
      })
    );
  };

  const handleSaveInventory = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blankType: selectedType,
          inventory: activeBlank.inventory,
        }),
      });

      if (res.ok) {
        setMessage('Blank inventory matrix updated successfully!');
      } else {
        setMessage('Failed to save inventory updates.');
      }
    } catch {
      setMessage('Network error saving inventory.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">
            Warehouse Operations
          </span>
          <h2 className="text-2xl font-black text-[#141414]">Blank Garment Inventory Matrix</h2>
        </div>
        <button
          onClick={handleSaveInventory}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-[#141414] text-white text-xs font-bold hover:bg-black transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4 text-[#FF5A36]" />
          <span>{isSaving ? 'Saving...' : 'Save Matrix'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Silhouette Selector Tabs */}
      <div className="flex gap-3">
        {blankTees.map((b) => (
          <button
            key={b.type}
            onClick={() => setSelectedType(b.type)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              selectedType === b.type
                ? 'bg-[#FF5A36] text-white shadow-md'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            {b.name} ({b.inventory.reduce((acc, i) => acc + i.quantity, 0)} units)
          </button>
        ))}
      </div>

      {/* Blank Stock Matrix Table */}
      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-neutral-100">
          <h3 className="font-extrabold text-sm text-[#141414]">
            {activeBlank.name} SKU Matrix ({activeBlank.material} - {activeBlank.gsm} GSM)
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Real-time blanks available for DTG on-demand printing. Items below threshold trigger low stock alerts.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF7F0] border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
              <tr>
                <th className="py-3 px-6">SKU Code</th>
                <th className="py-3 px-6">Color</th>
                <th className="py-3 px-6">Size</th>
                <th className="py-3 px-6">Stock Status</th>
                <th className="py-3 px-6">Quantity in Stock</th>
                <th className="py-3 px-6">Threshold</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {activeBlank.inventory.map((inv) => {
                const isLow = inv.quantity <= inv.lowStockThreshold;

                return (
                  <tr key={inv.sku} className="hover:bg-neutral-50/50">
                    <td className="py-3.5 px-6 font-mono font-bold text-neutral-800">{inv.sku}</td>
                    <td className="py-3.5 px-6">
                      <span className="font-semibold text-neutral-900">{inv.color}</span>
                    </td>
                    <td className="py-3.5 px-6 font-extrabold">{inv.size}</td>
                    <td className="py-3.5 px-6">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStockChange(inv.sku, inv.quantity - 1)}
                          className="w-7 h-7 rounded border border-neutral-300 font-bold hover:bg-neutral-100"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={inv.quantity}
                          onChange={(e) => handleStockChange(inv.sku, parseInt(e.target.value) || 0)}
                          className="w-16 px-2 py-1 border border-neutral-300 rounded text-center font-bold focus:ring-1 focus:ring-[#FF5A36] focus:outline-none"
                        />
                        <button
                          onClick={() => handleStockChange(inv.sku, inv.quantity + 1)}
                          className="w-7 h-7 rounded border border-neutral-300 font-bold hover:bg-neutral-100"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 text-neutral-500 font-semibold">{inv.lowStockThreshold} units</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
