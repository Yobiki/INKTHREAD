'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Printer, 
  Truck, 
  Download, 
  CheckCircle, 
  AlertCircle, 
  Save, 
  FileText,
  ExternalLink
} from 'lucide-react';
import { Order, OrderStatus } from '../../lib/types';

interface OrderAdminControlsProps {
  order: Order;
}

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'placed', label: 'Order Placed' },
  { value: 'confirmed', label: 'Payment Confirmed' },
  { value: 'printing', label: 'In Printing Queue' },
  { value: 'qc', label: 'Quality Check Passed' },
  { value: 'packed', label: 'Packed & Labelled' },
  { value: 'shipped', label: 'Shipped with Courier' },
  { value: 'delivered', label: 'Delivered to Customer' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned / Refunded' },
];

export default function OrderAdminControls({ order }: OrderAdminControlsProps) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(order.fulfillment.status);
  const [note, setNote] = useState('');
  const [courierName, setCourierName] = useState(order.fulfillment.courierName || 'Blue Dart');
  const [trackingNumber, setTrackingNumber] = useState(order.fulfillment.trackingNumber || '');
  const [trackingUrl, setTrackingUrl] = useState(order.fulfillment.trackingUrl || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          status: currentStatus,
          note: note.trim() || `Status updated to ${currentStatus}`,
          courierName: currentStatus === 'shipped' ? courierName : undefined,
          trackingNumber: currentStatus === 'shipped' ? trackingNumber : undefined,
          trackingUrl: currentStatus === 'shipped' ? trackingUrl : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to update order status');
      } else {
        setSuccessMsg(`Order updated to "${currentStatus}" successfully!`);
        router.refresh();
      }
    } catch {
      setErrorMsg('Network error updating order');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
        <h3 className="font-black text-lg text-[#141414] flex items-center gap-2">
          <Printer className="w-5 h-5 text-[#FF5A36]" />
          <span>Fulfillment & Print Queue Controls</span>
        </h3>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 capitalize">
          Current: {order.fulfillment.status}
        </span>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Production Assets for Custom Tees */}
      {order.items.some((item) => item.itemType === 'custom') && (
        <div className="p-6 rounded-3xl bg-amber-50/60 border border-amber-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <Download className="w-4 h-4 text-amber-700" />
              <span>Custom Print Production Assets (High-Res &amp; Vector)</span>
            </h4>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
              DTG Ready
            </span>
          </div>

          {order.items
            .filter((item) => item.itemType === 'custom')
            .map((item, idx) => {
              const frontElements = item.customDesign?.spec?.front?.elements || [];
              const backElements = item.customDesign?.spec?.back?.elements || [];
              const hasFrontImage = frontElements.some((el) => el.type === 'image');
              const hasBackImage = backElements.some((el) => el.type === 'image');
              const hasFrontPrint = frontElements.length > 0;
              const hasBackPrint = backElements.length > 0;

              return (
                <div key={idx} className="bg-white p-4 rounded-2xl border border-amber-200 space-y-3 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-neutral-100 pb-2.5">
                    <div>
                      <span className="font-bold text-xs text-neutral-900 block">{item.title}</span>
                      <span className="text-[11px] text-neutral-500">
                        Silhouette: <strong className="text-neutral-800 uppercase">{item.teeType}</strong> | Size: <strong className="text-neutral-800">{item.size}</strong> | Color: <strong className="text-neutral-800">{item.color}</strong> | Qty: {item.quantity}
                      </span>
                    </div>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 self-start sm:self-auto">
                      Print Sides: {item.customDesign?.printSides.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {/* Front Print Assets */}
                    {hasFrontPrint && (
                      <div className="bg-[#FAF7F0] p-3 rounded-xl border border-neutral-200/80 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-neutral-800">Front Print ({frontElements.length} elements)</span>
                          {hasFrontImage && (
                            <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              Original Graphic Available
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {hasFrontImage && (
                            <a
                              href={`/api/admin/orders/${order.id}/production-asset?itemId=${item.id}&side=front&mode=artwork`}
                              download
                              className="px-3 py-1.5 rounded-lg bg-[#FF5A36] text-white text-[11px] font-bold hover:bg-[#E04826] transition-colors flex items-center gap-1 shadow-sm"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download Artwork (PNG)</span>
                            </a>
                          )}
                          <a
                            href={`/api/admin/orders/${order.id}/production-asset?itemId=${item.id}&side=front&mode=printfile`}
                            download
                            className="px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-[11px] font-bold hover:bg-black transition-colors flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Print Layout (SVG)</span>
                          </a>
                          <a
                            href={`/api/admin/orders/${order.id}/production-asset?itemId=${item.id}&side=front&mode=mockup`}
                            download
                            className="px-2.5 py-1.5 rounded-lg border border-neutral-300 text-neutral-700 text-[11px] font-bold hover:bg-neutral-100 transition-colors"
                          >
                            Mockup
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Back Print Assets */}
                    {hasBackPrint && (
                      <div className="bg-[#FAF7F0] p-3 rounded-xl border border-neutral-200/80 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-neutral-800">Back Print ({backElements.length} elements)</span>
                          {hasBackImage && (
                            <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              Original Graphic Available
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {hasBackImage && (
                            <a
                              href={`/api/admin/orders/${order.id}/production-asset?itemId=${item.id}&side=back&mode=artwork`}
                              download
                              className="px-3 py-1.5 rounded-lg bg-[#FF5A36] text-white text-[11px] font-bold hover:bg-[#E04826] transition-colors flex items-center gap-1 shadow-sm"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download Artwork (PNG)</span>
                            </a>
                          )}
                          <a
                            href={`/api/admin/orders/${order.id}/production-asset?itemId=${item.id}&side=back&mode=printfile`}
                            download
                            className="px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-[11px] font-bold hover:bg-black transition-colors flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Print Layout (SVG)</span>
                          </a>
                          <a
                            href={`/api/admin/orders/${order.id}/production-asset?itemId=${item.id}&side=back&mode=mockup`}
                            download
                            className="px-2.5 py-1.5 rounded-lg border border-neutral-300 text-neutral-700 text-[11px] font-bold hover:bg-neutral-100 transition-colors"
                          >
                            Mockup
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Status Update Form */}
      <form onSubmit={handleUpdateStatus} className="space-y-4">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 block mb-1">
            Update Workflow Status
          </label>
          <select
            value={currentStatus}
            onChange={(e) => setCurrentStatus(e.target.value as OrderStatus)}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 font-bold text-xs focus:ring-2 focus:ring-[#FF5A36] focus:outline-none bg-white"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Courier Details (visible if shipped) */}
        {currentStatus === 'shipped' && (
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3 animate-in fade-in">
            <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
              Courier Tracking Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-neutral-500 block mb-1">Courier Partner</label>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="e.g. Blue Dart, Delhivery, DTDC"
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-neutral-500 block mb-1">AWB / Tracking Number</label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. BD78392189IN"
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none font-mono font-bold"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-neutral-500 block mb-1">Tracking URL (Optional)</label>
              <input
                type="url"
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                placeholder="https://track.bluedart.com/..."
                className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Internal / Timeline Note */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 block mb-1">
            Status Note / Inspection Log
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add note for customer timeline or internal production notes..."
            rows={2}
            className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-xl focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isUpdating}
          className="w-full py-3 rounded-xl bg-[#141414] hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
        >
          <Save className="w-4 h-4 text-[#FF5A36]" />
          <span>{isUpdating ? 'Updating Status...' : 'Save Status Update'}</span>
        </button>
      </form>
    </div>
  );
}
