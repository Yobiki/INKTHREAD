export type Role = 'customer' | 'admin' | 'staff';

export type StaffPermission =
  | 'orders:manage'
  | 'products:manage'
  | 'inventory:manage'
  | 'pricing:manage'
  | 'website:manage'
  | 'cms:manage'
  | 'seo:manage'
  | 'staff:manage'
  | 'audit:read';

export interface NavigationMenuItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
  order: number;
  isVisible: boolean;
}


export type TeeType = 'oversized' | 'regular' | 'full_sleeve';

export type PrintSide = 'front' | 'back' | 'both';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'printing'
  | 'qc'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type PaymentStatus = 'pending' | 'authorized' | 'captured' | 'failed' | 'refunded';

export interface Address {
  id?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  passwordHash?: string;
  role: Role;
  permissions?: string[];
  mfaSecret?: string;
  mfaEnabled?: boolean;
  mfaBackupCodes?: string[];
  addresses: Address[];
  wishlist: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DesignElement {
  id: string;
  type: 'image' | 'text';
  content: string; // URL for image, string for text
  x: number; // percentage (0-100) or pixels within print box
  y: number;
  width: number;
  height: number;
  rotation: number; // in degrees
  scaleX: number;
  scaleY: number;
  opacity: number;
  zIndex: number;
  // Text specific
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fillColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  // Image specific
  originalFileName?: string;
  dpi?: number;
}

export interface SideDesignSpec {
  elements: DesignElement[];
  previewUrl?: string;
  productionAssetUrl?: string;
}

export interface DesignSpec {
  front: SideDesignSpec;
  back: SideDesignSpec;
}

export interface SavedDesign {
  id: string;
  userId?: string;
  guestSessionId?: string;
  name?: string;
  teeType: TeeType;
  colorName: string;
  colorHex: string;
  size: string;
  printSides: PrintSide;
  spec: DesignSpec;
  previews: {
    front: string;
    back: string;
  };
  productionAssets: {
    frontPrintUrl?: string;
    backPrintUrl?: string;
    dpi: number;
  };
  priceEstimate: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlankTeeColor {
  name: string;
  code: string;
  hex: string;
  inStock: boolean;
}

export interface BlankTeeSize {
  size: string;
  inStock: boolean;
}

export interface BlankTeeStockItem {
  sku: string;
  color: string;
  size: string;
  quantity: number;
  lowStockThreshold: number;
}

export interface BlankTee {
  id: string;
  name: string;
  type: TeeType;
  description: string;
  gsm: number;
  material: string;
  basePrice: number;
  colors: BlankTeeColor[];
  sizes: BlankTeeSize[];
  inventory: BlankTeeStockItem[];
  printAreas: {
    front: { width: number; height: number; top: number; left: number };
    back: { width: number; height: number; top: number; left: number };
  };
  isActive: boolean;
}

export interface ProductVariant {
  sku: string;
  color: string;
  size: string;
  stock: number;
  price: number;
}

export interface ProductReview {
  id: string;
  name: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: 'graphic' | 'minimal' | 'pop-culture' | 'trending' | 'oversized' | 'mens' | 'womens' | 'couple';
  price: number;
  compareAtPrice?: number;
  images: string[];
  badge?: string;
  teeType: TeeType;
  colors: { name: string; hex: string }[];
  sizes: string[];
  variants: ProductVariant[];
  details: {
    fabric: string;
    fit: string;
    care: string;
    gsm: number;
  };
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
    ogImage?: string;
  };
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  cartItemId: string;
  itemType: 'standard' | 'custom';
  productId?: string;
  title: string;
  teeType: TeeType;
  color: string;
  colorHex?: string;
  size: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  image: string;
  // Custom design specific
  customDesignId?: string;
  printSides?: PrintSide;
  customPreviews?: {
    front: string;
    back: string;
  };
  customSpec?: DesignSpec;
}

export interface PriceBreakdown {
  subtotal: number;
  customizationCharges: number;
  discount: number;
  couponCode?: string;
  shipping: number;
  tax: number;
  taxRate: number;
  total: number;
  currency: string;
}

export interface OrderItem {
  id: string;
  itemType: 'standard' | 'custom';
  productId?: string;
  title: string;
  teeType: TeeType;
  color: string;
  size: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  image: string;
  customDesign?: {
    designId: string;
    printSides: PrintSide;
    frontPreviewUrl: string;
    backPreviewUrl: string;
    frontProductionAssetUrl?: string;
    backProductionAssetUrl?: string;
    spec: DesignSpec;
  };
}

export interface OrderTimelineStep {
  status: OrderStatus;
  label: string;
  timestamp: string;
  note: string;
  updatedBy?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  guestSessionId?: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: Address;
  items: OrderItem[];
  pricing: PriceBreakdown;
  payment: {
    provider: 'razorpay' | 'cod';
    status: PaymentStatus;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    paidAt?: string;
    failureReason?: string;
  };
  fulfillment: {
    status: OrderStatus;
    timeline: OrderTimelineStep[];
    courierName?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    estimatedDelivery?: string;
    shippedAt?: string;
    deliveredAt?: string;
  };
  audit: {
    action: string;
    timestamp: string;
    performedBy: string;
    details?: any;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'flat';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  validUntil: string;
  usageLimit: number;
  timesUsed: number;
  isActive: boolean;
}

export interface PricingConfig {
  basePrices: {
    regular: number;
    oversized: number;
    full_sleeve: number;
  };
  printCharges: {
    front: number;
    back: number;
    both: number;
  };
  freeShippingThreshold: number;
  standardShippingFee: number;
  gstPercentage: number;
  coupons: Coupon[];
}

export interface SiteSettings {
  brand: {
    name: string;
    tagline: string;
    logoUrl?: string;
    faviconUrl?: string;
    iconUrl?: string;
    primaryColor: string;
    creamBgColor: string;
    accentColor: string;
    currencySymbol: string;
  };
  announcement?: {
    enabled: boolean;
    text: string;
    link?: string;
  };
  navigationMenu?: NavigationMenuItem[];
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    gstin: string;
    operatingHours: string;
  };
  hero: {
    badge: string;
    eyebrow?: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    mediaType?: 'video' | 'image';
    videoUrl?: string;
    imageUrl?: string;
    overlayDarkness?: number;
    primaryCtaText: string;
    primaryCtaLink?: string;
    secondaryCtaText: string;
    secondaryCtaLink?: string;
    bottomDetail?: string;
    trustBadges: {
      title: string;
      subtitle: string;
      icon: string;
    }[];
  };
  policies: {
    shipping: string;
    returns: string;
    privacy: string;
    terms: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    keywords: string[];
    ogImageUrl: string;
    canonicalUrl?: string;
    robotsIndex?: boolean;
    googleSearchConsoleId?: string;
    googleAnalyticsId?: string;
  };
  features: {
    guestCheckout: boolean;
    requirePhoneVerification: boolean;
  };
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, any>;
  ipAddress?: string;
}
