import HeroSection from '../components/home/hero-section';
import React from 'react';
import Link from 'next/link';
import { 
  Palette, 
  Sparkles, 
  Truck, 
  ShieldCheck, 
  ChevronRight, 
  Star,
  ArrowRight
} from 'lucide-react';
import { db } from '../lib/db/data-store';
import ProductCard from '../components/product-card';
import FAQAccordion from '../components/home/faq-accordion';
import { FadeIn, StaggerContainer, StaggerItem, HoverCard } from '../components/ui/motion';

export const revalidate = 60; // ISR cache revalidation

export default async function HomePage() {
  const { products } = await db.getProducts({ limit: 8 });
  const settings = await db.getSiteSettings();

  const categories = [
    { title: 'Oversized Tees', slug: 'oversized', count: '12+ Styles', image: '/mockups/sample-good-ideas.svg' },
    { title: 'Pop Culture & Anime', slug: 'pop-culture', count: '8+ Styles', image: '/mockups/sample-back-ideas.svg' },
    { title: 'Graphic Art', slug: 'graphic', count: '15+ Styles', image: '/mockups/sample-good-ideas.svg' },
    { title: 'Minimalist', slug: 'minimal', count: '6+ Styles', image: '/mockups/sample-back-ideas.svg' },
    { title: "Men's Standard", slug: 'mens', count: '10+ Styles', image: '/mockups/sample-good-ideas.svg' },
    { title: "Women's Fit", slug: 'womens', count: '8+ Styles', image: '/mockups/sample-back-ideas.svg' },
  ];

  const steps = [
    {
      num: '01',
      title: 'Pick Your Blank Tee',
      desc: 'Select Regular, Oversized 240 GSM, or Full Sleeve in combed Indian cotton.',
    },
    {
      num: '02',
      title: 'Upload Art or Typography',
      desc: 'Drop your high-res design, anime artwork, or custom text with live DPI check.',
    },
    {
      num: '03',
      title: 'Front & Back Live Preview',
      desc: 'Position, rotate, layer, and review an exact itemized cost breakdown.',
    },
    {
      num: '04',
      title: 'Industrial DTG Print',
      desc: 'Printed via high-definition digital textile printers and shipped to your doorstep.',
    },
  ];

  const faqs = [
    {
      q: 'What is the minimum order quantity for custom t-shirts?',
      a: 'There is NO minimum order quantity! You can order just 1 custom t-shirt for yourself or order 500+ for your college fest or startup team.',
    },
    {
      q: 'What fabric quality and GSM do you use?',
      a: 'We use premium 100% combed cotton, bio-washed and pre-shrunk. Our Oversized tees are crafted from ultra-heavyweight 240 GSM French Terry cotton for that authentic streetwear drape.',
    },
    {
      q: 'How long does shipping take across India?',
      a: 'Custom t-shirts are printed and dispatched within 24–48 hours. Delivery takes 2–4 business days in metro cities (Delhi NCR, Mumbai, Bengaluru, Hyderabad) and 3–6 days for rest of India.',
    },
    {
      q: 'What artwork formats do you accept?',
      a: 'We accept PNG, JPEG, WEBP, and vector SVG files. For the crispest direct-to-garment prints, we recommend uploading 300 DPI high-resolution transparent PNG or SVG files.',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-20 pb-20 overflow-hidden">
      {/* RECREATED EDITORIAL HERO SECTION WITH MOTION */}
      <HeroSection settings={settings} />

      {/* CATEGORIES GRID (SHOP BY CATEGORY) */}
      <section id="shop-by-category" className="w-full px-6 sm:px-10 md:px-16 lg:px-[90px] pt-4 sm:pt-6">
        <FadeIn direction="up">
          <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#111111] tracking-tight">
              Shop by category
            </h2>
            <Link
              href="/shop"
              className="group w-10 h-10 rounded-full border border-neutral-300 hover:border-[#111111] hover:bg-[#111111] flex items-center justify-center transition-all text-[#111111] hover:text-white"
              aria-label="View all categories"
            >
              <ArrowRight className="w-4 h-4 stroke-[2] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <StaggerItem key={cat.slug}>
              <Link href={`/shop?category=${cat.slug}`} className="block h-full">
                <HoverCard
                  liftDistance={-6}
                  className="h-full bg-white rounded-2xl p-4 border border-[#E8E2D5] text-center shadow-xs hover:border-[#F65743]/50 flex flex-col items-center group transition-colors"
                >
                  <div className="w-16 h-20 mb-3 bg-[#FAF7F0] rounded-xl flex items-center justify-center overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-extrabold text-xs text-[#111111] group-hover:text-[#F65743] transition-colors line-clamp-1">
                    {cat.title}
                  </h3>
                  <span className="text-[10px] text-neutral-400 font-semibold mt-0.5">{cat.count}</span>
                </HoverCard>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* FEATURED BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#F65743]">
                Most Wanted Drops
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#111111] tracking-tight mt-1">
                Trending Streetwear
              </h2>
            </div>
            <Link
              href="/shop"
              className="group text-xs font-extrabold text-[#111111] hover:text-[#F65743] flex items-center gap-1 transition-colors"
            >
              <span>Browse Full Catalog</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 4).map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* HOW CUSTOMIZATION WORKS STEPPER */}
      <section className="bg-white py-16 sm:py-20 border-y border-[#E8E2D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn direction="up">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#F65743] block mb-2">
                Simple 4-Step Process
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111] tracking-tight">
                How Customization Works
              </h2>
              <p className="text-sm text-neutral-500 mt-2">
                No design experience needed. Launch our studio, place your art, and let our DTG print machines do the magic.
              </p>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {steps.map((step) => (
              <StaggerItem key={step.num}>
                <HoverCard
                  liftDistance={-4}
                  className="p-6 rounded-2xl bg-[#FAF7F0] border border-[#E8E2D5] flex flex-col justify-between h-full group hover:border-[#F65743]/40 transition-colors"
                >
                  <div>
                    <span className="font-mono text-3xl font-black text-[#F65743] block mb-3 group-hover:translate-x-1 transition-transform">
                      {step.num}
                    </span>
                    <h3 className="font-bold text-base text-[#111111] mb-2">{step.title}</h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">{step.desc}</p>
                  </div>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeIn direction="up" delay={0.2} className="mt-12 text-center">
            <Link
              href="/create-your-own"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#F65743] hover:bg-[#E04834] text-white font-bold text-sm tracking-wide shadow-lg shadow-[#F65743]/25 transition-all transform hover:-translate-y-1 hover:shadow-xl active:translate-y-0"
            >
              <Palette className="w-4 h-4" />
              <span>Open Customizer Studio</span>
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* WHY INKTHREAD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <StaggerContainer className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <StaggerItem>
            <HoverCard liftDistance={-5} className="p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs h-full">
              <div className="w-12 h-12 rounded-2xl bg-[#F65743]/10 text-[#F65743] flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#111111] mb-2">Combed Indian Cotton</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                We source sustainable long-staple combed cotton from South India. Pre-shrunk, bio-washed, and reinforced with double-needle collar stitching.
              </p>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard liftDistance={-5} className="p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs h-full">
              <div className="w-12 h-12 rounded-2xl bg-[#F65743]/10 text-[#F65743] flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#111111] mb-2">300 DPI Industrial DTG</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Equipped with cutting-edge Kornit Avalanche printers. Water-based NeoPigment inks sink directly into fibers for a breathable, non-cracking print.
              </p>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard liftDistance={-5} className="p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs h-full">
              <div className="w-12 h-12 rounded-2xl bg-[#F65743]/10 text-[#F65743] flex items-center justify-center mb-6">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#111111] mb-2">Pan-India Express Shipping</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Dispatched with Blue Dart and Delhivery surface & air couriers. Live tracking SMS and email notifications at every milestone.
              </p>
            </HoverCard>
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* VERIFIED CUSTOMER REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#F65743] block mb-1">
              Community Love
            </span>
            <h2 className="text-3xl font-serif font-bold text-[#111111]">Loved by 15,000+ Creators</h2>
          </div>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StaggerItem>
            <HoverCard liftDistance={-4} className="p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs h-full flex flex-col justify-between">
              <div>
                <div className="flex text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-neutral-700 leading-relaxed mb-4">
                  "The 240 GSM oversized blank is incredible. Thick collar, boxy shoulders, and the artwork I uploaded printed super sharp with vibrant colors!"
                </p>
              </div>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-neutral-100">
                <span className="font-bold text-neutral-900">Arjun Sharma</span>
                <span className="text-neutral-400">Bengaluru, KA</span>
              </div>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard liftDistance={-4} className="p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs h-full flex flex-col justify-between">
              <div>
                <div className="flex text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-neutral-700 leading-relaxed mb-4">
                  "Ordered custom tees for our college robotics team. The studio tool was so intuitive, we positioned our logo on the front and sponsor tags on the back. Delivery took 3 days!"
                </p>
              </div>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-neutral-100">
                <span className="font-bold text-neutral-900">Pooja Nair</span>
                <span className="text-neutral-400">Mumbai, MH</span>
              </div>
            </HoverCard>
          </StaggerItem>

          <StaggerItem>
            <HoverCard liftDistance={-4} className="p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs h-full flex flex-col justify-between">
              <div>
                <div className="flex text-amber-500 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-neutral-700 leading-relaxed mb-4">
                  "Hands down the best print-on-demand service in India. The print doesn't feel like a plastic sticker; it breathes with the fabric. Will be ordering more."
                </p>
              </div>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-neutral-100">
                <span className="font-bold text-neutral-900">Rohan Varma</span>
                <span className="text-neutral-400">Delhi NCR</span>
              </div>
            </HoverCard>
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* FAQS SECTION WITH ANIMATED ACCORDION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up">
          <div className="text-center mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#F65743] block mb-1">
              Questions & Answers
            </span>
            <h2 className="text-3xl font-serif font-bold text-[#111111]">Frequently Asked Questions</h2>
          </div>
        </FadeIn>

        <FAQAccordion items={faqs} />
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up">
          <div className="bg-[#111111] rounded-3xl p-8 sm:p-14 text-center text-[#F8F6F2] relative overflow-hidden shadow-2xl">
            <div className="max-w-2xl mx-auto space-y-6 relative z-10">
              <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
                Ready to wear your imagination?
              </h2>
              <p className="text-sm text-neutral-400 max-w-lg mx-auto">
                Design a one-of-a-kind heavyweight t-shirt today. Ships anywhere in India with free delivery on orders above ₹999.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <Link
                  href="/create-your-own"
                  className="px-8 py-3.5 rounded-xl bg-[#F65743] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#E04834] transition-all transform hover:-translate-y-0.5 hover:shadow-lg shadow-md"
                >
                  Create Custom T-Shirt
                </Link>
                <Link
                  href="/shop"
                  className="px-8 py-3.5 rounded-xl bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider hover:bg-neutral-700 transition-all transform hover:-translate-y-0.5"
                >
                  Shop Ready-Made Drops
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
