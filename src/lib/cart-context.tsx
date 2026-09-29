'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { CartItem, PriceBreakdown } from './types';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  priceBreakdown: PriceBreakdown;
  couponCode: string;
  setCouponCode: (code: string) => void;
  couponError: string | null;
  addItem: (item: Omit<CartItem, 'cartItemId' | 'totalPrice'>) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  isLoading: boolean;
}

const defaultPriceBreakdown: PriceBreakdown = {
  subtotal: 0,
  customizationCharges: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  taxRate: 5,
  total: 0,
  currency: 'INR',
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'inkthread_cart_v1';
const COUPON_STORAGE_KEY = 'inkthread_coupon_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCodeState] = useState<string>('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [priceBreakdown, setPriceBreakdown] = useState<PriceBreakdown>(defaultPriceBreakdown);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem(CART_STORAGE_KEY);
      if (savedItems) {
        setItems(JSON.parse(savedItems));
      }
      const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon) {
        setCouponCodeState(savedCoupon);
      }
    } catch (e) {
      console.error('Failed to load cart from storage', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoading]);

  // Save coupon to localStorage
  useEffect(() => {
    if (!isLoading) {
      if (couponCode) {
        localStorage.setItem(COUPON_STORAGE_KEY, couponCode);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    }
  }, [couponCode, isLoading]);

  // Recalculate price breakdown with server
  const recalculatePrices = useCallback(async (currentItems: CartItem[], currentCoupon: string) => {
    if (currentItems.length === 0) {
      setPriceBreakdown(defaultPriceBreakdown);
      setCouponError(null);
      return;
    }

    try {
      const res = await fetch('/api/cart/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: currentItems,
          couponCode: currentCoupon,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setPriceBreakdown(data.pricing);
        if (data.couponError) {
          setCouponError(data.couponError);
        } else {
          setCouponError(null);
        }
      }
    } catch (e) {
      console.error('Failed to calculate pricing with server', e);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      recalculatePrices(items, couponCode);
    }
  }, [items, couponCode, isLoading, recalculatePrices]);

  const addItem = (item: Omit<CartItem, 'cartItemId' | 'totalPrice'>) => {
    setItems((prev) => {
      // Check if item already exists (for standard products)
      const existingIndex = prev.findIndex(
        (i) =>
          i.itemType === 'standard' &&
          i.productId === item.productId &&
          i.color.toLowerCase() === item.color.toLowerCase() &&
          i.size.toUpperCase() === item.size.toUpperCase()
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + item.quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: updated[existingIndex].unitPrice * newQty,
        };
        return updated;
      }

      const cartItemId = 'ci_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const newItem: CartItem = {
        ...item,
        cartItemId,
        totalPrice: item.unitPrice * item.quantity,
      };
      return [...prev, newItem];
    });
  };

  const removeItem = (cartItemId: string) => {
    setItems((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }

    setItems((prev) =>
      prev.map((i) =>
        i.cartItemId === cartItemId
          ? { ...i, quantity, totalPrice: i.unitPrice * quantity }
          : i
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setCouponCodeState('');
    setCouponError(null);
    setPriceBreakdown(defaultPriceBreakdown);
    localStorage.removeItem(CART_STORAGE_KEY);
    localStorage.removeItem(COUPON_STORAGE_KEY);
  };

  const applyCoupon = async (code: string): Promise<boolean> => {
    const clean = code.trim().toUpperCase();
    if (!clean) return false;

    try {
      const res = await fetch('/api/cart/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          couponCode: clean,
        }),
      });

      const data = await res.json();
      if (data.pricing?.discount > 0) {
        setCouponCodeState(clean);
        setPriceBreakdown(data.pricing);
        setCouponError(null);
        return true;
      } else {
        setCouponError(data.couponError || 'Coupon is not applicable to this order');
        return false;
      }
    } catch {
      setCouponError('Failed to validate coupon');
      return false;
    }
  };

  const removeCoupon = () => {
    setCouponCodeState('');
    setCouponError(null);
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        priceBreakdown,
        couponCode,
        setCouponCode: setCouponCodeState,
        couponError,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        isLoading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
