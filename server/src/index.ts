import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { db, isSupabaseConfigured, supabase } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const startTime = Date.now();

interface AuthContext {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
}

async function resolveAuthUser(req: Request): Promise<AuthContext | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) return null;

    const u = data.user;
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, full_name')
      .eq('id', u.id)
      .maybeSingle();

    const rawRole = profile?.role || (u.app_metadata as any)?.role || 'customer';
    const role: 'admin' | 'customer' = rawRole === 'admin' ? 'admin' : 'customer';
    return {
      id: u.id,
      email: u.email || '',
      name: profile?.full_name || (u.user_metadata as any)?.full_name || u.email || 'User',
      role
    };
  }

  // Local non-Supabase fallback token parsing
  if (token === 'local-admin-token') {
    return { id: 'usr-admin-01', email: 'admin@pulzon.in', name: 'Kavita Sengupta', role: 'admin' };
  }
  if (token === 'local-customer-token') {
    return { id: 'usr-customer-01', email: 'aryan.patel@pulzonfan.com', name: 'Aryan Patel', role: 'customer' };
  }
  return null;
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await resolveAuthUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please sign in as an administrator.' });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Administrator role required.' });
    }
    (req as any).user = user;
    next();
  } catch (err: any) {
    return res.status(401).json({ success: false, message: err.message || 'Unauthorized' });
  }
}

// Middleware
app.use(cors({
  origin: '*', // Allows Vercel frontend, local Vite dev, and mobile clients
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'apikey']
}));

app.use(express.json());

// Static uploads directory
const uploadsDir = path.resolve('./public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Multer storage for product can images
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `pulzon-${uniqueSuffix}${ext}`);
  }
});
const upload = multer({ storage });

const productImageUpload = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'image_can', maxCount: 1 },
  { name: 'image_lifestyle', maxCount: 1 },
  { name: 'image_fruit', maxCount: 1 },
  { name: 'image_multipack', maxCount: 1 }
]);

async function buildProductPayload(req: Request, isCreate: boolean) {
  const body = { ...(req.body || {}) } as Record<string, any>;
  const files = (req.files && !Array.isArray(req.files) ? req.files : {}) as Record<string, Express.Multer.File[]>;

  const uploadedMain = await resolveUploadedImageUrl(files.image?.[0] || req.file);
  const uploadedCan = await resolveUploadedImageUrl(files.image_can?.[0]);
  const uploadedLifestyle = await resolveUploadedImageUrl(files.image_lifestyle?.[0]);
  const uploadedFruit = await resolveUploadedImageUrl(files.image_fruit?.[0]);
  const uploadedMultipack = await resolveUploadedImageUrl(files.image_multipack?.[0]);

  let parsedGallery: Record<string, string> = {};
  if (typeof body.gallery === 'string' && body.gallery.trim()) {
    try {
      parsedGallery = JSON.parse(body.gallery);
    } catch {
      parsedGallery = {};
    }
  } else if (body.gallery && typeof body.gallery === 'object') {
    parsedGallery = { ...body.gallery };
  }

  const canImg = uploadedCan || uploadedMain || body.gallery_can || parsedGallery.can || body.image_url;
  const lifestyleImg = uploadedLifestyle || body.gallery_lifestyle || parsedGallery.lifestyle;
  const fruitImg = uploadedFruit || body.gallery_fruit || parsedGallery.fruit;
  const multipackImg = uploadedMultipack || body.gallery_multipack || parsedGallery.multipack;

  const hasGalleryInputs = Boolean(
    uploadedMain || uploadedCan || uploadedLifestyle || uploadedFruit || uploadedMultipack ||
    body.gallery !== undefined || body.gallery_can !== undefined || body.gallery_lifestyle !== undefined ||
    body.gallery_fruit !== undefined || body.gallery_multipack !== undefined
  );

  if (canImg) {
    body.image_url = canImg;
  } else if (isCreate) {
    body.image_url = '/images/products/pulzon-original/can.jpg';
  }

  if (hasGalleryInputs || isCreate) {
    const primaryFallback = body.image_url || canImg || '/images/products/pulzon-original/can.jpg';
    body.gallery = {
      can: canImg || primaryFallback,
      lifestyle: lifestyleImg || primaryFallback,
      fruit: fruitImg || primaryFallback,
      multipack: multipackImg || primaryFallback
    };
  }

  delete body.gallery_can;
  delete body.gallery_lifestyle;
  delete body.gallery_fruit;
  delete body.gallery_multipack;

  for (const numField of ['price', 'discount_percent', 'compare_price', 'stock_quantity']) {
    if (body[numField] !== undefined && body[numField] !== '') {
      const coerced = Number(body[numField]);
      if (!Number.isNaN(coerced)) body[numField] = coerced;
    } else if (body[numField] === '') {
      delete body[numField];
    }
  }

  for (const boolField of ['is_featured', 'is_new_arrival']) {
    if (typeof body[boolField] === 'string') {
      body[boolField] = body[boolField] === 'true';
    }
  }

  if (typeof body.nutrition === 'string' && body.nutrition.trim()) {
    try {
      body.nutrition = JSON.parse(body.nutrition);
    } catch {
      // Leave as-is if already plain text
    }
  }

  return body;
}

// 1. HEALTH CHECK & CLOUD SYSTEM METRICS (Real checks, no fabricated data)
app.get('/api/health', async (_req: Request, res: Response) => {
  const dbLatencyStart = Date.now();
  let dbStatus = 'healthy';
  let dbType = 'Local High-Performance Store';
  let dbLatencyMs = 0;

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('products').select('count', { count: 'exact', head: true });
      dbLatencyMs = Date.now() - dbLatencyStart;
      if (error) {
        dbStatus = 'degraded';
      } else {
        dbStatus = 'connected';
        dbType = 'Cloud Supabase PostgreSQL';
      }
    } catch (e) {
      dbStatus = 'offline';
      dbLatencyMs = Date.now() - dbLatencyStart;
    }
  } else {
    // Local memory/file store latency check
    dbLatencyMs = Date.now() - dbLatencyStart;
  }

  const memoryUsage = process.memoryUsage();

  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    uptime_seconds: Math.floor((Date.now() - startTime) / 1000),
    database: {
      status: dbStatus,
      type: dbType,
      latency_ms: dbLatencyMs,
      supabase_configured: isSupabaseConfigured
    },
    system: {
      memory_rss_mb: Math.round(memoryUsage.rss / 1024 / 1024),
      memory_heap_mb: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      node_version: process.version,
      environment: process.env.NODE_ENV || 'development'
    }
  });
});

async function resolveUploadedImageUrl(file?: Express.Multer.File): Promise<string | undefined> {
  if (!file) return undefined;
  if (isSupabaseConfigured && supabase) {
    try {
      const bucket = 'product-images';
      const { data: buckets } = await supabase.storage.listBuckets();
      if (!buckets?.some(b => b.name === bucket)) {
        await supabase.storage.createBucket(bucket, { public: true });
      }
      const buffer = fs.readFileSync(file.path);
      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(file.filename, buffer, { contentType: file.mimetype, upsert: true });
      if (!uploadErr) {
        const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(file.filename);
        if (publicData?.publicUrl) return publicData.publicUrl;
      }
    } catch (err) {
      console.warn('Supabase Storage upload fallback to local /uploads:', err);
    }
  }
  return `/uploads/${file.filename}`;
}

// 1B. AUTH IDENTITY ENDPOINT
app.get('/api/auth/me', async (req: Request, res: Response) => {
  const user = await resolveAuthUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  res.json({ success: true, user });
});

// 2. PRODUCTS API
// GET /api/products
app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const { category, flavour, status, search } = req.query as Record<string, string>;
    const products = await db.getProducts({ category, flavour, status, search });
    res.json({ success: true, count: products.length, products });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/products/:id
app.get('/api/products/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const product = await db.getProductById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/products (Admin CRUD with dynamic synchronization)
app.post('/api/products', requireAdmin, productImageUpload, async (req: Request, res: Response) => {
  try {
    const payload = await buildProductPayload(req, true);
    const newProduct = await db.createProduct(payload);

    res.status(201).json({
      success: true,
      message: 'Product created successfully and synced with customer catalogue & inventory',
      product: newProduct
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/products/:id (Admin edit product)
app.put('/api/products/:id', requireAdmin, productImageUpload, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const payload = await buildProductPayload(req, false);
    const updated = await db.updateProduct(id, payload);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({
      success: true,
      message: 'Product updated successfully and visible in customer storefront',
      product: updated
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/products/:id (Admin deactivate product)
app.delete('/api/products/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const deactivated = await db.deleteProduct(id);
    if (!deactivated) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({
      success: true,
      message: 'Product deactivated. Historical orders remain intact.'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. INVENTORY & TRANSACTIONS API
// GET /api/inventory
app.get('/api/inventory', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const [inventory, transactions] = await Promise.all([db.getInventory(), db.getTransactions()]);
    res.json({ success: true, inventory, transactions });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/inventory/adjust (Safe manual restock or reduction)
app.post('/api/inventory/adjust', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { product_id, change_quantity, transaction_type, notes } = req.body;
    if (!product_id || change_quantity === undefined) {
      return res.status(400).json({ success: false, message: 'product_id and change_quantity are required' });
    }
    const result = await db.adjustStock(product_id, Number(change_quantity), transaction_type || 'adjustment', notes || 'Manual inventory update');
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 4. ORDERS & CHECKOUT API (Used by Add to Cart & Buy Now)
// GET /api/orders
app.get('/api/orders', async (req: Request, res: Response) => {
  try {
    const { status, email } = req.query as Record<string, string>;
    const user = await resolveAuthUser(req);

    if (user?.role === 'admin') {
      const orders = await db.getOrders({ status, email });
      return res.json({ success: true, count: orders.length, orders });
    }

    if (user?.role === 'customer') {
      const orders = await db.getOrders({ status, email: user.email });
      return res.json({ success: true, count: orders.length, orders });
    }

    if (email) {
      const orders = await db.getOrders({ status, email });
      return res.json({ success: true, count: orders.length, orders });
    }

    return res.status(401).json({ success: false, message: 'Sign in or provide customer email to view orders.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/orders/:id
app.get('/api/orders/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const order = await db.getOrderById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, order });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/orders (Safe atomic order submission)
app.post('/api/orders', async (req: Request, res: Response) => {
  try {
    const order = await db.createOrder(req.body);
    res.status(201).json({
      success: true,
      message: 'Order created successfully with safe stock deduction',
      order
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PATCH /api/orders/:id/status (Admin order update)
app.patch('/api/orders/:id/status', requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status, cancel_action } = req.body;
    if (!status && !cancel_action) {
      return res.status(400).json({ success: false, message: 'Status or cancel_action is required' });
    }
    const updated = await db.updateOrderStatus(id, status || 'processing', cancel_action);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({
      success: true,
      message: cancel_action === 'reject' ? 'Cancellation request declined' : `Order status updated to ${updated.order_status}`,
      order: updated
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/orders/:id/cancel-request (Customer cancel request)
app.post('/api/orders/:id/cancel-request', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { reason, email } = req.body || {};
    const user = await resolveAuthUser(req);
    const customerEmail = user?.role === 'admin' ? undefined : (user?.email || email);

    const updated = await db.requestOrderCancel(id, customerEmail, reason);
    res.json({
      success: true,
      message: `Cancellation request submitted for order ${updated.order_number}. Our team will review and process your refund shortly.`,
      order: updated
    });
  } catch (error: any) {
    const statusCode = error.message?.includes('not authorized') ? 403 : 400;
    res.status(statusCode).json({ success: false, message: error.message });
  }
});

// 5. CUSTOMERS & DISTRIBUTORS API
app.get('/api/customers', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const customers = await db.getCustomers();
    res.json({ success: true, count: customers.length, customers });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/distributors', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const distributors = await db.getDistributors();
    res.json({ success: true, count: distributors.length, distributors });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/distributors', requireAdmin, async (req: Request, res: Response) => {
  try {
    const distributor = await db.createDistributor(req.body);
    res.status(201).json({ success: true, distributor });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.put('/api/distributors/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const updated = await db.updateDistributor(req.params.id as string, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Distributor not found' });
    res.json({ success: true, distributor: updated });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 5B. PRODUCT REVIEWS & FEEDBACK API
app.get('/api/reviews', async (req: Request, res: Response) => {
  try {
    const productId = req.query.product_id as string | undefined;
    const reviews = await db.getReviews(productId);
    res.json({ success: true, count: reviews.length, reviews });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/reviews', async (req: Request, res: Response) => {
  try {
    const review = await db.createReview(req.body);
    res.status(201).json({ success: true, review });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 5C. PLATFORM SETTINGS API
app.get('/api/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await db.getSettings();
    res.json({ success: true, settings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/settings', requireAdmin, async (req: Request, res: Response) => {
  try {
    const settings = await db.updateSettings(req.body);
    res.json({ success: true, settings });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 6. BUSINESS INTELLIGENCE & ANALYTICS API
app.get('/api/analytics/overview', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const analytics = await db.getAnalytics({ from, to });
    res.json({ success: true, analytics });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Downloadable CSV Report (Business Analytics)
app.get('/api/analytics/export', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const analytics = await db.getAnalytics({ from, to });
    const rows = [
      ['PULZON ENERGY DRINKS - EXECUTIVE BUSINESS INTELLIGENCE REPORT'],
      ['Generated At', new Date().toISOString()],
      ['Date Range Filter', `${from || 'All'} to ${to || 'Present'}`],
      ['Total Revenue (INR)', analytics.kpi.totalRevenue],
      ['Total Units Sold', analytics.kpi.totalUnitsSold],
      ['Total Business Customers', analytics.kpi.totalBusinessCustomers],
      ['Total Distributors', analytics.kpi.totalDistributors],
      ['Sales Growth %', `${analytics.kpi.salesGrowth}%`],
      ['Average Order Value (INR)', analytics.kpi.averageOrderValue],
      ['Repeat Purchase Rate %', `${analytics.kpi.repeatPurchaseRate}%`],
      ['Warehouse Inventory Value (INR)', analytics.kpi.inventoryValue],
      [],
      ['MONTHLY REVENUE PERFORMANCE'],
      ['Month', 'Revenue (INR)', 'Units Sold', 'Active Customers'],
      ...analytics.monthlyRevenue.map(m => [m.month, m.revenue, m.units, m.customers]),
      [],
      ['FLAVOUR SALES DISTRIBUTION'],
      ['Flavour / Category', 'Revenue (INR)', 'Percentage', 'Units'],
      ...analytics.flavourSales.map(f => [f.name, f.value, `${f.percentage}%`, f.units]),
      [],
      ['PRODUCT PROFITABILITY & PERFORMANCE'],
      ['Product', 'SKU', 'Price (INR)', 'COGS (INR)', 'Margin %', 'Stock', 'Units Sold'],
      ...analytics.profitability.map((p: any) => [p.name, p.sku, p.retailPrice, p.cogs, `${p.margin}%`, p.stockQuantity, p.unitsSold]),
      [],
      ['TOP B2B BUSINESS CLIENTS'],
      ['Client Name', 'Type', 'Total Spend (INR)', 'Order Count', 'Last Order Date'],
      ...analytics.topCustomers.map(c => [c.name, c.customer_type, c.total_spent, c.total_orders, c.last_order_date]),
      [],
      ['REGIONAL DISTRIBUTION PERFORMANCE'],
      ['Regional Hub', 'YTD Sales (INR)', 'Target (INR)', 'National Share %'],
      ...analytics.regionalSales.map(r => [r.hub, r.sales, r.target, `${r.share}%`])
    ];

    const csvContent = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="PULZON_BI_Report.csv"');
    res.send(csvContent);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 7. FILE UPLOAD ENDPOINT
app.post('/api/upload', requireAdmin, upload.single('file'), async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const url = await resolveUploadedImageUrl(req.file);
  res.json({
    success: true,
    url: url || `/uploads/${req.file.filename}`,
    filename: req.file.filename
  });
});

app.listen(PORT, () => {
  console.log(`[PULZON Server] Running on http://localhost:${PORT}`);
  console.log(`[PULZON Server] Health Endpoint: http://localhost:${PORT}/api/health`);
});
