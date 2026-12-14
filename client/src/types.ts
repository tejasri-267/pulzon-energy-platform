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

export interface CartItem {
  product: Product;
  quantity: number;
  packSize: string;
  unitPrice: number;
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

export interface SystemHealth {
  status: string;
  timestamp: string;
  uptime_seconds: number;
  database: {
    status: string;
    type: string;
    latency_ms: number;
    supabase_configured: boolean;
  };
  system: {
    memory_rss_mb: number;
    memory_heap_mb: number;
    node_version: string;
    environment: string;
  };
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

export interface ProductProfitability {
  id: string;
  name: string;
  flavour: string;
  sku: string;
  status: string;
  retailPrice: number;
  cogs: number;
  margin: number;
  unitsSold: number;
  orderRevenue: number;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
}

export interface AnalyticsData {
  kpi: {
    totalRevenue: number;
    totalUnitsSold: number;
    totalBusinessCustomers: number;
    totalDirectCustomers: number;
    totalDistributors: number;
    salesGrowth: number;
    activeProductsCount: number;
    averageOrderValue: number;
    repeatPurchaseRate: number;
    inventoryValue: number;
  };
  monthlyRevenue: {
    month: string;
    revenue: number;
    units: number;
    customers: number;
  }[];
  flavourSales: {
    name: string;
    percentage: number;
    value: number;
    units: number;
    color: string;
  }[];
  topCustomers: Customer[];
  regionalSales: {
    hub: string;
    sales: number;
    target: number;
    share: number;
  }[];
  inventoryStatus: {
    category: string;
    stock: number;
  }[];
  profitability: ProductProfitability[];
  recentOrders: Order[];
  lowStockAlerts: InventoryRecord[];
}
