import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Palette, Edit3, ShoppingBag, ChevronLeft } from 'lucide-react';
import { db } from '../../../lib/db/data-store';
import { getCustomerSession } from '../../../lib/auth/customer';

export const dynamic = 'force-dynamic';

export default async function AccountDesignsPage() {
  const user = await getCustomerSession();
  if (!user) {
    redirect('/auth/login?redirect=/account/designs');
  }

  const designs = await db.getUserDesigns(user.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between pb-6 border-b border-[#E8E2D5]">
        <div>
          <Link
            href="/account"
            className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500 hover:text-black mb-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-3xl font-black text-[#141414]">Saved Custom Designs ({designs.length})</h1>
        </div>

        <Link
          href="/create-your-own"
          className="px-5 py-2.5 rounded-xl bg-[#FF5A36] text-white text-xs font-bold hover:bg-[#E04826] transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <Palette className="w-4 h-4" />
          <span>New Custom Design</span>
        </Link>
      </div>

      {designs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center max-w-md mx-auto">
          <Palette className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h3 className="font-extrabold text-base text-neutral-900 mb-1">No custom designs saved yet</h3>
          <p className="text-xs text-neutral-500 mb-6">
            Launch our customizer studio to create custom t-shirts with your artwork, logo, or text.
          </p>
          <Link
            href="/create-your-own"
            className="px-6 py-2.5 rounded-xl bg-[#FF5A36] text-white text-xs font-bold hover:bg-[#E04826] transition-colors"
          >
            Open Studio
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {designs.map((design) => (
            <div
              key={design.id}
              className="bg-white rounded-3xl border border-[#E8E2D5] overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="p-4 bg-[#FAF7F0] flex items-center justify-center relative aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={design.previews.front || '/mockups/tee-regular-front.svg'}
                  alt={design.name}
                  className="w-full h-full object-contain p-2"
                />
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[#141414] text-white">
                  {design.printSides} Print
                </span>
              </div>

              <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-extrabold text-sm text-[#141414]">{design.name}</h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    {design.teeType.toUpperCase()} Fit · {design.colorName} · Size {design.size}
                  </p>
                  <span className="text-sm font-black text-[#141414] mt-2 block">
                    Est. ₹{design.priceEstimate}
                  </span>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex gap-2">
                  <Link
                    href={`/create-your-own?designId=${design.id}`}
                    className="flex-1 py-2 rounded-xl bg-[#141414] text-white text-xs font-bold hover:bg-black transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#FF5A36]" />
                    <span>Reopen & Edit</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
