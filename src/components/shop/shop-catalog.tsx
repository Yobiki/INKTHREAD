'use client';

import React, { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, SlidersHorizontal, ArrowUpDown, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product } from '../../lib/types';
import ProductCard from '../product-card';

interface ShopCatalogProps {
  initialProducts: Product[];
  initialCategory?: string;
  initialSearch?: string;
}

const CATEGORIES = [
  { id: 'all', label: 'All Collections' },
  { id: 'oversized', label: 'Oversized Tees' },
  { id: 'trending', label: 'Trending Drops' },
  { id: 'pop-culture', label: 'Pop Culture & Anime' },
  { id: 'graphic', label: 'Graphic Arts' },
  { id: 'minimal', label: 'Minimalist' },
  { id: 'mens', label: "Men's Fit" },
  { id: 'womens', label: "Women's Fit" },
  { id: 'couple', label: 'Couple Matching' },
];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];

const COLORS = [
  { name: 'Black', hex: '#141414' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Sage Green', hex: '#879F84' },
  { name: 'Navy Blue', hex: '#1E293B' },
  { name: 'Oatmeal Beige', hex: '#DCD4C4' },
  { name: 'Coral Orange', hex: '#F65743' },
];

export default function ShopCatalog({
  initialProducts,
  initialCategory = 'all',
  initialSearch = '',
}: ShopCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || initialCategory
  );
  const [selectedSize, setSelectedSize] = useState<string>(searchParams.get('size') || '');
  const [selectedColor, setSelectedColor] = useState<string>(searchParams.get('color') || '');
  const [sortBy, setSortBy] = useState<string>(searchParams.get('sort') || 'newest');
  const [priceMax, setPriceMax] = useState<number>(1500);
  const [searchQuery, setSearchQuery] = useState<string>(
    searchParams.get('search') || initialSearch
  );
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Filter and sort products client-side
  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product) => {
      // Category filter
      if (selectedCategory && selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          product.title.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Price filter
      if (product.price > priceMax) {
        return false;
      }

      // Size filter
      if (selectedSize && !product.sizes.includes(selectedSize)) {
        return false;
      }

      // Color filter
      if (selectedColor && !product.colors.some((c) => c.name.toLowerCase().includes(selectedColor.toLowerCase()))) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'popular') return b.reviewCount - a.reviewCount;
      // Default: newest
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [initialProducts, selectedCategory, searchQuery, priceMax, selectedSize, selectedColor, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedSize('');
    setSelectedColor('');
    setPriceMax(1500);
    setSearchQuery('');
    setSortBy('newest');
    router.push('/shop');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedSize !== '' ||
    selectedColor !== '' ||
    priceMax < 1500 ||
    searchQuery !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Bar */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E8E2D5] mb-8"
      >
        <div>
          <span className="text-xs uppercase tracking-widest font-extrabold text-[#F65743] block mb-1">
            Collections Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111] tracking-tight">
            Premium Heavyweight T-Shirts
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Showing {filteredProducts.length} authentic streetwear designs crafted in India.
          </p>
        </div>

        {/* Sort & Mobile Filter Trigger */}
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-xs font-bold text-neutral-800 shadow-sm"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#F65743]" />
            <span>Filters {hasActiveFilters && '●'}</span>
          </motion.button>

          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-neutral-300 shadow-sm text-xs font-semibold">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent focus:outline-none text-neutral-800 font-bold cursor-pointer"
            >
              <option value="newest">Sort by: Newest Drops</option>
              <option value="popular">Sort by: Most Popular</option>
              <option value="price_asc">Sort by: Price (Low to High)</option>
              <option value="price_desc">Sort by: Price (High to Low)</option>
            </select>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Filter Sidebar (1 Col) */}
        <motion.aside 
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="hidden lg:block bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#E8E2D5]">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-[#111111] flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#F65743]" />
              <span>Filters</span>
            </h3>
            {hasActiveFilters && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetFilters}
                className="text-xs font-bold text-red-600 hover:underline"
              >
                Clear All
              </motion.button>
            )}
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-3">Categories</h4>
            <div className="space-y-1">
              {CATEGORIES.map((cat) => (
                <motion.button
                  key={cat.id}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-[#111111] text-white shadow-sm'
                      : 'text-neutral-700 hover:bg-[#FAF7F0]'
                  }`}
                >
                  {cat.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-3">Size</h4>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((size) => (
                <motion.button
                  key={size}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setSelectedSize(selectedSize === size ? '' : size)}
                  className={`w-10 h-10 rounded-xl text-xs font-bold border transition-all ${
                    selectedSize === size
                      ? 'bg-[#F65743] text-white border-[#F65743] shadow-sm'
                      : 'border-neutral-200 text-neutral-700 hover:border-neutral-400 bg-white'
                  }`}
                >
                  {size}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Color Palettes */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-3">Color</h4>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((col) => (
                <motion.button
                  key={col.name}
                  whileHover={{ scale: 1.25 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedColor(selectedColor === col.name ? '' : col.name)}
                  className={`w-7 h-7 rounded-full border transition-all ${
                    selectedColor === col.name ? 'ring-2 ring-[#F65743] scale-110 shadow-sm' : 'border-neutral-300'
                  }`}
                  style={{ backgroundColor: col.hex }}
                  title={col.name}
                />
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold text-neutral-600 mb-2">
              <span>Max Price</span>
              <span>₹{priceMax}</span>
            </div>
            <input
              type="range"
              min="500"
              max="1500"
              step="50"
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full accent-[#F65743] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-400 mt-1 font-semibold">
              <span>₹500</span>
              <span>₹1,500</span>
            </div>
          </div>

          {/* Custom Banner Prompt */}
          <div className="pt-4 border-t border-[#E8E2D5]">
            <div className="p-4 rounded-2xl bg-[#F65743]/10 border border-[#F65743]/20">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F65743] block mb-1">
                Looking for your own design?
              </span>
              <p className="text-xs text-neutral-800 font-bold mb-3">
                Print your artwork or college logo on a 240 GSM tee.
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => router.push('/create-your-own')}
                className="w-full py-2 bg-[#F65743] text-white text-xs font-bold rounded-lg hover:bg-[#E04834] transition-colors shadow-sm"
              >
                Launch Studio
              </motion.button>
            </div>
          </div>
        </motion.aside>

        {/* Product Grid Area (3 Cols) */}
        <main className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center"
            >
              <Sparkles className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
              <h3 className="font-serif font-bold text-lg text-[#111111] mb-1">No t-shirts match your filters</h3>
              <p className="text-xs text-neutral-500 mb-6 max-w-sm mx-auto">
                Try adjusting your search query, price range, or category filters to find what you are looking for.
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-black transition-colors"
              >
                Reset All Filters
              </motion.button>
            </motion.div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
            >
              <AnimatePresence>
                {filteredProducts.map((product, idx) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.3) }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </main>
      </div>

      {/* Mobile Filters Drawer Modal with Framer Motion */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative w-full max-w-xs bg-white h-full p-6 overflow-y-auto space-y-6 shadow-2xl z-10"
            >
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                <h3 className="font-serif font-bold text-lg text-[#111111]">Filter T-Shirts</h3>
                <button onClick={() => setMobileFilterOpen(false)} className="p-1 rounded-lg text-neutral-500 hover:text-black">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-2">Category</h4>
                <div className="space-y-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setMobileFilterOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                        selectedCategory === cat.id ? 'bg-[#F65743] text-white' : 'text-neutral-700'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex gap-2">
                <button
                  onClick={() => {
                    resetFilters();
                    setMobileFilterOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-neutral-300 font-bold text-xs"
                >
                  Reset
                </button>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#111111] text-white font-bold text-xs"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
