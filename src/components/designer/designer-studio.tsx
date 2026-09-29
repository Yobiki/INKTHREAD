'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Type,
  Layers,
  RotateCw,
  Trash2,
  Undo2,
  Redo2,
  Sparkles,
  ShoppingBag,
  Eye,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  ChevronRight,
  ChevronLeft,
  Check,
  Move
} from 'lucide-react';
import {
  BlankTee,
  DesignElement,
  DesignSpec,
  PrintSide,
  TeeType,
  PriceBreakdown,
  PricingConfig
} from '../../lib/types';
import { useCart } from '../../lib/cart-context';

interface DesignerStudioProps {
  initialBlankTees: BlankTee[];
  pricingConfig: PricingConfig;
  initialSavedDesign?: any;
}

const FONTS = [
  { name: 'Oswald', family: 'Oswald, sans-serif' },
  { name: 'Inter Bold', family: 'Inter, sans-serif' },
  { name: 'Playfair Display', family: 'Playfair Display, serif' },
  { name: 'Impact', family: 'Impact, fantasy' },
  { name: 'Courier Prime', family: 'Courier New, monospace' },
  { name: 'Montserrat', family: 'Montserrat, sans-serif' },
];

const PRESET_COLORS = [
  '#FFFFFF',
  '#141414',
  '#FF5A36',
  '#EAB308',
  '#10B981',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
];

export default function DesignerStudio({
  initialBlankTees,
  pricingConfig,
  initialSavedDesign,
}: DesignerStudioProps) {
  const router = useRouter();
  const { addItem } = useCart();

  // Step 1: Blank T-shirt selection
  const [selectedType, setSelectedType] = useState<TeeType>(
    initialSavedDesign?.teeType || 'oversized'
  );
  const currentBlank =
    initialBlankTees.find((b) => b.type === selectedType) || initialBlankTees[0];

  const [selectedColor, setSelectedColor] = useState(
    initialSavedDesign?.colorName || currentBlank?.colors[0]?.name || 'Jet Black'
  );
  const currentColorObj =
    currentBlank?.colors.find((c) => c.name === selectedColor) || currentBlank?.colors[0];

  const [selectedSize, setSelectedSize] = useState(
    initialSavedDesign?.size || currentBlank?.sizes[1]?.size || 'L'
  );

  // Active view side: 'front' or 'back'
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');

  // Guided wizard step: 1 = Shirt & Specs, 2 = Design Canvas, 3 = Review & Order
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(2);

  // Multi-element Design Spec (Front and Back)
  const [designSpec, setDesignSpec] = useState<DesignSpec>(() => {
    if (initialSavedDesign?.spec) {
      return initialSavedDesign.spec;
    }
    return {
      front: { elements: [] },
      back: { elements: [] },
    };
  });

  // History stack for Undo/Redo
  const [history, setHistory] = useState<DesignSpec[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Selected element on the canvas
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);

  // DPI warning message
  const [dpiWarning, setDpiWarning] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Pricing calculation
  const hasFrontPrint = designSpec.front.elements.length > 0;
  const hasBackPrint = designSpec.back.elements.length > 0;
  const printSides: PrintSide =
    hasFrontPrint && hasBackPrint ? 'both' : hasBackPrint ? 'back' : 'front';

  const basePrice = pricingConfig.basePrices[selectedType] || 699;
  const printCharge =
    printSides === 'both'
      ? pricingConfig.printCharges.both
      : hasBackPrint
      ? pricingConfig.printCharges.back
      : hasFrontPrint
      ? pricingConfig.printCharges.front
      : 0;
  const currentTotal = basePrice + printCharge;

  // Record history when spec changes
  const updateSpecWithHistory = (newSpec: DesignSpec) => {
    const updatedHistory = history.slice(0, historyIndex + 1);
    updatedHistory.push(newSpec);
    setHistory(updatedHistory);
    setHistoryIndex(updatedHistory.length - 1);
    setDesignSpec(newSpec);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setDesignSpec(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setDesignSpec(history[historyIndex + 1]);
    }
  };

  const activeElements = designSpec[activeSide].elements;
  const activeSelectedElement = activeElements.find((el) => el.id === selectedElementId);

  // Add new Text Element
  const handleAddText = () => {
    const newEl: DesignElement = {
      id: 'el_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      type: 'text',
      content: 'YOUR TEXT HERE',
      x: 50, // center (percentage)
      y: 40,
      width: 80,
      height: 20,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      zIndex: activeElements.length + 1,
      fontFamily: FONTS[0].family,
      fontSize: 28,
      fontWeight: 'bold',
      fillColor: '#FFFFFF',
      textAlign: 'center',
      letterSpacing: 1,
    };

    const newSpec: DesignSpec = {
      ...designSpec,
      [activeSide]: {
        ...designSpec[activeSide],
        elements: [...activeElements, newEl],
      },
    };
    updateSpecWithHistory(newSpec);
    setSelectedElementId(newEl.id);
  };

  // Upload Customer Artwork
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleArtworkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setDpiWarning(null);

    // Check size limit (max 25MB)
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('File size exceeds 25MB limit. Please upload a smaller image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const localPreviewUrl = URL.createObjectURL(file);
    const elementId = 'el_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);

    const img = new Image();
    img.onload = async () => {
      const naturalWidth = img.naturalWidth || 800;
      const naturalHeight = img.naturalHeight || 800;
      const initialDpi = Math.round(naturalWidth / 10);

      // Immediately display graphic on the t-shirt canvas
      const newEl: DesignElement = {
        id: elementId,
        type: 'image',
        content: localPreviewUrl,
        x: 50,
        y: 45,
        width: 55,
        height: Math.min(75, Math.max(25, Math.round((55 * naturalHeight) / (naturalWidth || 1)))),
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        zIndex: activeElements.length + 1,
        originalFileName: file.name,
        dpi: initialDpi,
      };

      const newSpec: DesignSpec = {
        ...designSpec,
        [activeSide]: {
          ...designSpec[activeSide],
          elements: [...activeElements, newEl],
        },
      };
      updateSpecWithHistory(newSpec);
      setSelectedElementId(newEl.id);

      if (initialDpi < 150 && !file.type.includes('svg')) {
        setDpiWarning(
          `Print Advisory: Resolution is ${initialDpi} DPI. 300 DPI is recommended for maximum sharpness, but your design will still print.`
        );
      }

      // Background upload to persist asset on server
      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('width', naturalWidth.toString());
        formData.append('height', naturalHeight.toString());

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
          setUploadError(data.error || 'Server upload failed, but local preview is retained.');
        } else if (data.url) {
          // Update the element's content to the server URL seamlessly
          setDesignSpec((prev) => {
            const sideElements = prev[activeSide].elements.map((item) => {
              if (item.id === elementId) {
                return {
                  ...item,
                  content: data.url,
                  dpi: data.dpi || item.dpi,
                };
              }
              return item;
            });
            return {
              ...prev,
              [activeSide]: {
                ...prev[activeSide],
                elements: sideElements,
              },
            };
          });
          if (data.isLowResolution) {
            setDpiWarning(
              `Print Advisory: Resolution is ${data.dpi} DPI. 300 DPI is recommended for maximum sharpness, but your design will still print.`
            );
          }
        }
      } catch (uploadErr) {
        console.warn('Background upload failed, retaining local preview:', uploadErr);
        setUploadError('Network issue uploading file to server. Your preview is still active.');
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    img.onerror = () => {
      setUploadError('Unable to process this image format. Please upload a standard PNG, JPEG, WEBP, or SVG file.');
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    img.src = localPreviewUrl;
  };

  // Modify Selected Element
  const updateSelectedElement = (attrs: Partial<DesignElement>) => {
    if (!selectedElementId) return;

    const updatedElements = activeElements.map((el) => {
      if (el.id === selectedElementId) {
        return { ...el, ...attrs };
      }
      return el;
    });

    const newSpec: DesignSpec = {
      ...designSpec,
      [activeSide]: {
        ...designSpec[activeSide],
        elements: updatedElements,
      },
    };
    updateSpecWithHistory(newSpec);
  };

  // Delete Selected Element
  const handleDeleteSelected = () => {
    if (!selectedElementId) return;

    const updatedElements = activeElements.filter((el) => el.id !== selectedElementId);
    const newSpec: DesignSpec = {
      ...designSpec,
      [activeSide]: {
        ...designSpec[activeSide],
        elements: updatedElements,
      },
    };
    updateSpecWithHistory(newSpec);
    setSelectedElementId(null);
  };

  // Layer Ordering: Bring Forward / Send Backward
  const handleLayerOrder = (direction: 'forward' | 'backward') => {
    if (!selectedElementId || activeElements.length <= 1) return;

    const idx = activeElements.findIndex((el) => el.id === selectedElementId);
    if (idx === -1) return;

    const elementsCopy = [...activeElements];
    if (direction === 'forward' && idx < elementsCopy.length - 1) {
      const temp = elementsCopy[idx];
      elementsCopy[idx] = elementsCopy[idx + 1];
      elementsCopy[idx + 1] = temp;
    } else if (direction === 'backward' && idx > 0) {
      const temp = elementsCopy[idx];
      elementsCopy[idx] = elementsCopy[idx - 1];
      elementsCopy[idx - 1] = temp;
    }

    const newSpec: DesignSpec = {
      ...designSpec,
      [activeSide]: {
        ...designSpec[activeSide],
        elements: elementsCopy,
      },
    };
    updateSpecWithHistory(newSpec);
  };

  // Reset current side canvas
  const handleResetSide = () => {
    if (confirm(`Clear all artwork and text on the ${activeSide} side?`)) {
      const newSpec: DesignSpec = {
        ...designSpec,
        [activeSide]: {
          ...designSpec[activeSide],
          elements: [],
        },
      };
      updateSpecWithHistory(newSpec);
      setSelectedElementId(null);
    }
  };

  // Canvas Mouse / Touch Move Handle
  const canvasRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent, elId: string) => {
    e.stopPropagation();
    setSelectedElementId(elId);
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !selectedElementId || !dragStart || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100;
    const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100;

    const el = activeElements.find((item) => item.id === selectedElementId);
    if (!el) return;

    const newX = Math.max(10, Math.min(90, el.x + deltaX));
    const newY = Math.max(10, Math.min(90, el.y + deltaY));

    updateSelectedElement({ x: newX, y: newY });
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setDragStart(null);
  };

  // Final Action: Add to Cart with server-verified design spec
  const handleAddToCart = async () => {
    if (activeElements.length === 0 && designSpec.front.elements.length === 0 && designSpec.back.elements.length === 0) {
      alert('Please add at least one artwork or text element before adding to cart.');
      return;
    }

    setIsSaving(true);
    try {
      // 1. Save design to database
      const saveRes = await fetch('/api/customize/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teeType: selectedType,
          colorName: currentColorObj?.name || 'Jet Black',
          colorHex: currentColorObj?.hex || '#141414',
          size: selectedSize,
          printSides,
          spec: designSpec,
        }),
      });

      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        alert(saveData.error || 'Failed to save design');
        setIsSaving(false);
        return;
      }

      // 2. Add to Cart Context
      addItem({
        itemType: 'custom',
        title: `Custom ${currentBlank.name} (${printSides.toUpperCase()} PRINT)`,
        teeType: selectedType,
        color: currentColorObj?.name || 'Jet Black',
        colorHex: currentColorObj?.hex || '#141414',
        size: selectedSize,
        quantity: 1,
        unitPrice: currentTotal,
        image: `/mockups/tee-${selectedType === 'oversized' ? 'oversized' : 'regular'}-front.svg`,
        customDesignId: saveData.design.id,
        printSides,
        customPreviews: saveData.design.previews,
        customSpec: designSpec,
      });

      // 3. Navigate to Cart
      router.push('/cart');
    } catch (err) {
      alert('An unexpected error occurred while adding to cart.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Wizard Progress Stepper */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-4 mb-6 border border-[#E8E2D5] shadow-sm">
        <div className="flex items-center space-x-2 sm:space-x-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setWizardStep(1)}
            className={`flex items-center gap-2 text-xs sm:text-sm font-bold px-3 py-1.5 rounded-lg transition-colors ${
              wizardStep === 1 ? 'bg-[#FF5A36] text-white' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">1</span>
            <span>Blank & Specs</span>
          </motion.button>

          <ChevronRight className="w-4 h-4 text-neutral-400" />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setWizardStep(2)}
            className={`flex items-center gap-2 text-xs sm:text-sm font-bold px-3 py-1.5 rounded-lg transition-colors ${
              wizardStep === 2 ? 'bg-[#FF5A36] text-white' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">2</span>
            <span>Design Studio</span>
          </motion.button>

          <ChevronRight className="w-4 h-4 text-neutral-400" />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setWizardStep(3)}
            className={`flex items-center gap-2 text-xs sm:text-sm font-bold px-3 py-1.5 rounded-lg transition-colors ${
              wizardStep === 3 ? 'bg-[#FF5A36] text-white' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">3</span>
            <span>Review & Order</span>
          </motion.button>
        </div>

        {/* Live Total Badge */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] text-neutral-500 uppercase font-semibold block">Estimated Price</span>
            <span className="text-lg font-black text-[#141414]">₹{currentTotal}</span>
          </div>
          {wizardStep !== 3 ? (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setWizardStep(3)}
              className="px-4 py-2 bg-[#FF5A36] text-white text-xs font-bold rounded-xl hover:bg-[#E04826] transition-all flex items-center gap-1.5 shadow-sm"
            >
              <span>Review</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleAddToCart}
              disabled={isSaving}
              className="px-5 py-2 bg-[#141414] text-white text-xs font-bold rounded-xl hover:bg-black transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4 text-[#FF5A36]" />
              <span>{isSaving ? 'Saving...' : 'Add to Cart'}</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* STEP 1: Blank T-shirt & Apparel Specs */}
      <AnimatePresence mode="wait">
      {wizardStep === 1 && (
        <motion.div
          key="step-1"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-10 shadow-sm max-w-4xl mx-auto"
        >
          <h2 className="text-2xl font-black text-[#141414] mb-2">Step 1: Choose Your Blank T-Shirt</h2>
          <p className="text-sm text-neutral-500 mb-8">
            Select fit silhouette, combed cotton color, and your preferred size.
          </p>

          <div className="space-y-8">
            {/* T-Shirt Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                1. Select Fit Silhouette
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {initialBlankTees.map((blank) => (
                  <motion.div
                    whileHover={{ y: -3, scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    key={blank.type}
                    onClick={() => {
                      setSelectedType(blank.type);
                      setSelectedColor(blank.colors[0]?.name || 'Jet Black');
                    }}
                    className={`cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                      selectedType === blank.type
                        ? 'border-[#FF5A36] bg-[#FF5A36]/5 shadow-md ring-2 ring-[#FF5A36]/20'
                        : 'border-[#E8E2D5] hover:border-neutral-400 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-extrabold text-base text-[#141414]">{blank.name}</span>
                        {blank.type === 'oversized' && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FF5A36] text-white">
                            BESTSELLER
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500 mb-3">{blank.description}</p>
                      <span className="text-xs font-semibold text-neutral-700 block">
                        {blank.gsm} GSM • {blank.material}
                      </span>
                    </div>
                    <div className="mt-4 pt-3 border-t border-neutral-200/60 flex items-center justify-between">
                      <span className="text-xs text-neutral-500">Base Price</span>
                      <span className="text-base font-extrabold text-[#141414]">₹{blank.basePrice}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                2. Select Cotton Fabric Color ({selectedColor})
              </label>
              <div className="flex flex-wrap gap-4">
                {currentBlank?.colors.map((c) => (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border-2 transition-all ${
                      selectedColor === c.name
                        ? 'border-[#FF5A36] bg-[#FAF7F0] shadow-sm'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-neutral-300 shadow-inner"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-xs font-bold text-neutral-900">{c.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                3. Choose Size (Indian Standard Measurements)
              </label>
              <div className="flex flex-wrap gap-3">
                {currentBlank?.sizes.map((s) => (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    key={s.size}
                    onClick={() => setSelectedSize(s.size)}
                    className={`w-14 h-12 rounded-xl border-2 font-bold text-sm flex items-center justify-center transition-all ${
                      selectedSize === s.size
                        ? 'border-[#141414] bg-[#141414] text-white shadow-md'
                        : 'border-neutral-200 hover:border-neutral-400 text-neutral-800'
                    }`}
                  >
                    {s.size}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-200 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setWizardStep(2)}
                className="px-8 py-3 rounded-xl bg-[#FF5A36] text-white font-extrabold text-sm hover:bg-[#E04826] transition-all flex items-center gap-2 shadow-lg"
              >
                <span>Continue to Design Canvas</span>
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* STEP 2: Interactive Design Studio Canvas */}
      {wizardStep === 2 && (
        <motion.div
          key="step-2"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Canvas Preview Area (8 Cols) */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8E2D5] p-4 sm:p-8 flex flex-col items-center shadow-sm relative">
            {/* View Switcher Controls (Front / Back) */}
            <div className="flex items-center justify-between w-full mb-4">
              <div className="flex items-center gap-2 bg-[#FAF7F0] p-1.5 rounded-2xl border border-[#E8E2D5]">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setActiveSide('front');
                    setSelectedElementId(null);
                  }}
                  className={`px-5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                    activeSide === 'front'
                      ? 'bg-[#141414] text-white shadow-sm'
                      : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  Front Side {designSpec.front.elements.length > 0 && '●'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setActiveSide('back');
                    setSelectedElementId(null);
                  }}
                  className={`px-5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                    activeSide === 'back'
                      ? 'bg-[#141414] text-white shadow-sm'
                      : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  Back Side {designSpec.back.elements.length > 0 && '●'}
                </motion.button>
              </div>

              {/* Undo / Redo / Reset */}
              <div className="flex items-center gap-1.5">
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30"
                  title="Undo"
                >
                  <Undo2 className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30"
                  title="Redo"
                >
                  <Redo2 className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleResetSide}
                  className="p-2 rounded-lg border border-neutral-200 text-red-600 hover:bg-red-50"
                  title="Clear this side"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Upload Error Banner */}
            {uploadError && (
              <div className="w-full mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-xs text-red-800 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{uploadError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadError(null)}
                  className="text-red-500 hover:text-red-700 font-bold px-2 py-0.5"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Low DPI Advisory Banner */}
            {dpiWarning && (
              <div className="w-full mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-800 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>{dpiWarning}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDpiWarning(null)}
                  className="text-amber-500 hover:text-amber-700 font-bold px-2 py-0.5"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Interactive Mockup Container */}
            <div
              className="relative w-full max-w-[460px] aspect-[4/5] bg-[#FAF7F0] rounded-2xl flex items-center justify-center overflow-hidden border border-neutral-200 select-none shadow-inner"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onClick={() => setSelectedElementId(null)}
            >
              {/* T-Shirt Base SVG Mockup */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/mockups/tee-${selectedType === 'oversized' ? 'oversized' : 'regular'}-${activeSide}.svg`}
                alt={`${selectedType} ${activeSide} mockup`}
                className="w-full h-full object-contain pointer-events-none"
              />

              {/* Printable Area Boundary Box */}
              <div
                ref={canvasRef}
                className="absolute w-[50%] h-[56%] top-[25%] left-[25%] print-area-boundary rounded-lg overflow-hidden"
              >
                {/* Print area watermark helper */}
                {activeElements.length === 0 && (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 pointer-events-none opacity-40">
                    <Sparkles className="w-8 h-8 text-[#FF5A36] mb-1 animate-pulse" />
                    <span className="text-[11px] font-bold text-neutral-600">Printable Area</span>
                    <span className="text-[9px] text-neutral-500">
                      Upload art or add text below
                    </span>
                  </div>
                )}

                {/* Render All Active Elements on this side */}
                {activeElements.map((el) => {
                  const isSelected = selectedElementId === el.id;

                  return (
                    <div
                      key={el.id}
                      onPointerDown={(e) => handlePointerDown(e, el.id)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedElementId(el.id);
                      }}
                      style={{
                        position: 'absolute',
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: `translate(-50%, -50%) rotate(${el.rotation}deg) scale(${el.scaleX})`,
                        opacity: el.opacity,
                        zIndex: el.zIndex,
                        cursor: isDragging && isSelected ? 'grabbing' : 'grab',
                      }}
                      className={`group transition-shadow p-1.5 rounded ${
                        isSelected
                          ? 'ring-2 ring-[#FF5A36] ring-offset-1 bg-white/10 shadow-lg'
                          : 'hover:ring-1 hover:ring-neutral-400'
                      }`}
                    >
                      {el.type === 'text' ? (
                        <div
                          style={{
                            fontFamily: el.fontFamily,
                            fontSize: `${el.fontSize}px`,
                            fontWeight: el.fontWeight,
                            color: el.fillColor,
                            textAlign: el.textAlign,
                            letterSpacing: `${el.letterSpacing}px`,
                            whiteSpace: 'pre-wrap',
                            userSelect: 'none',
                          }}
                        >
                          {el.content}
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={el.content}
                          alt="Custom graphic"
                          crossOrigin="anonymous"
                          onError={() => {
                            console.warn('Canvas image preview load fallback for:', el.content);
                          }}
                          style={{
                            width: `${el.width * 2.5}px`,
                            height: 'auto',
                            maxHeight: '220px',
                            objectFit: 'contain',
                            pointerEvents: 'none',
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Helper tips */}
            <p className="text-[11px] text-neutral-400 mt-4 text-center">
              💡 Tip: Click any element inside the coral dashed box to drag, rotate, resize, or style.
            </p>
          </div>

          {/* Right Toolbar / Inspector (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Primary Action Buttons: Add Art & Add Text */}
            <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-sm">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-neutral-600 mb-4">
                Add Elements to {activeSide.toUpperCase()}
              </h3>

              <div className="grid grid-cols-2 gap-3 mb-4">
                {/* Upload Button */}
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-[#FF5A36]/60 bg-[#FF5A36]/5 hover:bg-[#FF5A36]/10 transition-colors text-center"
                >
                  <Upload className="w-6 h-6 text-[#FF5A36] mb-1.5" />
                  <span className="font-bold text-xs text-neutral-900">
                    {isUploading ? 'Uploading...' : 'Upload Image'}
                  </span>
                  <span className="text-[10px] text-neutral-500 mt-0.5">PNG, JPG, SVG</span>
                </motion.button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif,.png,.jpg,.jpeg,.webp,.svg,.avif"
                  onChange={handleArtworkUpload}
                  className="hidden"
                />

                {/* Add Text Button */}
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddText}
                  className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-[#141414]/20 hover:border-[#141414] bg-neutral-50 hover:bg-neutral-100 transition-colors text-center"
                >
                  <Type className="w-6 h-6 text-[#141414] mb-1.5" />
                  <span className="font-bold text-xs text-neutral-900">Add Text</span>
                  <span className="text-[10px] text-neutral-500 mt-0.5">Custom Fonts</span>
                </motion.button>
              </div>
            </div>

            {/* Element Inspector Properties Panel */}
            {activeSelectedElement ? (
              <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-sm space-y-5 animate-in fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-[#FF5A36]">
                    Editing {activeSelectedElement.type.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleLayerOrder('forward')}
                      className="p-1.5 rounded-lg border border-neutral-200 text-xs hover:bg-neutral-100"
                      title="Bring Forward"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => handleLayerOrder('backward')}
                      className="p-1.5 rounded-lg border border-neutral-200 text-xs hover:bg-neutral-100"
                      title="Send Backward"
                    >
                      ▼
                    </button>
                    <button
                      onClick={handleDeleteSelected}
                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                      title="Delete Element"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Text String Input */}
                {activeSelectedElement.type === 'text' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-neutral-600 mb-1 block">Text Content</label>
                      <textarea
                        value={activeSelectedElement.content}
                        onChange={(e) => updateSelectedElement({ content: e.target.value })}
                        rows={2}
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-xl focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-600 mb-1 block">Font Typography</label>
                      <select
                        value={activeSelectedElement.fontFamily}
                        onChange={(e) => updateSelectedElement({ fontFamily: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-xl focus:ring-2 focus:ring-[#FF5A36] focus:outline-none"
                      >
                        {FONTS.map((f) => (
                          <option key={f.name} value={f.family}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Font Size & Alignment */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-neutral-600 mb-1 block">
                          Size ({activeSelectedElement.fontSize}px)
                        </label>
                        <input
                          type="range"
                          min="14"
                          max="72"
                          value={activeSelectedElement.fontSize || 28}
                          onChange={(e) => updateSelectedElement({ fontSize: Number(e.target.value) })}
                          className="w-full accent-[#FF5A36]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-neutral-600 mb-1 block">Alignment</label>
                        <div className="flex border border-neutral-200 rounded-xl overflow-hidden">
                          {(['left', 'center', 'right'] as const).map((align) => (
                            <button
                              key={align}
                              onClick={() => updateSelectedElement({ textAlign: align })}
                              className={`flex-1 py-1.5 text-xs font-bold capitalize ${
                                activeSelectedElement.textAlign === align
                                  ? 'bg-[#141414] text-white'
                                  : 'bg-white text-neutral-600 hover:bg-neutral-100'
                              }`}
                            >
                              {align[0].toUpperCase()}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Color Swatches */}
                    <div>
                      <label className="text-xs font-bold text-neutral-600 mb-2 block">Text Color</label>
                      <div className="flex flex-wrap gap-2 items-center">
                        {PRESET_COLORS.map((col) => (
                          <button
                            key={col}
                            onClick={() => updateSelectedElement({ fillColor: col })}
                            className={`w-6 h-6 rounded-full border ${
                              activeSelectedElement.fillColor === col
                                ? 'ring-2 ring-[#FF5A36] scale-110'
                                : 'border-neutral-300'
                            }`}
                            style={{ backgroundColor: col }}
                          />
                        ))}
                        <input
                          type="color"
                          value={activeSelectedElement.fillColor || '#FFFFFF'}
                          onChange={(e) => updateSelectedElement({ fillColor: e.target.value })}
                          className="w-7 h-7 rounded border cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Scaling & Rotation Sliders */}
                <div className="space-y-4 pt-2 border-t border-neutral-100">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-neutral-600 mb-1">
                      <span>Scale / Zoom</span>
                      <span>{Math.round(activeSelectedElement.scaleX * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.5"
                      step="0.05"
                      value={activeSelectedElement.scaleX}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        updateSelectedElement({ scaleX: val, scaleY: val });
                      }}
                      className="w-full accent-[#FF5A36]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-neutral-600 mb-1">
                      <span>Rotation</span>
                      <span>{activeSelectedElement.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      value={activeSelectedElement.rotation}
                      onChange={(e) => updateSelectedElement({ rotation: parseInt(e.target.value, 10) })}
                      className="w-full accent-[#FF5A36]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-sm text-center">
                <Layers className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-neutral-700">No Item Selected</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Click on an image or text in the preview to adjust its colors, size, and position.
                </p>
              </div>
            )}

            {/* Quick Summary Card */}
            <div className="bg-[#FAF7F0] rounded-3xl border border-[#E8E2D5] p-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">Tee Summary</h4>
              <div className="space-y-1.5 text-xs text-neutral-700">
                <div className="flex justify-between">
                  <span>Silhouette:</span>
                  <span className="font-bold text-neutral-900 capitalize">{selectedType} Fit</span>
                </div>
                <div className="flex justify-between">
                  <span>Color:</span>
                  <span className="font-bold text-neutral-900">{selectedColor}</span>
                </div>
                <div className="flex justify-between">
                  <span>Size:</span>
                  <span className="font-bold text-neutral-900">{selectedSize}</span>
                </div>
                <div className="flex justify-between">
                  <span>Print Sides:</span>
                  <span className="font-bold text-[#FF5A36] uppercase">{printSides}</span>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setWizardStep(3)}
                className="w-full mt-5 py-3 rounded-xl bg-[#FF5A36] text-white font-extrabold text-xs uppercase tracking-wider hover:bg-[#E04826] transition-all flex items-center justify-center gap-1.5 shadow-md"
              >
                <span>Proceed to Review</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* STEP 3: Final Review & Checkout */}
      {wizardStep === 3 && (
        <motion.div
          key="step-3"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-10 shadow-sm max-w-4xl mx-auto"
        >
          <h2 className="text-2xl font-black text-[#141414] mb-2">Step 3: Review Your Custom T-Shirt</h2>
          <p className="text-sm text-neutral-500 mb-8">
            Inspect your front and back preview, print placement, and itemized cost before ordering.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Front Preview */}
            <div className="border border-[#E8E2D5] rounded-2xl p-4 bg-[#FAF7F0] flex flex-col items-center">
              <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-3">
                Front View ({designSpec.front.elements.length} elements)
              </span>
              <div className="relative w-full max-w-[260px] aspect-[4/5] overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/mockups/tee-${selectedType === 'oversized' ? 'oversized' : 'regular'}-front.svg`}
                  alt="Front preview"
                  className="w-full h-full object-contain"
                />
                <div className="absolute w-[50%] h-[56%] top-[25%] left-[25%] pointer-events-none">
                  {designSpec.front.elements.map((el) => (
                    <div
                      key={el.id}
                      style={{
                        position: 'absolute',
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: `translate(-50%, -50%) rotate(${el.rotation}deg) scale(${el.scaleX})`,
                        opacity: el.opacity,
                        zIndex: el.zIndex,
                      }}
                    >
                      {el.type === 'text' ? (
                        <div
                          style={{
                            fontFamily: el.fontFamily,
                            fontSize: `${Math.round(el.fontSize! * 0.6)}px`,
                            fontWeight: el.fontWeight,
                            color: el.fillColor,
                            textAlign: el.textAlign,
                          }}
                        >
                          {el.content}
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={el.content}
                          alt="Art"
                          style={{ width: `${el.width * 1.5}px`, height: 'auto' }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Back Preview */}
            <div className="border border-[#E8E2D5] rounded-2xl p-4 bg-[#FAF7F0] flex flex-col items-center">
              <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-3">
                Back View ({designSpec.back.elements.length} elements)
              </span>
              <div className="relative w-full max-w-[260px] aspect-[4/5] overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/mockups/tee-${selectedType === 'oversized' ? 'oversized' : 'regular'}-back.svg`}
                  alt="Back preview"
                  className="w-full h-full object-contain"
                />
                <div className="absolute w-[50%] h-[56%] top-[25%] left-[25%] pointer-events-none">
                  {designSpec.back.elements.map((el) => (
                    <div
                      key={el.id}
                      style={{
                        position: 'absolute',
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: `translate(-50%, -50%) rotate(${el.rotation}deg) scale(${el.scaleX})`,
                        opacity: el.opacity,
                        zIndex: el.zIndex,
                      }}
                    >
                      {el.type === 'text' ? (
                        <div
                          style={{
                            fontFamily: el.fontFamily,
                            fontSize: `${Math.round(el.fontSize! * 0.6)}px`,
                            fontWeight: el.fontWeight,
                            color: el.fillColor,
                            textAlign: el.textAlign,
                          }}
                        >
                          {el.content}
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={el.content}
                          alt="Art"
                          style={{ width: `${el.width * 1.5}px`, height: 'auto' }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Itemized Price Breakdown */}
          <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 mb-8">
            <h4 className="font-extrabold text-sm uppercase tracking-wider text-neutral-700 mb-4">
              Itemized Cost Breakdown
            </h4>

            <div className="space-y-2.5 text-sm text-neutral-600">
              <div className="flex justify-between">
                <span>{currentBlank.name} Base Garment ({selectedColor}, Size {selectedSize})</span>
                <span className="font-semibold text-neutral-900">₹{basePrice}</span>
              </div>

              <div className="flex justify-between">
                <span>
                  300 DPI Industrial DTG Printing ({printSides.toUpperCase()} PRINT)
                </span>
                <span className="font-semibold text-neutral-900">
                  {printCharge > 0 ? `₹${printCharge}` : 'Free / Included'}
                </span>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex justify-between text-base font-black text-[#141414]">
                <span>Total Unit Price</span>
                <span className="text-[#FF5A36]">₹{currentTotal}</span>
              </div>
            </div>
          </div>

          {/* Final Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setWizardStep(2)}
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-neutral-300 font-bold text-xs text-neutral-700 hover:bg-neutral-50 transition-colors flex items-center justify-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Edit Design</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddToCart}
              disabled={isSaving}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#141414] hover:bg-black text-white font-extrabold text-sm transition-all flex items-center justify-center gap-2.5 shadow-lg disabled:opacity-50"
            >
              <ShoppingBag className="w-5 h-5 text-[#FF5A36]" />
              <span>{isSaving ? 'Processing Order...' : 'Confirm & Add to Cart'}</span>
            </motion.button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
