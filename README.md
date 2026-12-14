<div align="center">
  <img src="client/public/pulzon-logo.png" alt="PULZON Logo" width="110" />
  <h1>PULZON™ Energy Drinks — E-Commerce &amp; Enterprise BI Platform</h1>
  <p><strong>FUEL BEYOND LIMITS.</strong></p>
  <p>
    A full-stack commercial beverage storefront and Business Intelligence operations suite built with a modern light wellness aesthetic, 24-asset studio product photography, Supabase PostgreSQL persistence, and atomic inventory workflows.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL_%2B_Auth-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  </p>
</div>

---

## Overview

**PULZON** unites two interconnected applications backed by a single **Supabase PostgreSQL** source of truth:

1. **PULZON Customer Storefront** — A clean, editorial wellness-beverage shopping experience featuring matte-satin aluminium can studio photography, 4-angle product galleries, instant **Buy Now** checkout, **Add to Cart**, order tracking, cancellation requests, customer reviews, and a personal hydration tracker.
2. **PULZON Enterprise Admin BI Dashboard** — A light-themed operations and analytics suite with 13 sidebar modules covering real-time revenue KPIs, dynamic SKU & 4-image studio suite management, inventory audit logs, order fulfillment & cancellation approvals, distributor hubs, CSV exports, and live cloud health telemetry.

---

## System Architecture

```mermaid
flowchart TB
  subgraph Client["Frontend (React + Vite + TypeScript + Tailwind + Recharts)"]
    Store["Customer Storefront<br/>Home · Catalogue · PDP · Checkout · Portal"]
    Admin["Admin BI Dashboard<br/>13 Operations, Analytics & Settings Modules"]
  end

  subgraph API["Backend API (Node.js + Express + TypeScript)"]
    Auth["Supabase JWT + RBAC Guard (requireAdmin)"]
    Media["Multer 4-Slot Studio Image Handler"]
    Routes["REST Endpoints (/api/products, /orders, /inventory, /analytics, /health)"]
  end

  subgraph Cloud["Supabase Cloud (Single Source of Truth)"]
    PG[("PostgreSQL + RLS + RPC<br/>place_order_safely()")]
    SBAuth["Supabase Auth"]
    Storage["Supabase Storage (product-images)"]
    RT["Supabase Realtime"]
  end

  Store --> Routes
  Admin --> Routes
  Routes --> Auth
  Routes --> Media
  Auth --> SBAuth
  Media --> Storage
  Routes --> PG
  PG -. Live Sync .-> Client
  RT -. Events .-> Client
```

---

## Flavour Collection & Commercial Studio Suite

Every flavour ships with **4 distinct commercial studio `.jpg` photographs** (`can.jpg`, `lifestyle.jpg`, `fruit.jpg`, `multipack.jpg`) stored in `client/public/images/products/` and mapped in PostgreSQL `product_images`:

| Preview | Flavour | SKU | Gradient Palette | Caffeine | Pack Spec |
| :---: | :--- | :--- | :--- | :---: | :--- |
| <img src="client/public/images/products/berry-blast/can.jpg" width="64" alt="Berry Blast" /> | **Berry Blast** | `PLZ-BER-001` | Dusty Purple & Electric Blue | `160mg` | Pack of 12 (330ml) |
| <img src="client/public/images/products/tropical-thunder/can.jpg" width="64" alt="Tropical Thunder" /> | **Tropical Thunder** | `PLZ-TRP-002` | Butter Yellow & Peach-Orange | `160mg` | Pack of 12 (330ml) |
| <img src="client/public/images/products/watermelon-rush/can.jpg" width="64" alt="Watermelon Rush" /> | **Watermelon Rush** | `PLZ-WML-003` | Muted Rose-Red & Soft Sage | `160mg` | Pack of 12 (330ml) |
| <img src="client/public/images/products/guava-storm/can.jpg" width="64" alt="Guava Storm" /> | **Guava Storm** | `PLZ-GVA-004` | Dusty Pink & Forest Green | `140mg` | Pack of 12 (330ml) |
| <img src="client/public/images/products/citrus-voltage/can.jpg" width="64" alt="Citrus Voltage" /> | **Citrus Voltage** | `PLZ-CTR-005` | Soft Lemon & Pastel Green | `160mg` | Pack of 12 (330ml) |
| <img src="client/public/images/products/pulzon-original/can.jpg" width="64" alt="PULZON Original" /> | **PULZON Original** | `PLZ-ORG-006` | Matte Black, Silver & Neon Green | `180mg` | Pack of 12 (330ml) |

---

## Key Features

### Customer Storefront
- **Dynamic Catalogue (`/catalog`):** Live PostgreSQL filtering by category (`Core Performance`, `Botanical Wellness`, `Hydration Recovery`), flavour, keyword search, and sorting.
- **4-Image Product Detail Gallery (`/product/:slug`):** Interactive switcher & 2×2 grid across **1. Isolated Can**, **2. Studio Setting**, **3. Botanical Fruits**, and **4. 12-Can Multipack**, plus pack size selector, expandable Ingredients/Nutrition/FAQ accordions, ratings, and verified reviews.
- **Dual Purchase Workflows:**
  - **Add to Cart:** Updates basket badge and persists in cart state without leaving the product page.
  - **Buy Now:** Validates live stock and navigates straight to `/checkout` pre-populated with the chosen quantity and subtotal.
- **Customer Account & Cancellation Workflow (`/portal`, `/order-confirmation/:orderNumber`):** View order spending analytics, flavour breakdown, order tracking, wishlist/reorder cards, hydration intake log, and submit an order **Cancel Request** with a reason for eligible pre-delivery orders.

### Admin Business Intelligence Suite (`/admin`)
1. **Overview** — Live revenue, order counts, units sold, low-stock alerts, revenue chart, and flavour sales distribution.
2. **Products** — Unlimited dynamic SKU CRUD with a **4-Illustration Studio Suite Manager** (multi-slot file upload/URL editor + 4-photo inspector modal) and active/inactive status toggle.
3. **Flavour Management** — Visual 4-photo studio palette grid synced with PostgreSQL inventory counts.
4. **Inventory** — Current stock levels, safe adjustments, low-stock alerts, and full transaction audit history preventing negative stock.
5. **Orders** — Fulfillment updates (`pending` → `processing` → `shipped` → `delivered` → `cancelled`), **Cancel Requests** filter, and one-click **Approve & Restock** / **Decline** handling.
6. **Customers** — Customer segments (`b2b_gym`, `b2b_college`, `b2b_corporate`, `direct_consumer`), order history, and LTV metrics.
7. **Distributors** — Regional partner directory, targets, YTD performance, and CRUD management.
8. **Sales Analytics** & **Product Performance** — Date-range filtering, repeat purchase rate, AOV, category & SKU velocity breakdowns.
9. **Reports** — Authenticated downloadable CSV exports.
10. **Customer Feedback**, **Cloud/System Health** (real DB ping latency & Node heap metrics), and **Settings** (persisted brand, currency, GST rate, and threshold settings).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, React Router v6, Recharts, Lucide React |
| **Backend** | Node.js, Express 4, TypeScript (`tsc`), Multer (multipart image uploads), CORS, dotenv |
| **Database & Cloud** | Supabase PostgreSQL (RLS, stored procedure `place_order_safely`), Supabase Auth, Supabase Storage, Supabase Realtime |
| **Deployment Ready** | Vercel (`client/vercel.json`) & Render (`server/render.yaml`) |

---

## Database Schema

Migrations live in `supabase/migrations/`:
- [`01_init.sql`](supabase/migrations/01_init.sql) — Relational schema, constraints, indexes, RLS policies, cancellation request fields, and `place_order_safely()` atomic checkout RPC.
- [`02_seed.sql`](supabase/migrations/02_seed.sql) — Initial categories, 6 PULZON flagship SKUs, warehouse inventory, regional distributors, and sample institutional/consumer accounts.

Core tables: `profiles`, `product_categories`, `products`, `product_images`, `inventory`, `inventory_transactions`, `customers`, `distributors`, `orders`, `order_items`, `payments`, `product_reviews`, `wishlists`, `audit_logs`, and `platform_settings`.

---

## Project Structure

```text
pulzon-energy-platform/
├── client/                         # React + Vite + TypeScript frontend
│   ├── public/images/products/     # 24 studio .jpg assets (6 flavours × 4 angles)
│   ├── src/
│   │   ├── components/             # Navbar, Footer, CartDrawer
│   │   ├── context/                # AuthContext (Supabase JWT), CartContext
│   │   ├── pages/admin/            # 13 Admin BI modules
│   │   ├── pages/customer/         # Storefront, Catalogue, PDP, Checkout, Portal
│   │   └── services/api.ts         # Typed REST client
│   ├── .env.example
│   └── vercel.json
├── server/                         # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── db.ts                   # Supabase & local fallback data access layer
│   │   └── index.ts                # Express server, RBAC, Multer upload routes
│   ├── test-flows.js               # End-to-end API & RBAC test suite
│   ├── .env.example
│   └── render.yaml
├── supabase/migrations/            # PostgreSQL schema & seed migrations
├── .gitignore
└── README.md
```

---

## Local Setup & Execution

### Prerequisites
- Node.js **v18+** and `npm`
- A Supabase project (optional for offline local fallback evaluation; required for live cloud persistence & Supabase Auth)

### 1. Configure Environment Variables

Create `server/.env` from [`server/.env.example`](server/.env.example):
```env
PORT=5000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-public-key
```

Create `client/.env` from [`client/.env.example`](client/.env.example):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

> **Security note:** Never commit `.env` files or expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.

### 2. Initialize Supabase Database (Cloud Mode)
Run [`supabase/migrations/01_init.sql`](supabase/migrations/01_init.sql) followed by [`supabase/migrations/02_seed.sql`](supabase/migrations/02_seed.sql) in the Supabase SQL Editor.

### 3. Run the Backend API
```bash
cd server
npm install
npm run build
npm run start
# API available at http://localhost:5000
# Health check:  http://localhost:5000/api/health
```

### 4. Run the Frontend Client
```bash
cd client
npm install
npm run dev
# Storefront:       http://localhost:5173/
# Admin Dashboard:  http://localhost:5173/admin
```

---

## Testing & Verification

With the backend server running on `http://localhost:5000`, run the automated API & RBAC suite:

```bash
cd server
node test-flows.js
```

Covers:
1. Live Cloud & Database Health Telemetry (`/api/health`)
2. RBAC Enforcement (`401` unauthenticated, `403` customer writes to admin routes)
3. Dynamic Catalogue Retrieval (`/api/products?status=active`)
4. Admin Product Creation (`POST /api/products`)
5. Admin Product Edit Sync (`PUT /api/products/:id`)
6. Order Checkout & Safe Stock Deduction (`POST /api/orders`)
7. Overselling Prevention & Negative Stock Rejection
8. Product Deactivation Preserving Historical Orders
9. Live Analytics & Authenticated CSV Report Export
10. Platform Settings & Product Reviews Persistence

---

## Deployment

- **Backend (Render):** Use [`server/render.yaml`](server/render.yaml) (`Root Directory: server`, `Build Command: npm install && npm run build`, `Start Command: npm run start`, health check `/api/health`) and set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ALLOWED_ORIGINS`.
- **Frontend (Vercel):** Use [`client/vercel.json`](client/vercel.json) (`Root Directory: client`, Framework `Vite`, `Build Command: npm run build`, `Output Directory: dist`) and set `VITE_API_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.

---

<div align="center">
  <sub>Built as a commercial-grade university business &amp; full-stack engineering showcase for <strong>PULZON™ Energy Drinks</strong>.</sub>
</div>
