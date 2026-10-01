'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  ShoppingBag, 
  User as UserIcon, 
  Search, 
  Menu, 
  X, 
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../lib/cart-context';
import { useAuth } from '../lib/auth-context';
import { SiteSettings } from '../lib/types';

interface NavbarProps {
  settings?: SiteSettings;
}

export default function Navbar({ settings }: NavbarProps = {}) {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Hide storefront navbar on admin pages
  if (pathname.startsWith('/admin')) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const navLinks = settings?.navigationMenu && settings.navigationMenu.length > 0
    ? settings.navigationMenu.filter((m) => m.isVisible !== false)
    : [
        { label: 'Home', href: '/' },
        { label: 'Shop', href: '/shop' },
        { label: 'Create Your Own', href: '/create-your-own' },
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
      ];

  return (
    <>
      {settings?.announcement?.enabled && settings.announcement.text && (
        <div className="w-full bg-[#111111] text-[#FAF7F0] text-[11px] sm:text-xs py-2 px-4 text-center font-bold tracking-wide flex items-center justify-center gap-2 border-b border-neutral-800 relative z-50">
          <span>{settings.announcement.text}</span>
          {settings.announcement.link && (
            <Link href={settings.announcement.link} className="text-[#FF5A36] underline hover:text-white transition-colors ml-1 font-extrabold">
              Shop Now →
            </Link>
          )}
        </div>
      )}
      <header className="sticky top-0 z-50 bg-[#F8F6F2]/95 backdrop-blur-md border-b border-[#E8E2D5]/70 transition-all h-20 flex items-center">
      <div className="w-full px-6 sm:px-8 md:px-12 lg:px-[90px]">
        <div className="flex items-center justify-between h-20">
          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#111111] hover:bg-[#E8E2D5]/50 focus:outline-none"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.button>
          </div>

          {/* Brand Logo - Aligned around 90px from left */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center group">
              {settings?.brand?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.brand.logoUrl}
                  alt={settings.brand.name || 'INKTHREAD'}
                  className="h-8 sm:h-9 w-auto object-contain"
                />
              ) : (
                <motion.span 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="font-extrabold text-[22px] sm:text-2xl tracking-tighter text-[#111111] leading-none select-none"
                >
                  {settings?.brand?.name && settings.brand.name.length >= 3 ? (
                    <>
                      {settings.brand.name.substring(0, 3)}
                      <span className="text-[#F65743] transition-colors group-hover:text-[#E04834]">
                        {settings.brand.name.substring(3)}
                      </span>
                    </>
                  ) : (
                    <>
                      INK<span className="text-[#F65743] transition-colors group-hover:text-[#E04834]">THREAD</span>
                    </>
                  )}
                </motion.span>
              )}
            </Link>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-9">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-[13px] font-semibold tracking-normal transition-colors relative py-1 hover:text-[#F65743] ${
                    isActive ? 'text-[#111111]' : 'text-[#333333]'
                  }`}
                >
                  <motion.span
                    whileHover={{ y: -1 }}
                    transition={{ type: 'spring', stiffness: 500 }}
                  >
                    {link.label}
                  </motion.span>
                  {isActive && (
                    <motion.span 
                      layoutId="activeNavIndicator"
                      className="absolute -bottom-2 left-0 right-0 h-[2px] bg-[#F65743] rounded-full" 
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons - Aligned around 90px from right */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Search Button */}
            <motion.button
              whileHover={{ scale: 1.1, color: '#F65743' }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-neutral-800 transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5 stroke-[1.8]" />
            </motion.button>

            {/* User Account / Dropdown */}
            <div className="relative">
              {isAuthenticated ? (
                <div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-1.5 p-1 rounded-full text-sm font-medium text-neutral-800 hover:text-[#F65743] transition-colors"
                    aria-label="Account Menu"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                      {user?.name ? user.name[0].toUpperCase() : 'U'}
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-neutral-500 hidden sm:block" />
                  </motion.button>

                  <AnimatePresence>
                    {userDropdownOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-neutral-100 py-2 z-50"
                      >
                        <div className="px-4 py-2 border-b border-neutral-100">
                          <p className="text-xs text-neutral-500">Signed in as</p>
                          <p className="text-sm font-bold text-neutral-900 truncate">{user?.name || user?.email}</p>
                        </div>
                        <Link
                          href="/account"
                          onClick={() => setUserDropdownOpen(false)}
                          className="block px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          My Profile & Orders
                        </Link>
                        <Link
                          href="/account/designs"
                          onClick={() => setUserDropdownOpen(false)}
                          className="block px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          Saved Custom Designs
                        </Link>
                        <Link
                          href="/account/addresses"
                          onClick={() => setUserDropdownOpen(false)}
                          className="block px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          Delivery Addresses
                        </Link>
                        <div className="border-t border-neutral-100 my-1"></div>
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            logout();
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                        >
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className="p-2 text-neutral-800 hover:text-[#F65743] transition-colors block"
                  aria-label="Sign In"
                >
                  <motion.div
                    whileHover={{ scale: 1.1, color: '#F65743' }}
                    whileTap={{ scale: 0.92 }}
                  >
                    <UserIcon className="w-5 h-5 stroke-[1.8]" />
                  </motion.div>
                </Link>
              )}
            </div>

            {/* Cart Link with Badge */}
            <Link
              href="/cart"
              className="p-2 text-neutral-800 hover:text-[#F65743] transition-colors relative"
              aria-label={`Shopping Cart (${itemCount} items)`}
            >
              <motion.div
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.92 }}
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
              </motion.div>
              <AnimatePresence>
                <motion.span 
                  key={itemCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#F65743] text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs"
                >
                  {itemCount}
                </motion.span>
              </AnimatePresence>
            </Link>
          </div>
        </div>

        {/* Slide-down Search Bar with Framer Motion */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="overflow-hidden border-t border-neutral-200/80"
            >
              <div className="py-3">
                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Search oversized tees, minimal prints, anime graphics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="flex-1 px-4 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F65743] bg-white text-neutral-900"
                  />
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    className="px-5 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-black transition-colors"
                  >
                    Search
                  </motion.button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Drawer Menu with Framer Motion */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden fixed inset-x-0 top-20 bg-[#F8F6F2] border-b border-neutral-200 shadow-xl z-50"
          >
            <div className="px-6 py-6 space-y-4">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-2 text-base font-bold transition-colors ${
                      isActive ? 'text-[#F65743]' : 'text-[#111111] hover:text-[#F65743]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="pt-4 border-t border-neutral-200/60 flex flex-col gap-3">
                <motion.div whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/create-your-own"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-3 text-center rounded-xl bg-[#F65743] text-white font-bold text-sm shadow-md"
                  >
                    Create Your Own T-Shirt →
                  </Link>
                </motion.div>
                {!isAuthenticated ? (
                  <motion.div whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/auth/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full py-3 text-center rounded-xl border border-[#111111] text-[#111111] font-bold text-sm"
                    >
                      Sign In / Register
                    </Link>
                  </motion.div>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full py-3 text-center rounded-xl bg-neutral-200 text-neutral-800 font-bold text-sm"
                  >
                    Sign Out
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
    </>
  );
}
