'use client';

import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Printer, 
  CheckCheck, 
  Package, 
  Truck, 
  Home, 
  AlertCircle,
  ExternalLink 
} from 'lucide-react';
import { OrderStatus, OrderTimelineStep } from '../lib/types';

interface OrderTimelineProps {
  currentStatus: OrderStatus;
  timeline: OrderTimelineStep[];
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
}

const STAGES: { status: OrderStatus; label: string; icon: React.ElementType }[] = [
  { status: 'placed', label: 'Order Placed', icon: Clock },
  { status: 'confirmed', label: 'Payment Confirmed', icon: CheckCircle2 },
  { status: 'printing', label: 'Printing Queue', icon: Printer },
  { status: 'qc', label: 'Quality Check', icon: CheckCheck },
  { status: 'packed', label: 'Packed & Labelled', icon: Package },
  { status: 'shipped', label: 'Shipped with Courier', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: Home },
];

export default function OrderTimeline({
  currentStatus,
  timeline = [],
  courierName,
  trackingNumber,
  trackingUrl,
}: OrderTimelineProps) {
  if (currentStatus === 'cancelled' || currentStatus === 'returned') {
    return (
      <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-4">
        <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-base capitalize">Order Status: {currentStatus}</h4>
          <p className="text-sm text-red-700 mt-1">
            {currentStatus === 'cancelled'
              ? 'This order has been cancelled. Any payments made will be refunded within 5-7 business days to your original payment method.'
              : 'This order has been returned. Our warehouse team is inspecting the items for refund approval.'}
          </p>
        </div>
      </div>
    );
  }

  const currentStageIndex = STAGES.findIndex((s) => s.status === currentStatus);
  const activeIndex = currentStageIndex >= 0 ? currentStageIndex : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#E8E2D5] p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-[#E8E2D5]">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-500">Live Status</span>
          <h3 className="text-xl font-black text-[#141414] capitalize flex items-center gap-2">
            <span>{STAGES[activeIndex]?.label || currentStatus}</span>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          </h3>
        </div>

        {trackingNumber && (
          <div className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2 text-xs">
            <span className="text-neutral-500 block">Courier: {courierName || 'Blue Dart / Delhivery'}</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono font-bold text-neutral-900">{trackingNumber}</span>
              {trackingUrl && (
                <a
                  href={trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FF5A36] hover:underline flex items-center gap-1 font-semibold"
                >
                  Track <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Progress Stepper for Desktop */}
      <div className="relative hidden lg:block my-8">
        <div className="absolute top-5 left-8 right-8 h-1 bg-neutral-200 -z-0">
          <div
            className="h-full bg-[#FF5A36] transition-all duration-700 ease-out"
            style={{ width: `${(activeIndex / (STAGES.length - 1)) * 100}%` }}
          />
        </div>

        <div className="flex items-start justify-between relative z-10">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div key={stage.status} className="flex flex-col items-center text-center w-24">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-[#FF5A36] text-white ring-4 ring-[#FF5A36]/20 shadow-md scale-110'
                      : isCompleted
                      ? 'bg-[#141414] text-white'
                      : 'bg-white text-neutral-400 border-2 border-neutral-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-xs mt-3 font-semibold ${
                    isCurrent ? 'text-[#FF5A36] font-bold' : isCompleted ? 'text-neutral-900' : 'text-neutral-400'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline Event History List */}
      <div className="space-y-4 mt-6">
        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Activity Log</h4>
        <div className="space-y-3">
          {timeline.slice().reverse().map((step, idx) => (
            <div key={idx} className="flex items-start gap-3 text-sm">
              <div className="w-2 h-2 rounded-full bg-[#FF5A36] mt-2 shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#141414]">{step.label}</span>
                  <span className="text-xs text-neutral-400">
                    {new Date(step.timestamp).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                {step.note && <p className="text-xs text-neutral-600 mt-0.5">{step.note}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
