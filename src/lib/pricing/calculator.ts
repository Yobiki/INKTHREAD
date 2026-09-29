import { CartItem, Coupon, PriceBreakdown, PricingConfig, PrintSide, TeeType } from '../types';

export function calculateCustomTeeUnitPrice(
  teeType: TeeType,
  printSides: PrintSide,
  pricing: PricingConfig
): { basePrice: number; printCharge: number; unitPrice: number } {
  const basePrice = pricing.basePrices[teeType] ?? 699;
  let printCharge = 0;

  if (printSides === 'both') {
    printCharge = pricing.printCharges.both ?? 350;
  } else if (printSides === 'back') {
    printCharge = pricing.printCharges.back ?? 200;
  } else if (printSides === 'front') {
    printCharge = pricing.printCharges.front ?? 200;
  }

  return {
    basePrice,
    printCharge,
    unitPrice: basePrice + printCharge,
  };
}

export function validateAndApplyCoupon(
  subtotal: number,
  couponCode?: string,
  availableCoupons: Coupon[] = []
): { discount: number; appliedCoupon?: Coupon; error?: string } {
  if (!couponCode || !couponCode.trim()) {
    return { discount: 0 };
  }

  const cleanCode = couponCode.trim().toUpperCase();
  const coupon = availableCoupons.find(
    (c) => c.code.toUpperCase() === cleanCode && c.isActive
  );

  if (!coupon) {
    return { discount: 0, error: 'Invalid coupon code' };
  }

  if (coupon.validUntil && new Date() > new Date(coupon.validUntil)) {
    return { discount: 0, error: 'Coupon has expired' };
  }

  if (coupon.usageLimit && coupon.timesUsed >= coupon.usageLimit) {
    return { discount: 0, error: 'Coupon usage limit exceeded' };
  }

  if (subtotal < coupon.minOrderValue) {
    return {
      discount: 0,
      error: `Minimum order value of ₹${coupon.minOrderValue} required for this coupon`,
    };
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else if (coupon.discountType === 'flat') {
    discount = coupon.value;
  }

  discount = Math.min(discount, subtotal);
  return { discount, appliedCoupon: coupon };
}

export function calculateOrderPricing(
  items: CartItem[],
  pricingConfig: PricingConfig,
  couponCode?: string
): PriceBreakdown {
  let subtotal = 0;
  let customizationCharges = 0;

  for (const item of items) {
    if (item.itemType === 'custom' && item.printSides) {
      const { basePrice, printCharge } = calculateCustomTeeUnitPrice(
        item.teeType,
        item.printSides,
        pricingConfig
      );
      subtotal += basePrice * item.quantity;
      customizationCharges += printCharge * item.quantity;
    } else {
      subtotal += item.unitPrice * item.quantity;
    }
  }

  const grossItemsTotal = subtotal + customizationCharges;

  // Coupon evaluation
  const { discount, appliedCoupon } = validateAndApplyCoupon(
    grossItemsTotal,
    couponCode,
    pricingConfig.coupons
  );

  const discountedSubtotal = Math.max(0, grossItemsTotal - discount);

  // Shipping
  const shipping =
    discountedSubtotal >= pricingConfig.freeShippingThreshold || discountedSubtotal === 0
      ? 0
      : pricingConfig.standardShippingFee;

  // GST (Indian GST - 5% on apparel under ₹1000)
  const gstRate = pricingConfig.gstPercentage ?? 5;
  // Calculate tax inclusive or add-on as per Indian apparel norms (here 5% GST included or added)
  const tax = Math.round((discountedSubtotal * gstRate) / 100);

  const total = discountedSubtotal + shipping + tax;

  return {
    subtotal: grossItemsTotal,
    customizationCharges,
    discount,
    couponCode: appliedCoupon?.code,
    shipping,
    tax,
    taxRate: gstRate,
    total,
    currency: 'INR',
  };
}
