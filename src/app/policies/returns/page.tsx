import React from 'react';
import { db } from '../../../lib/db/data-store';

export const revalidate = 300;

export default async function ReturnsPolicyPage() {
  const settings = await db.getSiteSettings();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
          Customer Policies
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#141414] mt-1">
          Returns & Replacement Policy
        </h1>
        <p className="text-xs text-neutral-400 mt-1">Last updated: January 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E2D5] p-8 sm:p-12 shadow-sm space-y-6 text-sm text-neutral-600 leading-relaxed">
        <p className="whitespace-pre-wrap">{settings.policies.returns}</p>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          Custom Made Products Disclaimer
        </h3>
        <p className="text-xs text-neutral-600">
          Because custom t-shirts are manufactured on demand specifically based on customer artwork, text, and chosen specifications, customized products cannot be returned for buyer's remorse or sizing errors. However, if your item arrives defective, misprinted, or damaged in transit, we will replace it 100% free of charge within 7 days of delivery.
        </p>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          How to Request a Replacement
        </h3>
        <p className="text-xs text-neutral-600">
          Email care@inkthread.in with your Order Number and 2–3 clear photos showing the garment issue. Our quality team responds within 24 hours with return/replacement approval.
        </p>
      </div>
    </div>
  );
}
