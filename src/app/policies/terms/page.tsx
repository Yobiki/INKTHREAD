import React from 'react';
import { db } from '../../../lib/db/data-store';

export const revalidate = 300;

export default async function TermsPage() {
  const settings = await db.getSiteSettings();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
          Legal
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#141414] mt-1">
          Terms & Conditions of Service
        </h1>
        <p className="text-xs text-neutral-400 mt-1">Last updated: January 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E2D5] p-8 sm:p-12 shadow-sm space-y-6 text-sm text-neutral-600 leading-relaxed">
        <p className="whitespace-pre-wrap">{settings.policies.terms}</p>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          User Conduct & Prohibited Content
        </h3>
        <p className="text-xs text-neutral-600">
          Customers warrant that any artwork or graphics uploaded for custom apparel printing do not infringe third-party trademarks, copyrights, or contain defamatory, hate speech, or illegal imagery under Indian law. INKTHREAD reserves the right to cancel orders containing prohibited content.
        </p>

        <h3 className="font-bold text-base text-[#141414] pt-4 border-t border-neutral-100">
          Governing Law & Jurisdiction
        </h3>
        <p className="text-xs text-neutral-600">
          These terms and agreements shall be governed by and construed in accordance with the laws of India. Any legal disputes arising out of your purchases shall be subject to the exclusive jurisdiction of the courts in Gurugram, Haryana.
        </p>
      </div>
    </div>
  );
}
