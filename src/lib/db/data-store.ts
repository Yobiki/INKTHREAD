import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import {
  BlankTee,
  Product,
  SavedDesign,
  Order,
  PricingConfig,
  SiteSettings,
  User,
  AuditLogEntry,
  OrderStatus,
  Role,
} from '../types';
import {
  INITIAL_BLANK_TEES,
  INITIAL_PRODUCTS,
  INITIAL_PRICING_CONFIG,
  INITIAL_SITE_SETTINGS,
} from '../seed/initial-data';
import {
  UserModel,
  BlankTeeModel,
  ProductModel,
  DesignModel,
  OrderModel,
  PricingRuleModel,
  SettingModel,
  OtpCodeModel,
  AuditLogModel,
} from './mongoose-schemas';

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'inkthread.json');

interface LocalDbStructure {
  users: User[];
  blankTees: BlankTee[];
  products: Product[];
  designs: SavedDesign[];
  orders: Order[];
  pricing: PricingConfig;
  settings: SiteSettings;
  otpCodes: {
    identifier: string;
    otpHash: string;
    purpose: string;
    expiresAt: string;
    attempts: number;
    consumed: boolean;
    ipAddress?: string;
  }[];
  auditLogs: AuditLogEntry[];
}

let isMongooseConnected = false;

async function checkMongoose(): Promise<boolean> {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>') || uri.includes('your-cluster')) {
    return false;
  }
  if (isMongooseConnected) return true;
  try {
    if (mongoose.connection.readyState >= 1) {
      isMongooseConnected = true;
      return true;
    }
    await mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB_NAME || 'inkthread',
      serverSelectionTimeoutMS: 2500,
    });
    isMongooseConnected = true;
    return true;
  } catch (err) {
    console.warn('[DB] MongoDB URI provided but connection failed. Using local storage fallback.', err);
    return false;
  }
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadLocalDb(): LocalDbStructure {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) {
    const salt = bcrypt.genSaltSync(10);
    const initialAdminPasswordHash = bcrypt.hashSync('Admin@InkThread2026', salt);
    const initialAdmin: User = {
      id: 'usr_admin_1',
      name: 'Store Administrator',
      email: 'admin@inkthread.in',
      phone: '+919876543210',
      emailVerified: true,
      phoneVerified: true,
      passwordHash: initialAdminPasswordHash,
      role: 'admin',
      permissions: ['all'],
      mfaEnabled: false,
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const initialDb: LocalDbStructure = {
      users: [initialAdmin],
      blankTees: JSON.parse(JSON.stringify(INITIAL_BLANK_TEES)),
      products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
      designs: [],
      orders: [],
      pricing: JSON.parse(JSON.stringify(INITIAL_PRICING_CONFIG)),
      settings: JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS)),
      otpCodes: [],
      auditLogs: [
        {
          id: 'log_init',
          timestamp: new Date().toISOString(),
          actorId: 'system',
          actorEmail: 'system@inkthread.in',
          actorRole: 'admin',
          action: 'DATABASE_INITIALIZED',
          entityType: 'system',
          entityId: 'inkthread',
          details: { message: 'Initialized store database with seed blanks, products, and default admin.' },
        },
      ],
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }

  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading local db file, returning fresh structure', e);
    return {
      users: [],
      blankTees: INITIAL_BLANK_TEES,
      products: INITIAL_PRODUCTS,
      designs: [],
      orders: [],
      pricing: INITIAL_PRICING_CONFIG,
      settings: INITIAL_SITE_SETTINGS,
      otpCodes: [],
      auditLogs: [],
    };
  }
}

function saveLocalDb(data: LocalDbStructure): void {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export const db = {
  async getBlankTees(): Promise<BlankTee[]> {
    if (await checkMongoose()) {
      const blanks = await BlankTeeModel.find({ isActive: true }).lean();
      if (blanks.length > 0) return blanks as any;
    }
    const local = loadLocalDb();
    return local.blankTees.filter((b) => b.isActive);
  },

  async getBlankTeeByType(type: string): Promise<BlankTee | null> {
    if (await checkMongoose()) {
      const blank = await BlankTeeModel.findOne({ type, isActive: true }).lean();
      if (blank) return blank as any;
    }
    const local = loadLocalDb();
    return local.blankTees.find((b) => b.type === type && b.isActive) || null;
  },

  async updateBlankTeeStock(type: string, color: string, size: string, quantityChange: number): Promise<boolean> {
    const local = loadLocalDb();
    const blank = local.blankTees.find((b) => b.type === type);
    if (!blank) return false;

    const item = blank.inventory.find(
      (inv) => inv.color.toLowerCase() === color.toLowerCase() && inv.size.toUpperCase() === size.toUpperCase()
    );
    if (!item) return false;

    if (item.quantity + quantityChange < 0) return false;
    item.quantity += quantityChange;
    saveLocalDb(local);

    if (await checkMongoose()) {
      try {
        await BlankTeeModel.updateOne(
          { type, 'inventory.color': color, 'inventory.size': size },
          { $inc: { 'inventory.$.quantity': quantityChange } }
        );
      } catch (err) {
        console.error('Mongoose stock update error:', err);
      }
    }
    return true;
  },

  async getProducts(params?: {
    category?: string;
    search?: string;
    sort?: string;
    isFeatured?: boolean;
    limit?: number;
    skip?: number;
  }): Promise<{ products: Product[]; total: number }> {
    const local = loadLocalDb();
    let prods = local.products.filter((p) => p.isActive);

    if (params?.category && params.category !== 'all') {
      prods = prods.filter((p) => p.category === params.category);
    }

    if (params?.isFeatured) {
      prods = prods.filter((p) => p.isFeatured);
    }

    if (params?.search) {
      const q = params.search.toLowerCase();
      prods = prods.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (params?.sort === 'price_asc') {
      prods.sort((a, b) => a.price - b.price);
    } else if (params?.sort === 'price_desc') {
      prods.sort((a, b) => b.price - a.price);
    } else if (params?.sort === 'popular') {
      prods.sort((a, b) => b.reviewCount - a.reviewCount);
    } else {
      prods.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const total = prods.length;
    if (params?.skip) {
      prods = prods.slice(params.skip);
    }
    if (params?.limit) {
      prods = prods.slice(0, params.limit);
    }

    return { products: prods, total };
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const local = loadLocalDb();
    return local.products.find((p) => p.slug === slug && p.isActive) || null;
  },

  async getProductById(id: string): Promise<Product | null> {
    const local = loadLocalDb();
    return local.products.find((p) => p.id === id) || null;
  },

  async saveProduct(product: Product): Promise<Product> {
    const local = loadLocalDb();
    const idx = local.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      local.products[idx] = { ...product, updatedAt: new Date().toISOString() };
    } else {
      local.products.push({
        ...product,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    saveLocalDb(local);
    return product;
  },

  async deleteProduct(id: string): Promise<boolean> {
    const local = loadLocalDb();
    const countBefore = local.products.length;
    local.products = local.products.filter((p) => p.id !== id);
    saveLocalDb(local);
    return local.products.length < countBefore;
  },

  async saveDesign(design: SavedDesign): Promise<SavedDesign> {
    const local = loadLocalDb();
    const idx = local.designs.findIndex((d) => d.id === design.id);
    if (idx >= 0) {
      local.designs[idx] = { ...design, updatedAt: new Date().toISOString() };
    } else {
      local.designs.push(design);
    }
    saveLocalDb(local);
    return design;
  },

  async getSavedDesign(id: string): Promise<SavedDesign | null> {
    const local = loadLocalDb();
    return local.designs.find((d) => d.id === id) || null;
  },

  async getUserDesigns(userId: string): Promise<SavedDesign[]> {
    const local = loadLocalDb();
    return local.designs.filter((d) => d.userId === userId).reverse();
  },

  async createOrder(order: Order): Promise<Order> {
    const local = loadLocalDb();
    local.orders.unshift(order);
    saveLocalDb(local);

    if (await checkMongoose()) {
      try {
        await OrderModel.create(order);
      } catch (e) {
        console.error('Error creating order in MongoDB:', e);
      }
    }
    return order;
  },

  async getOrderById(id: string): Promise<Order | null> {
    const local = loadLocalDb();
    return local.orders.find((o) => o.id === id || o.orderNumber === id) || null;
  },

  async getOrderByNumber(orderNumber: string): Promise<Order | null> {
    const local = loadLocalDb();
    return local.orders.find((o) => o.orderNumber === orderNumber) || null;
  },

  async getUserOrders(userId: string): Promise<Order[]> {
    const local = loadLocalDb();
    return local.orders.filter((o) => o.userId === userId);
  },

  async getAllOrders(params?: { status?: string; limit?: number }): Promise<Order[]> {
    const local = loadLocalDb();
    let orders = [...local.orders];
    if (params?.status && params.status !== 'all') {
      orders = orders.filter((o) => o.fulfillment.status === params.status);
    }
    if (params?.limit) {
      orders = orders.slice(0, params.limit);
    }
    return orders;
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    note: string,
    updatedBy: string,
    tracking?: { courierName?: string; trackingNumber?: string; trackingUrl?: string }
  ): Promise<Order | null> {
    const local = loadLocalDb();
    const order = local.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
    if (!order) return null;

    order.fulfillment.status = status;
    order.fulfillment.timeline.push({
      status,
      label: getStatusLabel(status),
      timestamp: new Date().toISOString(),
      note,
      updatedBy,
    });

    if (tracking?.courierName) order.fulfillment.courierName = tracking.courierName;
    if (tracking?.trackingNumber) order.fulfillment.trackingNumber = tracking.trackingNumber;
    if (tracking?.trackingUrl) order.fulfillment.trackingUrl = tracking.trackingUrl;
    if (status === 'shipped') order.fulfillment.shippedAt = new Date().toISOString();
    if (status === 'delivered') order.fulfillment.deliveredAt = new Date().toISOString();

    order.updatedAt = new Date().toISOString();
    order.audit.push({
      action: `STATUS_CHANGE_${status.toUpperCase()}`,
      timestamp: new Date().toISOString(),
      performedBy: updatedBy,
      details: { note, tracking },
    });

    saveLocalDb(local);
    return order;
  },

  async updateOrderPayment(
    orderId: string,
    paymentData: {
      status: 'pending' | 'authorized' | 'captured' | 'failed' | 'refunded';
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      failureReason?: string;
    }
  ): Promise<Order | null> {
    const local = loadLocalDb();
    const order = local.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
    if (!order) return null;

    order.payment = {
      ...order.payment,
      ...paymentData,
      paidAt: paymentData.status === 'captured' ? new Date().toISOString() : order.payment.paidAt,
    };

    if (paymentData.status === 'captured' && order.fulfillment.status === 'placed') {
      order.fulfillment.status = 'confirmed';
      order.fulfillment.timeline.push({
        status: 'confirmed',
        label: 'Payment Confirmed',
        timestamp: new Date().toISOString(),
        note: `Payment captured via Razorpay (ID: ${paymentData.razorpayPaymentId})`,
      });
    }

    order.updatedAt = new Date().toISOString();
    saveLocalDb(local);
    return order;
  },

  async getPricingConfig(): Promise<PricingConfig> {
    const local = loadLocalDb();
    return local.pricing;
  },

  async updatePricingConfig(config: Partial<PricingConfig>): Promise<PricingConfig> {
    const local = loadLocalDb();
    local.pricing = { ...local.pricing, ...config };
    saveLocalDb(local);
    return local.pricing;
  },

  async getSiteSettings(): Promise<SiteSettings> {
    const local = loadLocalDb();
    if (!local.settings) {
      local.settings = JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS));
      saveLocalDb(local);
    }
    let modified = false;
    if (!local.settings.navigationMenu || local.settings.navigationMenu.length === 0) {
      local.settings.navigationMenu = JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS.navigationMenu || []));
      modified = true;
    }
    if (!local.settings.hero) {
      local.settings.hero = JSON.parse(JSON.stringify(INITIAL_SITE_SETTINGS.hero));
      modified = true;
    }
    if (!local.settings.hero.imageUrl) {
      local.settings.hero.imageUrl = '/images/hero-models.jpg';
      modified = true;
    }
    if (local.settings.brand && local.settings.brand.logoUrl === undefined) {
      local.settings.brand.logoUrl = '';
      modified = true;
    }
    if (modified) {
      saveLocalDb(local);
    }
    return local.settings;
  },

  async updateSiteSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
    const local = loadLocalDb();
    local.settings = {
      ...local.settings,
      ...settings,
      brand: settings.brand ? { ...local.settings?.brand, ...settings.brand } : local.settings?.brand,
      hero: settings.hero ? { ...local.settings?.hero, ...settings.hero } : local.settings?.hero,
      policies: settings.policies ? { ...local.settings?.policies, ...settings.policies } : local.settings?.policies,
      contact: settings.contact ? { ...local.settings?.contact, ...settings.contact } : local.settings?.contact,
      seo: settings.seo ? { ...local.settings?.seo, ...settings.seo } : local.settings?.seo,
      announcement: settings.announcement ? { ...local.settings?.announcement, ...settings.announcement } : local.settings?.announcement,
      navigationMenu: settings.navigationMenu !== undefined ? settings.navigationMenu : local.settings?.navigationMenu,
    };
    saveLocalDb(local);
    return local.settings;
  },

  async findUserByEmail(email: string): Promise<User | null> {
    const local = loadLocalDb();
    return local.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findUserByPhone(phone: string): Promise<User | null> {
    const local = loadLocalDb();
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    return (
      local.users.find((u) => {
        const uPhone = (u.phone || '').replace(/[^0-9]/g, '');
        return uPhone.endsWith(cleanPhone) || cleanPhone.endsWith(uPhone);
      }) || null
    );
  },

  async findUserById(id: string): Promise<User | null> {
    const local = loadLocalDb();
    return local.users.find((u) => u.id === id) || null;
  },

  async saveUser(user: User): Promise<User> {
    const local = loadLocalDb();
    const idx = local.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      local.users[idx] = { ...user, updatedAt: new Date().toISOString() };
    } else {
      local.users.push(user);
    }
    saveLocalDb(local);
    return user;
  },

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const local = loadLocalDb();
    const idx = local.users.findIndex((u) => u.id === id);
    if (idx < 0) return null;
    local.users[idx] = {
      ...local.users[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveLocalDb(local);
    return local.users[idx];
  },

  async deleteUser(id: string): Promise<boolean> {
    const local = loadLocalDb();
    const countBefore = local.users.length;
    local.users = local.users.filter((u) => u.id !== id);
    saveLocalDb(local);
    return local.users.length < countBefore;
  },

  async getAllUsers(params?: { role?: Role }): Promise<User[]> {
    const local = loadLocalDb();
    let users = [...local.users];
    if (params?.role) {
      users = users.filter((u) => u.role === params.role);
    }
    return users;
  },

  async createOtpCode(
    identifier: string,
    otpCode: string,
    purpose: string,
    ipAddress?: string
  ): Promise<void> {
    const local = loadLocalDb();
    const salt = bcrypt.genSaltSync(8);
    const otpHash = bcrypt.hashSync(otpCode, salt);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    local.otpCodes = local.otpCodes.filter(
      (o) => !(o.identifier === identifier && o.purpose === purpose && !o.consumed)
    );

    local.otpCodes.push({
      identifier,
      otpHash,
      purpose,
      expiresAt,
      attempts: 0,
      consumed: false,
      ipAddress,
    });
    saveLocalDb(local);
  },

  async verifyOtpCode(
    identifier: string,
    otpCode: string,
    purpose: string
  ): Promise<{ valid: boolean; reason?: string }> {
    const local = loadLocalDb();
    const record = local.otpCodes.find(
      (o) => o.identifier === identifier && o.purpose === purpose && !o.consumed
    );

    if (!record) {
      return { valid: false, reason: 'No active OTP found. Please request a new one.' };
    }

    if (new Date() > new Date(record.expiresAt)) {
      record.consumed = true;
      saveLocalDb(local);
      return { valid: false, reason: 'OTP has expired. Please request a new code.' };
    }

    if (record.attempts >= 3) {
      record.consumed = true;
      saveLocalDb(local);
      return { valid: false, reason: 'Maximum attempts exceeded. Please request a new code.' };
    }

    const matches = bcrypt.compareSync(otpCode, record.otpHash);
    if (!matches) {
      record.attempts += 1;
      saveLocalDb(local);
      return { valid: false, reason: `Invalid OTP code. (${3 - record.attempts} attempts remaining)` };
    }

    record.consumed = true;
    saveLocalDb(local);
    return { valid: true };
  },

  async addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry> {
    const local = loadLocalDb();
    const newEntry: AuditLogEntry = {
      ...entry,
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toISOString(),
    };
    local.auditLogs.unshift(newEntry);
    if (local.auditLogs.length > 500) {
      local.auditLogs = local.auditLogs.slice(0, 500);
    }
    saveLocalDb(local);
    return newEntry;
  },

  async getAuditLogs(limit = 100): Promise<AuditLogEntry[]> {
    const local = loadLocalDb();
    return local.auditLogs.slice(0, limit);
  },
};

function getStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'placed':
      return 'Order Placed';
    case 'confirmed':
      return 'Payment Confirmed';
    case 'printing':
      return 'In Printing Queue';
    case 'qc':
      return 'Quality Check Passed';
    case 'packed':
      return 'Packed & Ready';
    case 'shipped':
      return 'Shipped with Courier';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Order Cancelled';
    case 'returned':
      return 'Returned / Refunded';
    default:
      return status;
  }
}
