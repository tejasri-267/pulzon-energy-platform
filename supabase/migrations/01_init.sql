-- PULZON Energy Drinks - PostgreSQL Database Schema & Migration
-- Supports Supabase PostgreSQL with RLS, Transactions, and Triggers

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES & ROLES
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'customer', 'distributor_manager')) DEFAULT 'customer',
  avatar_url TEXT,
  phone TEXT,
  company TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PRODUCT CATEGORIES
CREATE TABLE IF NOT EXISTS product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  flavour TEXT NOT NULL,
  category_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  short_description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  discount_percent NUMERIC(5, 2) DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  compare_price NUMERIC(10, 2),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'draft')) DEFAULT 'active',
  ingredients TEXT NOT NULL,
  nutritional_info JSONB NOT NULL DEFAULT '{}'::jsonb,
  caffeine_content TEXT NOT NULL DEFAULT '160mg',
  volume_ml INT NOT NULL DEFAULT 330,
  pack_size TEXT NOT NULL DEFAULT '12-Pack (330ml Cans)',
  rating NUMERIC(2, 1) DEFAULT 4.9,
  review_count INT DEFAULT 128,
  is_featured BOOLEAN DEFAULT false,
  is_new BOOLEAN DEFAULT false,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PRODUCT IMAGES (Four-Image HI°BRID layout gallery per product)
CREATE TABLE IF NOT EXISTS product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type TEXT NOT NULL CHECK (image_type IN ('primary_can', 'lifestyle', 'flavour_fruit', 'multipack')),
  display_order INT DEFAULT 1,
  alt_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. INVENTORY
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID UNIQUE NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  current_stock INT NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  low_stock_threshold INT NOT NULL DEFAULT 500,
  reserved_stock INT NOT NULL DEFAULT 0,
  warehouse_location TEXT DEFAULT 'Hub Mumbai Central - Bay A4',
  last_restocked_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. INVENTORY TRANSACTIONS (Audit Trail)
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  change_quantity INT NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('purchase', 'restock', 'adjustment', 'return', 'initial')),
  reference_id TEXT,
  notes TEXT,
  created_by TEXT DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  customer_type TEXT NOT NULL CHECK (customer_type IN ('direct_consumer', 'b2b_gym', 'b2b_college', 'b2b_corporate', 'b2b_sports_club')) DEFAULT 'direct_consumer',
  total_spent NUMERIC(12, 2) DEFAULT 0,
  total_orders INT DEFAULT 0,
  last_order_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. DISTRIBUTORS
CREATE TABLE IF NOT EXISTS distributors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  regional_hub TEXT NOT NULL,
  territory TEXT NOT NULL,
  active_status BOOLEAN DEFAULT true,
  supplied_products TEXT[] DEFAULT '{}',
  monthly_target NUMERIC(12, 2) DEFAULT 500000,
  ytd_sales NUMERIC(12, 2) DEFAULT 0,
  commission_rate NUMERIC(4, 2) DEFAULT 8.50,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  phone TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'test_checkout',
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')) DEFAULT 'paid',
  order_status TEXT NOT NULL CHECK (order_status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')) DEFAULT 'processing',
  subtotal NUMERIC(10, 2) NOT NULL,
  discount_amount NUMERIC(10, 2) DEFAULT 0,
  delivery_fee NUMERIC(10, 2) DEFAULT 0,
  tax_amount NUMERIC(10, 2) DEFAULT 0,
  total_amount NUMERIC(10, 2) NOT NULL,
  tracking_number TEXT,
  notes TEXT,
  cancel_status TEXT NOT NULL CHECK (cancel_status IN ('none', 'requested', 'approved', 'rejected')) DEFAULT 'none',
  cancel_reason TEXT,
  cancel_requested_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_sku TEXT NOT NULL,
  flavour TEXT NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  total_price NUMERIC(10, 2) NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  payment_gateway TEXT NOT NULL DEFAULT 'PULZON Verified Gateway (Sandbox Mode)',
  transaction_reference TEXT UNIQUE NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('success', 'pending', 'failed', 'refunded')) DEFAULT 'success',
  payment_details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. PRODUCT REVIEWS
CREATE TABLE IF NOT EXISTS product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_title TEXT NOT NULL,
  review_text TEXT NOT NULL,
  verified_purchase BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. WISHLISTS
CREATE TABLE IF NOT EXISTS wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(customer_id, product_id)
);

-- 14. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. PLATFORM SETTINGS
CREATE TABLE IF NOT EXISTS platform_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  brand_name TEXT NOT NULL DEFAULT 'PULZON Energy Drinks',
  brand_slogan TEXT NOT NULL DEFAULT 'FUEL BEYOND LIMITS.',
  currency TEXT NOT NULL DEFAULT 'INR (₹)',
  gst_rate NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
  low_stock_threshold INT NOT NULL DEFAULT 5000,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES FOR HIGH-PERFORMANCE BI & LOOKUPS
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_flavour ON products(flavour);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE distributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read platform settings" ON platform_settings
  FOR SELECT TO anon, authenticated USING (true);

-- Product catalog & gallery metadata are readable by everyone when active
CREATE POLICY "Public can view active products" ON products
  FOR SELECT TO anon, authenticated USING (status = 'active');

CREATE POLICY "Public can view product categories" ON product_categories
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can view product images" ON product_images
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can view product reviews" ON product_reviews
  FOR SELECT TO anon, authenticated USING (true);

-- Profiles: Users can view and edit their own profiles
CREATE POLICY "Users can manage own profile" ON profiles
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Orders: Users can read their own orders; service_role backend manages all
CREATE POLICY "Customers view own orders" ON orders
  FOR SELECT TO authenticated
  USING (customer_email = ((SELECT auth.jwt()) ->> 'email'));

CREATE POLICY "Customers view own order items" ON order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
        AND orders.customer_email = ((SELECT auth.jwt()) ->> 'email')
    )
  );

-- ATOMIC STORED PROCEDURE FOR SAFE ORDER PLACEMENT AND STOCK DEDUCTION
CREATE OR REPLACE FUNCTION place_order_safely(
  p_order_number TEXT,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_shipping_address TEXT,
  p_city TEXT,
  p_state TEXT,
  p_postal_code TEXT,
  p_phone TEXT,
  p_payment_method TEXT,
  p_items JSONB,
  p_delivery_fee NUMERIC DEFAULT 0,
  p_discount_amount NUMERIC DEFAULT 0
) RETURNS JSONB
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order_id UUID;
  v_item RECORD;
  v_product RECORD;
  v_subtotal NUMERIC := 0;
  v_total NUMERIC := 0;
  v_item_total NUMERIC := 0;
BEGIN
  -- 1. Validate all items exist and have sufficient stock
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(
    product_id UUID,
    quantity INT,
    unit_price NUMERIC
  ) LOOP
    SELECT id, name, stock_quantity, status INTO v_product
    FROM products
    WHERE id = v_item.product_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product with ID % not found.', v_item.product_id;
    END IF;

    IF v_product.status != 'active' THEN
      RAISE EXCEPTION 'Product % is currently not available for purchase.', v_product.name;
    END IF;

    IF v_product.stock_quantity < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product %. Requested: %, Available: %',
        v_product.name, v_item.quantity, v_product.stock_quantity;
    END IF;

    v_item_total := v_item.unit_price * v_item.quantity;
    v_subtotal := v_subtotal + v_item_total;
  END LOOP;

  v_total := v_subtotal - p_discount_amount + p_delivery_fee;

  -- 2. Insert Order
  INSERT INTO orders (
    order_number, customer_email, customer_name,
    shipping_address, city, state, postal_code, phone,
    payment_method, payment_status, order_status,
    subtotal, discount_amount, delivery_fee, total_amount
  ) VALUES (
    p_order_number, p_customer_email, p_customer_name,
    p_shipping_address, p_city, p_state, p_postal_code, p_phone,
    p_payment_method, 'paid', 'processing',
    v_subtotal, p_discount_amount, p_delivery_fee, v_total
  ) RETURNING id INTO v_order_id;

  -- 3. Insert Items and Deduct Inventory Safely
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(
    product_id UUID,
    product_name TEXT,
    product_sku TEXT,
    flavour TEXT,
    quantity INT,
    unit_price NUMERIC,
    image_url TEXT
  ) LOOP
    v_item_total := v_item.unit_price * v_item.quantity;

    INSERT INTO order_items (
      order_id, product_id, product_name, product_sku, flavour,
      unit_price, quantity, total_price, image_url
    ) VALUES (
      v_order_id, v_item.product_id, v_item.product_name, v_item.product_sku, v_item.flavour,
      v_item.unit_price, v_item.quantity, v_item_total, v_item.image_url
    );

    -- Deduct stock from products table
    UPDATE products
    SET stock_quantity = stock_quantity - v_item.quantity,
        updated_at = NOW()
    WHERE id = v_item.product_id;

    -- Update inventory table
    UPDATE inventory
    SET current_stock = current_stock - v_item.quantity,
        updated_at = NOW()
    WHERE product_id = v_item.product_id;

    -- Record transaction audit
    INSERT INTO inventory_transactions (
      product_id, change_quantity, transaction_type, reference_id, notes
    ) VALUES (
      v_item.product_id, -v_item.quantity, 'purchase', p_order_number, 'Customer order checkout deduction'
    );
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', p_order_number,
    'total_amount', v_total
  );
END;
$$ LANGUAGE plpgsql;
