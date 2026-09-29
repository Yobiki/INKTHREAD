'use client';

import React from 'react';
import Link from 'next/link';
import { Pencil, Type, Image as ImageIcon, Palette, Maximize2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { SiteSettings } from '../../lib/types';

interface HeroSectionProps {
  settings?: SiteSettings;
}

export default function HeroSection({ settings }: HeroSectionProps) {
  const claims = {
    eyebrow: settings?.hero?.eyebrow || 'CUSTOM T-SHIRTS, MADE YOURS.',
    title1: settings?.hero?.titleStart || 'Wear your',
    title2: settings?.hero?.titleHighlight || 'idea.',
    subtitle: settings?.hero?.subtitle || 'Shop original prints or create a T-shirt that’s completely yours.',
    bottomDetail: settings?.hero?.bottomDetail || 'PREMIUM COTTON · PRINTED IN INDIA · MADE FOR YOU',
    imageUrl: settings?.hero?.imageUrl || '/images/hero-models.jpg',
    primaryCtaText: settings?.hero?.primaryCtaText || 'Create Your Own T-Shirt',
    primaryCtaLink: settings?.hero?.primaryCtaLink || '/create-your-own',
    secondaryCtaText: settings?.hero?.secondaryCtaText || 'Shop T-Shirts',
    secondaryCtaLink: settings?.hero?.secondaryCtaLink || '/shop',
  };

  return (
    <section 
      aria-label="Introduction Hero" 
      className="w-full bg-[#F8F6F2] overflow-hidden border-b border-[#E8E2D5]/70"
    >
      <div className="w-full flex flex-col lg:flex-row items-stretch lg:h-[745px] xl:h-[745px] min-h-[660px]">
        {/* LEFT CONTENT AREA: ~43% width on Desktop, aligned ~90px from left */}
        <div className="w-full lg:w-[43%] xl:w-[43%] flex flex-col justify-between px-6 sm:px-10 md:px-16 lg:pl-[90px] lg:pr-8 xl:pl-[90px] xl:pr-10 pt-10 pb-8 sm:py-12 lg:py-14 z-10 shrink-0">
          {/* Top content: Eyebrow, Heading, Description, Buttons */}
          <div className="space-y-6 sm:space-y-7">
            {/* Coral Line + Eyebrow */}
            <motion.div 
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="flex items-center gap-3"
            >
              <span className="w-7 h-[2px] bg-[#F65743] rounded-full shrink-0" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#444444]">
                {claims.eyebrow}
              </span>
            </motion.div>

            {/* Oversized High-Contrast Editorial Serif Heading */}
            <motion.h1 
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif text-[60px] sm:text-[72px] md:text-[80px] lg:text-[76px] xl:text-[92px] 2xl:text-[96px] font-bold text-[#111111] leading-[0.95] tracking-[-0.025em] select-none"
            >
              <span>{claims.title1}</span>
              <br />
              <motion.span 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="text-[#F65743] inline-block"
              >
                {claims.title2}
              </motion.span>
            </motion.h1>

            {/* Supporting Description */}
            <motion.p 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut' }}
              className="text-[16px] sm:text-[18px] lg:text-[17px] xl:text-[19px] text-[#333333] max-w-[430px] leading-[1.45] font-normal"
            >
              Shop original prints or create a T-shirt
              <br className="hidden sm:inline" /> that’s completely yours.
            </motion.p>

            {/* Large Two-Button Row */}
            <motion.div 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: 'easeOut' }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2 sm:pt-3"
            >
              {/* Primary Coral Button with hover & tap motion */}
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              >
                <Link
                  href={claims.primaryCtaLink}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 sm:py-4 rounded-xl bg-[#F65743] hover:bg-[#E04834] text-white font-bold text-sm tracking-wide transition-colors shadow-md shadow-[#F65743]/20 hover:shadow-lg hover:shadow-[#F65743]/30 focus:outline-none focus:ring-2 focus:ring-[#F65743] focus:ring-offset-2"
                >
                  <span>{claims.primaryCtaText}</span>
                  <motion.span 
                    animate={{ x: [0, 3, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                    className="text-base font-normal leading-none inline-block" 
                    aria-hidden="true"
                  >
                    →
                  </motion.span>
                </Link>
              </motion.div>

              {/* Secondary White/Outlined Button with hover & tap motion */}
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              >
                <Link
                  href={claims.secondaryCtaLink}
                  className="w-full inline-flex items-center justify-center px-6 sm:px-7 py-3.5 sm:py-4 rounded-xl bg-white hover:bg-[#FAF8F5] text-[#111111] font-bold text-sm tracking-wide border border-[#111111] transition-colors shadow-xs hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-offset-2"
                >
                  <span>{claims.secondaryCtaText}</span>
                </Link>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom Detail Text */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="pt-8 sm:pt-10 lg:pt-0"
          >
            <p className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#777777]">
              {claims.bottomDetail}
            </p>
          </motion.div>
        </div>

        {/* RIGHT PHOTOGRAPHIC AREA: ~57% width on Desktop, full-bleed edge-to-edge */}
        <div className="w-full lg:w-[57%] xl:w-[57%] relative h-[460px] sm:h-[540px] md:h-[600px] lg:h-full overflow-hidden bg-[#E8E2D5]/30">
          {/* Main Editorial Photo with smooth reveal */}
          <motion.img
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            src={claims.imageUrl}
            alt="INKTHREAD custom printed T-shirts collection"
            className="w-full h-full object-cover object-[center_top] select-none"
            loading="eager"
          />

          {/* FLOATING DESIGN CARD: Interactive React/Framer Motion Card */}
          <motion.div 
            initial={{ opacity: 0, y: 35, scale: 0.9, rotate: 0 }}
            animate={{ 
              opacity: 1, 
              y: [0, -6, 0],
              scale: 1, 
              rotate: -2.5 
            }}
            transition={{ 
              opacity: { duration: 0.6, delay: 0.4 },
              scale: { duration: 0.6, delay: 0.4, type: 'spring', damping: 20 },
              rotate: { duration: 0.6, delay: 0.4 },
              y: { repeat: Infinity, duration: 4.5, ease: 'easeInOut' }
            }}
            whileHover={{ 
              rotate: 0, 
              scale: 1.06, 
              boxShadow: '0 25px 50px rgba(0,0,0,0.22)',
              transition: { duration: 0.25, ease: 'easeOut' }
            }}
            className="absolute z-20 bg-white rounded-3xl p-3.5 sm:p-4 shadow-[0_20px_45px_rgba(0,0,0,0.18)] border border-white/80 w-[180px] sm:w-[200px] lg:w-[225px] xl:w-[240px] select-none bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-10 lg:right-10 xl:bottom-12 xl:right-12 cursor-pointer"
            aria-label="Custom T-Shirt Design Studio Preview"
          >
            {/* Card Header: Pencil Icon + "Designed by you" */}
            <div className="flex items-center gap-1.5 pb-2 mb-2 border-b border-neutral-100/90">
              <Pencil className="w-3.5 h-3.5 text-[#111111]" strokeWidth={2} aria-hidden="true" />
              <span className="font-serif font-bold text-[12px] sm:text-[13px] text-[#111111] tracking-tight">
                Designed by you
              </span>
            </div>

            {/* Card Body: Left 4 Tool Buttons + Right T-Shirt Canvas */}
            <div className="flex items-center gap-2">
              {/* Vertical Column of 4 Separate Rounded Tool Squares */}
              <div 
                className="flex flex-col gap-1.5 shrink-0"
                role="toolbar"
                aria-label="Design tools"
              >
                <motion.button 
                  type="button" 
                  aria-label="Add text" 
                  whileHover={{ scale: 1.15, backgroundColor: '#FFF5F3', borderColor: '#F65743' }}
                  whileTap={{ scale: 0.92 }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-neutral-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex items-center justify-center text-neutral-800 hover:text-[#F65743] transition-colors focus:outline-none"
                >
                  <Type className="w-3.5 h-3.5 stroke-[2]" />
                </motion.button>
                <motion.button 
                  type="button" 
                  aria-label="Upload artwork" 
                  whileHover={{ scale: 1.15, backgroundColor: '#FFF5F3', borderColor: '#F65743' }}
                  whileTap={{ scale: 0.92 }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-neutral-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex items-center justify-center text-neutral-800 hover:text-[#F65743] transition-colors focus:outline-none"
                >
                  <ImageIcon className="w-3.5 h-3.5 stroke-[2]" />
                </motion.button>
                <motion.button 
                  type="button" 
                  aria-label="Change color" 
                  whileHover={{ scale: 1.15, backgroundColor: '#FFF5F3', borderColor: '#F65743' }}
                  whileTap={{ scale: 0.92 }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-neutral-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex items-center justify-center text-neutral-800 hover:text-[#F65743] transition-colors focus:outline-none"
                >
                  <Palette className="w-3.5 h-3.5 stroke-[2]" />
                </motion.button>
                <motion.button 
                  type="button" 
                  aria-label="Expand view" 
                  whileHover={{ scale: 1.15, backgroundColor: '#FFF5F3', borderColor: '#F65743' }}
                  whileTap={{ scale: 0.92 }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-neutral-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex items-center justify-center text-neutral-800 hover:text-[#F65743] transition-colors focus:outline-none"
                >
                  <Maximize2 className="w-3.5 h-3.5 stroke-[2]" />
                </motion.button>
              </div>

              {/* T-Shirt Canvas with Dashed Bounding Box and Coral Smiley Face */}
              <div className="relative flex-1 aspect-[4/5] flex items-center justify-center">
                {/* Clean Cream T-shirt silhouette */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/mockups/tee-cream-card.svg"
                  alt="T-shirt design canvas"
                  className="w-full h-full object-contain pointer-events-none drop-shadow-xs"
                />

                {/* Dashed Selection Bounding Box */}
                <div className="absolute inset-[18%_10%] border border-dashed border-[#111111]/85 rounded flex items-center justify-center pointer-events-none">
                  {/* 4 Corner Control Handles */}
                  <span className="absolute -top-1 -left-1 w-1.5 h-1.5 bg-white border border-[#111111]" />
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-white border border-[#111111]" />
                  <span className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-white border border-[#111111]" />
                  <span className="absolute -bottom-1 -right-1 w-1.5 h-1.5 bg-white border border-[#111111]" />

                  {/* Coral Smiley Face Artwork with interactive scale */}
                  <motion.div 
                    whileHover={{ scale: 1.15, rotate: 10 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                    className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-[#F65743] flex flex-col items-center justify-center shadow-xs cursor-pointer pointer-events-auto"
                  >
                    {/* Eyes */}
                    <div className="flex gap-2 sm:gap-2.5 mb-0.5 sm:mb-1">
                      <span className="w-1 h-1 sm:w-1.2 sm:h-1.2 rounded-full bg-[#111111]" />
                      <span className="w-1 h-1 sm:w-1.2 sm:h-1.2 rounded-full bg-[#111111]" />
                    </div>
                    {/* Smile curve */}
                    <svg 
                      className="w-4 h-2 sm:w-5 sm:h-2.5 text-[#111111]" 
                      viewBox="0 0 16 8" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round"
                    >
                      <path d="M2 2 C 5 7, 11 7, 14 2" />
                    </svg>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
