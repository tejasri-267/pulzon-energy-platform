# PULZON™ Energy Drinks — E-Commerce & Business Intelligence Platform
> **FUEL BEYOND LIMITS.**  
> Premium wellness beverage digital platform featuring separate, interconnected **Customer Storefront** and **Enterprise BI Admin Dashboard**.

---

## ⚡ Architectural Overview

The PULZON platform delivers a commercial-grade, multi-tier digital architecture built for high reliability, real-time inventory synchronisation, and actionable executive business intelligence.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          PULZON DIGITAL PLATFORM                       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────────────┐
│       PULZON CUSTOMER STOREFRONT     │  │       PULZON ENTERPRISE BI ADMIN     │
│   (Modeled after HI°BRID Aesthetic)  │  │   (Light-Themed Enterprise Analytics)│
│                                      │  │                                      │
│ • Clean White/Off-White Wellness UI  │  │ • 13 Collapsible Sidebar Modules     │
│ • Four-Image Gallery Grid            │  │ • Real-Time Financial KPIs & Trends  │
│ • Working "Add to Cart" & "Buy Now"  │  │ • Product CRUD & Image Management    │
│ • Instant Pre-Populated Checkout     │  │ • Safe Inventory Deductions & Audits │
│ • Order Tracking & Hydration Tracker │  │ • Regional Hubs & Distributor Quotas │
└──────────────────┬───────────────────┘  └──────────────────┬───────────────────┘
                   │                                         │
                   └────────────────────┬────────────────────┘
                                        │
                                        ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        NODE.JS / EXPRESS REST API                      │
│            (Atomic Transactions, Stock Validation, Health Telemetry)   │
└───────────────────────────────────────┬────────────────────────────────┘
                                        │
                                        ▼
┌────────────────────────────────────────────────────────────────────────┐
│                     SUPABASE POSTGRESQL CLOUD DATABASE                 │
│         (Single Source of Truth, RLS Security, Stored Procedures)      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🎨 Visual Design & Brand Identity

1. **Brand Identity**:
   - Preserves original PULZON lightning symbol and metallic silver/neon green hexagon logo.
   - Slogan: **FUEL BEYOND LIMITS**.
   - Aesthetic: Modern wellness beverage styling with clean white surfaces, subtle shadows, and soft pastel accents. Avoids aggressive gaming-style or neon-dominated backgrounds.

2. **Customer Storefront (HI°BRID Layout Reference Override)**:
   - **Large 4-Image Photography Gallery Grid**:
     1. Main isolated matte-satin aluminium can photograph.
     2. Studio editorial lifestyle photograph on architectural pedestal.
     3. Flavour-inspired botanical fruit photograph with fresh natural extracts.
     4. Premium 12-can multipack packaging box photograph.
   - **Product Purchase Panel**:
     - Star ratings and verified customer reviews.
     - Flavour variant selectors with subtle coloured pastel dots.
     - Pack size selectors (12-pack, 24-pack bulk savings, single can trial).
     - **ADD TO CART**: Adds item & quantity to basket, updates counter, keeps customer on page.
     - **BUY NOW**: Direct instant checkout without cart detour, pre-populated with selected quantity.
     - Expandable accordions for Ingredients, Verified Nutritional Profile, FAQs, and Shipping.

3. **Admin Business Intelligence Dashboard**:
   - Light enterprise BI theme with white and light-grey surfaces, pastel KPI cards, and Recharts.
   - Collapsible sidebar with **all 13 required modules**:
     1. Overview
     2. Products (CRUD, add new flavours, image uploads)
     3. Flavour Management
     4. Inventory (Transactions audit log, prevent negative stock)
     5. Orders (Fulfillment status updating)
     6. Customers (B2B gym chains, colleges, corporate accounts)
     7. Distributors (45 regional distributors across 5 hubs)
     8. Sales Analytics (Monthly trend, repeat rate, AOV)
     9. Product Performance (Flavour velocity matrix)
     10. Reports (Downloadable CSV reports)
     11. Customer Feedback (Taste satisfaction ratings)
     12. Cloud/System Health (Live API ping, latency in ms, memory footprint)
     13. Settings (Brand identity, GST taxation, reorder thresholds)

---

## 🥫 Initial Flavour Collection & Packaging

| Flavour Name | Pastel Colour Gradient | Volume | Caffeine | Key Botanicals |
|---|---|---|---|---|
| **Berry Blast** | Dusty purple & electric blue | 330ml | 160mg | Wild blueberries, acai, L-theanine |
| **Tropical Thunder** | Butter yellow & peach-orange | 330ml | 160mg | Alphonso mango, peach, magnesium |
| **Watermelon Rush** | Muted rose-red & soft sage green | 330ml | 160mg | Summer watermelon, crushed sage, mint |
| **Guava Storm** | Dusty pink & forest green | 330ml | 140mg | Pink Allahabad guava, KSM-66 ashwagandha |
| **Citrus Voltage** | Soft lemon yellow & pastel green | 330ml | 160mg | Meyer lemon, key lime, Italian bergamot |
| **PULZON Original** | Signature black, silver & neon green | 330ml | 180mg | Velocity matrix: caffeine, taurine, ginseng |

---

## 🗄️ Database Architecture (Supabase PostgreSQL)

Located in `supabase/migrations/`:
- `01_init.sql`: Creates schema, relations, constraints, indexes, RLS policies, and stored procedure `place_order_safely()`.
- `02_seed.sql`: Seeds production catalog matching the ₹2,58,40,000 revenue metrics, 45 distributors, and 170 institutional accounts.

### Relational Tables:
- `profiles`: User roles (`admin`, `customer`), authentication links.
- `product_categories`: Core Performance, Botanical Wellness, Hydration Recovery.
- `products`: Complete SKU details, pricing, discount, stock, nutritional JSONB.
- `product_images`: 4 gallery photography records per product.
- `inventory`: Current stock, warehouse locations, low-stock thresholds.
- `inventory_transactions`: Immutable audit trail for every purchase and restock.
- `orders`: Order number, shipping details, pricing breakdown, tracking ID.
- `order_items`: Historical purchase records with snapshot prices.
- `customers`: B2B categorization and spending history.
- `distributors`: 45 partners across Mumbai, Delhi, Bengaluru, Kolkata, Hyderabad.
- `audit_logs`: Administrative actions log.

---

## 🚀 Local Installation & Execution

### Prerequisites:
- Node.js v18+ (tested on Node v26)
- npm

### 1. Start Backend API Server:
```bash
cd server
npm install
npm run build
npm run start
# Server starts on http://localhost:5000
# Health check available at http://localhost:5000/api/health
```

### 2. Start Frontend Application:
```bash
cd client
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## 🧪 Automated Verification & Testing

Execute the automated end-to-end test suite:
```bash
cd server
node test-flows.js
```

### Verified Test Results:
```
====================================================
   PULZON AUTOMATED VERIFICATION & TEST SUITE       
====================================================

[PASS] Cloud & Database Health Telemetry Check
[PASS] Dynamic Catalogue Retrieval
[PASS] Admin Add New Product (Midnight Surge)
[PASS] Admin Edit Product (Update Price & Discount)
[PASS] Buy Now / Order Checkout with Safe Stock Deduction
[PASS] Prevent Overselling & Negative Stock Validation
[PASS] Product Deactivation Preserving Historical Orders
[PASS] Business Intelligence & Analytics Aggregation
[PASS] Downloadable CSV Business Report Export

====================================================
TOTAL TESTS: 9 | PASSED: 9 | FAILED: 0
====================================================
```

---

## 🌐 Cloud Deployment Setup

### 1. Supabase Cloud Database:
1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL Editor and run `supabase/migrations/01_init.sql` followed by `supabase/migrations/02_seed.sql`.
3. Copy your Project URL and Service Role Key to your backend environment.

### 2. Render Backend Deployment:
- Repository: This repository
- Root Directory: `server`
- Build Command: `npm install && npm run build`
- Start Command: `npm run start`
- Environment Variables:
  - `PORT`: `5000`
  - `NODE_ENV`: `production`
  - `SUPABASE_URL`: `https://<your-project>.supabase.co`
  - `SUPABASE_SERVICE_ROLE_KEY`: `<your-supabase-key>`

### 3. Vercel Frontend Deployment:
- Root Directory: `client`
- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variables:
  - `VITE_API_URL`: `https://your-backend.onrender.com/api`

---

## 🛡️ License & Academic Disclosure
Developed as a commercial-grade university business & engineering showcase for **PULZON Beverage Co.** All branding, packaging visuals, and database transactions adhere to beverage industry wellness guidelines.
