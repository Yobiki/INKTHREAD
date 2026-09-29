'use client';

import React, { useState } from 'react';
import { SiteSettings } from '../../lib/types';
import { Save, CheckCircle2, Globe, Search } from 'lucide-react';

export default function SeoEditor({ initialSettings }: { initialSettings: SiteSettings }) {
  const [seo, setSeo] = useState(initialSettings.seo);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...initialSettings,
          seo,
        }),
      });

      if (res.ok) {
        setMessage('SEO metadata updated successfully!');
      } else {
        setMessage('Failed to save SEO configuration.');
      }
    } catch {
      setMessage('Network error updating SEO.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A36]">
            Search Engine Optimization
          </span>
          <h2 className="text-2xl font-black text-[#141414]">Store SEO & Meta Tags</h2>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-[#141414] text-white text-xs font-bold hover:bg-black transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4 text-[#FF5A36]" />
          <span>{isSaving ? 'Saving...' : 'Save Meta Tags'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Google SERP Preview Box */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-3">
        <h3 className="font-black text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5 text-[#FF5A36]" />
          <span>Live Google Search Snippet Preview</span>
        </h3>

        <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 font-sans max-w-xl">
          <div className="flex items-center gap-2 text-xs text-neutral-600 mb-1">
            <Globe className="w-3.5 h-3.5 text-neutral-400" />
            <span>https://inkthread.in</span>
          </div>
          <h4 className="text-base text-[#1a0dab] hover:underline font-medium cursor-pointer line-clamp-1">
            {seo.defaultTitle || 'INKTHREAD | Custom T-Shirts India'}
          </h4>
          <p className="text-xs text-neutral-600 mt-1 line-clamp-2">
            {seo.defaultDescription || 'Design your own custom printed t-shirts in India.'}
          </p>
        </div>
      </div>

      {/* Meta Input Fields */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div>
          <label className="text-xs font-bold text-neutral-600 block mb-1">
            Default Meta Title (Recommended: 50–60 characters)
          </label>
          <input
            type="text"
            value={seo.defaultTitle}
            onChange={(e) => setSeo({ ...seo, defaultTitle: e.target.value })}
            className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
          />
          <span className="text-[10px] text-neutral-400 mt-1 block">
            Length: {seo.defaultTitle.length} characters
          </span>
        </div>

        <div>
          <label className="text-xs font-bold text-neutral-600 block mb-1">
            Default Meta Description (Recommended: 120–160 characters)
          </label>
          <textarea
            value={seo.defaultDescription}
            onChange={(e) => setSeo({ ...seo, defaultDescription: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
          />
          <span className="text-[10px] text-neutral-400 mt-1 block">
            Length: {seo.defaultDescription.length} characters
          </span>
        </div>

        <div>
          <label className="text-xs font-bold text-neutral-600 block mb-1">
            Target Keywords (comma-separated)
          </label>
          <input
            type="text"
            value={seo.keywords.join(', ')}
            onChange={(e) =>
              setSeo({
                ...seo,
                keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean),
              })
            }
            className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Google Search Console Verification Token
            </label>
            <input
              type="text"
              placeholder="e.g. google-site-verification=..."
              value={seo.googleSearchConsoleId || ''}
              onChange={(e) => setSeo({ ...seo, googleSearchConsoleId: e.target.value })}
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">
              Google Analytics Measurement ID
            </label>
            <input
              type="text"
              placeholder="e.g. G-XXXXXXXXXX"
              value={seo.googleAnalyticsId || ''}
              onChange={(e) => setSeo({ ...seo, googleAnalyticsId: e.target.value })}
              className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
