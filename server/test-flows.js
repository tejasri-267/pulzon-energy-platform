// Systematic automated test suite for PULZON Platform (with Supabase Auth RBAC verification)
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const API_BASE = 'http://localhost:5000/api';

async function getTokens() {
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon) {
    return { adminToken: 'local-admin-token', customerToken: 'local-customer-token' };
  }
  const sb = createClient(url, anon, { auth: { persistSession: false } });
  const adminRes = await sb.auth.signInWithPassword({ email: 'admin@pulzon.in', password: 'PulzonAdmin#2026' });
  if (adminRes.error) throw new Error('Admin auth failed: ' + adminRes.error.message);
  const custRes = await sb.auth.signInWithPassword({ email: 'aryan.patel@pulzonfan.com', password: 'PulzonUser#2026' });
  if (custRes.error) throw new Error('Customer auth failed: ' + custRes.error.message);
  return {
    adminToken: adminRes.data.session.access_token,
    customerToken: custRes.data.session.access_token
  };
}

async function runTests() {
  console.log('====================================================');
  console.log('   PULZON AUTOMATED VERIFICATION & TEST SUITE       ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;
  const { adminToken, customerToken } = await getTokens();

  async function test(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`[FAIL] ${name} ->`, e.message);
      failed++;
    }
  }

  // 1. Health check test
  await test('Cloud & Database Health Telemetry Check', async () => {
    const res = await fetch(`${API_BASE}/health`);
    const data = await res.json();
    if (data.status !== 'online') throw new Error('Server not online');
    if (typeof data.database.latency_ms !== 'number') throw new Error('No latency measure');
    if (!data.system.memory_heap_mb) throw new Error('No heap telemetry');
  });

  // 2. RBAC Security Check (Unauthenticated = 401, Customer = 403)
  await test('RBAC Protection: Reject Unauthenticated & Customer Admin Writes', async () => {
    const unauthRes = await fetch(`${API_BASE}/analytics/overview`);
    if (unauthRes.status !== 401) throw new Error(`Expected 401 unauthenticated, got ${unauthRes.status}`);

    const custRes = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`
      },
      body: JSON.stringify({ name: 'Unauthorized Hack', price: 1 })
    });
    if (custRes.status !== 403) throw new Error(`Expected 403 forbidden for customer role, got ${custRes.status}`);
  });

  // 3. Fetch catalogue test
  await test('Dynamic Catalogue Retrieval', async () => {
    const res = await fetch(`${API_BASE}/products?status=active`);
    const data = await res.json();
    if (!data.success || data.products.length < 6) throw new Error('Products missing');
  });

  // 4. Add unlimited new product test (CRUD with Admin JWT)
  let createdProductId = '';
  const uniqueSku = `PLZ-TST-${Date.now().toString().slice(-4)}`;
  await test('Admin Add New Product (Authorized JWT)', async () => {
    const newProd = {
      name: `PULZON Midnight Surge ${uniqueSku}`,
      sku: uniqueSku,
      flavour: 'Midnight Blackberry',
      category: 'Core Performance',
      price: 185,
      discount_percent: 10,
      compare_price: 205,
      stock_quantity: 12000,
      description: 'Velvety blackberry extract with 160mg clean green caffeine.',
      short_description: 'Midnight blackberry surge with clean endurance.',
      ingredients: 'Spring water, wild blackberry distillate, green coffee caffeine.',
      caffeine_content: '160mg',
      image_url: '/images/products/berry-blast/can.jpg'
    };

    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify(newProd)
    });
    const data = await res.json();
    if (!data.success || !data.product.id) throw new Error(data.message || 'Failed to create product');
    createdProductId = data.product.id;

    const catRes = await fetch(`${API_BASE}/products?status=active`);
    const catData = await catRes.json();
    if (!catData.products.find(p => p.id === createdProductId)) {
      throw new Error('New product not synchronized in customer catalogue');
    }
  });

  // 5. Edit product test
  await test('Admin Edit Product (Update Price & Discount)', async () => {
    const res = await fetch(`${API_BASE}/products/${createdProductId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ price: 195, discount_percent: 15 })
    });
    const data = await res.json();
    if (!data.success || data.product.price !== 195) throw new Error('Product price not updated');
  });

  // 6. Safe Order Placement & Inventory Deduction Test
  await test('Buy Now / Order Checkout with Safe Stock Deduction', async () => {
    const invRes1 = await fetch(`${API_BASE}/inventory`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const invData1 = await invRes1.json();
    const targetInv = invData1.inventory.find(i => i.product_id === createdProductId);
    const initialStock = targetInv.current_stock;

    const orderPayload = {
      customer_name: 'Test Athlete Verification',
      customer_email: 'athlete.test@pulzon.com',
      shipping_address: 'Olympic Training Center, Bay 4',
      city: 'Mumbai',
      state: 'Maharashtra',
      postal_code: '400001',
      phone: '+91 98000 12345',
      payment_method: 'Verified Test Gateway',
      items: [{ product_id: createdProductId, quantity: 10 }]
    };

    const orderRes = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });
    const orderData = await orderRes.json();
    if (!orderData.success || !orderData.order.order_number) throw new Error(orderData.message || 'Order creation failed');

    const invRes2 = await fetch(`${API_BASE}/inventory`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const invData2 = await invRes2.json();
    const afterInv = invData2.inventory.find(i => i.product_id === createdProductId);
    if (afterInv.current_stock !== initialStock - 10) {
      throw new Error(`Stock deduction mismatch. Expected ${initialStock - 10}, got ${afterInv.current_stock}`);
    }
  });

  // 7. Insufficient Stock Prevention Test
  await test('Prevent Overselling & Negative Stock Validation', async () => {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Over-buyer',
        customer_email: 'buyer@test.com',
        shipping_address: 'Nowhere',
        city: 'Delhi',
        state: 'Delhi',
        postal_code: '110001',
        phone: '+91 99999 99999',
        payment_method: 'Verified Test Gateway',
        items: [{ product_id: createdProductId, quantity: 9999999 }]
      })
    });
    if (res.status !== 400) throw new Error(`Expected HTTP 400 rejection, received status ${res.status}`);
  });

  // 8. Product Deactivation Test
  await test('Product Deactivation Preserving Historical Orders', async () => {
    const res = await fetch(`${API_BASE}/products/${createdProductId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const data = await res.json();
    if (!data.success) throw new Error('Deactivation failed');

    const ordersRes = await fetch(`${API_BASE}/orders`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const ordersData = await ordersRes.json();
    const orderWithDeactivated = ordersData.orders.find(o =>
      o.items.some(i => i.product_id === createdProductId)
    );
    if (!orderWithDeactivated) throw new Error('Historical order missing');
  });

  // 9. Business Intelligence, Profitability, Date Filter & CSV Report Export
  await test('Live Analytics, Profitability & Authenticated CSV Export', async () => {
    const res = await fetch(`${API_BASE}/analytics/overview`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const data = await res.json();
    if (!data.success) throw new Error('Failed to fetch analytics');
    if (!data.analytics.profitability?.length) throw new Error('Live profitability missing');
    if (typeof data.analytics.kpi.inventoryValue !== 'number') throw new Error('Inventory value missing');

    const csvRes = await fetch(`${API_BASE}/analytics/export`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const csv = await csvRes.text();
    if (!csv.includes('PULZON ENERGY DRINKS') || !csv.includes('PRODUCT PROFITABILITY')) {
      throw new Error('CSV contents incomplete');
    }
  });

  // 10. Settings & Reviews Persistence
  await test('Platform Settings & Customer Reviews Persistence', async () => {
    const setRes = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ low_stock_threshold: 5000 })
    });
    const setData = await setRes.json();
    if (!setData.success || setData.settings.low_stock_threshold !== 5000) throw new Error('Settings update failed');

    const revRes = await fetch(`${API_BASE}/reviews`);
    const revData = await revRes.json();
    if (!revData.success || revData.reviews.length < 4) throw new Error('Seeded product reviews missing');
  });

  console.log('\n====================================================');
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('====================================================\n');
  if (failed > 0) process.exit(1);
}

runTests();
