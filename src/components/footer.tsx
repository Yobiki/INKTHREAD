'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Phone, MapPin, ShieldCheck, Truck, RotateCcw, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { SiteSettings } from '../lib/types';

export default function Footer({ settings }: { settings?: SiteSettings } = {}) {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const highlights = [
    {
      icon: Truck,
      title: 'All India Delivery',
      desc: 'Fast dispatched across 19,000+ PIN codes with live parcel tracking.',
    },
    {
      icon: ShieldCheck,
      title: '240 GSM French Terry Cotton',
      desc: 'Heavyweight combed cotton, pre-shrunk and bio-washed for lasting comfort.',
    },
    {
      icon: RotateCcw,
      title: 'High Definition DTG Prints',
      desc: '300 DPI industrial Kornit printing technology with eco-friendly inks.',
    },
    {
      icon: Clock,
      title: 'Quick Turnaround',
      desc: 'Custom tees printed and dispatched within 24–48 hours of order confirmation.',
    },
  ];

  return (
    <footer className="bg-[#111111] text-[#F8F6F2] pt-16 pb-10 border-t border-neutral-800 overflow-hidden">
      {/* Trust Highlights Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-neutral-800/80">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className="flex items-start gap-4 p-3 rounded-2xl transition-all"
              >
                <div className="p-3 rounded-xl bg-neutral-800/90 text-[#F65743] shrink-0 shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">{item.title}</h4>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              {settings?.brand?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.brand.logoUrl}
                  alt={settings.brand.name || 'INKTHREAD'}
                  className="h-8 sm:h-9 w-auto object-contain brightness-0 invert"
                />
              ) : (
                <span className="font-extrabold text-2xl tracking-tighter text-white select-none">
                  {settings?.brand?.name && settings.brand.name.length >= 3 ? (
                    <>
                      {settings.brand.name.substring(0, 3)}
                      <span className="text-[#F65743]">{settings.brand.name.substring(3)}</span>
                    </>
                  ) : (
                    <>INK<span className="text-[#F65743]">THREAD</span></>
                  )}
                </span>
              )}
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              India’s premier on-demand custom apparel printing studio. Designed for creators, brands, college fests, and everyday fashion enthusiasts.
            </p>
            <div className="pt-2 text-xs text-neutral-400 space-y-2">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F65743] shrink-0" />
                <span>{settings?.contact?.address || 'Sector 18, Udyog Vihar, Gurugram, Haryana 122015, India'}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#F65743] shrink-0" />
                <span>{settings?.contact?.phone || '+91 98765 43210'} {settings?.contact?.operatingHours ? `(${settings.contact.operatingHours})` : '(Mon–Sat, 10 AM – 7 PM IST)'}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F65743] shrink-0" />
                <span>{settings?.contact?.email || 'care@inkthread.in'}</span>
              </p>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest text-white mb-4">Shop</h5>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/create-your-own" className="inline-block hover:text-[#F65743] text-[#F65743] font-semibold transition-all hover:translate-x-1">
                  ★ Create Custom T-Shirt
                </Link>
              </li>
              <li>
                <Link href="/shop?category=oversized" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Oversized T-Shirts
                </Link>
              </li>
              <li>
                <Link href="/shop?category=mens" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Men’s Collection
                </Link>
              </li>
              <li>
                <Link href="/shop?category=womens" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Women’s Collection
                </Link>
              </li>
              <li>
                <Link href="/shop?category=pop-culture" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Pop Culture & Anime
                </Link>
              </li>
              <li>
                <Link href="/shop?category=trending" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Trending Graphics
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest text-white mb-4">Support & Info</h5>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/about" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  About INKTHREAD
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  FAQs & Size Guide
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/returns" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Returns & Refunds
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Administration */}
          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest text-white mb-4">My Account</h5>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/account" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Order Status & Tracking
                </Link>
              </li>
              <li>
                <Link href="/account/designs" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Saved Custom Designs
                </Link>
              </li>
              <li>
                <Link href="/account/wishlist" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="inline-block hover:text-[#F65743] transition-all hover:translate-x-1">
                  Customer Sign In
                </Link>
              </li>
              <li className="pt-3 border-t border-neutral-800">
                <Link href="/admin/login" className="inline-block text-xs text-neutral-500 hover:text-neutral-300 transition-colors">
                  Staff / Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-neutral-800 text-xs text-neutral-500 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          © {new Date().getFullYear()} {settings?.brand?.name || "INKTHREAD"} India Private Limited. All prices in Indian Rupees (₹) inclusive of all taxes.
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {['UPI / QR', 'RuPay', 'Visa / MC', 'NetBanking', '100% Secure'].map((badge) => (
            <motion.span 
              key={badge}
              whileHover={{ scale: 1.08, borderColor: '#555555' }}
              className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 text-[10px] font-semibold cursor-default transition-colors"
            >
              {badge}
            </motion.span>
          ))}
        </div>
      </div>
    </footer>
  );
}
