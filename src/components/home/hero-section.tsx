'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Pencil, 
  Type, 
  Image as ImageIcon, 
  Palette, 
  Maximize2, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  ChevronDown,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SiteSettings } from '../../lib/types';

interface HeroSectionProps {
  settings?: SiteSettings;
}

export default function HeroSection({ settings }: HeroSectionProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const claims = {
    eyebrow: settings?.hero?.eyebrow || 'CUSTOM T-SHIRTS, MADE YOURS.',
    title1: settings?.hero?.titleStart || 'Wear your',
    title2: settings?.hero?.titleHighlight || 'idea.',
    subtitle: settings?.hero?.subtitle || 'Shop original prints or create a T-shirt that’s completely yours.',
    bottomDetail: settings?.hero?.bottomDetail || 'PREMIUM COTTON · PRINTED IN INDIA · MADE FOR YOU',
    mediaType: settings?.hero?.mediaType || 'video',
    videoUrl: settings?.hero?.videoUrl || '/videos/hero-fashion.webm',
    imageUrl: settings?.hero?.imageUrl || '/images/hero-models.jpg',
    primaryCtaText: settings?.hero?.primaryCtaText || 'Create Your Own T-Shirt',
    primaryCtaLink: settings?.hero?.primaryCtaLink || '/create-your-own',
    secondaryCtaText: settings?.hero?.secondaryCtaText || 'Shop T-Shirts',
    secondaryCtaLink: settings?.hero?.secondaryCtaLink || '/shop',
    overlayDarkness: settings?.hero?.overlayDarkness ?? 55,
  };

  const isVideo = claims.mediaType === 'video' && Boolean(claims.videoUrl);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const scrollToNext = () => {
    const nextEl = document.getElementById('shop-by-category');
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
    }
  };

  return (
    <section 
      aria-label="Introduction Hero" 
      className="relative w-full min-h-[calc(100vh-80px)] lg:h-[calc(100vh-80px)] lg:min-h-[720px] overflow-hidden bg-[#111111] text-white flex flex-col justify-between"
    >
      {/* ========================================================================= */}
      {/* 1. FULL-SCREEN BACKGROUND MEDIA LAYER (VIDEO OR IMAGE)                    */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none">
        {isVideo ? (
          <>
            {/* Fallback Poster Image (Visible while video buffers or on low-power devices) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={claims.imageUrl}
              alt="INKTHREAD hero preview"
              className={`absolute inset-0 w-full h-full object-cover object-[center_top] transition-opacity duration-1000 ${
                isVideoLoaded ? 'opacity-0' : 'opacity-100'
              }`}
            />

            {/* Ambient Full-Bleed Video Element */}
            <video
              ref={videoRef}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              poster={claims.imageUrl}
              onLoadedData={() => setIsVideoLoaded(true)}
              className={`w-full h-full object-cover object-center scale-[1.03] transition-opacity duration-1000 transform-gpu ${
                isVideoLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <source 
                src={claims.videoUrl} 
                type={claims.videoUrl?.endsWith('.webm') ? 'video/webm' : 'video/mp4'} 
              />
            </video>
          </>
        ) : (
          /* Static Full-Screen Editorial Image */
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={claims.imageUrl}
            alt="INKTHREAD custom printed T-shirts collection"
            className="w-full h-full object-cover object-[center_top]"
          />
        )}

        {/* ======================================================================= */}
        {/* 2. CINEMATIC GRADIENT OVERLAYS (Guarantees Razor-Sharp Contrast)        */}
        {/* ======================================================================= */}
        {/* Left-to-Right dark contrast gradient behind text hierarchy */}
        <div 
          className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/65 to-black/25 sm:from-black/85 sm:via-black/55 sm:to-black/20" 
          style={{ opacity: (claims.overlayDarkness / 100) * 1.35 }}
        />

        {/* Top-and-Bottom Vignette for cinematic editorial depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/50" />

        {/* Bottom subtle edge blend into subsequent warm ivory section */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#F8F6F2] via-[#F8F6F2]/30 to-transparent pointer-events-none" />
      </div>

      {/* ========================================================================= */}
      {/* 3. OVERLAPPING HERO CONTENT & INTERACTION GRID                            */}
      {/* ========================================================================= */}
      <div className="relative z-10 w-full flex-1 flex flex-col justify-center px-6 sm:px-10 md:px-16 lg:px-[90px] py-12 lg:py-16">
        <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
          
          {/* LEFT COLUMN: Eyebrow, Oversized Headline, Description & CTAs */}
          <div className="w-full lg:max-w-[640px] xl:max-w-[700px] space-y-6 sm:space-y-8 shrink-0">
            
            {/* Eyebrow & Live Drop Pill */}
            <motion.div 
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="flex flex-wrap items-center gap-3 sm:gap-4"
            >
              <span className="w-8 h-[2.5px] bg-[#FF5A36] rounded-full shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.24em] text-[#FAF7F0]/95 drop-shadow-sm">
                {claims.eyebrow}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#FF5A36]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A36] animate-ping" />
                <span>240 GSM Heavyweight</span>
              </span>
            </motion.div>

            {/* Oversized High-Contrast Editorial Serif Heading */}
            <motion.h1 
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif text-[56px] sm:text-[76px] md:text-[88px] lg:text-[96px] xl:text-[108px] font-bold text-white leading-[0.92] tracking-[-0.03em] select-none drop-shadow-[0_4px_30px_rgba(0,0,0,0.7)]"
            >
              <span className="block text-white">{claims.title1}</span>
              <motion.span 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-[#FF5A36] inline-block"
              >
                {claims.title2}
              </motion.span>
            </motion.h1>

            {/* Supporting Description */}
            <motion.p 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: 'easeOut' }}
              className="text-[17px] sm:text-[19px] lg:text-[20px] text-[#EDE7DB] max-w-[500px] leading-[1.5] font-normal drop-shadow-md"
            >
              {claims.subtitle}
            </motion.p>

            {/* Action Buttons Row */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: 'easeOut' }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
            >
              {/* Primary Coral Button with Glow & Arrow */}
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              >
                <Link
                  href={claims.primaryCtaLink}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-4 rounded-2xl bg-[#FF5A36] hover:bg-[#E04826] text-white font-extrabold text-sm tracking-wide transition-all shadow-[0_12px_32px_rgba(255,90,54,0.45)] hover:shadow-[0_16px_40px_rgba(255,90,54,0.6)] focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:ring-offset-2 focus:ring-offset-black"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{claims.primaryCtaText}</span>
                  <motion.span 
                    animate={{ x: [0, 4, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                    className="text-base font-normal leading-none inline-block ml-0.5" 
                    aria-hidden="true"
                  >
                    →
                  </motion.span>
                </Link>
              </motion.div>

              {/* Secondary Frosted Glass Button */}
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              >
                <Link
                  href={claims.secondaryCtaLink}
                  className="w-full inline-flex items-center justify-center px-7 sm:px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-extrabold text-sm tracking-wide border border-white/30 hover:border-white/60 backdrop-blur-md transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black"
                >
                  <span>{claims.secondaryCtaText}</span>
                </Link>
              </motion.div>
            </motion.div>

            {/* Quality & Production Value Pills */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="flex flex-wrap items-center gap-3 pt-3 text-[11px] sm:text-xs text-neutral-300 font-semibold"
            >
              <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#FF5A36]" />
                <span>100% Combed Cotton</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#FF5A36]" />
                <span>300 DPI Industrial DTG</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#FF5A36]" />
                <span>No Minimums</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Overlapping Floating 3D "Designed by you" Studio Preview */}
          <div className="flex justify-center lg:justify-end">
            <motion.div 
              initial={{ opacity: 0, y: 40, scale: 0.9, rotate: 0 }}
              animate={{ 
                opacity: 1, 
                y: [0, -8, 0],
                scale: 1, 
                rotate: -2.5 
              }}
              transition={{ 
                opacity: { duration: 0.7, delay: 0.4 },
                scale: { duration: 0.7, delay: 0.4, type: 'spring', damping: 20 },
                rotate: { duration: 0.7, delay: 0.4 },
                y: { repeat: Infinity, duration: 4.5, ease: 'easeInOut' }
              }}
              whileHover={{ 
                rotate: 0, 
                scale: 1.05, 
                boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
                transition: { duration: 0.25, ease: 'easeOut' }
              }}
              className="bg-white/95 backdrop-blur-xl rounded-3xl p-4 sm:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.4)] border border-white/90 w-[220px] sm:w-[245px] lg:w-[270px] select-none cursor-pointer"
              aria-label="Custom T-Shirt Design Studio Preview"
            >
              <Link href="/create-your-own" className="block">
                {/* Card Header: Pencil Icon + "Designed by you" */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-100">
                  <div className="flex items-center gap-1.5">
                    <Pencil className="w-3.5 h-3.5 text-[#111111]" strokeWidth={2.2} />
                    <span className="font-serif font-black text-xs sm:text-sm text-[#111111] tracking-tight">
                      Designed by you
                    </span>
                  </div>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-[#FF5A36]/10 text-[#FF5A36]">
                    LIVE STUDIO
                  </span>
                </div>

                {/* Card Body: Left 4 Tool Buttons + Right T-Shirt Canvas */}
                <div className="flex items-center gap-2.5">
                  {/* Vertical Column of 4 Rounded Tool Buttons */}
                  <div className="flex flex-col gap-1.5 shrink-0" role="toolbar" aria-label="Design tools">
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] transition-colors">
                      <Type className="w-3.5 h-3.5 stroke-[2]" />
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] transition-colors">
                      <ImageIcon className="w-3.5 h-3.5 stroke-[2]" />
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] transition-colors">
                      <Palette className="w-3.5 h-3.5 stroke-[2]" />
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] transition-colors">
                      <Maximize2 className="w-3.5 h-3.5 stroke-[2]" />
                    </div>
                  </div>

                  {/* T-Shirt Canvas with Dashed Bounding Box & Coral Smiley */}
                  <div className="relative flex-1 aspect-[4/5] flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/mockups/tee-cream-card.svg"
                      alt="T-shirt design canvas"
                      className="w-full h-full object-contain pointer-events-none drop-shadow-xs"
                    />

                    {/* Dashed Selection Bounding Box */}
                    <div className="absolute inset-[18%_10%] border border-dashed border-[#111111]/80 rounded flex items-center justify-center pointer-events-none">
                      <span className="absolute -top-1 -left-1 w-1.5 h-1.5 bg-white border border-[#111111]" />
                      <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-white border border-[#111111]" />
                      <span className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-white border border-[#111111]" />
                      <span className="absolute -bottom-1 -right-1 w-1.5 h-1.5 bg-white border border-[#111111]" />

                      {/* Interactive Coral Smiley Artwork */}
                      <motion.div 
                        whileHover={{ scale: 1.18, rotate: 12 }}
                        transition={{ type: 'spring', stiffness: 400 }}
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FF5A36] flex flex-col items-center justify-center shadow-md cursor-pointer pointer-events-auto"
                      >
                        <div className="flex gap-2 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                        </div>
                        <svg className="w-4 h-2 text-[#111111]" viewBox="0 0 16 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M2 2 C 5 7, 11 7, 14 2" />
                        </svg>
                      </motion.div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between text-[11px] font-extrabold text-[#111111]">
                  <span>Launch 3D Customizer</span>
                  <span className="text-[#FF5A36]">→</span>
                </div>
              </Link>
            </motion.div>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. BOTTOM BAR: CLAIMS, VIDEO PLAYBACK CONTROLS & SMOOTH SCROLL ARROW      */}
      {/* ========================================================================= */}
      <div className="relative z-10 w-full px-6 sm:px-10 md:px-16 lg:px-[90px] pb-6 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Bottom Claim Statement */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="text-[11px] sm:text-xs font-black uppercase tracking-[0.24em] text-neutral-800 text-center sm:text-left drop-shadow-sm"
        >
          {claims.bottomDetail}
        </motion.p>

        {/* Video Controls & Scroll Hint */}
        <div className="flex items-center gap-3">
          {isVideo && (
            <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 text-white shadow-lg">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
                title={isPlaying ? 'Pause video' : 'Play video'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#FF5A36]" />}
              </button>

              <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-300 pr-1 hidden sm:inline">
                {isPlaying ? 'Looping' : 'Paused'}
              </span>
            </div>
          )}

          {/* Smooth Scroll Button */}
          <button
            type="button"
            onClick={scrollToNext}
            aria-label="Scroll to shop collection"
            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#111111] flex items-center justify-center transition-all shadow-md hover:scale-105"
            title="Explore Collection"
          >
            <motion.div animate={{ y: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
              <ChevronDown className="w-4 h-4 stroke-[2.5]" />
            </motion.div>
          </button>
        </div>
      </div>
    </section>
  );
}
