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
  Film
} from 'lucide-react';

export default function CmsEditor({ initialSettings }: { initialSettings: SiteSettings }) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [activeTab, setActiveTab] = useState<'branding' | 'hero' | 'navigation' | 'policies' | 'contact'>('branding');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroImageInputRef = useRef<HTMLInputElement>(null);
  const heroVideoInputRef = useRef<HTMLInputElement>(null);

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
        setMessage('Website configurations, branding, and menu published successfully!');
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

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setSettings((prev) => ({
          ...prev,
          brand: { ...prev.brand, logoUrl: data.url },
        }));
      } else {
        alert(data.error || 'Failed to upload brand logo.');
      }
    } catch {
      alert('Logo upload error.');
    } finally {
      setIsUploading(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleHeroVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setSettings((prev) => ({
          ...prev,
          hero: { ...prev.hero, videoUrl: data.url, mediaType: 'video' },
        }));
      } else {
        alert(data.error || 'Failed to upload hero video.');
      }
    } catch {
      alert('Hero video upload error.');
    } finally {
      setIsUploading(false);
      if (heroVideoInputRef.current) heroVideoInputRef.current.value = '';
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setSettings((prev) => ({
          ...prev,
          hero: { ...prev.hero, imageUrl: data.url },
        }));
      } else {
        alert(data.error || 'Failed to upload hero image.');
      }
    } catch {
      alert('Hero image upload error.');
    } finally {
      setIsUploading(false);
      if (heroImageInputRef.current) heroImageInputRef.current.value = '';
    }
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

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">
            Storefront Customization
          </span>
          <h2 className="text-3xl font-black text-[#141414]">Website, Logo & Content</h2>
          <p className="text-xs text-neutral-500 mt-1">
            Customize branding, logo, hero banner, header navigation menu, and policies.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-2xl bg-[#141414] text-white text-xs font-extrabold hover:bg-black transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4 text-[#FF5A36]" />
          <span>{isSaving ? 'Publishing Changes...' : 'Publish to Live Store'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3">
        {[
          { id: 'branding', label: 'Website & Logo', icon: Palette },
          { id: 'hero', label: 'Hero Image & Banner', icon: ImageIcon },
          { id: 'navigation', label: 'Header Navigation Menu', icon: Layout },
          { id: 'policies', label: 'Store Policies', icon: ShieldCheck },
          { id: 'contact', label: 'Company Contact', icon: Phone },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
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

      {/* TAB 1: WEBSITE BRANDING & LOGO */}
      {activeTab === 'branding' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#FF5A36]" />
              <span>Brand Identity & Logo Configuration</span>
            </h3>

            {/* Logo Upload Box */}
            <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
              <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-600 block">
                Website Logo
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Logo Preview */}
                <div className="w-48 h-20 bg-white rounded-xl border border-neutral-300 flex items-center justify-center p-3 shadow-inner overflow-hidden">
                  {settings.brand.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={settings.brand.logoUrl}
                      alt="Brand Logo"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="font-extrabold text-lg text-neutral-900 tracking-tight">
                      {settings.brand.name.substring(0, 3)}
                      <span className="text-[#FF5A36]">{settings.brand.name.substring(3)}</span>
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-center sm:text-left">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={isUploading}
                      className="px-4 py-2 bg-[#FF5A36] text-white font-bold text-xs rounded-xl hover:bg-[#E04826] transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? 'Uploading...' : 'Upload Logo Image'}</span>
                    </button>
                    {settings.brand.logoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            brand: { ...settings.brand, logoUrl: '' },
                          })
                        }
                        className="px-3 py-2 bg-neutral-100 text-neutral-600 hover:text-red-600 font-bold text-xs rounded-xl transition-colors"
                      >
                        Reset to Text Logo
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    Recommended: Transparent PNG or SVG, 240 × 60px.
                  </p>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/svg+xml,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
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
                <label className="text-xs font-bold text-neutral-600 block mb-1">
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
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Primary Brand Color (Coral Accent)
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
                    className="w-8 h-8 rounded-lg cursor-pointer border border-neutral-300"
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
                    className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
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
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HERO BANNER & VIDEO */}
      {activeTab === 'hero' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-4">
            <div>
              <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                <Video className="w-4 h-4 text-[#FF5A36]" />
                <span>Full-Screen Hero Media & Visual Experience</span>
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Configure ambient background video, fallback photography, overlay contrast, and typography.
              </p>
            </div>
            <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] self-start sm:self-auto">
              Full-Screen Mode Active
            </span>
          </div>

          {/* Media Format Selector (Video vs Image) */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-600 block">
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
                    Ambient Background Video (Recommended)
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

          {/* Video Configuration (Shown when Video is Selected) */}
          {(settings.hero.mediaType || 'video') === 'video' && (
            <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
              <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
                Background Video Asset &amp; Stream Source
              </label>

              <div className="flex flex-col lg:flex-row items-stretch gap-6">
                {/* Live Video Preview Player */}
                <div className="w-full lg:w-64 h-36 rounded-2xl border border-neutral-300 overflow-hidden bg-black shrink-0 relative shadow-md">
                  <video
                    src={settings.hero.videoUrl || '/videos/hero-fashion.webm'}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[9px] font-bold text-white uppercase">
                    Preview Loop
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-neutral-600 block mb-1">
                      Video URL (Local Path or CDN Link)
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
                      className="px-4 py-2 bg-[#141414] hover:bg-black text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#FF5A36]" />
                      <span>{isUploading ? 'Uploading Video...' : 'Upload Video File (MP4 / WebM)'}</span>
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
                      Use Built-in Fashion Video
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
                    Recommended: 1080p or 720p compressed WebM or MP4 loop under 15MB for fast loading.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Hero Poster / Fallback Image Box */}
          <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] space-y-4">
            <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-700 block">
              {(settings.hero.mediaType || 'video') === 'video'
                ? 'Poster / Fallback Photography (Displays instantly while video loads)'
                : 'Full-Screen Hero Photograph'}
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-44 h-32 rounded-2xl border border-neutral-300 overflow-hidden bg-neutral-100 shrink-0 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.hero.imageUrl || '/images/hero-models.jpg'}
                  alt="Hero Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-3 text-center sm:text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => heroImageInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-4 py-2 bg-[#FF5A36] text-white font-bold text-xs rounded-xl hover:bg-[#E04826] transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Uploading...' : 'Replace Poster Image'}</span>
                  </button>
                  {settings.hero.imageUrl && settings.hero.imageUrl !== '/images/hero-models.jpg' && (
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          hero: { ...settings.hero, imageUrl: '/images/hero-models.jpg' },
                        })
                      }
                      className="px-3 py-2 bg-neutral-100 text-neutral-600 hover:text-black font-bold text-xs rounded-xl transition-colors"
                    >
                      Reset to Default Models
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-neutral-400">
                  Recommended: Minimum 1600 × 900px, JPEG or WEBP.
                </p>
                <input
                  ref={heroImageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleHeroImageUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Contrast & Overlay Darkness Slider */}
          <div className="p-4 rounded-2xl border border-neutral-200 bg-white space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-neutral-700">
                Cinematic Contrast Gradient Darkness
              </label>
              <span className="text-xs font-mono font-bold text-[#FF5A36]">
                {settings.hero.overlayDarkness ?? 55}%
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={85}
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
              Adjusts the dark vignette layer over the video to guarantee maximum legibility of headings and buttons.
            </p>
          </div>

          {/* Typography & CTA Form Fields */}
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                Eyebrow Upper Label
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
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold tracking-widest uppercase focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Headline Primary Line (White)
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
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Headline Coral Accent Line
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
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                Hero Subheading Description
              </label>
              <textarea
                value={settings.hero.subtitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, subtitle: e.target.value },
                  })
                }
                rows={2}
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Primary Button Text (Coral)
                </label>
                <input
                  type="text"
                  value={settings.hero.primaryCtaText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, primaryCtaText: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Primary Button Route
                </label>
                <input
                  type="text"
                  value={settings.hero.primaryCtaLink || '/create-your-own'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, primaryCtaLink: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Secondary Button Text (Glass Outline)
                </label>
                <input
                  type="text"
                  value={settings.hero.secondaryCtaText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, secondaryCtaText: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Secondary Button Route
                </label>
                <input
                  type="text"
                  value={settings.hero.secondaryCtaLink || '/shop'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, secondaryCtaLink: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                Bottom Claim Detail Statement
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
                className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold tracking-widest uppercase focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HEADER NAVIGATION MENU */}
      {activeTab === 'navigation' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                  <Layout className="w-4 h-4 text-[#FF5A36]" />
                  <span>Website Navigation Links ({navigationMenu.length})</span>
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Add, edit, reorder, or toggle menu items appearing in the store header.
                </p>
              </div>
            </div>

            {/* Menu List */}
            <div className="space-y-2">
              {navigationMenu.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-3.5 rounded-2xl border border-neutral-200 bg-[#FAF7F0] flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => handleMoveMenuItem(idx, 'up')}
                        disabled={idx === 0}
                        className="text-neutral-400 hover:text-black disabled:opacity-20 p-0.5"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveMenuItem(idx, 'down')}
                        disabled={idx === navigationMenu.length - 1}
                        className="text-neutral-400 hover:text-black disabled:opacity-20 p-0.5"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <span className="font-extrabold text-xs text-neutral-900 block">
                        {item.label}
                      </span>
                      <span className="text-[10px] text-neutral-500 font-mono">
                        {item.href} {item.isExternal && '(External)'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleMenuVisibility(item.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center gap-1 ${
                        item.isVisible
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {item.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{item.isVisible ? 'Visible' : 'Hidden'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteMenuItem(item.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete menu item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Navigation Item Form */}
            <form onSubmit={handleAddMenuItem} className="p-4 rounded-2xl border border-dashed border-neutral-300 bg-white space-y-3">
              <h4 className="text-xs font-extrabold uppercase text-neutral-700">
                + Add Navigation Link
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Label (e.g. Lookbook, Custom Bulk)"
                  value={newMenuLabel}
                  onChange={(e) => setNewMenuLabel(e.target.value)}
                  className="px-3.5 py-2 text-xs border border-neutral-300 rounded-xl font-bold focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Path / URL (e.g. /shop?category=oversized)"
                  value={newMenuHref}
                  onChange={(e) => setNewMenuHref(e.target.value)}
                  className="px-3.5 py-2 text-xs border border-neutral-300 rounded-xl font-mono focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-neutral-600">
                  <input
                    type="checkbox"
                    checked={newMenuExternal}
                    onChange={(e) => setNewMenuExternal(e.target.checked)}
                    className="accent-[#FF5A36] rounded"
                  />
                  <span>Open in new browser tab</span>
                </label>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-neutral-900 text-white font-bold text-xs hover:bg-black transition-colors"
                >
                  Add to Navigation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: STORE POLICIES */}
      {activeTab === 'policies' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FF5A36]" />
            <span>Legal, Shipping & Customer Policies</span>
          </h3>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Shipping & Delivery Policy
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
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Returns & Replacement Policy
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
            <label className="text-xs font-bold text-neutral-600 block mb-1">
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
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Terms & Conditions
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

      {/* TAB 5: COMPANY CONTACT */}
      {activeTab === 'contact' && (
        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
          <h3 className="font-black text-sm uppercase tracking-wider text-neutral-800 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#FF5A36]" />
            <span>Contact & Registered Company Details</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                Support Email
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
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                Phone Number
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
              <label className="text-xs font-bold text-neutral-600 block mb-1">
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
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                GSTIN Registration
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
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Printing Warehouse & Hub Address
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
            <label className="text-xs font-bold text-neutral-600 block mb-1">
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
    </div>
  );
}
