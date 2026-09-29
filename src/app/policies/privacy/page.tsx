import React from 'react';
import { db } from '../../../lib/db/data-store';

export const revalidate = 300;

export default async function PrivacyPolicyPage() {
  const settings = await db.getSiteSettings();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
          Legal
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#141414] mt-1">
          Privacy Policy
        </h1>
        <p className="text-xs text-neutral-400 mt-1">Last updated: January 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E2D5] p-8 sm:p-12 shadow-sm space-y-6 text-sm text-neutral-600 leading-relaxed">
        <p className="whitespace-pre-wrap">{settings.policies.privacy}</p>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          Data Security & Payment Information
        </h3>
        <p className="text-xs text-neutral-600">
          We do not store complete debit/credit card numbers or UPI MPINs on our servers. All financial transactions are processed securely through PCI-DSS Level 1 compliant gateway partners (Razorpay).
        </p>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          Uploaded Artwork & IP Rights
        </h3>
        <p className="text-xs text-neutral-600">
          Artwork uploaded to INKTHREAD remains the exclusive intellectual property of the customer. We only store production assets to fulfill your order and facilitate repeat reorders in your account. We never share or sell customer designs to third parties.
        </p>
      </div>
    </div>
  );
}
