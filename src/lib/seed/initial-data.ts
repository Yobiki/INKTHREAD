import { BlankTee, Product, PricingConfig, SiteSettings } from '../types';

export const INITIAL_BLANK_TEES: BlankTee[] = [
  {
    id: 'tee_oversized',
    name: 'Oversized Fit Tee',
    type: 'oversized',
    description: 'Drop-shoulder relaxed streetwear cut, 240 GSM 100% Super-Combed French Terry Cotton.',
    gsm: 240,
    material: '100% Super-Combed Cotton (240 GSM, Bio-Washed & Pre-Shrunk)',
    basePrice: 399,
    colors: [
      { name: 'Cream', code: 'cream', hex: '#F5EFEB', inStock: true },
      { name: 'Pitch Black', code: 'black', hex: '#1A1A1A', inStock: true },
      { name: 'Optic White', code: 'white', hex: '#FFFFFF', inStock: true },
      { name: 'Lavender', code: 'lavender', hex: '#D8D4E8', inStock: true },
      { name: 'Sage Green', code: 'sage', hex: '#7B8C78', inStock: true },
      { name: 'Deep Navy', code: 'navy', hex: '#1E2A38', inStock: true },
    ],
    sizes: [
      { size: 'S', inStock: true },
      { size: 'M', inStock: true },
      { size: 'L', inStock: true },
      { size: 'XL', inStock: true },
      { size: '2XL', inStock: true },
    ],
    inventory: [
      { sku: 'TEE-OVER-CREAM-S', color: 'Cream', size: 'S', quantity: 45, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-CREAM-M', color: 'Cream', size: 'M', quantity: 60, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-CREAM-L', color: 'Cream', size: 'L', quantity: 75, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-CREAM-XL', color: 'Cream', size: 'XL', quantity: 30, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-CREAM-2XL', color: 'Cream', size: '2XL', quantity: 18, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-BLACK-S', color: 'Pitch Black', size: 'S', quantity: 50, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-BLACK-M', color: 'Pitch Black', size: 'M', quantity: 90, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-BLACK-L', color: 'Pitch Black', size: 'L', quantity: 80, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-BLACK-XL', color: 'Pitch Black', size: 'XL', quantity: 40, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-BLACK-2XL', color: 'Pitch Black', size: '2XL', quantity: 8, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-WHITE-S', color: 'Optic White', size: 'S', quantity: 35, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-WHITE-M', color: 'Optic White', size: 'M', quantity: 55, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-WHITE-L', color: 'Optic White', size: 'L', quantity: 60, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-WHITE-XL', color: 'Optic White', size: 'XL', quantity: 25, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-WHITE-2XL', color: 'Optic White', size: '2XL', quantity: 14, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-LAV-M', color: 'Lavender', size: 'M', quantity: 40, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-LAV-L', color: 'Lavender', size: 'L', quantity: 38, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-SAGE-M', color: 'Sage Green', size: 'M', quantity: 32, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-SAGE-L', color: 'Sage Green', size: 'L', quantity: 28, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-NAVY-M', color: 'Deep Navy', size: 'M', quantity: 42, lowStockThreshold: 10 },
      { sku: 'TEE-OVER-NAVY-L', color: 'Deep Navy', size: 'L', quantity: 35, lowStockThreshold: 10 },
    ],
    printAreas: {
      front: { width: 340, height: 460, top: 120, left: 130 },
      back: { width: 340, height: 460, top: 120, left: 130 },
    },
    isActive: true,
  },
  {
    id: 'tee_regular',
    name: 'Regular Fit Tee',
    type: 'regular',
    description: 'Classic unisex crewneck fit, 180 GSM 100% Combed Cotton, lightweight & breathable.',
    gsm: 180,
    material: '100% Ring-Spun Combed Cotton (180 GSM, Single Jersey, Bio-Washed)',
    basePrice: 299,
    colors: [
      { name: 'Optic White', code: 'white', hex: '#FFFFFF', inStock: true },
      { name: 'Pitch Black', code: 'black', hex: '#1A1A1A', inStock: true },
      { name: 'Deep Navy', code: 'navy', hex: '#1E2A38', inStock: true },
      { name: 'Heather Grey', code: 'grey', hex: '#C4C4C4', inStock: true },
      { name: 'Olive Green', code: 'olive', hex: '#556B2F', inStock: true },
    ],
    sizes: [
      { size: 'S', inStock: true },
      { size: 'M', inStock: true },
      { size: 'L', inStock: true },
      { size: 'XL', inStock: true },
      { size: '2XL', inStock: true },
    ],
    inventory: [
      { sku: 'TEE-REG-BLACK-M', color: 'Pitch Black', size: 'M', quantity: 120, lowStockThreshold: 15 },
      { sku: 'TEE-REG-BLACK-L', color: 'Pitch Black', size: 'L', quantity: 110, lowStockThreshold: 15 },
      { sku: 'TEE-REG-WHITE-M', color: 'Optic White', size: 'M', quantity: 95, lowStockThreshold: 15 },
      { sku: 'TEE-REG-WHITE-L', color: 'Optic White', size: 'L', quantity: 85, lowStockThreshold: 15 },
      { sku: 'TEE-REG-NAVY-M', color: 'Deep Navy', size: 'M', quantity: 60, lowStockThreshold: 15 },
      { sku: 'TEE-REG-GREY-M', color: 'Heather Grey', size: 'M', quantity: 50, lowStockThreshold: 15 },
    ],
    printAreas: {
      front: { width: 320, height: 440, top: 110, left: 140 },
      back: { width: 320, height: 440, top: 110, left: 140 },
    },
    isActive: true,
  },
  {
    id: 'tee_full_sleeve',
    name: 'Full Sleeve Heavyweight',
    type: 'full_sleeve',
    description: 'Structured heavyweight full sleeve with ribbed cuffs. Perfect for winter layering.',
    gsm: 220,
    material: '100% Combed Heavy Cotton (220 GSM)',
    basePrice: 449,
    colors: [
      { name: 'Pitch Black', code: 'black', hex: '#1A1A1A', inStock: true },
      { name: 'Cream', code: 'cream', hex: '#F5EFEB', inStock: true },
      { name: 'Charcoal', code: 'charcoal', hex: '#333333', inStock: true },
    ],
    sizes: [
      { size: 'M', inStock: true },
      { size: 'L', inStock: true },
      { size: 'XL', inStock: true },
    ],
    inventory: [
      { sku: 'TEE-FULL-BLACK-M', color: 'Pitch Black', size: 'M', quantity: 40, lowStockThreshold: 10 },
      { sku: 'TEE-FULL-BLACK-L', color: 'Pitch Black', size: 'L', quantity: 35, lowStockThreshold: 10 },
      { sku: 'TEE-FULL-CREAM-M', color: 'Cream', size: 'M', quantity: 30, lowStockThreshold: 10 },
      { sku: 'TEE-FULL-CREAM-L', color: 'Cream', size: 'L', quantity: 25, lowStockThreshold: 10 },
    ],
    printAreas: {
      front: { width: 320, height: 440, top: 120, left: 140 },
      back: { width: 320, height: 440, top: 120, left: 140 },
    },
    isActive: true,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_good_ideas',
    title: 'Good Ideas Take Time',
    slug: 'good-ideas-take-time',
    description:
      'Our signature hero graphic. Featuring high-density screen print with atmospheric sunset mountain artwork on our heavyweight 240 GSM drop-shoulder cream tee.',
    category: 'graphic',
    price: 599,
    compareAtPrice: 899,
    images: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
    ],
    badge: 'Signature',
    teeType: 'oversized',
    colors: [
      { name: 'Cream', hex: '#F5EFEB' },
      { name: 'Pitch Black', hex: '#1A1A1A' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    variants: [
      { sku: 'GI-CREAM-S', color: 'Cream', size: 'S', stock: 24, price: 599 },
      { sku: 'GI-CREAM-M', color: 'Cream', size: 'M', stock: 35, price: 599 },
      { sku: 'GI-CREAM-L', color: 'Cream', size: 'L', stock: 40, price: 599 },
      { sku: 'GI-CREAM-XL', color: 'Cream', size: 'XL', stock: 15, price: 599 },
      { sku: 'GI-BLACK-M', color: 'Pitch Black', size: 'M', stock: 20, price: 599 },
      { sku: 'GI-BLACK-L', color: 'Pitch Black', size: 'L', stock: 25, price: 599 },
    ],
    details: {
      fabric: '100% Super-Combed Cotton (240 GSM)',
      fit: 'Oversized Streetwear Fit (Drop Shoulder)',
      care: 'Machine wash cold inside out, tumble dry low, do not iron directly on print',
      gsm: 240,
    },
    rating: 4.9,
    reviewCount: 48,
    reviews: [
      {
        id: 'rev_1',
        name: 'Riya Sharma',
        city: 'Mumbai',
        rating: 5,
        comment: 'Amazing quality and super comfortable! The print looks even better in person. INKTHREAD lets me wear what I think.',
        date: '2026-02-14',
        verified: true,
      },
      {
        id: 'rev_2',
        name: 'Kunal Deshmukh',
        city: 'Pune',
        rating: 5,
        comment: 'The 240 GSM fabric feels premium. Wash tested twice already, zero color bleed or shrinkage.',
        date: '2026-02-28',
        verified: true,
      },
    ],
    seo: {
      title: 'Good Ideas Take Time Oversized T-Shirt - INKTHREAD',
      description: 'Shop the Good Ideas Take Time 240 GSM oversized graphic tee in Cream. Premium streetwear prints made in India.',
      keywords: ['oversized t-shirt', 'graphic tee india', 'good ideas take time', 'streetwear brand'],
    },
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    isActive: true,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'prod_sunset_mindset',
    title: 'Sunset Mindset',
    slug: 'sunset-mindset',
    description:
      'Warm retro-surf inspired sun and wave illustration printed with fade-proof Japanese water-based pigment inks on organic cotton.',
    category: 'graphic',
    price: 599,
    compareAtPrice: 799,
    images: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&auto=format&fit=crop&q=80',
    ],
    badge: 'Trending',
    teeType: 'oversized',
    colors: [
      { name: 'Cream', hex: '#F5EFEB' },
      { name: 'Optic White', hex: '#FFFFFF' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    variants: [
      { sku: 'SM-CREAM-S', color: 'Cream', size: 'S', stock: 18, price: 599 },
      { sku: 'SM-CREAM-M', color: 'Cream', size: 'M', stock: 26, price: 599 },
      { sku: 'SM-CREAM-L', color: 'Cream', size: 'L', stock: 32, price: 599 },
      { sku: 'SM-CREAM-XL', color: 'Cream', size: 'XL', stock: 12, price: 599 },
    ],
    details: {
      fabric: '100% Cotton French Terry (240 GSM)',
      fit: 'Relaxed Fit',
      care: 'Gentle cycle, cold water, line dry in shade',
      gsm: 240,
    },
    rating: 4.8,
    reviewCount: 31,
    reviews: [
      {
        id: 'rev_3',
        name: 'Sameer Sen',
        city: 'Goa',
        rating: 5,
        comment: 'Vibrant sunset colors. The drop shoulder fits true to modern oversized sizing.',
        date: '2026-03-01',
        verified: true,
      },
    ],
    seo: {
      title: 'Sunset Mindset Graphic Tee - INKTHREAD',
      description: 'Sunset Mindset premium graphic t-shirt for creators and dreamers. Designed and printed in India.',
      keywords: ['sunset graphic tee', 'inkthread', 'cream oversized t shirt'],
    },
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    isActive: true,
    createdAt: '2026-01-12T10:00:00.000Z',
    updatedAt: '2026-01-12T10:00:00.000Z',
  },
  {
    id: 'prod_parallel_realities',
    title: 'Parallel Realities',
    slug: 'parallel-realities',
    description:
      'Dark cyber-dystopian manga art printed with ultra-high detail DTG tech on our deepest jet black 240 GSM heavyweight cotton tee.',
    category: 'pop-culture',
    price: 649,
    compareAtPrice: 949,
    images: [
      'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&auto=format&fit=crop&q=80',
    ],
    badge: 'Popular',
    teeType: 'oversized',
    colors: [{ name: 'Pitch Black', hex: '#1A1A1A' }],
    sizes: ['S', 'M', 'L', 'XL'],
    variants: [
      { sku: 'PR-BLACK-S', color: 'Pitch Black', size: 'S', stock: 15, price: 649 },
      { sku: 'PR-BLACK-M', color: 'Pitch Black', size: 'M', stock: 28, price: 649 },
      { sku: 'PR-BLACK-L', color: 'Pitch Black', size: 'L', stock: 35, price: 649 },
      { sku: 'PR-BLACK-XL', color: 'Pitch Black', size: 'XL', stock: 14, price: 649 },
    ],
    details: {
      fabric: '100% Super-Combed Compact Cotton',
      fit: 'Oversized Boxy Silhouette',
      care: 'Wash cold inside out',
      gsm: 240,
    },
    rating: 4.9,
    reviewCount: 42,
    reviews: [
      {
        id: 'rev_4',
        name: 'Arjun Mehta',
        city: 'Bengaluru',
        rating: 5,
        comment: 'Insane print resolution. You can see every fine ink line of the manga panel.',
        date: '2026-02-19',
        verified: true,
      },
    ],
    seo: {
      title: 'Parallel Realities Dark Graphic Tee - INKTHREAD',
      description: 'Parallel Realities cyberpunk & manga oversized black tee. High-density print on premium cotton.',
      keywords: ['anime t shirt india', 'manga streetwear', 'black oversized tee'],
    },
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    isActive: true,
    createdAt: '2026-01-14T10:00:00.000Z',
    updatedAt: '2026-01-14T10:00:00.000Z',
  },
  {
    id: 'prod_better_days_ahead',
    title: 'Better Days Ahead',
    slug: 'better-days-ahead',
    description:
      'Vintage serif typography with distressed hand-drawn floral framing. Comforting message on a relaxed butter-cream backdrop.',
    category: 'graphic',
    price: 599,
    compareAtPrice: 799,
    images: [
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80',
    ],
    badge: 'Staff Pick',
    teeType: 'oversized',
    colors: [
      { name: 'Cream', hex: '#F5EFEB' },
      { name: 'Sage Green', hex: '#7B8C78' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    variants: [
      { sku: 'BDA-CREAM-S', color: 'Cream', size: 'S', stock: 20, price: 599 },
      { sku: 'BDA-CREAM-M', color: 'Cream', size: 'M', stock: 30, price: 599 },
      { sku: 'BDA-CREAM-L', color: 'Cream', size: 'L', stock: 25, price: 599 },
      { sku: 'BDA-CREAM-XL', color: 'Cream', size: 'XL', stock: 10, price: 599 },
    ],
    details: {
      fabric: '100% Cotton French Terry',
      fit: 'Comfort Boxy Fit',
      care: 'Do not bleach, machine wash cold',
      gsm: 240,
    },
    rating: 4.7,
    reviewCount: 19,
    reviews: [
      {
        id: 'rev_5',
        name: 'Tanya Roy',
        city: 'Kolkata',
        rating: 5,
        comment: 'So aesthetic! The vintage print looks timeless with jeans.',
        date: '2026-03-05',
        verified: true,
      },
    ],
    seo: {
      title: 'Better Days Ahead Vintage Tee - INKTHREAD',
      description: 'Better Days Ahead vintage typography streetwear t-shirt in cream & sage.',
      keywords: ['vintage t shirt', 'better days ahead tee', 'aesthetic t shirts india'],
    },
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
  },
  {
    id: 'prod_take_it_easy',
    title: 'Take It Easy',
    slug: 'take-it-easy',
    description:
      'Chilled-out cartoon botanist graphic printed on soothing lilac-lavender oversized tee. Softest touch, zero-hand feel print.',
    category: 'graphic',
    price: 549,
    compareAtPrice: 749,
    images: [
      'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=800&auto=format&fit=crop&q=80',
    ],
    badge: 'New',
    teeType: 'oversized',
    colors: [{ name: 'Lavender', hex: '#D8D4E8' }],
    sizes: ['S', 'M', 'L', 'XL'],
    variants: [
      { sku: 'TIE-LAV-S', color: 'Lavender', size: 'S', stock: 12, price: 549 },
      { sku: 'TIE-LAV-M', color: 'Lavender', size: 'M', stock: 24, price: 549 },
      { sku: 'TIE-LAV-L', color: 'Lavender', size: 'L', stock: 28, price: 549 },
      { sku: 'TIE-LAV-XL', color: 'Lavender', size: 'XL', stock: 10, price: 549 },
    ],
    details: {
      fabric: '100% Combed Cotton',
      fit: 'Relaxed Oversized',
      care: 'Wash cold inside out',
      gsm: 240,
    },
    rating: 4.8,
    reviewCount: 22,
    reviews: [
      {
        id: 'rev_6',
        name: 'Varun Joshi',
        city: 'Ahmedabad',
        rating: 5,
        comment: 'The lavender shade is subtle and unique. Printing feels soft with no plastic texture.',
        date: '2026-02-20',
        verified: true,
      },
    ],
    seo: {
      title: 'Take It Easy Lavender T-Shirt - INKTHREAD',
      description: 'Take It Easy pastel lavender streetwear tee. 100% cotton, relaxed fit.',
      keywords: ['lavender t shirt', 'take it easy tee', 'pastel graphic tee'],
    },
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    createdAt: '2026-02-05T10:00:00.000Z',
    updatedAt: '2026-02-05T10:00:00.000Z',
  },
  {
    id: 'prod_less_but_better',
    title: 'Less But Better',
    slug: 'less-but-better',
    description:
      'Bauhaus inspired minimal typography for purists. Clean Swiss layout printed subtly across the chest.',
    category: 'minimal',
    price: 499,
    compareAtPrice: 699,
    images: [
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&auto=format&fit=crop&q=80',
    ],
    badge: 'Minimal',
    teeType: 'regular',
    colors: [
      { name: 'Sage Green', hex: '#7B8C78' },
      { name: 'Optic White', hex: '#FFFFFF' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    variants: [
      { sku: 'LBB-SAGE-M', color: 'Sage Green', size: 'M', stock: 30, price: 499 },
      { sku: 'LBB-SAGE-L', color: 'Sage Green', size: 'L', stock: 25, price: 499 },
      { sku: 'LBB-WHITE-M', color: 'Optic White', size: 'M', stock: 35, price: 499 },
      { sku: 'LBB-WHITE-L', color: 'Optic White', size: 'L', stock: 40, price: 499 },
    ],
    details: {
      fabric: '180 GSM Ring-Spun Combed Cotton',
      fit: 'Regular Tailored Crewneck',
      care: 'Normal wash, warm iron inside out',
      gsm: 180,
    },
    rating: 4.8,
    reviewCount: 15,
    reviews: [
      {
        id: 'rev_7',
        name: 'Pooja Iyer',
        city: 'Chennai',
        rating: 5,
        comment: 'Super clean design and great fabric breathability for Chennai weather.',
        date: '2026-02-11',
        verified: true,
      },
    ],
    seo: {
      title: 'Less But Better Minimal T-Shirt - INKTHREAD',
      description: 'Less But Better minimalist design t-shirt. Clean typography on high-grade combed cotton.',
      keywords: ['minimalist t shirt', 'less but better tee', 'aesthetic minimal clothing'],
    },
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    createdAt: '2026-02-15T10:00:00.000Z',
    updatedAt: '2026-02-15T10:00:00.000Z',
  },
];

export const INITIAL_PRICING_CONFIG: PricingConfig = {
  basePrices: {
    regular: 299,
    oversized: 399,
    full_sleeve: 449,
  },
  printCharges: {
    front: 100,
    back: 100,
    both: 180,
  },
  freeShippingThreshold: 999,
  standardShippingFee: 60,
  gstPercentage: 5,
  coupons: [
    {
      code: 'FIRST10',
      discountType: 'percentage',
      value: 10,
      minOrderValue: 499,
      maxDiscount: 200,
      validUntil: '2027-12-31T23:59:59.000Z',
      usageLimit: 1000,
      timesUsed: 42,
      isActive: true,
    },
    {
      code: 'INK50',
      discountType: 'flat',
      value: 50,
      minOrderValue: 599,
      validUntil: '2027-12-31T23:59:59.000Z',
      usageLimit: 500,
      timesUsed: 19,
      isActive: true,
    },
    {
      code: 'FREESHIP',
      discountType: 'flat',
      value: 60,
      minOrderValue: 499,
      validUntil: '2027-12-31T23:59:59.000Z',
      usageLimit: 1000,
      timesUsed: 88,
      isActive: true,
    },
  ],
};

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  brand: {
    name: 'INKTHREAD',
    tagline: 'Wear your idea.',
    logoUrl: '',
    faviconUrl: '/favicon.ico',
    iconUrl: '/favicon.ico',
    primaryColor: '#FF5A36',
    creamBgColor: '#FAF7F0',
    accentColor: '#FF5A36',
    currencySymbol: '₹',
  },
  announcement: {
    enabled: true,
    text: '⚡ Free Express Shipping on orders above ₹999 | 100% Combed Heavyweight Cotton',
    link: '/shop',
  },
  navigationMenu: [
    { id: 'nav-1', label: 'Home', href: '/', order: 1, isVisible: true },
    { id: 'nav-2', label: 'Shop', href: '/shop', order: 2, isVisible: true },
    { id: 'nav-3', label: 'Create Your Own', href: '/create-your-own', order: 3, isVisible: true },
    { id: 'nav-4', label: 'About', href: '/about', order: 4, isVisible: true },
    { id: 'nav-5', label: 'Contact', href: '/contact', order: 5, isVisible: true },
  ],
  contact: {
    email: 'support@inkthread.in',
    phone: '+91 98765 43210',
    whatsapp: '+91 98765 43210',
    address: 'Plot 42, Printing Hub, Indiranagar 100ft Road, Bengaluru, Karnataka 560038, India',
    gstin: '29ABCDE1234F1Z5',
    operatingHours: 'Mon - Sat: 10:00 AM - 7:00 PM IST',
  },
  hero: {
    badge: 'CUSTOM T-SHIRTS FOR A BRIGHTER YOU',
    eyebrow: 'CUSTOM T-SHIRTS, MADE YOURS.',
    titleStart: 'Wear your ',
    titleHighlight: 'idea.',
    subtitle: 'Shop original prints or create a T-shirt that’s completely yours.',
    mediaType: 'video',
    videoUrl: '/videos/hero-fashion.webm',
    imageUrl: '/images/hero-models.jpg',
    overlayDarkness: 55,
    primaryCtaText: 'Create Your Own T-Shirt',
    primaryCtaLink: '/create-your-own',
    secondaryCtaText: 'Shop T-Shirts',
    secondaryCtaLink: '/shop',
    bottomDetail: 'PREMIUM COTTON · PRINTED IN INDIA · MADE FOR YOU',
    trustBadges: [
      {
        title: 'Premium Cotton',
        subtitle: 'All-Day Comfort',
        icon: 'Feather',
      },
      {
        title: 'High-Quality Prints',
        subtitle: 'Made to Last',
        icon: 'Sparkles',
      },
      {
        title: 'Designed in India',
        subtitle: 'For Indian Creators',
        icon: 'MapPin',
      },
    ],
  },
  policies: {
    shipping: `### Shipping & Delivery Policy

At **INKTHREAD**, we take immense pride in crafting each garment with precision and care.

- **Standard Processing Time**: Custom printed orders are queued, printed, quality inspected, and packed within **2 to 3 business days**. Ready-to-wear catalog tees are packed within 24 hours.
- **Estimated Transit Time**: 
  - Metro cities (Bengaluru, Mumbai, Delhi-NCR, Hyderabad, Chennai, Kolkata): **3 to 5 business days**.
  - Rest of India: **5 to 8 business days**.
  - Remote / North East / J&K: **7 to 10 business days**.
- **Shipping Charges**: 
  - Standard Delivery across India: **₹60 flat fee**.
  - **FREE SHIPPING** on all orders above **₹999**.
- **Real-Time Tracking**: As soon as your order is dispatched via our courier partners (Bluedart, Delhivery, or Xpressbees), you will receive a tracking link via SMS, Email, and in your INKTHREAD account dashboard.`,
    returns: `### Returns, Cancellations & Refund Policy

We want you to love what you wear. Our policy ensures fair and transparent service:

1. **Custom "Create Your Own" T-Shirts**:
   - Because custom t-shirts are uniquely printed for you with your artwork, we cannot accept returns or exchanges for customer sizing errors or change of mind once printing has begun.
   - **Quality Guarantee**: If your custom t-shirt arrives with any printing defect, misprint, garment fault, or damage in transit, we will reprint and ship a replacement or issue a full refund at zero extra cost. Simply share clear photos within 7 days of delivery at support@inkthread.in.

2. **Standard Catalog T-Shirts**:
   - Eligible for **7-day hassle-free exchange or return** from delivery date.
   - Items must be unwashed, unworn, with original tags intact.

3. **Cancellations**:
   - Orders can be cancelled from your account dashboard before status moves to "Printing". Once printing begins, blanks have been customized and cannot be cancelled.

4. **Refund Processing**:
   - Approved refunds are credited back to the original payment source (UPI, Card, NetBanking) within 5-7 business days.`,
    privacy: `### Privacy Policy

**INKTHREAD** values your trust. This Privacy Policy details how we handle personal data:

1. **Information Collected**:
   - Name, delivery address, email address, mobile number for order delivery, SMS updates, and OTP verification.
   - Uploaded customer artwork: uploaded files are strictly private to your account and accessible only to authorized printing technicians fulfilling your specific order. Artwork is never sold, publicly displayed, or shared.

2. **Payment Security**:
   - We do not store credit card or debit card numbers on our servers. All transactions are securely processed by RBI-licensed payment gateways (Razorpay) adhering to PCI-DSS Level 1 compliance.

3. **Data Retention & Account Rights**:
   - You can request an export of your account data or request full account deletion at any time by contacting privacy@inkthread.in.`,
    terms: `### Terms of Service

By accessing or placing an order on **INKTHREAD** (inkthread.in), you agree to the following terms:

1. **Intellectual Property in Custom Prints**:
   - When uploading artwork or slogans to "Create Your Own T-Shirt", you certify that you own the rights to the artwork or have explicit permission to reproduce it. INKTHREAD reserves the right to reject orders containing hate speech, copyrighted trademarks without license, or unlawful imagery.

2. **Colors & Mockup Accuracy**:
   - We make every effort to display true fabric colors and print dimensions on screen. Slight variations in color tones may occur due to screen calibration differences and the nature of natural cotton textile dyes.

3. **Pricing & Taxes**:
   - All prices shown on INKTHREAD are in Indian Rupees (₹) and include applicable Goods and Services Tax (GST 5% for apparel).`,
  },
  seo: {
    defaultTitle: 'INKTHREAD - Wear Your Idea | Custom & Designer T-Shirts India',
    defaultDescription:
      'India’s premier custom t-shirt studio and designer streetwear brand. Create your own oversized & regular tees with live 3D preview, premium 240 GSM cotton, and pan-India shipping.',
    keywords: [
      'custom t shirt printing india',
      'oversized graphic tees',
      'create your own t shirt',
      'dtg t shirt printing',
      'inkthread',
      'custom t shirts online',
      'streetwear brand india',
    ],
    ogImageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=1200&auto=format&fit=crop&q=80',
  },
  features: {
    guestCheckout: true,
    requirePhoneVerification: false,
  },
};
