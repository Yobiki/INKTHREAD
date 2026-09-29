import React from 'react';
import { db } from '../../../lib/db/data-store';

export const revalidate = 300;

export default async function ShippingPolicyPage() {
  const settings = await db.getSiteSettings();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
          Customer Policies
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#141414] mt-1">
          Shipping & Delivery Policy
        </h1>
        <p className="text-xs text-neutral-400 mt-1">Last updated: January 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E2D5] p-8 sm:p-12 shadow-sm space-y-6 text-sm text-neutral-600 leading-relaxed">
        <p className="whitespace-pre-wrap">{settings.policies.shipping}</p>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          Delivery Timelines Across India
        </h3>
        <ul className="list-disc pl-5 space-y-1.5 text-xs text-neutral-600">
          <li>Metro Cities (Delhi NCR, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata): 2–4 business days.</li>
          <li>Tier 2 and Tier 3 Cities: 3–6 business days.</li>
          <li>North-East, J&K, and Remote PIN codes: 5–8 business days.</li>
        </ul>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          Courier Partners
        </h3>
        <p className="text-xs text-neutral-600">
          All orders are dispatched via trusted pan-India logistics networks including Blue Dart Express, Delhivery Air, and DTDC. Customers receive an automated AWB tracking number via SMS and email immediately upon handover to the courier.
        </p>
      </div>
    </div>
  );
}
