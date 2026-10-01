# Deploying INKTHREAD to Render (Full-Stack Web Service)

This guide walks you through deploying the complete full-stack **INKTHREAD** e-commerce platform (Frontend UI, Studio Customizer, Backend API routes, and Admin Panel) to **Render** as a 24/7 Web Service.

---

## Architecture Overview

INKTHREAD is built on Next.js 14 (App Router). In this setup, Render hosts the unified application:
- **Frontend:** Server-Side Rendered (SSR) store, product catalog, customizer canvas, and responsive animations.
- **Backend:** `/api/*` REST endpoints, JWT authentication, Role-Based Access Control (RBAC), Razorpay checkout, and DTG print asset generation.
- **Data & File Persistence:** Configurable via persistent disk (`/var/data`) or MongoDB Atlas.

---

## Method 1: Automated 1-Click Deployment (Render Blueprint)

The repository includes a ready-to-use [`render.yaml`](./render.yaml) blueprint specification.

1. Go to your [Render Dashboard](https://dashboard.render.com).
2. Click **New +** and select **Blueprint**.
3. Connect your GitHub repository: `https://github.com/Yobiki/INKTHREAD`.
4. Render will parse `render.yaml` and display the service details.
5. In the blueprint parameters, provide your values for:
   - `NEXT_PUBLIC_APP_URL`: Your Render app URL (e.g. `https://inkthread.onrender.com` or custom domain `https://inkthread.in`)
   - `MONGODB_URI` (Optional if using MongoDB Atlas, otherwise local `.data` storage is used)
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`
6. Click **Apply**. Render will automatically build and deploy the web service.

---

## Method 2: Manual Web Service Setup (Render Dashboard)

If you prefer configuring the service manually through the Render UI:

### Step 1: Create the Web Service
1. Log in to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** > **Web Service**.
3. Connect the GitHub repository: `Yobiki/INKTHREAD`.
4. Configure the basic settings:
   - **Name:** `inkthread` (or your preferred service name)
   - **Region:** Choose the region nearest to your customers (e.g., `Singapore` or `Frankfurt` for India/Asia).
   - **Branch:** `main`
   - **Root Directory:** *(leave blank)*
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
   - **Instance Type:** `Free` (or `Starter` for persistent disk support)

### Step 2: Configure Environment Variables
In the **Environment Variables** section, add the following key-value pairs:

| Variable | Description | Recommended Value |
| :--- | :--- | :--- |
| `NODE_ENV` | Runtime environment | `production` |
| `NEXT_PUBLIC_APP_URL` | Your public live website URL | `https://inkthread.onrender.com` |
| `JWT_SECRET` | Secret key for customer JWT tokens | *(Click 'Generate' or enter 32+ random characters)* |
| `ADMIN_JWT_SECRET` | Secret key for staff & admin sessions | `inkthread_admin_ultra_secret_key_2026_manage_staff` |
| `DATA_ENCRYPTION_KEY` | 32-byte hex key for data encryption | *(Generate 64 hex characters or random secret)* |
| `NEXT_PUBLIC_BRAND_NAME` | Store brand name | `INKTHREAD` |
| `NEXT_PUBLIC_BRAND_TAGLINE` | Tagline | `Wear your idea.` |
| `NEXT_PUBLIC_CURRENCY_SYMBOL` | Currency symbol | `₹` |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Customer support email | `care@inkthread.in` |
| `NEXT_PUBLIC_SUPPORT_PHONE` | Customer support phone | `+91 98765 43210` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay public key ID | `rzp_test_...` (or live key) |
| `RAZORPAY_KEY_SECRET` | Razorpay private secret key | `...` |
| `UPLOAD_STORAGE_TYPE` | Upload storage handler | `local` |

---

## Data & Upload Persistence Options

### Option A: Render Persistent Disk (Starter Plan & Above)
If you are on Render's **Starter** plan ($7/mo):
1. Navigate to your Web Service > **Disks** tab.
2. Click **Add Disk**:
   - **Name:** `inkthread-storage`
   - **Mount Path:** `/var/data`
   - **Size:** `10 GB` (or larger)
3. Add these two Environment Variables to your service:
   - `DATA_DIR` = `/var/data/.data`
   - `UPLOAD_DIR` = `/var/data/uploads`

With this setup, all admin edits, new products, and custom customer artwork uploads survive service restarts and redeployments automatically!

### Option B: Free Tier Deployment (Render Free + MongoDB Atlas)
On Render's Free tier, disks are not available. To achieve 100% free cloud data persistence:
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Copy your connection string.
3. In Render Environment Variables, set:
   - `MONGODB_URI` = `mongodb+srv://<user>:<password>@cluster0.mongodb.net/inkthread?retryWrites=true&w=majority`
   - `MONGODB_DB_NAME` = `inkthread`

INKTHREAD's dual-mode database engine automatically detects `MONGODB_URI` and switches from local JSON to MongoDB Atlas.

---

## Step 3: Deploy & Verify

1. Click **Create Web Service** (or **Manual Deploy** > **Deploy latest commit**).
2. Monitor the Render deployment logs. You should see:
   ```
   ✓ Compiled successfully
   ✓ Generating static pages (59/59)
   ✓ Ready in ...ms
   ```
3. Once the service status changes to **Live**, open your Render URL: `https://<your-service>.onrender.com`.

### Verifying the Live Storefront & Admin Portal
- **Storefront:** Visit `https://<your-service>.onrender.com` — verify the hero section, products, and categories.
- **Design Studio:** Visit `/create-your-own` — upload artwork and test the front/back 3D preview.
- **Admin Panel:** Visit `/admin` — you will be prompted to log in.
  - **Email:** `admin@inkthread.in`
  - **Password:** `Admin@InkThread2026`
- **Catalog & Staff:** Test adding a product or inviting staff members.

---

## Custom Domain Setup (Optional)

1. In Render Dashboard, go to your Web Service > **Settings** > **Custom Domains**.
2. Click **Add Custom Domain** and enter your domain (e.g. `inkthread.in` and `www.inkthread.in`).
3. Follow Render's DNS instructions to point your `CNAME` and `A` records at your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.).
4. Render automatically provisions free SSL/TLS certificates (Let's Encrypt).
5. Update your `NEXT_PUBLIC_APP_URL` environment variable to `https://inkthread.in`.
