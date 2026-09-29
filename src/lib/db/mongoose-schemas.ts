import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true, index: true },
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    passwordHash: { type: String },
    role: { type: String, enum: ['customer', 'admin', 'staff'], default: 'customer', index: true },
    permissions: [{ type: String }],
    mfaSecret: { type: String },
    mfaEnabled: { type: Boolean, default: false },
    mfaBackupCodes: [{ type: String }],
    addresses: [
      {
        fullName: String,
        phone: String,
        addressLine1: String,
        addressLine2: String,
        landmark: String,
        city: String,
        state: String,
        pincode: String,
        isDefault: Boolean,
      },
    ],
    wishlist: [{ type: String }],
  },
  { timestamps: true }
);

const BlankTeeSchema = new Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['oversized', 'regular', 'full_sleeve'], required: true, unique: true },
    description: String,
    gsm: { type: Number, required: true },
    material: String,
    basePrice: { type: Number, required: true },
    colors: [
      {
        name: String,
        code: String,
        hex: String,
        inStock: Boolean,
      },
    ],
    sizes: [
      {
        size: String,
        inStock: Boolean,
      },
    ],
    inventory: [
      {
        sku: { type: String, required: true, index: true },
        color: String,
        size: String,
        quantity: { type: Number, default: 0 },
        lowStockThreshold: { type: Number, default: 10 },
      },
    ],
    printAreas: {
      front: { width: Number, height: Number, top: Number, left: Number },
      back: { width: Number, height: Number, top: Number, left: Number },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ProductSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['graphic', 'minimal', 'pop-culture', 'trending', 'oversized', 'mens', 'womens', 'couple'],
      required: true,
      index: true,
    },
    price: { type: Number, required: true },
    compareAtPrice: Number,
    images: [{ type: String }],
    badge: String,
    teeType: { type: String, enum: ['oversized', 'regular', 'full_sleeve'], required: true },
    colors: [{ name: String, hex: String }],
    sizes: [{ type: String }],
    variants: [
      {
        sku: { type: String, required: true },
        color: String,
        size: String,
        stock: { type: Number, default: 0 },
        price: Number,
      },
    ],
    details: {
      fabric: String,
      fit: String,
      care: String,
      gsm: Number,
    },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    reviews: [
      {
        id: String,
        name: String,
        city: String,
        rating: Number,
        comment: String,
        date: String,
        verified: Boolean,
      },
    ],
    seo: {
      title: String,
      description: String,
      keywords: [String],
      ogImage: String,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

const DesignSchema = new Schema(
  {
    userId: { type: String, index: true },
    guestSessionId: { type: String, index: true },
    name: String,
    teeType: { type: String, enum: ['oversized', 'regular', 'full_sleeve'], required: true },
    colorName: String,
    colorHex: String,
    size: String,
    printSides: { type: String, enum: ['front', 'back', 'both'], required: true },
    spec: Schema.Types.Mixed,
    previews: {
      front: String,
      back: String,
    },
    productionAssets: {
      frontPrintUrl: String,
      backPrintUrl: String,
      dpi: { type: Number, default: 300 },
    },
    priceEstimate: Number,
  },
  { timestamps: true }
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    guestSessionId: String,
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true, index: true },
      phone: { type: String, required: true },
    },
    shippingAddress: {
      fullName: String,
      phone: String,
      addressLine1: String,
      addressLine2: String,
      landmark: String,
      city: String,
      state: String,
      pincode: String,
    },
    items: [Schema.Types.Mixed],
    pricing: {
      subtotal: Number,
      customizationCharges: Number,
      discount: Number,
      couponCode: String,
      shipping: Number,
      tax: Number,
      taxRate: Number,
      total: Number,
      currency: { type: String, default: 'INR' },
    },
    payment: {
      provider: { type: String, enum: ['razorpay', 'cod'], default: 'razorpay' },
      status: {
        type: String,
        enum: ['pending', 'authorized', 'captured', 'failed', 'refunded'],
        default: 'pending',
        index: true,
      },
      razorpayOrderId: { type: String, index: true },
      razorpayPaymentId: String,
      razorpaySignature: String,
      paidAt: Date,
      failureReason: String,
    },
    fulfillment: {
      status: {
        type: String,
        enum: ['placed', 'confirmed', 'printing', 'qc', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'],
        default: 'placed',
        index: true,
      },
      timeline: [
        {
          status: String,
          label: String,
          timestamp: Date,
          note: String,
          updatedBy: String,
        },
      ],
      courierName: String,
      trackingNumber: String,
      trackingUrl: String,
      estimatedDelivery: Date,
      shippedAt: Date,
      deliveredAt: Date,
    },
    audit: [
      {
        action: String,
        timestamp: Date,
        performedBy: String,
        details: Schema.Types.Mixed,
      },
    ],
  },
  { timestamps: true }
);

const PricingRuleSchema = new Schema(
  {
    basePrices: {
      regular: { type: Number, default: 299 },
      oversized: { type: Number, default: 399 },
      full_sleeve: { type: Number, default: 449 },
    },
    printCharges: {
      front: { type: Number, default: 100 },
      back: { type: Number, default: 100 },
      both: { type: Number, default: 180 },
    },
    freeShippingThreshold: { type: Number, default: 999 },
    standardShippingFee: { type: Number, default: 60 },
    gstPercentage: { type: Number, default: 5 },
    coupons: [
      {
        code: { type: String, uppercase: true, trim: true },
        discountType: { type: String, enum: ['percentage', 'flat'] },
        value: Number,
        minOrderValue: Number,
        maxDiscount: Number,
        validUntil: Date,
        usageLimit: Number,
        timesUsed: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
      },
    ],
  },
  { timestamps: true }
);

const SettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const OtpCodeSchema = new Schema(
  {
    identifier: { type: String, required: true, index: true },
    otpHash: { type: String, required: true },
    purpose: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true, index: { expires: '15m' } },
    attempts: { type: Number, default: 0 },
    consumed: { type: Boolean, default: false },
    ipAddress: String,
  },
  { timestamps: true }
);

const AuditLogSchema = new Schema(
  {
    actorId: String,
    actorEmail: String,
    actorRole: String,
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entityId: String,
    details: Schema.Types.Mixed,
    ipAddress: String,
  },
  { timestamps: true }
);

export const UserModel: mongoose.Model<any> = mongoose.models.User || mongoose.model('User', UserSchema);
export const BlankTeeModel: mongoose.Model<any> = mongoose.models.BlankTee || mongoose.model('BlankTee', BlankTeeSchema);
export const ProductModel: mongoose.Model<any> = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const DesignModel: mongoose.Model<any> = mongoose.models.Design || mongoose.model('Design', DesignSchema);
export const OrderModel: mongoose.Model<any> = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const PricingRuleModel: mongoose.Model<any> = mongoose.models.PricingRule || mongoose.model('PricingRule', PricingRuleSchema);
export const SettingModel: mongoose.Model<any> = mongoose.models.Setting || mongoose.model('Setting', SettingSchema);
export const OtpCodeModel: mongoose.Model<any> = mongoose.models.OtpCode || mongoose.model('OtpCode', OtpCodeSchema);
export const AuditLogModel: mongoose.Model<any> = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
