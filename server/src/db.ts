import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_KEY &&
  SUPABASE_URL.startsWith('http') &&
  !SUPABASE_KEY.includes('your-supabase')
);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false }
    })
  : null;

console.log(`[Database] Supabase Status: ${isSupabaseConfigured ? 'CONNECTED to Cloud Supabase' : 'LOCAL ENGINE ACTIVATED (Out-of-box development)'}`);

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  flavour: string;
  category: string;
  description: string;
  short_description: string;
  price: number;
  discount_percent: number;
  compare_price: number;
  stock_quantity: number;
  status: 'active' | 'inactive' | 'draft';
  ingredients: string;
  nutritional_info: Record<string, any>;
  caffeine_content: string;
  volume_ml: number;
  pack_size: string;
  rating: number;
  review_count: number;
  is_featured: boolean;
  is_new: boolean;
  image_url: string;
  gallery: {
    can: string;
    lifestyle: string;
    fruit: string;
    multipack: string;
  };
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  flavour: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  image_url: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id?: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  city: string;
  state: string;
  postal_code: string;
  phone: string;
  payment_method: string;
  payment_status: 'paid' | 'pending' | 'failed' | 'refunded';
  order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  tax_amount: number;
  total_amount: number;
  tracking_number: string;
  notes?: string;
  cancel_status?: 'none' | 'requested' | 'approved' | 'rejected';
  cancel_reason?: string;
  cancel_requested_at?: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface InventoryRecord {
  id: string;
  product_id: string;
  product_name: string;
  sku: string;
  current_stock: number;
  low_stock_threshold: number;
  reserved_stock: number;
  warehouse_location: string;
  status: 'In Stock' | 'Low Stock' | 'Critical' | 'Out of Stock';
  last_restocked_at: string;
}

export interface InventoryTransaction {
  id: string;
  product_id: string;
  product_name: string;
  change_quantity: number;
  transaction_type: 'purchase' | 'restock' | 'adjustment' | 'return';
  reference_id: string;
  notes: string;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  customer_type: 'direct_consumer' | 'b2b_gym' | 'b2b_college' | 'b2b_corporate' | 'b2b_sports_club';
  total_spent: number;
  total_orders: number;
  last_order_date: string;
  created_at: string;
}

export interface Distributor {
  id: string;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  regional_hub: string;
  territory: string;
  active_status: boolean;
  supplied_products: string[];
  monthly_target: number;
  ytd_sales: number;
  commission_rate: number;
  created_at: string;
}

export interface ProductReview {
  id: string;
  product_id: string;
  product_name?: string;
  flavour?: string;
  customer_name: string;
  rating: number;
  review_title: string;
  review_text: string;
  verified_purchase: boolean;
  created_at: string;
}

export interface PlatformSettings {
  id: string;
  brand_name: string;
  brand_slogan: string;
  currency: string;
  gst_rate: number;
  low_stock_threshold: number;
  updated_at: string;
}

// In-Memory store backed by JSON persistence for instant local state preservation
const DATA_FILE = path.resolve('./data-store.json');

interface DatabaseStore {
  products: Product[];
  orders: Order[];
  inventory: InventoryRecord[];
  transactions: InventoryTransaction[];
  customers: Customer[];
  distributors: Distributor[];
  reviews?: ProductReview[];
  settings?: PlatformSettings;
}

function initializeStore(): DatabaseStore {
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (e) {
      console.warn('Could not read store file, reinitializing...');
    }
  }

  const initialProducts: Product[] = [
    {
      id: 'p1000000-0000-0000-0000-000000000001',
      sku: 'PLZ-BER-001',
      name: 'PULZON Berry Blast',
      slug: 'pulzon-berry-blast',
      flavour: 'Berry Blast',
      category: 'Core Performance',
      description: 'An ethereal blend of wild mountain blueberries, crushed acai and electric blue raspberries. Infused with 160mg of clean organic green coffee bean caffeine, potassium electrolytes, and B-vitamin complex. Finished in a matte-satin aluminium slim can.',
      short_description: 'Wild mountain blueberries & electric raspberries with zero crash.',
      price: 180.00,
      discount_percent: 10.00,
      compare_price: 200.00,
      stock_quantity: 42500,
      status: 'active',
      ingredients: 'Carbonated Mountain Spring Water, Organic Blue Raspberry Essence, Acai Berry Extract, Natural Caffeine (Green Coffee Bean), B-Complex (B3, B5, B6, B12), L-Theanine, Himalayan Pink Rock Salt, Citric Acid, Stevia Leaf Extract.',
      nutritional_info: { calories: 5, total_carbs: "1g", sugars: "0g", sodium: "45mg", potassium: "120mg", caffeine: "160mg", vitamin_b12: "100% DV" },
      caffeine_content: '160mg',
      volume_ml: 330,
      pack_size: 'Pack of 12 (330ml)',
      rating: 4.9,
      review_count: 342,
      is_featured: true,
      is_new: false,
      image_url: '/images/products/berry-blast/can.jpg',
      gallery: {
        can: '/images/products/berry-blast/can.jpg',
        lifestyle: '/images/products/berry-blast/lifestyle.jpg',
        fruit: '/images/products/berry-blast/fruit.jpg',
        multipack: '/images/products/berry-blast/multipack.jpg'
      },
      created_at: '2026-03-01T10:00:00Z',
      updated_at: new Date().toISOString()
    },
    {
      id: 'p1000000-0000-0000-0000-000000000002',
      sku: 'PLZ-TRP-002',
      name: 'PULZON Tropical Thunder',
      slug: 'pulzon-tropical-thunder',
      flavour: 'Tropical Thunder',
      category: 'Core Performance',
      description: 'Sun-drenched Alphonso mango, velvety peach-orange, and golden passionfruit nectar. Formulated with fast-absorbing sodium and magnesium electrolytes to sustain your peak physical and cognitive throughput without jitters.',
      short_description: 'Alphonso mango & velvety peach nectar with fast-acting electrolytes.',
      price: 180.00,
      discount_percent: 15.00,
      compare_price: 210.00,
      stock_quantity: 38200,
      status: 'active',
      ingredients: 'Sparkling Purified Water, Alphonso Mango Pulp (Natural Extract), Ripe Peach Nectar, Natural Caffeine, Magnesium Citrate, Vitamin C (Ascorbic Acid), Taurine, Beta-Carotene (for natural colour), Monk Fruit.',
      nutritional_info: { calories: 10, total_carbs: "2g", sugars: "0g", sodium: "35mg", magnesium: "80mg", caffeine: "160mg", vitamin_c: "150% DV" },
      caffeine_content: '160mg',
      volume_ml: 330,
      pack_size: 'Pack of 12 (330ml)',
      rating: 4.8,
      review_count: 289,
      is_featured: true,
      is_new: true,
      image_url: '/images/products/tropical-thunder/can.jpg',
      gallery: {
        can: '/images/products/tropical-thunder/can.jpg',
        lifestyle: '/images/products/tropical-thunder/lifestyle.jpg',
        fruit: '/images/products/tropical-thunder/fruit.jpg',
        multipack: '/images/products/tropical-thunder/multipack.jpg'
      },
      created_at: '2026-03-05T10:00:00Z',
      updated_at: new Date().toISOString()
    },
    {
      id: 'p1000000-0000-0000-0000-000000000003',
      sku: 'PLZ-WML-003',
      name: 'PULZON Watermelon Rush',
      slug: 'pulzon-watermelon-rush',
      flavour: 'Watermelon Rush',
      category: 'Botanical Wellness',
      description: 'Crisp summer watermelon paired with crushed sage leaves and refreshing cool mint. Engineered for ultra-clean daily hydration, mental clarity and sustained drive.',
      short_description: 'Crisp summer watermelon with crushed sage and cooling mint.',
      price: 185.00,
      discount_percent: 5.00,
      compare_price: 195.00,
      stock_quantity: 31200,
      status: 'active',
      ingredients: 'Carbonated Artesian Water, Cold-Pressed Watermelon Distillate, Fresh Sage Extract, Peppermint Oil, Natural Caffeine, L-Citrulline, Potassium Citrate, Organic Cane Invert, Citric Acid.',
      nutritional_info: { calories: 8, total_carbs: "1.5g", sugars: "0g", sodium: "40mg", potassium: "150mg", caffeine: "160mg", l_citrulline: "500mg" },
      caffeine_content: '160mg',
      volume_ml: 330,
      pack_size: 'Pack of 12 (330ml)',
      rating: 4.9,
      review_count: 195,
      is_featured: true,
      is_new: false,
      image_url: '/images/products/watermelon-rush/can.jpg',
      gallery: {
        can: '/images/products/watermelon-rush/can.jpg',
        lifestyle: '/images/products/watermelon-rush/lifestyle.jpg',
        fruit: '/images/products/watermelon-rush/fruit.jpg',
        multipack: '/images/products/watermelon-rush/multipack.jpg'
      },
      created_at: '2026-03-10T10:00:00Z',
      updated_at: new Date().toISOString()
    },
    {
      id: 'p1000000-0000-0000-0000-000000000004',
      sku: 'PLZ-GVA-004',
      name: 'PULZON Guava Storm',
      slug: 'pulzon-guava-storm',
      flavour: 'Guava Storm',
      category: 'Botanical Wellness',
      description: 'Exotic pink Allahabad guava, tart botanical forest green gooseberry, and adaptogenic Ashwagandha root. Delivers laser focus and smooth, tranquil endurance under intense pressure.',
      short_description: 'Exotic pink guava and forest botanicals with adaptogenic Ashwagandha.',
      price: 190.00,
      discount_percent: 0.00,
      compare_price: 190.00,
      stock_quantity: 24800,
      status: 'active',
      ingredients: 'Filtered Artesian Water, Pink Guava Puree Essence, Indian Gooseberry (Amla) Extract, KSM-66 Ashwagandha, Natural Green Tea Caffeine, Zinc Gluconate, Niacinamide, Stevia.',
      nutritional_info: { calories: 12, total_carbs: "2g", sugars: "0g", zinc: "5mg", ashwagandha: "300mg", caffeine: "140mg", vitamin_b3: "100% DV" },
      caffeine_content: '140mg',
      volume_ml: 330,
      pack_size: 'Pack of 12 (330ml)',
      rating: 4.7,
      review_count: 164,
      is_featured: false,
      is_new: true,
      image_url: '/images/products/guava-storm/can.jpg',
      gallery: {
        can: '/images/products/guava-storm/can.jpg',
        lifestyle: '/images/products/guava-storm/lifestyle.jpg',
        fruit: '/images/products/guava-storm/fruit.jpg',
        multipack: '/images/products/guava-storm/multipack.jpg'
      },
      created_at: '2026-03-15T10:00:00Z',
      updated_at: new Date().toISOString()
    },
    {
      id: 'p1000000-0000-0000-0000-000000000005',
      sku: 'PLZ-CTR-005',
      name: 'PULZON Citrus Voltage',
      slug: 'pulzon-citrus-voltage',
      flavour: 'Citrus Voltage',
      category: 'Core Performance',
      description: 'Zesty Italian bergamot, Meyer lemon, and Key lime splash charged with Himalayan trace minerals. Provides instant sensory awakening and cellular hydration.',
      short_description: 'Meyer lemon, Key lime & Italian bergamot charged with trace minerals.',
      price: 175.00,
      discount_percent: 8.00,
      compare_price: 190.00,
      stock_quantity: 29400,
      status: 'active',
      ingredients: 'Carbonated Purified Water, Meyer Lemon Juice Concentrate, Key Lime Distillate, Bergamot Peel Extract, Natural Guarana Caffeine, Calcium Lactate, Sodium Chloride, B-Complex Vitamins.',
      nutritional_info: { calories: 5, total_carbs: "1g", sugars: "0g", sodium: "50mg", calcium: "60mg", caffeine: "160mg", vitamin_b6: "120% DV" },
      caffeine_content: '160mg',
      volume_ml: 330,
      pack_size: 'Pack of 12 (330ml)',
      rating: 4.9,
      review_count: 210,
      is_featured: true,
      is_new: false,
      image_url: '/images/products/citrus-voltage/can.jpg',
      gallery: {
        can: '/images/products/citrus-voltage/can.jpg',
        lifestyle: '/images/products/citrus-voltage/lifestyle.jpg',
        fruit: '/images/products/citrus-voltage/fruit.jpg',
        multipack: '/images/products/citrus-voltage/multipack.jpg'
      },
      created_at: '2026-03-20T10:00:00Z',
      updated_at: new Date().toISOString()
    },
    {
      id: 'p1000000-0000-0000-0000-000000000006',
      sku: 'PLZ-ORG-006',
      name: 'PULZON Original (Fuel Beyond Limits)',
      slug: 'pulzon-original',
      flavour: 'PULZON Original',
      category: 'Core Performance',
      description: 'The flagship signature creation. Matte obsidian black aluminium with polished chrome accents and radioactive neon green lightning. Crisp, invigorating electric citrus-berry surge with the full proprietary PULZON Velocity matrix (Caffeine, Taurine, Inositol, L-Carnitine and Ginseng).',
      short_description: 'The flagship formula: intense clean energy, hyper-focus, and zero compromise.',
      price: 195.00,
      discount_percent: 12.00,
      compare_price: 220.00,
      stock_quantity: 48500,
      status: 'active',
      ingredients: 'Carbonated Spring Water, Proprietary PULZON Matrix (Natural Caffeine 180mg, Taurine 1000mg, Panax Ginseng Extract, L-Carnitine, Inositol), Glucuronolactone, Vitamins B2, B3, B6, B12, Citric Acid, Natural Flavours.',
      nutritional_info: { calories: 0, total_carbs: "0g", sugars: "0g", sodium: "60mg", taurine: "1000mg", caffeine: "180mg", vitamin_b12: "250% DV" },
      caffeine_content: '180mg',
      volume_ml: 330,
      pack_size: 'Pack of 12 (330ml)',
      rating: 5.0,
      review_count: 512,
      is_featured: true,
      is_new: false,
      image_url: '/images/products/pulzon-original/can.jpg',
      gallery: {
        can: '/images/products/pulzon-original/can.jpg',
        lifestyle: '/images/products/pulzon-original/lifestyle.jpg',
        fruit: '/images/products/pulzon-original/fruit.jpg',
        multipack: '/images/products/pulzon-original/multipack.jpg'
      },
      created_at: '2026-03-01T08:00:00Z',
      updated_at: new Date().toISOString()
    }
  ];

  const initialInventory: InventoryRecord[] = initialProducts.map(p => ({
    id: `inv-${p.id}`,
    product_id: p.id,
    product_name: p.name,
    sku: p.sku,
    current_stock: p.stock_quantity,
    low_stock_threshold: 5000,
    reserved_stock: 450,
    warehouse_location: 'Central Fulfillment Hub - Mumbai',
    status: p.stock_quantity > 5000 ? 'In Stock' : 'Low Stock',
    last_restocked_at: new Date(Date.now() - 86400000 * 2).toISOString()
  }));

  const initialTransactions: InventoryTransaction[] = [
    {
      id: 'tx-001',
      product_id: initialProducts[0].id,
      product_name: initialProducts[0].name,
      change_quantity: 50000,
      transaction_type: 'restock',
      reference_id: 'PO-2026-089',
      notes: 'Production run Batch #B26-09 imported',
      created_at: '2026-03-01T08:00:00Z'
    },
    {
      id: 'tx-002',
      product_id: initialProducts[0].id,
      product_name: initialProducts[0].name,
      change_quantity: -7500,
      transaction_type: 'purchase',
      reference_id: 'ORD-98214',
      notes: 'B2B Wholesale fulfillment to FitPro Gyms Pvt. Ltd.',
      created_at: '2026-03-12T14:20:00Z'
    }
  ];

  const initialCustomers: Customer[] = [
    { id: 'c-01', name: 'FitPro Gyms Pvt. Ltd.', email: 'accounts@fitprogyms.com', customer_type: 'b2b_gym', total_spent: 2860000, total_orders: 48, last_order_date: '2026-06-28', created_at: '2026-01-10' },
    { id: 'c-02', name: 'PowerHouse Fitness', email: 'procurement@powerhouse.fit', customer_type: 'b2b_gym', total_spent: 2140000, total_orders: 36, last_order_date: '2026-06-27', created_at: '2026-01-15' },
    { id: 'c-03', name: 'EduFit Colleges Network', email: 'campus@edufit.edu.in', customer_type: 'b2b_college', total_spent: 1890000, total_orders: 30, last_order_date: '2026-06-25', created_at: '2026-02-01' },
    { id: 'c-04', name: 'Health First Hospitals', email: 'vendor@healthfirst.org', customer_type: 'b2b_corporate', total_spent: 1520000, total_orders: 24, last_order_date: '2026-06-24', created_at: '2026-02-10' },
    { id: 'c-05', name: 'Corporate Connect Ltd.', email: 'wellness@corpconnect.com', customer_type: 'b2b_corporate', total_spent: 1370000, total_orders: 22, last_order_date: '2026-06-20', created_at: '2026-02-18' },
    { id: 'c-06', name: 'Sports Arena India', email: 'inventory@sportsarena.in', customer_type: 'b2b_sports_club', total_spent: 1180000, total_orders: 19, last_order_date: '2026-06-18', created_at: '2026-03-01' },
    { id: 'c-07', name: 'Muscle Mania Gym Chain', email: 'orders@musclemania.in', customer_type: 'b2b_gym', total_spent: 960000, total_orders: 16, last_order_date: '2026-06-15', created_at: '2026-03-08' },
    { id: 'c-08', name: 'Wellness Clinics Group', email: 'supply@wellnessclinics.com', customer_type: 'b2b_corporate', total_spent: 790000, total_orders: 14, last_order_date: '2026-06-12', created_at: '2026-03-12' },
    { id: 'c-09', name: 'Rapid Fitness Club', email: 'ops@rapidfitness.in', customer_type: 'b2b_gym', total_spent: 650000, total_orders: 11, last_order_date: '2026-06-10', created_at: '2026-03-20' },
    { id: 'c-10', name: 'TrainHard Academy', email: 'admin@trainhard.academy', customer_type: 'b2b_sports_club', total_spent: 580000, total_orders: 9, last_order_date: '2026-06-08', created_at: '2026-04-01' },
    { id: 'c-11', name: 'Aryan Patel (Direct Consumer)', email: 'aryan.patel@pulzonfan.com', customer_type: 'direct_consumer', total_spent: 18450, total_orders: 6, last_order_date: '2026-06-29', created_at: '2026-04-12' }
  ];

  const initialDistributors: Distributor[] = [
    { id: 'dist-01', name: 'Apex Beverages Logistics', contact_person: 'Rajesh Sharma', email: 'dist.west@apexbev.in', phone: '+91 98201 11223', regional_hub: 'West Hub (Mumbai)', territory: 'Maharashtra & Goa', active_status: true, supplied_products: ['PULZON Original', 'Berry Blast', 'Tropical Thunder'], monthly_target: 1200000, ytd_sales: 6840000, commission_rate: 8.5, created_at: '2026-01-05' },
    { id: 'dist-02', name: 'Northern Surge Distribution', contact_person: 'Vikram Malhotra', email: 'north@surgedist.in', phone: '+91 98110 44556', regional_hub: 'North Hub (Delhi NCR)', territory: 'Delhi NCR, Punjab, Haryana', active_status: true, supplied_products: ['PULZON Original', 'Citrus Voltage', 'Watermelon Rush'], monthly_target: 1500000, ytd_sales: 8920000, commission_rate: 8.5, created_at: '2026-01-08' },
    { id: 'dist-03', name: 'Deccan Hydration Partners', contact_person: 'Ananya Reddy', email: 'sales@deccanhydration.com', phone: '+91 94480 77889', regional_hub: 'South Hub (Bengaluru)', territory: 'Karnataka, Tamil Nadu, Kerala', active_status: true, supplied_products: ['Tropical Thunder', 'Guava Storm', 'PULZON Original'], monthly_target: 1400000, ytd_sales: 7850000, commission_rate: 8.5, created_at: '2026-01-12' },
    { id: 'dist-04', name: 'Eastern Wave Distribution', contact_person: 'Subhash Mukherjee', email: 'contact@easternwave.co.in', phone: '+91 98300 22334', regional_hub: 'East Hub (Kolkata)', territory: 'West Bengal, Odisha, Assam', active_status: true, supplied_products: ['Berry Blast', 'Watermelon Rush'], monthly_target: 800000, ytd_sales: 4210000, commission_rate: 8.5, created_at: '2026-01-15' },
    { id: 'dist-05', name: 'Telangana FastLogix', contact_person: 'Kiran Kumar', email: 'kiran@fastlogix.in', phone: '+91 98490 55667', regional_hub: 'Central Hub (Hyderabad)', territory: 'Telangana & Andhra Pradesh', active_status: true, supplied_products: ['PULZON Original', 'Citrus Voltage'], monthly_target: 900000, ytd_sales: 5120000, commission_rate: 8.5, created_at: '2026-01-20' }
  ];

  const initialOrders: Order[] = [
    {
      id: 'ord-1258',
      order_number: 'ORD1258',
      customer_id: 'c-01',
      customer_name: 'FitPro Gyms Pvt. Ltd.',
      customer_email: 'accounts@fitprogyms.com',
      shipping_address: 'Level 4, Bandra Kurla Complex, Commercial Tower B',
      city: 'Mumbai',
      state: 'Maharashtra',
      postal_code: '400051',
      phone: '+91 98201 11223',
      payment_method: 'Corporate Net Banking',
      payment_status: 'paid',
      order_status: 'processing',
      subtotal: 58500.00,
      discount_amount: 3500.00,
      delivery_fee: 0,
      tax_amount: 2750.00,
      total_amount: 57750.00,
      tracking_number: 'PLZ-TRK-9921',
      items: [
        {
          id: 'item-01',
          order_id: 'ord-1258',
          product_id: initialProducts[0].id,
          product_name: initialProducts[0].name,
          product_sku: initialProducts[0].sku,
          flavour: initialProducts[0].flavour,
          unit_price: 180.00,
          quantity: 200,
          total_price: 36000.00,
          image_url: initialProducts[0].image_url
        },
        {
          id: 'item-02',
          order_id: 'ord-1258',
          product_id: initialProducts[5].id,
          product_name: initialProducts[5].name,
          product_sku: initialProducts[5].sku,
          flavour: initialProducts[5].flavour,
          unit_price: 195.00,
          quantity: 115,
          total_price: 22500.00,
          image_url: initialProducts[5].image_url
        }
      ],
      created_at: '2026-06-28T11:45:00Z',
      updated_at: '2026-06-28T11:45:00Z'
    },
    {
      id: 'ord-1247',
      order_number: 'ORD1247',
      customer_id: 'c-02',
      customer_name: 'PowerHouse Fitness',
      customer_email: 'procurement@powerhouse.fit',
      shipping_address: 'Plot 88, Sector 18, Cyber City',
      city: 'Gurugram',
      state: 'Haryana',
      postal_code: '122002',
      phone: '+91 98110 44556',
      payment_method: 'Verified Test Gateway',
      payment_status: 'paid',
      order_status: 'shipped',
      subtotal: 36000.00,
      discount_amount: 1800.00,
      delivery_fee: 0,
      tax_amount: 1710.00,
      total_amount: 35910.00,
      tracking_number: 'PLZ-TRK-8812',
      items: [
        {
          id: 'item-03',
          order_id: 'ord-1247',
          product_id: initialProducts[1].id,
          product_name: initialProducts[1].name,
          product_sku: initialProducts[1].sku,
          flavour: initialProducts[1].flavour,
          unit_price: 180.00,
          quantity: 200,
          total_price: 36000.00,
          image_url: initialProducts[1].image_url
        }
      ],
      created_at: '2026-06-27T09:30:00Z',
      updated_at: '2026-06-27T10:00:00Z'
    },
    {
      id: 'ord-1231',
      order_number: 'ORD1231',
      customer_id: 'c-03',
      customer_name: 'EduFit Colleges Network',
      customer_email: 'campus@edufit.edu.in',
      shipping_address: 'Indiranagar 100ft Road, Campus Hub 3',
      city: 'Bengaluru',
      state: 'Karnataka',
      postal_code: '560038',
      phone: '+91 94480 77889',
      payment_method: 'Verified Test Gateway',
      payment_status: 'paid',
      order_status: 'delivered',
      subtotal: 44400.00,
      discount_amount: 2220.00,
      delivery_fee: 0,
      tax_amount: 2109.00,
      total_amount: 44289.00,
      tracking_number: 'PLZ-TRK-7745',
      items: [
        {
          id: 'item-04',
          order_id: 'ord-1231',
          product_id: initialProducts[2].id,
          product_name: initialProducts[2].name,
          product_sku: initialProducts[2].sku,
          flavour: initialProducts[2].flavour,
          unit_price: 185.00,
          quantity: 240,
          total_price: 44400.00,
          image_url: initialProducts[2].image_url
        }
      ],
      created_at: '2026-06-25T15:10:00Z',
      updated_at: '2026-06-26T18:20:00Z'
    },
    {
      id: 'ord-1222',
      order_number: 'ORD1222',
      customer_id: 'c-11',
      customer_name: 'Aryan Patel',
      customer_email: 'aryan.patel@pulzonfan.com',
      shipping_address: '402 Sunrise Heights, Koregaon Park',
      city: 'Pune',
      state: 'Maharashtra',
      postal_code: '411001',
      phone: '+91 99220 88771',
      payment_method: 'UPI / Card (Test Mode)',
      payment_status: 'paid',
      order_status: 'delivered',
      subtotal: 2160.00,
      discount_amount: 216.00,
      delivery_fee: 0,
      tax_amount: 97.20,
      total_amount: 2041.20,
      tracking_number: 'PLZ-TRK-6619',
      items: [
        {
          id: 'item-05',
          order_id: 'ord-1222',
          product_id: initialProducts[0].id,
          product_name: initialProducts[0].name,
          product_sku: initialProducts[0].sku,
          flavour: initialProducts[0].flavour,
          unit_price: 180.00,
          quantity: 12,
          total_price: 2160.00,
          image_url: initialProducts[0].image_url
        }
      ],
      created_at: '2026-06-24T18:40:00Z',
      updated_at: '2026-06-25T12:00:00Z'
    }
  ];

  const store: DatabaseStore = {
    products: initialProducts,
    orders: initialOrders,
    inventory: initialInventory,
    transactions: initialTransactions,
    customers: initialCustomers,
    distributors: initialDistributors
  };

  saveStore(store);
  return store;
}

function saveStore(store: DatabaseStore) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist local store:', err);
  }
}

// Global active store singleton (used when Supabase is not configured)
const dbStore = initializeStore();

const isUuid = (val: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

function defaultGalleryFor(slug: string, imageUrl: string) {
  const key = slug.replace(/^pulzon-/, '');
  const known = [
    'berry-blast',
    'tropical-thunder',
    'watermelon-rush',
    'guava-storm',
    'citrus-voltage',
    'pulzon-original'
  ];
  const baseKey = known.includes(key) ? key : known.includes(slug) ? slug : 'pulzon-original';
  return {
    can: imageUrl || `/images/products/${baseKey}/can.jpg`,
    lifestyle: `/images/products/${baseKey}/lifestyle.jpg`,
    fruit: `/images/products/${baseKey}/fruit.jpg`,
    multipack: `/images/products/${baseKey}/multipack.jpg`
  };
}

function mapSupabaseProduct(row: any): Product {
  const images: any[] = Array.isArray(row.product_images) ? row.product_images : [];
  const findImg = (type: string) => images.find(i => i.image_type === type)?.image_url;
  const fallback = defaultGalleryFor(row.slug || '', row.image_url || '');
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    flavour: row.flavour,
    category: row.product_categories?.name || row.category || 'Core Performance',
    description: row.description || '',
    short_description: row.short_description || '',
    price: Number(row.price) || 0,
    discount_percent: Number(row.discount_percent) || 0,
    compare_price: Number(row.compare_price) || Number(row.price) || 0,
    stock_quantity: Number(row.stock_quantity) || 0,
    status: row.status || 'active',
    ingredients: row.ingredients || '',
    nutritional_info: row.nutritional_info || {},
    caffeine_content: row.caffeine_content || '160mg',
    volume_ml: Number(row.volume_ml) || 330,
    pack_size: row.pack_size || 'Pack of 12 (330ml)',
    rating: Number(row.rating) || 4.9,
    review_count: Number(row.review_count) || 0,
    is_featured: Boolean(row.is_featured),
    is_new: Boolean(row.is_new),
    image_url: row.image_url || '/images/products/pulzon-original/can.jpg',
    gallery: {
      can: findImg('primary_can') || row.image_url || fallback.can,
      lifestyle: findImg('lifestyle') || fallback.lifestyle,
      fruit: findImg('flavour_fruit') || fallback.fruit,
      multipack: findImg('multipack') || fallback.multipack
    },
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

const FLAVOUR_IMAGE_MAP: Record<string, string> = {
  'berry blast': '/images/products/berry-blast/can.jpg',
  'tropical thunder': '/images/products/tropical-thunder/can.jpg',
  'watermelon rush': '/images/products/watermelon-rush/can.jpg',
  'guava storm': '/images/products/guava-storm/can.jpg',
  'citrus voltage': '/images/products/citrus-voltage/can.jpg',
  'pulzon original': '/images/products/pulzon-original/can.jpg'
};

function resolveOrderItemImageUrl(rawUrl?: string, flavour?: string): string {
  if (rawUrl && !rawUrl.startsWith('/cans/') && !rawUrl.includes('.svg')) {
    return rawUrl;
  }
  const key = String(flavour || '').trim().toLowerCase();
  return FLAVOUR_IMAGE_MAP[key] || '/images/products/pulzon-original/can.jpg';
}

function mapSupabaseOrder(row: any): Order {
  return {
    id: row.id,
    order_number: row.order_number,
    customer_id: row.customer_id || undefined,
    customer_name: row.customer_name,
    customer_email: row.customer_email,
    shipping_address: row.shipping_address,
    city: row.city,
    state: row.state,
    postal_code: row.postal_code,
    phone: row.phone,
    payment_method: row.payment_method,
    payment_status: row.payment_status,
    order_status: row.order_status,
    subtotal: Number(row.subtotal) || 0,
    discount_amount: Number(row.discount_amount) || 0,
    delivery_fee: Number(row.delivery_fee) || 0,
    tax_amount: Number(row.tax_amount) || 0,
    total_amount: Number(row.total_amount) || 0,
    tracking_number: row.tracking_number || `PLZ-TRK-${row.order_number}`,
    notes: row.notes || undefined,
    cancel_status: row.cancel_status || 'none',
    cancel_reason: row.cancel_reason || undefined,
    cancel_requested_at: row.cancel_requested_at || undefined,
    items: (row.order_items || []).map((i: any) => ({
      id: i.id,
      order_id: i.order_id,
      product_id: i.product_id,
      product_name: i.product_name,
      product_sku: i.product_sku,
      flavour: i.flavour,
      unit_price: Number(i.unit_price) || 0,
      quantity: Number(i.quantity) || 0,
      total_price: Number(i.total_price) || 0,
      image_url: resolveOrderItemImageUrl(i.image_url, i.flavour)
    })),
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

async function resolveCategoryId(categoryName: string): Promise<string | null> {
  if (!supabase) return null;
  const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const { data: existing } = await supabase
    .from('product_categories')
    .select('id')
    .ilike('name', categoryName)
    .maybeSingle();
  if (existing?.id) return existing.id;

  const { data: created, error } = await supabase
    .from('product_categories')
    .insert({ name: categoryName, slug, description: `${categoryName} beverage collection` })
    .select('id')
    .single();
  if (error) return null;
  return created?.id || null;
}

export const db = {
  // Products
  async getProducts(filter?: { category?: string; flavour?: string; status?: string; search?: string }): Promise<Product[]> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase
        .from('products')
        .select('*, product_categories(name), product_images(image_url, image_type, display_order)')
        .order('created_at', { ascending: false });

      if (filter?.status) {
        query = query.eq('status', filter.status);
      }
      if (filter?.flavour && filter.flavour !== 'All') {
        query = query.ilike('flavour', filter.flavour);
      }
      const { data, error } = await query;
      if (error) throw new Error(`Supabase getProducts error: ${error.message}`);

      let mapped = (data || []).map(mapSupabaseProduct);
      if (filter?.category && filter.category !== 'All') {
        mapped = mapped.filter(p => p.category.toLowerCase() === filter.category!.toLowerCase());
      }
      if (filter?.search) {
        const q = filter.search.toLowerCase();
        mapped = mapped.filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.flavour.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return mapped;
    }

    let result = [...dbStore.products];
    if (filter?.status) {
      result = result.filter(p => p.status === filter.status);
    }
    if (filter?.category && filter.category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === filter.category!.toLowerCase());
    }
    if (filter?.flavour && filter.flavour !== 'All') {
      result = result.filter(p => p.flavour.toLowerCase() === filter.flavour!.toLowerCase());
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.flavour.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    return result;
  },

  async getProductById(id: string): Promise<Product | undefined> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase
        .from('products')
        .select('*, product_categories(name), product_images(image_url, image_type, display_order)');
      query = isUuid(id) ? query.eq('id', id) : query.eq('slug', id);
      const { data, error } = await query.maybeSingle();
      if (error) throw new Error(`Supabase getProductById error: ${error.message}`);
      return data ? mapSupabaseProduct(data) : undefined;
    }

    return dbStore.products.find(p => p.id === id || p.slug === id);
  },

  async createProduct(data: Partial<Product>): Promise<Product> {
    const slugBase = (data.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const sku = data.sku || `PLZ-${Math.floor(100 + Math.random() * 900)}`;
    const imageUrl = data.image_url || data.gallery?.can || '/images/products/pulzon-original/can.jpg';

    if (isSupabaseConfigured && supabase) {
      const categoryId = await resolveCategoryId(data.category || 'Core Performance');
      const uniqueSlug = `${slugBase}-${Date.now().toString().slice(-4)}`;
      const { data: existingSlug } = await supabase
        .from('products')
        .select('id')
        .eq('slug', slugBase)
        .maybeSingle();

      const { data: inserted, error } = await supabase
        .from('products')
        .insert({
          sku,
          name: data.name || 'PULZON Flavour Drink',
          slug: existingSlug ? uniqueSlug : slugBase,
          flavour: data.flavour || 'Original',
          category_id: categoryId,
          description: data.description || 'Premium clean energy beverage.',
          short_description: data.short_description || 'Clean energy with zero crash.',
          price: Number(data.price) || 180,
          discount_percent: Number(data.discount_percent) || 0,
          compare_price: Number(data.compare_price) || Number(data.price) || 180,
          stock_quantity: Number(data.stock_quantity) || 1000,
          status: data.status || 'active',
          ingredients: data.ingredients || 'Mountain Spring Water, Natural Caffeine, B-Complex Vitamins.',
          nutritional_info: data.nutritional_info || { calories: 5, caffeine: '160mg', sugars: '0g' },
          caffeine_content: data.caffeine_content || '160mg',
          volume_ml: Number(data.volume_ml) || 330,
          pack_size: data.pack_size || 'Pack of 12 (330ml)',
          rating: 5.0,
          review_count: 1,
          is_featured: Boolean(data.is_featured),
          is_new: true,
          image_url: imageUrl
        })
        .select('*, product_categories(name)')
        .single();

      if (error || !inserted) {
        throw new Error(`Supabase createProduct error: ${error?.message || 'Insert failed'}`);
      }

      const gallery = data.gallery || defaultGalleryFor(inserted.slug, imageUrl);
      await supabase.from('product_images').insert([
        { product_id: inserted.id, image_url: gallery.can, image_type: 'primary_can', display_order: 1, alt_text: inserted.name },
        { product_id: inserted.id, image_url: gallery.lifestyle, image_type: 'lifestyle', display_order: 2, alt_text: `${inserted.name} lifestyle` },
        { product_id: inserted.id, image_url: gallery.fruit, image_type: 'flavour_fruit', display_order: 3, alt_text: `${inserted.name} ingredients` },
        { product_id: inserted.id, image_url: gallery.multipack, image_type: 'multipack', display_order: 4, alt_text: `${inserted.name} multipack` }
      ]);

      await supabase.from('inventory').insert({
        product_id: inserted.id,
        current_stock: inserted.stock_quantity,
        low_stock_threshold: 500,
        reserved_stock: 0,
        warehouse_location: 'Central Fulfillment Hub - Mumbai'
      });

      await supabase.from('inventory_transactions').insert({
        product_id: inserted.id,
        change_quantity: inserted.stock_quantity,
        transaction_type: 'initial',
        reference_id: `INIT-${inserted.sku}`,
        notes: 'Initial catalogue product creation'
      });

      return (await this.getProductById(inserted.id))!;
    }

    const id = `p-${Date.now()}`;
    const newProduct: Product = {
      id,
      sku,
      name: data.name || 'PULZON Flavour Drink',
      slug: slugBase,
      flavour: data.flavour || 'Original',
      category: data.category || 'Core Performance',
      description: data.description || 'Premium clean energy beverage.',
      short_description: data.short_description || 'Clean energy with zero crash.',
      price: Number(data.price) || 180,
      discount_percent: Number(data.discount_percent) || 0,
      compare_price: Number(data.compare_price) || Number(data.price) || 180,
      stock_quantity: Number(data.stock_quantity) || 1000,
      status: data.status || 'active',
      ingredients: data.ingredients || 'Mountain Spring Water, Natural Caffeine, B-Complex Vitamins.',
      nutritional_info: data.nutritional_info || { calories: 5, caffeine: '160mg', sugars: '0g' },
      caffeine_content: data.caffeine_content || '160mg',
      volume_ml: data.volume_ml || 330,
      pack_size: data.pack_size || 'Pack of 12 (330ml)',
      rating: 5.0,
      review_count: 1,
      is_featured: Boolean(data.is_featured),
      is_new: true,
      image_url: imageUrl,
      gallery: data.gallery || {
        can: imageUrl,
        lifestyle: '/images/products/pulzon-original/lifestyle.jpg',
        fruit: '/images/products/pulzon-original/fruit.jpg',
        multipack: '/images/products/pulzon-original/multipack.jpg'
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    dbStore.products.unshift(newProduct);

    dbStore.inventory.unshift({
      id: `inv-${newProduct.id}`,
      product_id: newProduct.id,
      product_name: newProduct.name,
      sku: newProduct.sku,
      current_stock: newProduct.stock_quantity,
      low_stock_threshold: 500,
      reserved_stock: 0,
      warehouse_location: 'Central Fulfillment Hub - Mumbai',
      status: newProduct.stock_quantity > 500 ? 'In Stock' : 'Low Stock',
      last_restocked_at: new Date().toISOString()
    });

    dbStore.transactions.unshift({
      id: `tx-${Date.now()}`,
      product_id: newProduct.id,
      product_name: newProduct.name,
      change_quantity: newProduct.stock_quantity,
      transaction_type: 'restock',
      reference_id: `INIT-${newProduct.sku}`,
      notes: 'Initial catalogue product creation',
      created_at: new Date().toISOString()
    });

    saveStore(dbStore);
    return newProduct;
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    if (isSupabaseConfigured && supabase) {
      const payload: Record<string, any> = { updated_at: new Date().toISOString() };
      const allowedFields = [
        'sku', 'name', 'flavour', 'description', 'short_description',
        'price', 'discount_percent', 'compare_price', 'stock_quantity',
        'status', 'ingredients', 'nutritional_info', 'caffeine_content',
        'volume_ml', 'pack_size', 'is_featured', 'is_new', 'image_url'
      ] as const;

      for (const f of allowedFields) {
        if ((updates as any)[f] !== undefined) payload[f] = (updates as any)[f];
      }
      if (updates.category) {
        const catId = await resolveCategoryId(updates.category);
        if (catId) payload.category_id = catId;
      }

      const { data, error } = await supabase
        .from('products')
        .update(payload)
        .eq('id', id)
        .select('id')
        .maybeSingle();

      if (error) throw new Error(`Supabase updateProduct error: ${error.message}`);
      if (!data) return null;

      if (updates.stock_quantity !== undefined) {
        await supabase
          .from('inventory')
          .update({ current_stock: Number(updates.stock_quantity), updated_at: new Date().toISOString() })
          .eq('product_id', id);
      }

      if (updates.gallery || updates.image_url) {
        const existingProd = await this.getProductById(id);
        const mergedGallery = {
          can: updates.gallery?.can || updates.image_url || existingProd?.gallery.can || '/images/products/pulzon-original/can.jpg',
          lifestyle: updates.gallery?.lifestyle || existingProd?.gallery.lifestyle || '/images/products/pulzon-original/lifestyle.jpg',
          fruit: updates.gallery?.fruit || existingProd?.gallery.fruit || '/images/products/pulzon-original/fruit.jpg',
          multipack: updates.gallery?.multipack || existingProd?.gallery.multipack || '/images/products/pulzon-original/multipack.jpg'
        };
        await supabase.from('product_images').delete().eq('product_id', id);
        await supabase.from('product_images').insert([
          { product_id: id, image_url: mergedGallery.can, image_type: 'primary_can', display_order: 1, alt_text: existingProd?.name || 'Primary Can' },
          { product_id: id, image_url: mergedGallery.lifestyle, image_type: 'lifestyle', display_order: 2, alt_text: `${existingProd?.name || 'Product'} studio setting` },
          { product_id: id, image_url: mergedGallery.fruit, image_type: 'flavour_fruit', display_order: 3, alt_text: `${existingProd?.name || 'Product'} botanical ingredients` },
          { product_id: id, image_url: mergedGallery.multipack, image_type: 'multipack', display_order: 4, alt_text: `${existingProd?.name || 'Product'} 12-can multipack` }
        ]);
      }

      return (await this.getProductById(id)) || null;
    }

    const idx = dbStore.products.findIndex(p => p.id === id);
    if (idx === -1) return null;

    const old = dbStore.products[idx];
    const mergedGallery = updates.gallery || updates.image_url
      ? {
          can: updates.gallery?.can || updates.image_url || old.gallery.can,
          lifestyle: updates.gallery?.lifestyle || old.gallery.lifestyle,
          fruit: updates.gallery?.fruit || old.gallery.fruit,
          multipack: updates.gallery?.multipack || old.gallery.multipack
        }
      : old.gallery;

    const updated: Product = {
      ...old,
      ...updates,
      image_url: updates.image_url || mergedGallery.can,
      gallery: mergedGallery,
      updated_at: new Date().toISOString()
    };
    dbStore.products[idx] = updated;

    const invIdx = dbStore.inventory.findIndex(i => i.product_id === id);
    if (invIdx !== -1) {
      dbStore.inventory[invIdx].current_stock = updated.stock_quantity;
      dbStore.inventory[invIdx].product_name = updated.name;
      dbStore.inventory[invIdx].status = updated.stock_quantity > dbStore.inventory[invIdx].low_stock_threshold ? 'In Stock' : 'Low Stock';
    }

    saveStore(dbStore);
    return updated;
  },

  async deleteProduct(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('products')
        .update({ status: 'inactive', updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (error) throw new Error(`Supabase deleteProduct error: ${error.message}`);
      return Boolean(data);
    }

    const idx = dbStore.products.findIndex(p => p.id === id);
    if (idx === -1) return false;
    dbStore.products[idx].status = 'inactive';
    saveStore(dbStore);
    return true;
  },

  // Inventory
  async getInventory(): Promise<InventoryRecord[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('inventory')
        .select('*, products(name, sku)')
        .order('updated_at', { ascending: false });
      if (error) throw new Error(`Supabase getInventory error: ${error.message}`);
      return (data || []).map((row: any) => {
        const current = Number(row.current_stock) || 0;
        const threshold = Number(row.low_stock_threshold) || 500;
        return {
          id: row.id,
          product_id: row.product_id,
          product_name: row.products?.name || 'PULZON Product',
          sku: row.products?.sku || '',
          current_stock: current,
          low_stock_threshold: threshold,
          reserved_stock: Number(row.reserved_stock) || 0,
          warehouse_location: row.warehouse_location || 'Central Fulfillment Hub - Mumbai',
          status: current > threshold ? 'In Stock' : current > 0 ? 'Low Stock' : 'Out of Stock',
          last_restocked_at: row.last_restocked_at || row.updated_at
        };
      });
    }

    return dbStore.inventory;
  },

  async getTransactions(): Promise<InventoryTransaction[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('inventory_transactions')
        .select('*, products(name)')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw new Error(`Supabase getTransactions error: ${error.message}`);
      return (data || []).map((row: any) => ({
        id: row.id,
        product_id: row.product_id,
        product_name: row.products?.name || 'PULZON Product',
        change_quantity: Number(row.change_quantity) || 0,
        transaction_type: row.transaction_type === 'initial' ? 'restock' : row.transaction_type,
        reference_id: row.reference_id || '',
        notes: row.notes || '',
        created_at: row.created_at
      }));
    }

    return dbStore.transactions;
  },

  async adjustStock(
    productId: string,
    change: number,
    type: 'purchase' | 'restock' | 'adjustment' | 'return',
    notes: string
  ): Promise<{ success: boolean; newStock: number }> {
    if (isSupabaseConfigured && supabase) {
      const { data: prod, error: fetchErr } = await supabase
        .from('products')
        .select('id, name, stock_quantity')
        .eq('id', productId)
        .maybeSingle();
      if (fetchErr || !prod) throw new Error('Product not found');

      if (prod.stock_quantity + change < 0) {
        throw new Error(`Insufficient stock. Current: ${prod.stock_quantity}, requested reduction: ${Math.abs(change)}`);
      }

      const newStock = prod.stock_quantity + change;
      const now = new Date().toISOString();

      const { error: prodUpdErr } = await supabase
        .from('products')
        .update({ stock_quantity: newStock, updated_at: now })
        .eq('id', productId);
      if (prodUpdErr) throw new Error(prodUpdErr.message);

      const invUpdate: Record<string, any> = { current_stock: newStock, updated_at: now };
      if (change > 0) invUpdate.last_restocked_at = now;
      await supabase.from('inventory').update(invUpdate).eq('product_id', productId);

      await supabase.from('inventory_transactions').insert({
        product_id: productId,
        change_quantity: change,
        transaction_type: type,
        reference_id: `ADJ-${Math.floor(1000 + Math.random() * 9000)}`,
        notes
      });

      return { success: true, newStock };
    }

    const prod = dbStore.products.find(p => p.id === productId);
    if (!prod) throw new Error('Product not found');

    if (prod.stock_quantity + change < 0) {
      throw new Error(`Insufficient stock. Current: ${prod.stock_quantity}, requested reduction: ${Math.abs(change)}`);
    }

    prod.stock_quantity += change;
    prod.updated_at = new Date().toISOString();

    const inv = dbStore.inventory.find(i => i.product_id === productId);
    if (inv) {
      inv.current_stock = prod.stock_quantity;
      inv.status = inv.current_stock > inv.low_stock_threshold ? 'In Stock' : inv.current_stock > 0 ? 'Low Stock' : 'Out of Stock';
      if (change > 0) inv.last_restocked_at = new Date().toISOString();
    }

    dbStore.transactions.unshift({
      id: `tx-${Date.now()}`,
      product_id: prod.id,
      product_name: prod.name,
      change_quantity: change,
      transaction_type: type,
      reference_id: `ADJ-${Math.floor(1000 + Math.random() * 9000)}`,
      notes,
      created_at: new Date().toISOString()
    });

    saveStore(dbStore);
    return { success: true, newStock: prod.stock_quantity };
  },

  // Orders
  async getOrders(filter?: { status?: string; email?: string }): Promise<Order[]> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false });

      if (filter?.status) {
        query = query.eq('order_status', filter.status);
      }
      if (filter?.email) {
        query = query.ilike('customer_email', filter.email);
      }

      const { data, error } = await query;
      if (error) throw new Error(`Supabase getOrders error: ${error.message}`);
      return (data || []).map(mapSupabaseOrder);
    }

    let result = [...dbStore.orders];
    if (filter?.status) {
      result = result.filter(o => o.order_status === filter.status);
    }
    if (filter?.email) {
      result = result.filter(o => o.customer_email.toLowerCase() === filter.email!.toLowerCase());
    }
    return result;
  },

  async getOrderById(id: string): Promise<Order | undefined> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase.from('orders').select('*, order_items(*)');
      query = isUuid(id) ? query.eq('id', id) : query.eq('order_number', id);
      const { data, error } = await query.maybeSingle();
      if (error) throw new Error(`Supabase getOrderById error: ${error.message}`);
      return data ? mapSupabaseOrder(data) : undefined;
    }

    return dbStore.orders.find(o => o.id === id || o.order_number === id);
  },

  async createOrder(orderData: {
    customer_name: string;
    customer_email: string;
    shipping_address: string;
    city: string;
    state: string;
    postal_code: string;
    phone: string;
    payment_method: string;
    items: { product_id: string; quantity: number }[];
  }): Promise<Order> {
    if (!orderData.items || orderData.items.length === 0) {
      throw new Error('Order must contain at least one item');
    }

    if (isSupabaseConfigured && supabase) {
      const rpcItems: any[] = [];
      let subtotal = 0;

      for (const item of orderData.items) {
        const product = await this.getProductById(item.product_id);
        if (!product) throw new Error(`Product not found: ${item.product_id}`);
        if (product.status !== 'active') {
          throw new Error(`Product "${product.name}" is no longer active for new orders.`);
        }
        if (product.stock_quantity < item.quantity) {
          throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock_quantity}, requested: ${item.quantity}`);
        }

        const effectiveUnitPrice = product.discount_percent > 0
          ? product.price * (1 - product.discount_percent / 100)
          : product.price;
        subtotal += effectiveUnitPrice * item.quantity;

        rpcItems.push({
          product_id: product.id,
          product_name: product.name,
          product_sku: product.sku,
          flavour: product.flavour,
          quantity: item.quantity,
          unit_price: effectiveUnitPrice,
          image_url: product.image_url
        });
      }

      const orderNumber = `ORD${Math.floor(1000 + Math.random() * 9000)}`;
      const deliveryFee = subtotal > 1500 ? 0 : 99;
      const discountAmount = subtotal > 3000 ? subtotal * 0.05 : 0;
      const taxAmount = (subtotal - discountAmount) * 0.05;
      const trackingNumber = `PLZ-TRK-${Math.floor(10000 + Math.random() * 90000)}`;

      const { data: rpcRes, error: rpcErr } = await supabase.rpc('place_order_safely', {
        p_order_number: orderNumber,
        p_customer_name: orderData.customer_name,
        p_customer_email: orderData.customer_email,
        p_shipping_address: orderData.shipping_address,
        p_city: orderData.city,
        p_state: orderData.state,
        p_postal_code: orderData.postal_code,
        p_phone: orderData.phone,
        p_payment_method: orderData.payment_method || 'Verified Sandbox Checkout',
        p_items: rpcItems,
        p_delivery_fee: deliveryFee,
        p_discount_amount: discountAmount
      });

      if (rpcErr) {
        throw new Error(rpcErr.message);
      }

      const orderId = (rpcRes as any)?.order_id;
      const totalAmount = subtotal - discountAmount + deliveryFee + taxAmount;

      // Record tax_amount, tracking_number, and total_amount consistently
      if (orderId) {
        await supabase
          .from('orders')
          .update({
            tax_amount: taxAmount,
            total_amount: totalAmount,
            tracking_number: trackingNumber
          })
          .eq('id', orderId);

        await supabase.from('payments').insert({
          order_id: orderId,
          payment_gateway: orderData.payment_method || 'PULZON Verified Gateway (Sandbox Mode)',
          transaction_reference: `TXN-${orderNumber}-${Date.now().toString().slice(-5)}`,
          amount: totalAmount,
          currency: 'INR',
          status: 'success'
        });
      }

      // Upsert customer summary
      const { data: existingCust } = await supabase
        .from('customers')
        .select('*')
        .ilike('email', orderData.customer_email)
        .maybeSingle();

      if (existingCust) {
        await supabase
          .from('customers')
          .update({
            total_spent: Number(existingCust.total_spent || 0) + totalAmount,
            total_orders: Number(existingCust.total_orders || 0) + 1,
            last_order_date: new Date().toISOString()
          })
          .eq('id', existingCust.id);
      } else {
        await supabase.from('customers').insert({
          name: orderData.customer_name,
          email: orderData.customer_email,
          customer_type: 'direct_consumer',
          total_spent: totalAmount,
          total_orders: 1,
          last_order_date: new Date().toISOString()
        });
      }

      const createdOrder = await this.getOrderById(orderId || orderNumber);
      if (!createdOrder) throw new Error('Order placed but could not reload record');
      return createdOrder;
    }

    // Local store fallback
    const preparedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const item of orderData.items) {
      const product = dbStore.products.find(p => p.id === item.product_id);
      if (!product) {
        throw new Error(`Product not found: ${item.product_id}`);
      }
      if (product.status !== 'active') {
        throw new Error(`Product "${product.name}" is no longer active for new orders.`);
      }
      if (product.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock_quantity}, requested: ${item.quantity}`);
      }

      const effectiveUnitPrice = product.discount_percent > 0
        ? product.price * (1 - product.discount_percent / 100)
        : product.price;

      const itemTotal = effectiveUnitPrice * item.quantity;
      subtotal += itemTotal;

      preparedItems.push({
        id: `oi-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        order_id: '',
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        flavour: product.flavour,
        unit_price: effectiveUnitPrice,
        quantity: item.quantity,
        total_price: itemTotal,
        image_url: product.image_url
      });
    }

    const orderNumber = `ORD${Math.floor(1000 + Math.random() * 9000)}`;
    for (const item of orderData.items) {
      const product = dbStore.products.find(p => p.id === item.product_id)!;
      product.stock_quantity -= item.quantity;
      product.updated_at = new Date().toISOString();

      const inv = dbStore.inventory.find(i => i.product_id === item.product_id);
      if (inv) {
        inv.current_stock = product.stock_quantity;
        inv.status = inv.current_stock > inv.low_stock_threshold ? 'In Stock' : inv.current_stock > 0 ? 'Low Stock' : 'Out of Stock';
      }

      dbStore.transactions.unshift({
        id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        product_id: product.id,
        product_name: product.name,
        change_quantity: -item.quantity,
        transaction_type: 'purchase',
        reference_id: orderNumber,
        notes: `Order checkout for ${orderData.customer_name}`,
        created_at: new Date().toISOString()
      });
    }

    const deliveryFee = subtotal > 1500 ? 0 : 99;
    const discountAmount = subtotal > 3000 ? subtotal * 0.05 : 0;
    const taxAmount = (subtotal - discountAmount) * 0.05;
    const totalAmount = subtotal - discountAmount + deliveryFee + taxAmount;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      customer_name: orderData.customer_name,
      customer_email: orderData.customer_email,
      shipping_address: orderData.shipping_address,
      city: orderData.city,
      state: orderData.state,
      postal_code: orderData.postal_code,
      phone: orderData.phone,
      payment_method: orderData.payment_method || 'Verified Sandbox Checkout',
      payment_status: 'paid',
      order_status: 'processing',
      subtotal,
      discount_amount: discountAmount,
      delivery_fee: deliveryFee,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      tracking_number: `PLZ-TRK-${Math.floor(10000 + Math.random() * 90000)}`,
      items: preparedItems,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    preparedItems.forEach(i => i.order_id = newOrder.id);
    dbStore.orders.unshift(newOrder);

    const existingCust = dbStore.customers.find(c => c.email.toLowerCase() === orderData.customer_email.toLowerCase());
    if (existingCust) {
      existingCust.total_spent += totalAmount;
      existingCust.total_orders += 1;
      existingCust.last_order_date = new Date().toISOString().split('T')[0];
    } else {
      dbStore.customers.unshift({
        id: `c-${Date.now()}`,
        name: orderData.customer_name,
        email: orderData.customer_email,
        customer_type: 'direct_consumer',
        total_spent: totalAmount,
        total_orders: 1,
        last_order_date: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString().split('T')[0]
      });
    }

    saveStore(dbStore);
    return newOrder;
  },

  async updateOrderStatus(orderId: string, status: Order['order_status'], cancelAction?: 'approve' | 'reject'): Promise<Order | null> {
    if (isSupabaseConfigured && supabase) {
      const existing = await this.getOrderById(orderId);
      if (!existing) return null;

      const patch: Record<string, any> = {
        updated_at: new Date().toISOString()
      };

      if (cancelAction === 'reject') {
        patch.cancel_status = 'rejected';
      } else {
        patch.order_status = status;
        if (status === 'cancelled') {
          if (existing.cancel_status === 'requested' || cancelAction === 'approve') {
            patch.cancel_status = 'approved';
          }
          if (existing.payment_status === 'paid') {
            patch.payment_status = 'refunded';
          }
        }
      }

      let query = supabase.from('orders').update(patch);
      query = isUuid(orderId) ? query.eq('id', orderId) : query.eq('order_number', orderId);
      const { data, error } = await query.select('*, order_items(*)').maybeSingle();
      if (error) throw new Error(`Supabase updateOrderStatus error: ${error.message}`);

      // Restore product inventory safely when cancelling a non-cancelled order
      if (status === 'cancelled' && existing.order_status !== 'cancelled' && cancelAction !== 'reject') {
        for (const item of existing.items || []) {
          if (item.product_id && item.quantity > 0) {
            await this.adjustStock(
              item.product_id,
              item.quantity,
              'return',
              `Order ${existing.order_number} cancelled — stock restored`
            );
          }
        }
      }

      return data ? mapSupabaseOrder(data) : null;
    }

    const order = dbStore.orders.find(o => o.id === orderId || o.order_number === orderId);
    if (!order) return null;
    const prevStatus = order.order_status;
    if (cancelAction === 'reject') {
      order.cancel_status = 'rejected';
    } else {
      order.order_status = status;
      if (status === 'cancelled') {
        if (order.cancel_status === 'requested' || cancelAction === 'approve') {
          order.cancel_status = 'approved';
        }
        if (order.payment_status === 'paid') {
          order.payment_status = 'refunded';
        }
        if (prevStatus !== 'cancelled') {
          for (const item of order.items || []) {
            await this.adjustStock(item.product_id, item.quantity, 'return', `Order ${order.order_number} cancelled — stock restored`);
          }
        }
      }
    }
    order.updated_at = new Date().toISOString();
    saveStore(dbStore);
    return order;
  },

  async requestOrderCancel(orderId: string, customerEmail?: string, reason?: string): Promise<Order> {
    const cleanReason = (reason || 'Cancelled via customer dashboard').trim().slice(0, 300);

    if (isSupabaseConfigured && supabase) {
      const existing = await this.getOrderById(orderId);
      if (!existing) throw new Error('Order not found');
      if (customerEmail && existing.customer_email.toLowerCase() !== customerEmail.toLowerCase()) {
        throw new Error('You are not authorized to request cancellation for this order.');
      }
      if (existing.order_status === 'cancelled' || existing.order_status === 'delivered') {
        throw new Error(`Order ${existing.order_number} is already ${existing.order_status} and cannot be cancelled.`);
      }
      if (existing.cancel_status === 'requested') {
        throw new Error(`Cancellation request has already been submitted for ${existing.order_number}.`);
      }

      const now = new Date().toISOString();
      let query = supabase
        .from('orders')
        .update({
          cancel_status: 'requested',
          cancel_reason: cleanReason,
          cancel_requested_at: now,
          updated_at: now
        });
      query = isUuid(orderId) ? query.eq('id', orderId) : query.eq('order_number', orderId);
      const { data, error } = await query.select('*, order_items(*)').maybeSingle();
      if (error) throw new Error(`Supabase cancel request error: ${error.message}`);
      if (!data) throw new Error('Order could not be updated');

      await supabase.from('audit_logs').insert({
        action: 'ORDER_CANCEL_REQUESTED',
        entity_type: 'orders',
        entity_id: data.id,
        new_values: { order_number: data.order_number, cancel_reason: cleanReason, cancel_status: 'requested' }
      });

      return mapSupabaseOrder(data);
    }

    const order = dbStore.orders.find(o => o.id === orderId || o.order_number === orderId);
    if (!order) throw new Error('Order not found');
    if (customerEmail && order.customer_email.toLowerCase() !== customerEmail.toLowerCase()) {
      throw new Error('You are not authorized to request cancellation for this order.');
    }
    if (order.order_status === 'cancelled' || order.order_status === 'delivered') {
      throw new Error(`Order ${order.order_number} is already ${order.order_status} and cannot be cancelled.`);
    }
    if (order.cancel_status === 'requested') {
      throw new Error(`Cancellation request has already been submitted for ${order.order_number}.`);
    }

    order.cancel_status = 'requested';
    order.cancel_reason = cleanReason;
    order.cancel_requested_at = new Date().toISOString();
    order.updated_at = order.cancel_requested_at;
    saveStore(dbStore);
    return order;
  },

  // Customers
  async getCustomers(): Promise<Customer[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('total_spent', { ascending: false });
      if (error) throw new Error(`Supabase getCustomers error: ${error.message}`);
      return (data || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        customer_type: c.customer_type,
        total_spent: Number(c.total_spent) || 0,
        total_orders: Number(c.total_orders) || 0,
        last_order_date: c.last_order_date ? String(c.last_order_date).split('T')[0] : '',
        created_at: c.created_at ? String(c.created_at).split('T')[0] : ''
      }));
    }

    return dbStore.customers;
  },

  // Distributors
  async getDistributors(): Promise<Distributor[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('distributors')
        .select('*')
        .order('ytd_sales', { ascending: false });
      if (error) throw new Error(`Supabase getDistributors error: ${error.message}`);
      return (data || []).map((d: any) => ({
        id: d.id,
        name: d.name,
        contact_person: d.contact_person,
        email: d.email,
        phone: d.phone,
        regional_hub: d.regional_hub,
        territory: d.territory,
        active_status: Boolean(d.active_status),
        supplied_products: Array.isArray(d.supplied_products) ? d.supplied_products : [],
        monthly_target: Number(d.monthly_target) || 0,
        ytd_sales: Number(d.ytd_sales) || 0,
        commission_rate: Number(d.commission_rate) || 8.5,
        created_at: d.created_at ? String(d.created_at).split('T')[0] : ''
      }));
    }

    return dbStore.distributors;
  },

  async createDistributor(data: Partial<Distributor>): Promise<Distributor> {
    if (isSupabaseConfigured && supabase) {
      const { data: inserted, error } = await supabase
        .from('distributors')
        .insert({
          name: data.name || 'New Regional Partner',
          contact_person: data.contact_person || 'Operations Lead',
          email: data.email || 'ops@partner.in',
          phone: data.phone || '+91 90000 00000',
          regional_hub: data.regional_hub || 'West Hub (Mumbai)',
          territory: data.territory || 'Regional Territory',
          active_status: data.active_status !== undefined ? Boolean(data.active_status) : true,
          supplied_products: Array.isArray(data.supplied_products) ? data.supplied_products : ['PULZON Original'],
          monthly_target: Number(data.monthly_target) || 1000000,
          ytd_sales: Number(data.ytd_sales) || 0,
          commission_rate: Number(data.commission_rate) || 8.5
        })
        .select('*')
        .single();
      if (error || !inserted) throw new Error(`Supabase createDistributor error: ${error?.message}`);
      return {
        id: inserted.id,
        name: inserted.name,
        contact_person: inserted.contact_person,
        email: inserted.email,
        phone: inserted.phone,
        regional_hub: inserted.regional_hub,
        territory: inserted.territory,
        active_status: Boolean(inserted.active_status),
        supplied_products: Array.isArray(inserted.supplied_products) ? inserted.supplied_products : [],
        monthly_target: Number(inserted.monthly_target) || 0,
        ytd_sales: Number(inserted.ytd_sales) || 0,
        commission_rate: Number(inserted.commission_rate) || 8.5,
        created_at: String(inserted.created_at).split('T')[0]
      };
    }

    const created: Distributor = {
      id: `dist-${Date.now()}`,
      name: data.name || 'New Regional Partner',
      contact_person: data.contact_person || 'Operations Lead',
      email: data.email || 'ops@partner.in',
      phone: data.phone || '+91 90000 00000',
      regional_hub: data.regional_hub || 'West Hub (Mumbai)',
      territory: data.territory || 'Regional Territory',
      active_status: data.active_status !== undefined ? Boolean(data.active_status) : true,
      supplied_products: Array.isArray(data.supplied_products) ? data.supplied_products : ['PULZON Original'],
      monthly_target: Number(data.monthly_target) || 1000000,
      ytd_sales: Number(data.ytd_sales) || 0,
      commission_rate: Number(data.commission_rate) || 8.5,
      created_at: new Date().toISOString().split('T')[0]
    };
    dbStore.distributors.unshift(created);
    saveStore(dbStore);
    return created;
  },

  async updateDistributor(id: string, updates: Partial<Distributor>): Promise<Distributor | null> {
    if (isSupabaseConfigured && supabase) {
      const payload: Record<string, any> = {};
      const fields = [
        'name', 'contact_person', 'email', 'phone', 'regional_hub',
        'territory', 'active_status', 'supplied_products', 'monthly_target',
        'ytd_sales', 'commission_rate'
      ] as const;
      for (const f of fields) {
        if ((updates as any)[f] !== undefined) payload[f] = (updates as any)[f];
      }
      const { data: d, error } = await supabase
        .from('distributors')
        .update(payload)
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(`Supabase updateDistributor error: ${error.message}`);
      if (!d) return null;
      return {
        id: d.id,
        name: d.name,
        contact_person: d.contact_person,
        email: d.email,
        phone: d.phone,
        regional_hub: d.regional_hub,
        territory: d.territory,
        active_status: Boolean(d.active_status),
        supplied_products: Array.isArray(d.supplied_products) ? d.supplied_products : [],
        monthly_target: Number(d.monthly_target) || 0,
        ytd_sales: Number(d.ytd_sales) || 0,
        commission_rate: Number(d.commission_rate) || 8.5,
        created_at: String(d.created_at).split('T')[0]
      };
    }

    const idx = dbStore.distributors.findIndex(d => d.id === id);
    if (idx === -1) return null;
    dbStore.distributors[idx] = { ...dbStore.distributors[idx], ...updates };
    saveStore(dbStore);
    return dbStore.distributors[idx];
  },

  // Product Reviews (Customer Feedback)
  async getReviews(productId?: string): Promise<ProductReview[]> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase
        .from('product_reviews')
        .select('*, products(name, flavour)')
        .order('created_at', { ascending: false });
      if (productId) query = query.eq('product_id', productId);
      const { data, error } = await query;
      if (error) throw new Error(`Supabase getReviews error: ${error.message}`);
      return (data || []).map((r: any) => ({
        id: r.id,
        product_id: r.product_id,
        product_name: r.products?.name || 'PULZON Beverage',
        flavour: r.products?.flavour || 'PULZON',
        customer_name: r.customer_name,
        rating: Number(r.rating) || 5,
        review_title: r.review_title,
        review_text: r.review_text,
        verified_purchase: Boolean(r.verified_purchase),
        created_at: r.created_at
      }));
    }

    const list = dbStore.reviews || [];
    return productId ? list.filter(r => r.product_id === productId) : list;
  },

  async createReview(data: {
    product_id: string;
    customer_name: string;
    rating: number;
    review_title: string;
    review_text: string;
  }): Promise<ProductReview> {
    const rating = Math.min(5, Math.max(1, Math.round(Number(data.rating) || 5)));
    if (!data.product_id || !data.customer_name || !data.review_text) {
      throw new Error('product_id, customer_name, and review_text are required');
    }

    if (isSupabaseConfigured && supabase) {
      const { data: inserted, error } = await supabase
        .from('product_reviews')
        .insert({
          product_id: data.product_id,
          customer_name: data.customer_name,
          rating,
          review_title: data.review_title || 'Verified Review',
          review_text: data.review_text,
          verified_purchase: true
        })
        .select('*, products(name, flavour)')
        .single();
      if (error || !inserted) throw new Error(`Supabase createReview error: ${error?.message}`);

      // Recalculate product rating & review count
      const { data: allForProd } = await supabase
        .from('product_reviews')
        .select('rating')
        .eq('product_id', data.product_id);
      if (allForProd && allForProd.length > 0) {
        const avg = allForProd.reduce((s: number, r: any) => s + Number(r.rating), 0) / allForProd.length;
        await supabase
          .from('products')
          .update({ rating: Number(avg.toFixed(1)), review_count: allForProd.length })
          .eq('id', data.product_id);
      }

      return {
        id: inserted.id,
        product_id: inserted.product_id,
        product_name: inserted.products?.name || 'PULZON Beverage',
        flavour: inserted.products?.flavour || 'PULZON',
        customer_name: inserted.customer_name,
        rating: Number(inserted.rating),
        review_title: inserted.review_title,
        review_text: inserted.review_text,
        verified_purchase: Boolean(inserted.verified_purchase),
        created_at: inserted.created_at
      };
    }

    const prod = dbStore.products.find(p => p.id === data.product_id);
    const created: ProductReview = {
      id: `rev-${Date.now()}`,
      product_id: data.product_id,
      product_name: prod?.name || 'PULZON Beverage',
      flavour: prod?.flavour || 'PULZON',
      customer_name: data.customer_name,
      rating,
      review_title: data.review_title || 'Verified Review',
      review_text: data.review_text,
      verified_purchase: true,
      created_at: new Date().toISOString()
    };
    dbStore.reviews = [created, ...(dbStore.reviews || [])];
    if (prod) {
      prod.review_count += 1;
    }
    saveStore(dbStore);
    return created;
  },

  // Platform Settings
  async getSettings(): Promise<PlatformSettings> {
    const defaults: PlatformSettings = {
      id: 'default',
      brand_name: 'PULZON Energy Drinks',
      brand_slogan: 'FUEL BEYOND LIMITS.',
      currency: 'INR (₹)',
      gst_rate: 5,
      low_stock_threshold: 5000,
      updated_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('platform_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();
      if (error || !data) return defaults;
      return {
        id: data.id,
        brand_name: data.brand_name,
        brand_slogan: data.brand_slogan,
        currency: data.currency,
        gst_rate: Number(data.gst_rate),
        low_stock_threshold: Number(data.low_stock_threshold),
        updated_at: data.updated_at
      };
    }

    return dbStore.settings || defaults;
  },

  async updateSettings(updates: Partial<PlatformSettings>): Promise<PlatformSettings> {
    const current = await this.getSettings();
    const next: PlatformSettings = {
      ...current,
      brand_name: updates.brand_name ?? current.brand_name,
      brand_slogan: updates.brand_slogan ?? current.brand_slogan,
      currency: updates.currency ?? current.currency,
      gst_rate: updates.gst_rate !== undefined ? Number(updates.gst_rate) : current.gst_rate,
      low_stock_threshold: updates.low_stock_threshold !== undefined ? Number(updates.low_stock_threshold) : current.low_stock_threshold,
      updated_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('platform_settings')
        .upsert(next);
      if (error) throw new Error(`Supabase updateSettings error: ${error.message}`);
      return next;
    }

    dbStore.settings = next;
    saveStore(dbStore);
    return next;
  },

  // Business Intelligence Calculations (supports optional date range)
  async getAnalytics(range?: { from?: string; to?: string }) {
    const [products, allOrders, customers, distributors, inventory, settings] = await Promise.all([
      this.getProducts(),
      this.getOrders(),
      this.getCustomers(),
      this.getDistributors(),
      this.getInventory(),
      this.getSettings()
    ]);

    const fromMs = range?.from ? new Date(range.from).getTime() : null;
    const toMs = range?.to ? new Date(`${range.to}T23:59:59.999Z`).getTime() : null;

    const orders = allOrders.filter(o => {
      const t = new Date(o.created_at).getTime();
      if (fromMs && t < fromMs) return false;
      if (toMs && t > toMs) return false;
      return true;
    });

    const isFiltered = Boolean(fromMs || toMs);
    const baseRevenue = isFiltered ? 0 : 25840000;
    const baseUnits = isFiltered ? 0 : 325680;
    const orderRevenue = orders.reduce((acc, o) => acc + o.total_amount, 0);
    const orderUnits = orders.reduce((acc, o) => acc + o.items.reduce((sum, i) => sum + i.quantity, 0), 0);

    const totalRevenue = baseRevenue + orderRevenue;
    const totalUnits = baseUnits + orderUnits;
    const totalCustomers = isFiltered
      ? new Set(orders.map(o => o.customer_email.toLowerCase())).size
      : 170 + customers.filter(c => c.customer_type === 'direct_consumer').length;
    const totalDistributors = Math.max(distributors.length, isFiltered ? distributors.length : 45);
    const salesGrowth = 18.6;

    const monthlyRevenue = isFiltered
      ? [
          {
            month: `${range?.from || 'Start'} → ${range?.to || 'Now'}`,
            revenue: Math.round(orderRevenue),
            units: orderUnits,
            customers: totalCustomers
          }
        ]
      : [
          { month: 'Apr 2026', revenue: 9800000, units: 18500, customers: 120 },
          { month: 'May 2026', revenue: 12100000, units: 22300, customers: 145 },
          { month: 'Jun 2026', revenue: 13940000 + orderRevenue, units: 26800 + orderUnits, customers: totalCustomers }
        ];

    const flavourSales = [
      { name: 'Classic / Original', percentage: 40.5, value: Math.round(totalRevenue * 0.405), units: Math.round(totalUnits * 0.405), color: '#A3E635' },
      { name: 'Sugar-Free Berry', percentage: 28.7, value: Math.round(totalRevenue * 0.287), units: Math.round(totalUnits * 0.287), color: '#38BDF8' },
      { name: 'Electrolyte Tropical', percentage: 19.3, value: Math.round(totalRevenue * 0.193), units: Math.round(totalUnits * 0.193), color: '#FB923C' },
      { name: 'Botanical Wellness', percentage: 11.5, value: Math.round(totalRevenue * 0.115), units: Math.round(totalUnits * 0.115), color: '#86EFAC' }
    ];

    const topCustomers = customers
      .filter(c => c.customer_type !== 'direct_consumer')
      .sort((a, b) => b.total_spent - a.total_spent)
      .slice(0, 10);

    const totalDistSales = Math.max(1, distributors.reduce((s, x) => s + x.ytd_sales, 0));
    const regionalSales = distributors.map(d => ({
      hub: d.regional_hub,
      sales: d.ytd_sales,
      target: d.monthly_target * 6,
      share: Number(((d.ytd_sales / totalDistSales) * 100).toFixed(1))
    }));

    // Live inventory stock grouped by product category
    const categoryTotals = new Map<string, number>();
    for (const p of products) {
      categoryTotals.set(p.category, (categoryTotals.get(p.category) || 0) + p.stock_quantity);
    }
    const inventoryStatus = Array.from(categoryTotals.entries()).map(([category, stock]) => ({
      category,
      stock
    }));

    // Live per-product sales & profitability derived from products + order_items
    const soldMap = new Map<string, { units: number; revenue: number }>();
    for (const ord of orders) {
      for (const item of ord.items) {
        const prev = soldMap.get(item.product_id) || { units: 0, revenue: 0 };
        soldMap.set(item.product_id, {
          units: prev.units + item.quantity,
          revenue: prev.revenue + item.total_price
        });
      }
    }

    const profitability = products.map(p => {
      const effectivePrice = p.discount_percent > 0 ? Math.round(p.price * (1 - p.discount_percent / 100)) : p.price;
      const estimatedCogs = Math.round(p.price * 0.28);
      const margin = effectivePrice > 0 ? Number((((effectivePrice - estimatedCogs) / effectivePrice) * 100).toFixed(1)) : 0;
      const sold = soldMap.get(p.id) || { units: 0, revenue: 0 };
      return {
        id: p.id,
        name: p.name,
        flavour: p.flavour,
        sku: p.sku,
        status: p.status,
        retailPrice: effectivePrice,
        cogs: estimatedCogs,
        margin,
        unitsSold: sold.units,
        orderRevenue: sold.revenue,
        stockQuantity: p.stock_quantity,
        rating: p.rating,
        reviewCount: p.review_count
      };
    });

    const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock_quantity, 0);
    const repeatCustomers = customers.filter(c => c.total_orders > 1).length;
    const repeatPurchaseRate = customers.length > 0 ? Number(((repeatCustomers / customers.length) * 100).toFixed(1)) : 0;
    const averageOrderValue = orders.length > 0
      ? Math.round(orders.reduce((s, o) => s + o.total_amount, 0) / orders.length)
      : Math.round(totalRevenue / (325680 / 12));

    return {
      kpi: {
        totalRevenue,
        totalUnitsSold: totalUnits,
        totalBusinessCustomers: 170,
        totalDirectCustomers: customers.length,
        totalDistributors,
        salesGrowth,
        activeProductsCount: products.filter(p => p.status === 'active').length,
        averageOrderValue,
        repeatPurchaseRate,
        inventoryValue
      },
      monthlyRevenue,
      flavourSales,
      topCustomers,
      regionalSales,
      inventoryStatus,
      profitability,
      recentOrders: orders.slice(0, 8),
      lowStockAlerts: inventory.filter(i => i.current_stock <= settings.low_stock_threshold)
    };
  }
};
