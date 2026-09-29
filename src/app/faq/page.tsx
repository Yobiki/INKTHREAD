import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import FAQAccordion from '../../components/home/faq-accordion';
import { FadeIn } from '../../components/ui/motion';

export const revalidate = 300;

export default function FaqPage() {
  const categories = [
    {
      name: 'Custom T-Shirt Studio',
      questions: [
        {
          q: 'What artwork formats can I upload to the customizer?',
          a: 'We accept PNG, JPG, WEBP, and vector SVG files. Transparent PNG or SVG files yield the cleanest results without background boxes. We recommend uploading assets with at least 300 DPI resolution.',
        },
        {
          q: 'What is the printable area on the t-shirt?',
          a: 'Our standard printable bounding box is approximately 12 inches by 16 inches (30cm x 40cm), which covers the full chest on the front or the upper/middle back. Our live studio indicates this area with a coral dashed boundary.',
        },
        {
          q: 'Can I print on both the front and the back?',
          a: 'Yes! You can choose front only, back only, or both front and back. The studio live pricing updates automatically as you switch or add elements.',
        },
      ],
    },
    {
      name: 'Fabric, Sizing & Care',
      questions: [
        {
          q: 'What is 240 GSM French Terry cotton?',
          a: 'GSM stands for grams per square meter. Standard market tees are 160–180 GSM. Our 240 GSM French Terry is ultra-heavyweight, offering superior structure, an authentic streetwear drop-shoulder drape, and zero transparency.',
        },
        {
          q: 'How should I wash my customized t-shirt?',
          a: 'Machine wash cold inside out with mild detergent. Do not bleach or dry clean. Iron on the reverse side of the print at medium heat. Avoid direct iron contact with the printed area.',
        },
      ],
    },
    {
      name: 'Shipping & Delivery',
      questions: [
        {
          q: 'How long does production and delivery take?',
          a: 'Because we print on demand, garments are queued, printed, quality-inspected, and dispatched within 24 to 48 hours. Express courier transit takes 2–4 business days across India.',
        },
        {
          q: 'Is shipping free?',
          a: 'Yes, all orders above ₹999 qualify for 100% Free Express Delivery across India. For orders below ₹999, a nominal standard fee of ₹79 is applied.',
        },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 overflow-hidden">
      <FadeIn direction="up">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F65743]">
            Help Center
          </span>
          <h1 className="text-4xl font-serif font-bold text-[#111111]">Frequently Asked Questions</h1>
          <p className="text-sm text-neutral-500">
            Everything you need to know about custom apparel printing, sizing, delivery, and quality care.
          </p>
        </div>
      </FadeIn>

      <div className="space-y-12">
        {categories.map((cat) => (
          <FadeIn key={cat.name} direction="up" className="space-y-4">
            <h2 className="text-2xl font-serif font-bold text-[#111111] pb-2 border-b border-[#E8E2D5]">
              {cat.name}
            </h2>
            <FAQAccordion items={cat.questions} />
          </FadeIn>
        ))}
      </div>

      <FadeIn direction="up">
        <div className="p-8 rounded-3xl bg-[#FAF7F0] border border-[#E8E2D5] text-center space-y-4 shadow-xs">
          <h3 className="text-lg font-serif font-bold text-[#111111]">Still have questions?</h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Our customer support team is available Mon–Sat from 10 AM to 7 PM IST.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-black transition-all transform hover:-translate-y-0.5 shadow-sm"
          >
            <span>Contact Customer Support</span>
            <ChevronRight className="w-4 h-4 text-[#F65743]" />
          </Link>
        </div>
      </FadeIn>
    </div>
  );
}
