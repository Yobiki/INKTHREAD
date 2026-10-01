'use client';

import React, { useState, useRef } from 'react';
import { SiteSettings, NavigationMenuItem } from '../../lib/types';
import {
  Save,
  CheckCircle2,
  Upload,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Sparkles,
  Layout,
  Palette,
  Phone,
  ShieldCheck,
  ExternalLink,
  Layers,
  AlertCircle,
  Video,
  Globe,
  RotateCcw,
  Link2,
  Monitor,
  Check,
  Compass,
  Megaphone
} from 'lucide-react';

export default function CmsEditor({ initialSettings }: { initialSettings: SiteSettings }) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [activeTab, setActiveTab] = useState<'branding' | 'hero' | 'navigation' | 'policies' | 'contact' | 'seo'>('branding');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadTarget, setUploadTarget] = useState<string>('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // File Inputs
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);
  const heroImageInputRef = useRef<HTMLInputElement>(null);
  const heroVideoInputRef = useRef<HTMLInputElement>(null);
  const ogImageInputRef = useRef<HTMLInputElement>(null);

  // Direct URL inputs
  const [logoUrlInput, setLogoUrlInput] = useState('');
  const [faviconUrlInput, setFaviconUrlInput] = useState('');

  // New Menu Item Draft
  const [newMenuLabel, setNewMenuLabel] = useState('');
  const [newMenuHref, setNewMenuHref] = useState('');
  const [newMenuExternal, setNewMenuExternal] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setMessage('Website configurations, branding, and content published successfully!');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to save website content.');
      }
    } catch {
      setError('Network error saving CMS configurations.');
    } finally {
      setIsSaving(false);
    }
  };

  const uploadFile = async (file: File, target: string) => {
    setIsUploading(true);
    setUploadTarget(target);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        return data.url as string;
      } else {
        alert(data.error || 'Failed to upload file.');
        return null;
      }
    } catch {
      alert('Upload network error.');
      return null;
    } finally {
      setIsUploading(false);
      setUploadTarget('');
    }
  };

  // Logo Upload
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file, 'logo');
    if (url) {
      setSettings((prev) => ({
        ...prev,
        brand: { ...prev.brand, logoUrl: url },
      }));
    }
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  // Favicon Upload
  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file, 'favicon');
    if (url) {
      setSettings((prev) => ({
        ...prev,
        brand: { ...prev.brand, faviconUrl: url, iconUrl: url },
      }));
    }
    if (faviconInputRef.current) faviconInputRef.current.value = '';
  };

  // Hero Video Upload
  const handleHeroVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file, 'hero-video');
    if (url) {
      setSettings((prev) => ({
        ...prev,
        hero: { ...prev.hero, videoUrl: url, mediaType: 'video' },
      }));
    }
    if (heroVideoInputRef.current) heroVideoInputRef.current.value = '';
  };

  // Hero Image Upload
  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file, 'hero-image');
    if (url) {
      setSettings((prev) => ({
        ...prev,
        hero: { ...prev.hero, imageUrl: url },
      }));
    }
    if (heroImageInputRef.current) heroImageInputRef.current.value = '';
  };

  // SEO OG Image Upload
  const handleOgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file, 'og-image');
    if (url) {
      setSettings((prev) => ({
        ...prev,
        seo: { ...prev.seo, ogImageUrl: url },
      }));
    }
    if (ogImageInputRef.current) ogImageInputRef.current.value = '';
  };

  // Navigation management
  const navigationMenu = settings.navigationMenu || [
    { id: 'nav-1', label: 'Home', href: '/', order: 1, isVisible: true },
    { id: 'nav-2', label: 'Shop', href: '/shop', order: 2, isVisible: true },
    { id: 'nav-3', label: 'Create Your Own', href: '/create-your-own', order: 3, isVisible: true },
    { id: 'nav-4', label: 'About', href: '/about', order: 4, isVisible: true },
    { id: 'nav-5', label: 'Contact', href: '/contact', order: 5, isVisible: true },
  ];

  const handleAddMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenuLabel || !newMenuHref) return;

    const newItem: NavigationMenuItem = {
      id: `menu_${Date.now()}`,
      label: newMenuLabel.trim(),
      href: newMenuHref.trim(),
      isExternal: newMenuExternal,
      order: navigationMenu.length + 1,
      isVisible: true,
    };

    setSettings({
      ...settings,
      navigationMenu: [...navigationMenu, newItem],
    });

    setNewMenuLabel('');
    setNewMenuHref('');
    setNewMenuExternal(false);
  };

  const handleToggleMenuVisibility = (id: string) => {
    setSettings({
      ...settings,
      navigationMenu: navigationMenu.map((m) =>
        m.id === id ? { ...m, isVisible: !m.isVisible } : m
      ),
    });
  };

  const handleDeleteMenuItem = (id: string) => {
    setSettings({
      ...settings,
      navigationMenu: navigationMenu.filter((m) => m.id !== id),
    });
  };

  const handleMoveMenuItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= navigationMenu.length) return;

    const updated = [...navigationMenu];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    const reordered = updated.map((item, idx) => ({ ...item, order: idx + 1 }));

    setSettings({
      ...settings,
      navigationMenu: reordered,
    });
  };

  const currentFavicon = settings.brand.faviconUrl || settings.brand.iconUrl || '/favicon.ico';

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Administrator Control Center</span>
          </span>
          <h2 className="text-3xl font-black text-[#141414]">Storefront Customization</h2>
          <p className="text-xs text-neutral-500 mt-1">
            Change logo, website icon, hero video/image, menu links, announcements, policies, and SEO.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-2xl bg-white border border-neutral-300 text-neutral-700 hover:text-black hover:border-black text-xs font-extrabold transition-all flex items-center gap-1.5 shadow-xs"
          >
            <span>Preview Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2.5 rounded-2xl bg-[#FF5A36] text-white text-xs font-black hover:bg-[#E04826] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-white" />
            <span>{isSaving ? 'Publishing Live...' : 'Save & Publish Changes'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2.5 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center gap-2.5 shadow-xs">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3">
        {[
          { id: 'branding', label: 'Website & Logo', icon: Palette },
          { id: 'hero', label: 'Hero Video & Image', icon: ImageIcon },
          { id: 'navigation', label: 'Header Navigation Menu', icon: Layout },
          { id: 'policies', label: 'Store Policies', icon: ShieldCheck },
          { id: 'contact', label: 'Company Contact', icon: Phone },
          { id: 'seo', label: 'Technical SEO & Social Share', icon: Globe },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                activeTab === tab.id
                  ? 'bg-[#141414] text-white shadow-sm'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#FF5A36]" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: WEBSITE LOGO, ICON & BRAND IDENTITY                                */}
      {/* ========================================================================= */}
      {activeTab === 'branding' && (
        <div className="space-y-6">
          {/* Section 1: Logo & Favicon Management */}
          <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#FF5A36]" />
              <span>1. Website Logo &amp; Favicon Icon Configuration</span>
            </h3>

            {/* A. WEBSITE LOGO UPLOADER & DUAL PREVIEW */}
            <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-800 block">
                    Website Brand Logo
                  </label>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Appears in header, footer, and packaging labels. Recommended: Transparent PNG or SVG (approx. 240 × 60px).
                  </p>
                </div>
                {settings.brand.logoUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, logoUrl: '' },
                      })
                    }
                    className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Reset to Text Logo</span>
                  </button>
                )}
              </div>

              {/* Dual Live Preview: Light Header vs Dark Footer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Light Preview */}
                <div className="p-4 rounded-xl border border-neutral-300 bg-[#F8F6F2] flex flex-col items-center justify-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Header Light Preview
                  </span>
                  <div className="h-14 flex items-center justify-center">
                    {settings.brand.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={settings.brand.logoUrl}
                        alt="Logo Light"
                        className="max-h-12 w-auto object-contain"
                      />
                    ) : (
                      <span className="font-extrabold text-xl text-neutral-900 tracking-tight">
                        {settings.brand.name.substring(0, 3)}
                        <span className="text-[#FF5A36]">{settings.brand.name.substring(3)}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Dark Preview */}
                <div className="p-4 rounded-xl border border-neutral-800 bg-[#111111] text-white flex flex-col items-center justify-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Footer Dark Preview
                  </span>
                  <div className="h-14 flex items-center justify-center">
                    {settings.brand.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={settings.brand.logoUrl}
                        alt="Logo Dark"
                        className="max-h-12 w-auto object-contain brightness-0 invert"
                      />
                    ) : (
                      <span className="font-extrabold text-xl text-white tracking-tight">
                        {settings.brand.name.substring(0, 3)}
                        <span className="text-[#FF5A36]">{settings.brand.name.substring(3)}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Upload Controls & URL input */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={isUploading}
                  className="px-5 py-2.5 bg-[#FF5A36] hover:bg-[#E04826] text-white font-extrabold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploading && uploadTarget === 'logo' ? 'Uploading Logo...' : 'Upload New Logo Image'}</span>
                </button>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/svg+xml,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />

                <div className="flex-1 flex items-center gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      placeholder="Or paste Logo URL (/images/logo.png or https://...)"
                      value={logoUrlInput}
                      onChange={(e) => setLogoUrlInput(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-neutral-300 bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (logoUrlInput.trim()) {
                        setSettings({
                          ...settings,
                          brand: { ...settings.brand, logoUrl: logoUrlInput.trim() },
                        });
                        setLogoUrlInput('');
                      }
                    }}
                    disabled={!logoUrlInput.trim()}
                    className="px-4 py-2 bg-neutral-900 text-white font-bold text-xs rounded-xl hover:bg-black transition-colors disabled:opacity-40"
                  >
                    Apply URL
                  </button>
                </div>
              </div>
            </div>

            {/* B. WEBSITE ICON / FAVICON UPLOADER & BROWSER TAB PREVIEW */}
            <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-800 block">
                    Website Icon &amp; Browser Tab Favicon
                  </label>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Displays in the browser tab, bookmarks, shortcuts, and mobile homescreens. Supports .ico, .png, and .svg.
                  </p>
                </div>
                {settings.brand.faviconUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, faviconUrl: '/favicon.ico', iconUrl: '/favicon.ico' },
                      })
                    }
                    className="text-xs font-bold text-neutral-600 hover:text-black flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset to Default Icon</span>
                  </button>
                )}
              </div>

              {/* Realistic Browser Tab Simulation */}
              <div className="rounded-xl border border-neutral-300 bg-neutral-200 p-2 shadow-inner">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600 block px-2 pb-1.5">
                  Live Browser Tab Mockup
                </span>
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-t-lg bg-white shadow-xs border-t border-x border-neutral-300 max-w-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentFavicon}
                      alt="Favicon"
                      className="w-4 h-4 object-contain rounded-xs shrink-0"
                    />
                    <span className="text-xs font-semibold text-neutral-800 truncate max-w-[170px]">
                      {settings.brand.name} | Custom T-Shirts
                    </span>
                    <span className="text-[11px] text-neutral-400 font-bold ml-1 hover:text-neutral-700 cursor-pointer">
                      ×
                    </span>
                  </div>

                  <div className="w-6 h-6 rounded-md hover:bg-neutral-300 flex items-center justify-center text-neutral-500 text-xs cursor-pointer">
                    +
                  </div>
                </div>
              </div>

              {/* Favicon Upload Controls */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => faviconInputRef.current?.click()}
                  disabled={isUploading}
                  className="px-5 py-2.5 bg-[#141414] hover:bg-black text-white font-extrabold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5 text-[#FF5A36]" />
                  <span>{isUploading && uploadTarget === 'favicon' ? 'Uploading Icon...' : 'Upload Website Icon (.ico / .png / .svg)'}</span>
                </button>
                <input
                  ref={faviconInputRef}
                  type="file"
                  accept="image/x-icon,image/png,image/svg+xml,image/vnd.microsoft.icon"
                  onChange={handleFaviconUpload}
                  className="hidden"
                />

                <div className="flex-1 flex items-center gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      placeholder="Or paste Favicon URL (/favicon.ico or https://...)"
                      value={faviconUrlInput}
                      onChange={(e) => setFaviconUrlInput(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-neutral-300 bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (faviconUrlInput.trim()) {
                        setSettings({
                          ...settings,
                          brand: { ...settings.brand, faviconUrl: faviconUrlInput.trim(), iconUrl: faviconUrlInput.trim() },
                        });
                        setFaviconUrlInput('');
                      }
                    }}
                    disabled={!faviconUrlInput.trim()}
                    className="px-4 py-2 bg-neutral-900 text-white font-bold text-xs rounded-xl hover:bg-black transition-colors disabled:opacity-40"
                  >
                    Apply URL
                  </button>
                </div>
              </div>
            </div>

            {/* C. BRAND ATTRIBUTES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={settings.brand.name}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      brand: { ...settings.brand, name: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-black tracking-wide focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Brand Tagline
                </label>
                <input
                  type="text"
                  value={settings.brand.tagline}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      brand: { ...settings.brand, tagline: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Currency Symbol
                </label>
                <input
                  type="text"
                  value={settings.brand.currencySymbol}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      brand: { ...settings.brand, currencySymbol: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-black focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Primary Brand Accent (Coral)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.brand.primaryColor}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, primaryColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-xl cursor-pointer border border-neutral-300"
                  />
                  <input
                    type="text"
                    value={settings.brand.primaryColor}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, primaryColor: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Storefront Cream Background
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.brand.creamBgColor || '#F8F6F2'}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, creamBgColor: e.target.value },
                      })
                    }
                    className="w-9 h-9 rounded-xl cursor-pointer border border-neutral-300"
                  />
                  <input
                    type="text"
                    value={settings.brand.creamBgColor || '#F8F6F2'}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brand: { ...settings.brand, creamBgColor: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Announcement Bar */}
          <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#FF5A36]" />
                  <span>2. Storefront Top Announcement Bar</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Displays promotional notices, free shipping announcements, or coupon codes at the very top of the website.
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.announcement?.enabled ?? true}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      announcement: {
                        enabled: e.target.checked,
                        text: settings.announcement?.text || '⚡ Free Express Shipping on orders above ₹999 | 100% Combed Heavyweight Cotton',
                        link: settings.announcement?.link || '/shop',
                      },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF5A36]"></div>
              </label>
            </div>

            {(settings.announcement?.enabled ?? true) && (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-neutral-700 block mb-1">
                      Announcement Text Message
                    </label>
                    <input
                      type="text"
                      value={settings.announcement?.text || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          announcement: {
                            ...(settings.announcement || { enabled: true }),
                            text: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. ⚡ Free Express Shipping on orders above ₹999"
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-700 block mb-1">
                      Target Link / Route
                    </label>
                    <input
                      type="text"
                      value={settings.announcement?.link || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          announcement: {
                            ...(settings.announcement || { enabled: true, text: '' }),
                            link: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. /shop or /create-your-own"
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-medium focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Preview */}
                <div className="p-3 bg-[#111111] text-[#FAF7F0] rounded-xl text-xs font-bold text-center flex items-center justify-center gap-2">
                  <span>{settings.announcement?.text || 'Your announcement text here'}</span>
                  {settings.announcement?.link && (
                    <span className="text-[#FF5A36] underline ml-1">Shop Now →</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: HERO VIDEO, HERO IMAGE & CONTENT CONTROLS                          */}
      {/* ========================================================================= */}
      {activeTab === 'hero' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-4">
            <div>
              <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                <Video className="w-4 h-4 text-[#FF5A36]" />
                <span>Full-Screen Hero Media &amp; Typography</span>
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Change the ambient video, editorial fallback photo, text copy, CTA buttons, and contrast.
              </p>
            </div>
            <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] self-start sm:self-auto">
              Live Edge-to-Edge Hero Active
            </span>
          </div>

          {/* Media Format Selector (Video vs Image) */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
              Hero Background Format
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, mediaType: 'video' },
                  })
                }
                className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                  (settings.hero.mediaType || 'video') === 'video'
                    ? 'border-[#FF5A36] bg-[#FF5A36]/5 shadow-sm ring-1 ring-[#FF5A36]'
                    : 'border-neutral-200 hover:border-neutral-300 bg-white'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  (settings.hero.mediaType || 'video') === 'video'
                    ? 'bg-[#FF5A36] text-white'
                    : 'bg-neutral-100 text-neutral-600'
                }`}>
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-extrabold text-xs text-neutral-900 block">
                    Ambient Background Video (Active)
                  </span>
                  <span className="text-[11px] text-neutral-500 leading-snug block mt-0.5">
                    Smooth looping streetwear video with text &amp; CTA buttons seamlessly overlapping on top.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, mediaType: 'image' },
                  })
                }
                className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                  settings.hero.mediaType === 'image'
                    ? 'border-[#FF5A36] bg-[#FF5A36]/5 shadow-sm ring-1 ring-[#FF5A36]'
                    : 'border-neutral-200 hover:border-neutral-300 bg-white'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  settings.hero.mediaType === 'image'
                    ? 'bg-[#FF5A36] text-white'
                    : 'bg-neutral-100 text-neutral-600'
                }`}>
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-extrabold text-xs text-neutral-900 block">
                    Full-Screen Static Photography
                  </span>
                  <span className="text-[11px] text-neutral-500 leading-snug block mt-0.5">
                    High-resolution editorial fashion photo filling the entire screen with overlapping typography.
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Video Asset Box */}
          <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
            <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
              Hero Video Asset (.mp4 / .webm)
            </label>

            <div className="flex flex-col lg:flex-row items-stretch gap-6">
              {/* Live Video Player Preview */}
              <div className="w-full lg:w-64 h-36 rounded-2xl border border-neutral-300 overflow-hidden bg-black shrink-0 relative shadow-md">
                <video
                  src={settings.hero.videoUrl || '/videos/hero-fashion.webm'}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[9px] font-bold text-white uppercase">
                  Looping Preview
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-neutral-600 block mb-1">
                    Video URL or Path
                  </label>
                  <input
                    type="text"
                    value={settings.hero.videoUrl || '/videos/hero-fashion.webm'}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero: { ...settings.hero, videoUrl: e.target.value },
                      })
                    }
                    placeholder="/videos/hero-fashion.webm or https://..."
                    className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => heroVideoInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-4 py-2 bg-[#141414] hover:bg-black text-white font-extrabold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#FF5A36]" />
                    <span>{isUploading && uploadTarget === 'hero-video' ? 'Uploading Video...' : 'Upload New Video File'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        hero: { ...settings.hero, videoUrl: '/videos/hero-fashion.webm' },
                      })
                    }
                    className="px-3 py-2 bg-white border border-neutral-300 text-neutral-700 hover:text-black font-bold text-xs rounded-xl transition-colors"
                  >
                    Use Built-in Video
                  </button>

                  <input
                    ref={heroVideoInputRef}
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={handleHeroVideoUpload}
                    className="hidden"
                  />
                </div>
                <p className="text-[11px] text-neutral-400">
                  Tip: Compressed MP4 or WebM loop under 15MB guarantees instant mobile playback.
                </p>
              </div>
            </div>
          </div>

          {/* Hero Image / Poster Photography */}
          <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
            <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
              {(settings.hero.mediaType || 'video') === 'video'
                ? 'Hero Poster Photography (Displays instantly while video loads)'
                : 'Full-Screen Hero Photograph'}
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-48 h-32 rounded-2xl border border-neutral-300 overflow-hidden bg-neutral-100 shrink-0 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.hero.imageUrl || '/images/hero-models.jpg'}
                  alt="Hero Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-neutral-600 block mb-1">
                    Image URL or Path
                  </label>
                  <input
                    type="text"
                    value={settings.hero.imageUrl || '/images/hero-models.jpg'}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero: { ...settings.hero, imageUrl: e.target.value },
                      })
                    }
                    className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => heroImageInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-4 py-2 bg-[#FF5A36] text-white font-extrabold text-xs rounded-xl hover:bg-[#E04826] transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading && uploadTarget === 'hero-image' ? 'Uploading Image...' : 'Upload New Hero Image'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        hero: { ...settings.hero, imageUrl: '/images/hero-models.jpg' },
                      })
                    }
                    className="px-3 py-2 bg-white border border-neutral-300 text-neutral-700 hover:text-black font-bold text-xs rounded-xl transition-colors"
                  >
                    Reset to Default Photo
                  </button>

                  <input
                    ref={heroImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleHeroImageUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Overlay Darkness Contrast Slider */}
          <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700">
                Media Darkness Contrast Overlay
              </label>
              <span className="text-xs font-black text-[#FF5A36] font-mono bg-white px-2 py-0.5 rounded-md border border-neutral-200">
                {settings.hero.overlayDarkness ?? 55}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.hero.overlayDarkness ?? 55}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  hero: { ...settings.hero, overlayDarkness: parseInt(e.target.value, 10) },
                })
              }
              className="w-full accent-[#FF5A36] cursor-pointer"
            />
            <p className="text-[11px] text-neutral-400">
              Higher percentage adds more dark vignette over the media to guarantee razor-sharp headline readability.
            </p>
          </div>

          {/* Editorial Copy & CTAs */}
          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-800">
              Hero Text &amp; Call-to-Action Buttons
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Eyebrow Tagline
                </label>
                <input
                  type="text"
                  value={settings.hero.eyebrow || 'CUSTOM T-SHIRTS, MADE YOURS.'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, eyebrow: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Headline Part 1 (White)
                </label>
                <input
                  type="text"
                  value={settings.hero.titleStart}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, titleStart: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Headline Part 2 (Coral Highlight)
                </label>
                <input
                  type="text"
                  value={settings.hero.titleHighlight}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, titleHighlight: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold text-[#FF5A36] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Subtitle Description
              </label>
              <textarea
                rows={2}
                value={settings.hero.subtitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, subtitle: e.target.value },
                  })
                }
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-medium focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-neutral-200 bg-[#FAF7F0] space-y-2">
                <span className="text-[10px] font-black uppercase text-[#FF5A36] block">
                  Primary Action Button
                </span>
                <input
                  type="text"
                  value={settings.hero.primaryCtaText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, primaryCtaText: e.target.value },
                    })
                  }
                  placeholder="Button Label (e.g. Create Your Own T-Shirt)"
                  className="w-full px-3 py-1.5 text-xs font-bold rounded-lg border border-neutral-300 bg-white"
                />
                <input
                  type="text"
                  value={settings.hero.primaryCtaLink || '/create-your-own'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, primaryCtaLink: e.target.value },
                    })
                  }
                  placeholder="Target Link (e.g. /create-your-own)"
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-neutral-300 bg-white"
                />
              </div>

              <div className="p-4 rounded-xl border border-neutral-200 bg-[#FAF7F0] space-y-2">
                <span className="text-[10px] font-black uppercase text-neutral-800 block">
                  Secondary Action Button
                </span>
                <input
                  type="text"
                  value={settings.hero.secondaryCtaText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, secondaryCtaText: e.target.value },
                    })
                  }
                  placeholder="Button Label (e.g. Shop T-Shirts)"
                  className="w-full px-3 py-1.5 text-xs font-bold rounded-lg border border-neutral-300 bg-white"
                />
                <input
                  type="text"
                  value={settings.hero.secondaryCtaLink || '/shop'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, secondaryCtaLink: e.target.value },
                    })
                  }
                  placeholder="Target Link (e.g. /shop)"
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-neutral-300 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Bottom Detail Claim Statement
              </label>
              <input
                type="text"
                value={settings.hero.bottomDetail || 'PREMIUM COTTON · PRINTED IN INDIA · MADE FOR YOU'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, bottomDetail: e.target.value },
                  })
                }
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-black uppercase tracking-wider focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: HEADER NAVIGATION MENU                                             */}
      {/* ========================================================================= */}
      {activeTab === 'navigation' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                <Layout className="w-4 h-4 text-[#FF5A36]" />
                <span>Storefront Navigation Menu Manager</span>
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Reorder header links, toggle visibility, and add custom promotional links.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  navigationMenu: [
                    { id: 'nav-1', label: 'Home', href: '/', order: 1, isVisible: true },
                    { id: 'nav-2', label: 'Shop', href: '/shop', order: 2, isVisible: true },
                    { id: 'nav-3', label: 'Create Your Own', href: '/create-your-own', order: 3, isVisible: true },
                    { id: 'nav-4', label: 'About', href: '/about', order: 4, isVisible: true },
                    { id: 'nav-5', label: 'Contact', href: '/contact', order: 5, isVisible: true },
                  ],
                })
              }
              className="text-xs font-bold text-neutral-600 hover:text-black flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Default Links</span>
            </button>
          </div>

          <div className="space-y-2">
            {navigationMenu.map((item, idx) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  item.isVisible !== false
                    ? 'border-neutral-200 bg-white hover:border-neutral-300'
                    : 'border-dashed border-neutral-300 bg-neutral-50/70 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-700 text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-extrabold text-xs text-neutral-900 block">
                      {item.label}
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400 block">
                      {item.href} {item.isExternal ? '(Opens New Tab)' : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMoveMenuItem(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-neutral-600" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveMenuItem(idx, 'down')}
                    disabled={idx === navigationMenu.length - 1}
                    className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5 text-neutral-600" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleMenuVisibility(item.id)}
                    className={`p-1.5 rounded-lg border ${
                      item.isVisible !== false
                        ? 'border-neutral-200 hover:bg-neutral-100 text-neutral-600'
                        : 'border-neutral-300 bg-neutral-200 text-neutral-400'
                    }`}
                    title={item.isVisible !== false ? 'Hide Link' : 'Show Link'}
                  >
                    {item.isVisible !== false ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteMenuItem(item.id)}
                    className="p-1.5 rounded-lg border border-neutral-200 hover:bg-red-50 hover:border-red-200 text-neutral-400 hover:text-red-600 transition-colors"
                    title="Remove Link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Link */}
          <form
            onSubmit={handleAddMenuItem}
            className="p-4 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-3"
          >
            <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
              + Add Custom Navigation Link
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Link Label (e.g. Lookbook)"
                value={newMenuLabel}
                onChange={(e) => setNewMenuLabel(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-neutral-300 bg-white font-bold"
              />
              <input
                type="text"
                placeholder="Target URL (e.g. /lookbook or https://...)"
                value={newMenuHref}
                onChange={(e) => setNewMenuHref(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-neutral-300 bg-white font-mono"
              />
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newMenuExternal}
                    onChange={(e) => setNewMenuExternal(e.target.checked)}
                    className="rounded text-[#FF5A36]"
                  />
                  <span>New Tab</span>
                </label>
                <button
                  type="submit"
                  disabled={!newMenuLabel || !newMenuHref}
                  className="flex-1 py-2 px-3 bg-[#FF5A36] text-white font-bold text-xs rounded-xl hover:bg-[#E04826] transition-colors disabled:opacity-40"
                >
                  Add Link
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: STORE POLICIES & LEGAL                                             */}
      {/* ========================================================================= */}
      {activeTab === 'policies' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
          <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FF5A36]" />
            <span>Storefront Policies &amp; Legal Content</span>
          </h3>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Shipping &amp; Delivery Policy
            </label>
            <textarea
              value={settings.policies.shipping}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies, shipping: e.target.value },
                })
              }
              rows={4}
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Returns, Refunds &amp; Replacement Policy
            </label>
            <textarea
              value={settings.policies.returns}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies, returns: e.target.value },
                })
              }
              rows={4}
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Privacy Policy
            </label>
            <textarea
              value={settings.policies.privacy}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies, privacy: e.target.value },
                })
              }
              rows={4}
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Terms &amp; Conditions
            </label>
            <textarea
              value={settings.policies.terms}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies, terms: e.target.value },
                })
              }
              rows={4}
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none font-sans"
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: COMPANY CONTACT                                                    */}
      {/* ========================================================================= */}
      {activeTab === 'contact' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
          <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#FF5A36]" />
            <span>Contact &amp; Studio Registered Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Customer Support Email
              </label>
              <input
                type="email"
                value={settings.contact.email}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, email: e.target.value },
                  })
                }
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Support Phone Number
              </label>
              <input
                type="text"
                value={settings.contact.phone}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, phone: e.target.value },
                  })
                }
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                WhatsApp Helpline
              </label>
              <input
                type="text"
                value={settings.contact.whatsapp}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, whatsapp: e.target.value },
                  })
                }
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                GSTIN Tax Registration Number
              </label>
              <input
                type="text"
                value={settings.contact.gstin}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, gstin: e.target.value },
                  })
                }
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Printing Warehouse &amp; Studio Address
            </label>
            <input
              type="text"
              value={settings.contact.address}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, address: e.target.value },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Customer Support Operating Hours
            </label>
            <input
              type="text"
              value={settings.contact.operatingHours}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, operatingHours: e.target.value },
                })
              }
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: TECHNICAL SEO & SOCIAL SHARE                                       */}
      {/* ========================================================================= */}
      {activeTab === 'seo' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
            <div>
              <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#FF5A36]" />
                <span>Search Engine Optimization &amp; Social Share Card</span>
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Optimize search rankings on Google and configure how links appear on WhatsApp, Twitter, and Facebook.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Default Meta Title
              </label>
              <input
                type="text"
                value={settings.seo?.defaultTitle || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...(settings.seo || {} as any), defaultTitle: e.target.value },
                  })
                }
                placeholder="e.g. INKTHREAD | Custom T-Shirts & Graphic Tees India"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Default Meta Description
              </label>
              <textarea
                rows={3}
                value={settings.seo?.defaultDescription || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...(settings.seo || {} as any), defaultDescription: e.target.value },
                  })
                }
                placeholder="High-definition 300 DPI DTG printing on 240 GSM heavyweight combed cotton..."
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none font-sans"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Meta Keywords (Comma-separated)
              </label>
              <input
                type="text"
                value={settings.seo?.keywords?.join(', ') || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: {
                      ...(settings.seo || {} as any),
                      keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean),
                    },
                  })
                }
                placeholder="custom t-shirts india, oversized tees, anime tees, dtg printing"
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
              />
            </div>

            {/* OG Social Share Image */}
            <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
              <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
                Social Share Image (Open Graph / WhatsApp / Twitter Preview)
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-56 h-32 rounded-xl border border-neutral-300 overflow-hidden bg-neutral-100 shrink-0 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={settings.seo?.ogImageUrl || '/images/hero-models.jpg'}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-3">
                  <input
                    type="text"
                    value={settings.seo?.ogImageUrl || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo: { ...(settings.seo || {} as any), ogImageUrl: e.target.value },
                      })
                    }
                    placeholder="/images/og-share.jpg or https://..."
                    className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none"
                  />

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => ogImageInputRef.current?.click()}
                      disabled={isUploading}
                      className="px-4 py-2 bg-[#FF5A36] text-white font-extrabold text-xs rounded-xl hover:bg-[#E04826] transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading && uploadTarget === 'og-image' ? 'Uploading...' : 'Upload OG Image (1200×630)'}</span>
                    </button>
                    <input
                      ref={ogImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleOgImageUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Social Preview Mockup */}
              <div className="p-3 bg-white rounded-xl border border-neutral-200 max-w-sm shadow-xs space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                  WhatsApp / Twitter Link Card Preview
                </span>
                <span className="text-xs font-extrabold text-neutral-900 block truncate">
                  {settings.seo?.defaultTitle || settings.brand.name}
                </span>
                <span className="text-[11px] text-neutral-500 line-clamp-2 leading-tight block">
                  {settings.seo?.defaultDescription || settings.brand.tagline}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono block">
                  inkthread.in
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Google Analytics Measurement ID
                </label>
                <input
                  type="text"
                  value={settings.seo?.googleAnalyticsId || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...(settings.seo || {} as any), googleAnalyticsId: e.target.value },
                    })
                  }
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Google Search Console Verification Tag
                </label>
                <input
                  type="text"
                  value={settings.seo?.googleSearchConsoleId || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...(settings.seo || {} as any), googleSearchConsoleId: e.target.value },
                    })
                  }
                  placeholder="google-site-verification=..."
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
