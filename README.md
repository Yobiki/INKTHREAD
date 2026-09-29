# INKTHREAD — Production Custom T-Shirt Ecommerce Platform

> **Live Ecommerce Application & Custom Apparel Printing Studio for India**  
> Built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Mongoose / MongoDB Atlas, and Razorpay Indian Payment Gateway.

---

## 🎨 Visual Direction & Brand Identity

- **Brand:** **INKTHREAD** ("Wear your idea.")
- **Palette:** Warm Cream Background (`#FAF7F0`), Dark Ink Text (`#141414`), Coral-Orange Accents (`#FF5A36`).
- **Currency:** Indian Rupees (**₹**) throughout the entire customer and administrative journey.
- **Dual Core CTAs:**
  - **Shop T-Shirts** (Ready-made streetwear drops: Oversized, Anime, Graphic, Minimalist, Couple, Trending).
  - **Create Your Own T-Shirt** (Interactive guided design studio with live front & back previews).

---

## 🚀 Key Features

### 1. Interactive "Create Your Own T-Shirt" Studio
- **Guided 5-Step Process:**
  1. **Pick Fit Silhouette:** Regular, Oversized (240 GSM French Terry), or Full Sleeve.
  2. **Select Color & Size:** Authentic Indian combed cotton shades with live stock checking.
  3. **Canvas Studio:** Multi-element editor for Front and Back views independently.
  4. **Element Capabilities:**
     - **Artwork Upload:** Supports PNG, JPEG, WEBP, and vector SVG.
     - **OWASP Security:** Magic-byte verification and SVG sanitization against XSS.
     - **DPI Warning:** Automatic resolution check warning customers if artwork is below 150 DPI for direct-to-garment (DTG) print standards.
     - **Custom Typography:** Curated typography fonts (Oswald, Inter, Playfair Display, Impact, Courier Prime, Montserrat), text color swatches, font size slider, and alignment.
     - **Transformations:** Drag-to-position inside the printable bounding box, scale zoom slider, 360° rotation slider, layer ordering (bring forward / send backward), and delete.
     - **History Stack:** Full Undo, Redo, and Clear Side actions.
  5. **Review & Price Itemization:** Live preview of front & back specs with itemized garment base price + printing charges before adding to cart.
- **Persistent State:** Saves complete editable JSON design specifications (`DesignSpec`) and preview references. Customers can re-open any previously saved design to edit or reorder.

### 2. Server-Side Dynamic Pricing & Stock Protection
- **Zero-Trust Pricing Architecture:** Client-side prices are never trusted. All totals are calculated and validated strictly on the server (`/api/cart/calculate` and `/api/checkout/create-order`).
- **Base Prices & DTG Charges:** Configurable base garment prices and print side rules (`front`, `back`, `both`).
- **Indian GST Calculation:** Configurable 5% apparel GST rate.
- **Dynamic Shipping:** Free shipping above configured threshold (e.g. ₹999), otherwise standard delivery fee (₹79).
- **Promotional Coupons:** Supports percentage-based and flat-cash discount codes with minimum order values and maximum caps (`FIRST10`, `INK50`, `FREESHIP`).
- **Inventory Enforcement:** Rechecks blank garment and catalog product stocks immediately before payment to prevent overselling.

### 3. Customer Storefront & Catalog
- **Home Page:** Attractive hero banner with dual CTAs, category showcase, trending drops, 4-step "How Customization Works" section, genuine reviews from Indian metros, FAQs, and trust badges.
- **Shop Catalog (`/shop`):** Real-time filtering by category, size, color, and price slider. Sorting by newest drops, popularity, and price. URL search parameter synchronization.
- **Product Detail View (`/shop/[slug]`):** High-res image gallery, variant selection, Indian PIN code delivery checker (2–4 business days via Blue Dart), interactive Size Chart modal (inches & cm), and customer reviews.
- **Instant Buy Now & Add to Cart:** Seamless cart drawer and dedicated Cart Page (`/cart`).

### 4. Indian Checkout & Razorpay Payment Gateway
- **Customer Information:** Full name, 10-digit Indian mobile number, and email.
- **Indian Address Collection:** Flat/house number, street, area, city, Indian State dropdown (28 states + UTs), and 6-digit postal PIN code.
- **Payment Providers:**
  - **Razorpay Online Checkout:** UPI (GPay, PhonePe, Paytm), RuPay, Visa, MasterCard, and NetBanking with HMAC-SHA256 signature verification.
  - **Cash on Delivery (COD):** Secure doorstep collection option.
- **Automated Notifications:** Immediate email and SMS order dispatch confirmations and status notifications.

### 5. Customer Authentication & Account Portal
- **Flexible Sign-In Options:**
  - **Continue with Email OTP:** Cryptographically generated 6-digit OTP code sent via email.
  - **Continue with Mobile Number OTP:** 6-digit OTP code sent to Indian mobile number.
  - **Sign In with Password:** Secure Argon2/Bcrypt hashed password authentication.
- **Session Management:** Encrypted JWT stored exclusively in `HttpOnly`, `SameSite: Lax`, Secure cookies (no tokens in `localStorage`).
- **Account Dashboard (`/account`):**
  - **Live Order Timeline:** Real-time milestone tracker (`Order Placed → Payment Confirmed → In Printing Queue → Quality Check → Packed & Ready → Shipped with Courier → Delivered`).
  - **Saved Custom Designs:** Reopen editable custom designs in the studio or reorder with 1 click.
  - **Saved Delivery Addresses:** Address book for speedy checkout.
  - **Wishlist:** Personal saved favorites.

### 6. Comprehensive Staff & Admin Portal (`/admin`)
- **Dashboard:** Real-time Gross Revenue, Active Print Queue count, Total Orders, and Low Stock Alerts.
- **Order & Print Queue Management (`/admin/orders`):** Filter by workflow stage, inspect customer design specifications, and download high-resolution production assets for DTG printers.
- **Fulfillment Controls (`/admin/orders/[id]`):** Advance orders through stages, log internal inspection notes, and input courier partner (Blue Dart, Delhivery, DTDC) with live AWB tracking numbers.
- **Blank Inventory Matrix (`/admin/inventory`):** Manage blank garment stock counts by silhouette (Oversized, Regular, Full Sleeve), color, and size (S to 2XL). Automatic low-stock threshold alerts.
- **Dynamic Pricing & Coupons (`/admin/pricing`):** Edit base garment prices, print side charges, shipping rules, GST rates, and create/manage promotional discount coupons.
- **Store CMS (`/admin/cms`):** Manage homepage hero text, contact information, warehouse address, and legal policies (Shipping, Returns, Privacy, Terms).
- **Technical SEO (`/admin/seo`):** Manage default meta title, description, keywords, Google Search Console verification token, and Google Analytics ID with live Google SERP preview.
- **Staff & RBAC (`/admin/staff`):** Role-based access control (`admin`, `staff`) with granular permission flags (`orders:manage`, `inventory:manage`, `pricing:manage`, `cms:manage`, `audit:read`).
- **TOTP Two-Factor Authentication (`/admin/mfa-setup`):** RFC 6238 TOTP with QR code generation (compatible with Google Authenticator, Microsoft Authenticator, 1Password) and emergency backup codes.
- **Security Audit Trail (`/admin/audit-log`):** Immutable logging of administrative actions, status changes, inventory updates, and login attempts with timestamps and actor identities.

### 7. Technical SEO & Rich Snippets
- **Dynamic Sitemap (`/sitemap.xml`):** Automatically indexes static pages and all active products.
- **Robots Exclusion (`/robots.txt`):** Allows public storefront indexing while disallowing private admin and account routes.
- **Schema.org JSON-LD:** Structured data embedded on product detail pages for Google Product Rich Snippets (price in INR, stock availability, aggregate rating).

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14.2.35 (App Router, Server Components & Server Actions) |
| **Language** | TypeScript 5.7 (Strict Type Checking) |
| **Styling** | Tailwind CSS 3.4 (Warm Cream, Ink, and Coral Theme) |
| **Icons** | Lucide React |
| **Database** | Dual-Mode: Mongoose 8.9 (MongoDB Atlas) with Zero-Config Local Fallback (`.data/inkthread.json`) |
| **Authentication** | Jose (Stateless JWT in HttpOnly Cookies), Bcryptjs |
| **Security & MFA** | Otplib (RFC 6238 TOTP), QRCode, Crypto HMAC-SHA256 |
| **Payments** | Razorpay REST API & Webhook Verification |

---

## 📦 Getting Started

### 1. Prerequisites
- Node.js `v18.17` or higher (Tested on `v20.18.0`)
- npm or yarn

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-username/inkthread.git
cd inkthread

# Install dependencies
npm install
```

### 3. Environment Setup
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Configure your secrets in `.env.local`:
```env
NEXT_PUBLIC_APP_URL="http://localhost:3000"
JWT_SECRET="replace-with-a-secure-random-secret"
ADMIN_JWT_SECRET="replace-with-a-secure-admin-secret"
# Optional: MONGODB_URI="mongodb+srv://..."
```

### 4. Seed the Database
Populate initial blank t-shirts, ready-made graphic tees, pricing rules, site settings, and the default admin account:
```bash
npm run seed
```

**Default Admin Credentials:**
- **Email:** `admin@inkthread.in`
- **Password:** `Admin@InkThread2026`
- **Portal URL:** `http://localhost:3000/admin/login`

### 5. Run the Application
```bash
# Development mode:
npm run dev

# Or Production build & start:
npm run build
npm run start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚢 Deployment Guide

### Deploying Frontend on Vercel
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project into [Vercel](https://vercel.com).
3. Under **Environment Variables**, set:
   - `NEXT_PUBLIC_APP_URL`: Your production domain (e.g. `https://inkthread.in`)
   - `JWT_SECRET`: Random 32+ character string
   - `ADMIN_JWT_SECRET`: Random 32+ character string
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`: Your Razorpay Key ID
   - `RAZORPAY_KEY_SECRET`: Your Razorpay Key Secret
4. Click **Deploy**. Vercel will automatically build the static pages and API routes.

---

## 📄 License
Private & Proprietary — INKTHREAD India Private Limited.
