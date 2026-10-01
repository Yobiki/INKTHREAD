'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Product, ProductVariant, TeeType } from '../../lib/types';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  ExternalLink,
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  Sparkles,
  Tag,
  Check,
  ArrowLeft,
  ArrowRight,
  Link2,
  Star
} from 'lucide-react';

interface ProductManagerProps {
  initialProducts: Product[];
}

const CATEGORIES = [
  'oversized',
  'graphic',
  'pop-culture',
  'anime',
  'minimalist',
  'typography',
  'music',
  'abstract',
];

const SILHOUETTES: { label: string; value: TeeType }[] = [
  { label: 'Oversized Streetwear (240 GSM)', value: 'oversized' },
  { label: 'Classic Regular Fit (180 GSM)', value: 'regular' },
  { label: 'Full Sleeve Winter Fit (220 GSM)', value: 'full_sleeve' },
];

const STANDARD_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

export default function ProductManager({ initialProducts }: ProductManagerProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [silhouetteFilter, setSilhouetteFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('oversized');
  const [teeType, setTeeType] = useState<TeeType>('oversized');
  const [price, setPrice] = useState<number | ''>(799);
  const [comparePrice, setComparePrice] = useState<number | ''>(1299);
  const [description, setDescription] = useState('');
  const [material, setMaterial] = useState('100% Combed Compact Cotton, 240 GSM Heavyweight');
  const [careInstructions, setCareInstructions] = useState('Machine wash cold inside-out, tumble dry low, do not iron directly on print');
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [colorName, setColorName] = useState('Jet Black');
  const [colorHex, setColorHex] = useState('#141414');
  const [badges, setBadges] = useState<string[]>(['BESTSELLER']);
  const [badgeInput, setBadgeInput] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generate standard variants for selected color
  const generateStandardVariants = () => {
    const newVariants: ProductVariant[] = STANDARD_SIZES.map((sz) => ({
      sku: `INK-${teeType.toUpperCase()}-${colorName.substring(0, 3).toUpperCase()}-${sz}`,
      color: colorName,
      size: sz,
      stock: 50,
      price: Number(price) || 799,
    }));
    setVariants(newVariants);
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategory('oversized');
    setTeeType('oversized');
    setPrice(799);
    setComparePrice(1299);
    setDescription('Heavyweight streetwear oversized t-shirt designed for maximum comfort and style.');
    setMaterial('100% Combed Compact Cotton, 240 GSM Heavyweight');
    setCareInstructions('Machine wash cold inside-out, tumble dry low, do not iron directly on print');
    setImages(['/mockups/sample-good-ideas.svg']);
    setColorName('Jet Black');
    setColorHex('#141414');
    setBadges(['NEW ARRIVAL']);
    setIsFeatured(true);
    setIsActive(true);

    const initialVars: ProductVariant[] = STANDARD_SIZES.map((sz) => ({
      sku: `INK-OVR-BLK-${sz}`,
      color: 'Jet Black',
      size: sz,
      stock: 40,
      price: 799,
    }));
    setVariants(initialVars);
    setMessage(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setIsEditing(true);
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setCategory(p.category);
    setTeeType(p.teeType);
    setPrice(p.price);
    setComparePrice(p.compareAtPrice || '');
    setDescription(p.description);
    setMaterial(p.details?.fabric || '100% Combed Compact Cotton, 240 GSM');
    setCareInstructions(p.details?.care || 'Machine wash cold inside-out, tumble dry low');
    setImages(p.images && p.images.length > 0 ? p.images : ['/mockups/sample-good-ideas.svg']);
    setVariants(p.variants || []);
    setColorName(p.colors?.[0]?.name || p.variants?.[0]?.color || 'Jet Black');
    setColorHex(p.colors?.[0]?.hex || '#141414');
    setBadges(p.badge ? [p.badge] : []);
    setIsFeatured(Boolean(p.isFeatured));
    setIsActive(p.isActive);
    setMessage(null);
    setIsModalOpen(true);
  };

  const uploadFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    const uploadedUrls: string[] = [];
    const total = files.length;

    for (let i = 0; i < total; i++) {
      setUploadProgress(`Uploading ${i + 1} of ${total}...`);
      const file = files[i];
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          uploadedUrls.push(data.url);
        } else {
          console.error('File upload failed:', data.error);
        }
      } catch (err) {
        console.error('Upload error:', err);
      }
    }

    if (uploadedUrls.length > 0) {
      setImages((prev) => [...prev, ...uploadedUrls]);
    }
    setIsUploading(false);
    setUploadProgress('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      uploadFiles(e.target.files);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!images.includes(trimmed)) {
      setImages((prev) => [...prev, trimmed]);
    }
    setImageUrlInput('');
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetPrimaryImage = (index: number) => {
    setImages((prev) => {
      const copy = [...prev];
      const [selected] = copy.splice(index, 1);
      return [selected, ...copy];
    });
  };

  const handleMoveImage = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [selected] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, selected);
      return copy;
    });
  };

  const handleUpdateVariantStock = (index: number, stock: number) => {
    setVariants((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], stock: Math.max(0, stock) };
      return copy;
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !category || !teeType) {
      setMessage({ type: 'error', text: 'Please fill in all required product fields.' });
      return;
    }
    if (images.length === 0) {
      setMessage({ type: 'error', text: 'Please provide at least one product photo.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    const payload = {
      id: isEditing ? editingId : undefined,
      title,
      slug: slug || undefined,
      category,
      teeType,
      price: Number(price),
      comparePrice: comparePrice ? Number(comparePrice) : undefined,
      description,
      material,
      careInstructions,
      images,
      variants,
      badges,
      isFeatured,
      isActive,
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.product) {
        if (isEditing) {
          setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
          setMessage({ type: 'success', text: `Product "${data.product.title}" updated successfully!` });
        } else {
          setProducts((prev) => [data.product, ...prev]);
          setMessage({ type: 'success', text: `New product "${data.product.title}" added to catalog!` });
        }
        setTimeout(() => setIsModalOpen(false), 800);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to save product.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error saving product.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setDeleteConfirmId(null);
      } else {
        alert(data.error || 'Failed to delete product.');
      }
    } catch {
      alert('Network error deleting product.');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesSilhouette = silhouetteFilter === 'all' || p.teeType === silhouetteFilter;

    return matchesSearch && matchesCategory && matchesSilhouette;
  });

  return (
    <div className="space-y-8">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36]">
            Catalog & Merchandising
          </span>
          <h1 className="text-3xl font-black text-[#141414] mt-1">Ready-Made Graphic Tees</h1>
          <p className="text-xs text-neutral-500 mt-1">
            Create, update, upload high-res imagery, manage inventory, and remove products.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-2xl bg-[#141414] hover:bg-black text-white text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4 text-[#FF5A36]" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-4 shadow-sm flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, slug, or tag..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-bold rounded-xl border border-neutral-200 text-neutral-700 bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="capitalize">
                {c.replace('-', ' ')}
              </option>
            ))}
          </select>

          <select
            value={silhouetteFilter}
            onChange={(e) => setSilhouetteFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-bold rounded-xl border border-neutral-200 text-neutral-700 bg-white focus:outline-none uppercase"
          >
            <option value="all">All Silhouettes</option>
            <option value="oversized">Oversized</option>
            <option value="regular">Regular</option>
            <option value="full_sleeve">Full Sleeve</option>
          </select>

          <span className="text-xs font-extrabold text-neutral-500 bg-neutral-100 px-3 py-2 rounded-xl whitespace-nowrap">
            {filteredProducts.length} Items
          </span>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF7F0] border-b border-neutral-200 text-neutral-500 font-extrabold uppercase">
              <tr>
                <th className="py-3.5 px-6">Product & Thumbnail</th>
                <th className="py-3.5 px-6">Category</th>
                <th className="py-3.5 px-6">Silhouette</th>
                <th className="py-3.5 px-6">Price</th>
                <th className="py-3.5 px-6">Stock Status</th>
                <th className="py-3.5 px-6">Visibility</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-400">
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const totalStock = (p.variants || []).reduce((acc, v) => acc + (v.stock || 0), 0);
                  const isLowStock = totalStock <= 20;

                  return (
                    <tr key={p.id} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-14 bg-[#FAF7F0] rounded-xl border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.images[0] || '/mockups/sample-good-ideas.svg'}
                              alt=""
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div>
                            <span className="font-extrabold text-neutral-900 block line-clamp-1">{p.title}</span>
                            <span className="text-[10px] text-neutral-400 font-mono block">/{p.slug}</span>
                            {p.badge && (
                              <span className="inline-block mt-1 text-[9px] font-extrabold bg-[#FF5A36]/10 text-[#FF5A36] px-1.5 py-0.5 rounded">
                                {p.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-6">
                        <span className="font-bold capitalize text-neutral-800 bg-neutral-100 px-2.5 py-1 rounded-lg">
                          {p.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-6 font-extrabold uppercase text-neutral-600">
                        {p.teeType.replace('_', ' ')}
                      </td>

                      <td className="py-3.5 px-6">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-black text-neutral-900 text-sm">₹{p.price}</span>
                          {p.compareAtPrice && (
                            <span className="text-[11px] text-neutral-400 line-through">₹{p.compareAtPrice}</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-6">
                        <span
                          className={`font-extrabold px-2 py-0.5 rounded text-[10px] uppercase ${
                            isLowStock
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {totalStock} in stock
                        </span>
                        <span className="text-[10px] text-neutral-400 block mt-0.5">
                          {p.variants?.length || 0} size variants
                        </span>
                      </td>

                      <td className="py-3.5 px-6">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            p.isActive ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-600'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Draft / Hidden'}
                        </span>
                      </td>

                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/shop/${p.slug}`}
                            target="_blank"
                            className="p-2 rounded-lg border border-neutral-200 text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors"
                            title="View Live Storefront Page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-100 transition-colors"
                            title="Edit Product"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-neutral-700" />
                          </button>

                          {deleteConfirmId === p.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="px-2 py-1 bg-red-600 text-white text-[10px] font-bold rounded hover:bg-red-700"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 bg-neutral-200 text-neutral-700 text-[10px] font-bold rounded hover:bg-neutral-300"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(p.id)}
                              className="p-2 rounded-lg border border-neutral-200 text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-neutral-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF5A36]">
                  {isEditing ? 'Modify Existing SKU' : 'New Merchandise Item'}
                </span>
                <h3 className="text-xl font-black text-[#141414]">
                  {isEditing ? `Edit "${title}"` : 'Add New Graphic T-Shirt'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-neutral-100 text-neutral-500 hover:text-black transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {message && (
              <div
                className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  message.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border border-red-200 text-red-800'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-6">
              {/* Basic Specs */}
              <div className="space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-700">
                  1. Title & Silhouette
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Cosmic Wanderer Heavyweight Tee"
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Custom URL Slug
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="auto-generated-if-empty"
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold capitalize focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} className="capitalize">
                          {c.replace('-', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Silhouette & Fit *
                    </label>
                    <select
                      value={teeType}
                      onChange={(e) => setTeeType(e.target.value as TeeType)}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      {SILHOUETTES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Selling Price (₹ INR) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-black focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Compare at / MRP Price (₹ INR)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={comparePrice}
                      onChange={(e) => setComparePrice(e.target.value ? Number(e.target.value) : '')}
                      placeholder="e.g. 1299"
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Product Imagery */}
              <div className="space-y-4 pt-4 border-t border-neutral-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#FF5A36]" />
                      <span>2. Product Imagery ({images.length} Photos)</span>
                    </h4>
                    <p className="text-[11px] text-neutral-400">
                      Upload multiple angles, mockups, or model photos. The first image is the primary cover.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="px-3.5 py-2 bg-[#FF5A36] text-white hover:bg-[#E04826] font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? (uploadProgress || 'Uploading...') : 'Upload Photos (Multi)'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Drag and Drop Zone & URL input */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files) {
                      uploadFiles(e.dataTransfer.files);
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 border-dashed transition-all flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    isDragging
                      ? 'border-[#FF5A36] bg-[#FF5A36]/5'
                      : 'border-neutral-200 bg-[#FAF7F0]/60 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-3 text-center sm:text-left">
                    <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-[#FF5A36] shrink-0">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-neutral-800 block">
                        Drag &amp; drop photos here, or browse files
                      </span>
                      <span className="text-[10px] text-neutral-400 block">
                        Supports PNG, JPG, WEBP, SVG up to 25MB each. Select multiple files at once.
                      </span>
                    </div>
                  </div>

                  {/* Add URL input */}
                  <div className="flex items-center gap-1.5 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-48">
                      <Link2 className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        placeholder="Paste image URL..."
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddImageUrl(); } }}
                        className="w-full pl-8 pr-2 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      disabled={!imageUrlInput.trim()}
                      className="px-2.5 py-1.5 bg-neutral-900 text-white hover:bg-black font-bold text-xs rounded-lg transition-colors disabled:opacity-40"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {/* Uploaded Images Grid */}
                {images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {images.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className={`relative rounded-2xl border-2 overflow-hidden bg-white p-2 aspect-[4/5] flex items-center justify-center group shadow-sm transition-all ${
                          idx === 0 ? 'border-[#FF5A36] ring-2 ring-[#FF5A36]/20' : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgUrl} alt="" className="w-full h-full object-contain" />

                        {idx === 0 && (
                          <span className="absolute top-2 left-2 bg-[#FF5A36] text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            <span>Primary Cover</span>
                          </span>
                        )}

                        {/* Hover Overlay Controls */}
                        <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2 text-white">
                          <div className="flex items-center gap-1.5">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMoveImage(idx, 'left')}
                                className="p-1.5 rounded-lg bg-white/20 hover:bg-white/40 text-white"
                                title="Move Left"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {idx < images.length - 1 && (
                              <button
                                type="button"
                                onClick={() => handleMoveImage(idx, 'right')}
                                className="p-1.5 rounded-lg bg-white/20 hover:bg-white/40 text-white"
                                title="Move Right"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {idx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryImage(idx)}
                                className="px-2 py-1 bg-white text-black hover:bg-neutral-100 text-[10px] font-extrabold rounded-lg shadow"
                                title="Set as primary product photo"
                              >
                                Set Cover
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow"
                              title="Delete Photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 border-2 border-dashed border-neutral-300 rounded-2xl text-center text-xs text-neutral-400 bg-[#FAF7F0]/40">
                    <ImageIcon className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                    <p className="font-bold text-neutral-600">No product images added yet.</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Click &quot;Upload Photos&quot; or drag files into the box above.</p>
                  </div>
                )}
              </div>

              {/* Variants Matrix */}
              <div className="space-y-3 pt-4 border-t border-neutral-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-700">
                    3. Sizes & Stock Inventory
                  </h4>
                  <button
                    type="button"
                    onClick={generateStandardVariants}
                    className="text-xs font-bold text-[#FF5A36] hover:underline"
                  >
                    + Generate Standard Sizes (S, M, L, XL, 2XL)
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {variants.map((v, idx) => (
                    <div key={v.sku || idx} className="p-2.5 rounded-xl border border-neutral-200 bg-[#FAF7F0] text-center">
                      <span className="font-extrabold text-sm block text-neutral-900">{v.size}</span>
                      <div className="mt-1">
                        <label className="text-[9px] uppercase font-bold text-neutral-400 block">Stock</label>
                        <input
                          type="number"
                          min="0"
                          value={v.stock}
                          onChange={(e) => handleUpdateVariantStock(idx, parseInt(e.target.value, 10) || 0)}
                          className="w-full text-center px-1 py-0.5 text-xs font-bold rounded border border-neutral-300 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description & Story */}
              <div className="space-y-4 pt-4 border-t border-neutral-100">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-700">
                  4. Description & Care
                </h4>

                <div>
                  <label className="text-xs font-bold text-neutral-600 block mb-1">
                    Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Fabric Material Specification
                    </label>
                    <input
                      type="text"
                      value={material}
                      onChange={(e) => setMaterial(e.target.value)}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-600 block mb-1">
                      Care & Washing Guide
                    </label>
                    <input
                      type="text"
                      value={careInstructions}
                      onChange={(e) => setCareInstructions(e.target.value)}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="accent-[#FF5A36] rounded"
                    />
                    <span className="text-xs font-bold text-neutral-800">Feature on Homepage</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="accent-[#FF5A36] rounded"
                    />
                    <span className="text-xs font-bold text-neutral-800">Publish to Catalog (Active)</span>
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-600 hover:bg-neutral-100 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-2.5 rounded-xl bg-[#141414] hover:bg-black text-white text-xs font-extrabold uppercase tracking-wider transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : isEditing ? 'Update Product' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
