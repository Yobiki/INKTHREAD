import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, HeartHandshake } from 'lucide-react';
import { db } from '../../lib/db/data-store';
import { FadeIn, StaggerContainer, StaggerItem, HoverCard } from '../../components/ui/motion';

export const revalidate = 300;

export default async function AboutPage() {
  const settings = await db.getSiteSettings();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16 overflow-hidden">
      {/* Intro */}
      <FadeIn direction="up">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F65743]">
            The INKTHREAD Story
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#111111] tracking-tight">
            Crafting India's Finest On-Demand Custom Apparel
          </h1>
          <p className="text-base text-neutral-600 leading-relaxed">
            Founded with a relentless obsession for fabric hand-feel, structural drape, and museum-grade digital textile printing.
          </p>
        </div>
      </FadeIn>

      {/* Pillars */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StaggerItem>
          <HoverCard liftDistance={-5} className="bg-white rounded-3xl border border-[#E8E2D5] p-8 shadow-xs space-y-3 h-full">
            <div className="w-12 h-12 rounded-2xl bg-[#F65743]/10 text-[#F65743] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-xl text-[#111111]">100% Combed Cotton</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Sourced ethically from Tirupur mills. Pre-shrunk, bio-washed, and spun into durable 240 GSM French terry for that authentic drop-shoulder streetwear silhouette.
            </p>
          </HoverCard>
        </StaggerItem>

        <StaggerItem>
          <HoverCard liftDistance={-5} className="bg-white rounded-3xl border border-[#E8E2D5] p-8 shadow-xs space-y-3 h-full">
            <div className="w-12 h-12 rounded-2xl bg-[#F65743]/10 text-[#F65743] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-xl text-[#111111]">Kornit Industrial DTG</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Our state-of-the-art facility runs high-definition 300 DPI Kornit Avalanche textile engines. NeoPigment biodegradable inks embed directly into cotton threads without cracking or plastic stiffness.
            </p>
          </HoverCard>
        </StaggerItem>

        <StaggerItem>
          <HoverCard liftDistance={-5} className="bg-white rounded-3xl border border-[#E8E2D5] p-8 shadow-xs space-y-3 h-full">
            <div className="w-12 h-12 rounded-2xl bg-[#F65743]/10 text-[#F65743] flex items-center justify-center">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-xl text-[#111111]">Zero MOQ Policy</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Whether you want a single tee for your personal portfolio or 500 tees for your college cultural fest or corporate startup, we deliver with the exact same industrial perfection.
            </p>
          </HoverCard>
        </StaggerItem>
      </StaggerContainer>

      {/* Production Facility */}
      <FadeIn direction="up">
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-8 sm:p-12 shadow-xs space-y-6">
          <h2 className="text-2xl font-serif font-bold text-[#111111]">Our Printing Studio & Warehouse</h2>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Operating out of Sector 18, Udyog Vihar, Gurugram, INKTHREAD processes hundreds of custom orders daily. Every garment passes through strict multi-point Quality Control (QC): fabric tension tests, color calibration verification, double-needle seam inspection, and careful moisture-barrier eco packaging before dispatch.
          </p>

          <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row gap-4">
            <Link
              href="/create-your-own"
              className="px-8 py-3.5 rounded-xl bg-[#F65743] hover:bg-[#E04834] text-white text-xs font-bold uppercase tracking-wider transition-all transform hover:-translate-y-0.5 shadow-md text-center"
            >
              Launch Custom Studio
            </Link>
            <Link
              href="/contact"
              className="px-8 py-3.5 rounded-xl bg-neutral-100 text-neutral-800 text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-all transform hover:-translate-y-0.5 text-center"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
