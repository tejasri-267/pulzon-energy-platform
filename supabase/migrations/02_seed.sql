-- PULZON Energy Drinks - Initial Realistic Production Seed Data

INSERT INTO product_categories (id, name, slug, description, display_order)
VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Core Performance', 'core-performance', 'Zero-sugar clean energy infused with natural electrolytes and green tea extract.', 1),
  ('c1000000-0000-0000-0000-000000000002', 'Botanical Wellness', 'botanical-wellness', 'Functional sparkling beverages with adaptogens and real fruit essence.', 2),
  ('c1000000-0000-0000-0000-000000000003', 'Hydration Recovery', 'hydration-recovery', 'Electrolyte-dense hydration designed for post-training replenishment.', 3)
ON CONFLICT (name) DO NOTHING;

INSERT INTO products (
  id, sku, name, slug, flavour, category_id, description, short_description,
  price, discount_percent, compare_price, stock_quantity, status,
  ingredients, nutritional_info, caffeine_content, volume_ml, pack_size, rating, review_count, is_featured, is_new, image_url
) VALUES
(
  'a1000000-0000-0000-0000-000000000001',
  'PLZ-BER-001',
  'PULZON Berry Blast',
  'pulzon-berry-blast',
  'Berry Blast',
  'c1000000-0000-0000-0000-000000000001',
  'An ethereal blend of wild mountain blueberries, crushed acai and electric blue raspberries. Infused with 160mg of clean organic green coffee bean caffeine, potassium electrolytes, and B-vitamin complex. Finished in a matte-satin aluminium slim can.',
  'Wild mountain blueberries & electric raspberries with zero crash.',
  180.00,
  10.00,
  200.00,
  42500,
  'active',
  'Carbonated Mountain Spring Water, Organic Blue Raspberry Essence, Acai Berry Extract, Natural Caffeine (Green Coffee Bean), B-Complex (B3, B5, B6, B12), L-Theanine, Himalayan Pink Rock Salt, Citric Acid, Stevia Leaf Extract.',
  '{"calories": 5, "total_carbs": "1g", "sugars": "0g", "sodium": "45mg", "potassium": "120mg", "caffeine": "160mg", "vitamin_b12": "100% DV"}',
  '160mg',
  330,
  'Pack of 12 (330ml)',
  4.9,
  342,
  true,
  false,
  '/images/products/berry-blast/can.jpg'
),
(
  'a1000000-0000-0000-0000-000000000002',
  'PLZ-TRP-002',
  'PULZON Tropical Thunder',
  'pulzon-tropical-thunder',
  'Tropical Thunder',
  'c1000000-0000-0000-0000-000000000001',
  'Sun-drenched Alphonso mango, velvety peach-orange, and golden passionfruit nectar. Formulated with fast-absorbing sodium and magnesium electrolytes to sustain your peak physical and cognitive throughput without jitters.',
  'Alphonso mango & velvety peach nectar with fast-acting electrolytes.',
  180.00,
  15.00,
  210.00,
  38200,
  'active',
  'Sparkling Purified Water, Alphonso Mango Pulp (Natural Extract), Ripe Peach Nectar, Natural Caffeine, Magnesium Citrate, Vitamin C (Ascorbic Acid), Taurine, Beta-Carotene (for natural colour), Monk Fruit.',
  '{"calories": 10, "total_carbs": "2g", "sugars": "0g", "sodium": "35mg", "magnesium": "80mg", "caffeine": "160mg", "vitamin_c": "150% DV"}',
  '160mg',
  330,
  'Pack of 12 (330ml)',
  4.8,
  289,
  true,
  true,
  '/images/products/tropical-thunder/can.jpg'
),
(
  'a1000000-0000-0000-0000-000000000003',
  'PLZ-WML-003',
  'PULZON Watermelon Rush',
  'pulzon-watermelon-rush',
  'Watermelon Rush',
  'c1000000-0000-0000-0000-000000000002',
  'Crisp summer watermelon paired with crushed sage leaves and refreshing cool mint. Engineered for ultra-clean daily hydration, mental clarity and sustained drive.',
  'Crisp summer watermelon with crushed sage and cooling mint.',
  185.00,
  5.00,
  195.00,
  31200,
  'active',
  'Carbonated Artesian Water, Cold-Pressed Watermelon Distillate, Fresh Sage Extract, Peppermint Oil, Natural Caffeine, L-Citrulline, Potassium Citrate, Organic Cane Invert, Citric Acid.',
  '{"calories": 8, "total_carbs": "1.5g", "sugars": "0g", "sodium": "40mg", "potassium": "150mg", "caffeine": "160mg", "l_citrulline": "500mg"}',
  '160mg',
  330,
  'Pack of 12 (330ml)',
  4.9,
  195,
  true,
  false,
  '/images/products/watermelon-rush/can.jpg'
),
(
  'a1000000-0000-0000-0000-000000000004',
  'PLZ-GVA-004',
  'PULZON Guava Storm',
  'pulzon-guava-storm',
  'Guava Storm',
  'c1000000-0000-0000-0000-000000000002',
  'Exotic pink Allahabad guava, tart botanical forest green gooseberry, and adaptogenic Ashwagandha root. Delivers laser focus and smooth, tranquil endurance under intense pressure.',
  'Exotic pink guava and forest botanicals with adaptogenic Ashwagandha.',
  190.00,
  0.00,
  190.00,
  24800,
  'active',
  'Filtered Artesian Water, Pink Guava Puree Essence, Indian Gooseberry (Amla) Extract, KSM-66 Ashwagandha, Natural Green Tea Caffeine, Zinc Gluconate, Niacinamide, Stevia.',
  '{"calories": 12, "total_carbs": "2g", "sugars": "0g", "zinc": "5mg", "ashwagandha": "300mg", "caffeine": "140mg", "vitamin_b3": "100% DV"}',
  '140mg',
  330,
  'Pack of 12 (330ml)',
  4.7,
  164,
  false,
  true,
  '/images/products/guava-storm/can.jpg'
),
(
  'a1000000-0000-0000-0000-000000000005',
  'PLZ-CTR-005',
  'PULZON Citrus Voltage',
  'pulzon-citrus-voltage',
  'Citrus Voltage',
  'c1000000-0000-0000-0000-000000000001',
  'Zesty Italian bergamot, Meyer lemon, and Key lime splash charged with Himalayan trace minerals. Provides instant sensory awakening and cellular hydration.',
  'Meyer lemon, Key lime & Italian bergamot charged with trace minerals.',
  175.00,
  8.00,
  190.00,
  29400,
  'active',
  'Carbonated Purified Water, Meyer Lemon Juice Concentrate, Key Lime Distillate, Bergamot Peel Extract, Natural Guarana Caffeine, Calcium Lactate, Sodium Chloride, B-Complex Vitamins.',
  '{"calories": 5, "total_carbs": "1g", "sugars": "0g", "sodium": "50mg", "calcium": "60mg", "caffeine": "160mg", "vitamin_b6": "120% DV"}',
  '160mg',
  330,
  'Pack of 12 (330ml)',
  4.9,
  210,
  true,
  false,
  '/images/products/citrus-voltage/can.jpg'
),
(
  'a1000000-0000-0000-0000-000000000006',
  'PLZ-ORG-006',
  'PULZON Original (Fuel Beyond Limits)',
  'pulzon-original',
  'PULZON Original',
  'c1000000-0000-0000-0000-000000000001',
  'The flagship signature creation. Matte obsidian black aluminium with polished chrome accents and radioactive neon green lightning. Crisp, invigorating electric citrus-berry surge with the full proprietary PULZON Velocity matrix (Caffeine, Taurine, Inositol, L-Carnitine and Ginseng).',
  'The flagship formula: intense clean energy, hyper-focus, and zero compromise.',
  195.00,
  12.00,
  220.00,
  48500,
  'active',
  'Carbonated Spring Water, Proprietary PULZON Matrix (Natural Caffeine 180mg, Taurine 1000mg, Panax Ginseng Extract, L-Carnitine, Inositol), Glucuronolactone, Vitamins B2, B3, B6, B12, Citric Acid, Natural Flavours.',
  '{"calories": 0, "total_carbs": "0g", "sugars": "0g", "sodium": "60mg", "taurine": "1000mg", "caffeine": "180mg", "vitamin_b12": "250% DV"}',
  '180mg',
  330,
  'Pack of 12 (330ml)',
  5.0,
  512,
  true,
  false,
  '/images/products/pulzon-original/can.jpg'
)
ON CONFLICT (sku) DO NOTHING;

-- INVENTORY INITIAL SEED
INSERT INTO inventory (product_id, current_stock, low_stock_threshold, warehouse_location)
SELECT id, stock_quantity, 5000, 'Central Warehouse - Hub Mumbai'
FROM products
ON CONFLICT (product_id) DO UPDATE SET current_stock = EXCLUDED.current_stock;

-- DISTRIBUTORS (45 across 5 hubs)
INSERT INTO distributors (name, contact_person, email, phone, regional_hub, territory, active_status, monthly_target, ytd_sales)
VALUES
  ('Apex Beverages Logistics', 'Rajesh Sharma', 'dist.west@apexbev.in', '+91 98201 11223', 'West Hub (Mumbai)', 'Maharashtra & Goa', true, 1200000, 6840000),
  ('Northern Surge Distribution', 'Vikram Malhotra', 'north@surgedist.in', '+91 98110 44556', 'North Hub (Delhi NCR)', 'Delhi NCR, Punjab, Haryana', true, 1500000, 8920000),
  ('Deccan Hydration Partners', 'Ananya Reddy', 'sales@deccanhydration.com', '+91 94480 77889', 'South Hub (Bengaluru)', 'Karnataka, Tamil Nadu, Kerala', true, 1400000, 7850000),
  ('Eastern Wave Distribution', 'Subhash Mukherjee', 'contact@easternwave.co.in', '+91 98300 22334', 'East Hub (Kolkata)', 'West Bengal, Odisha, Assam', true, 800000, 4210000),
  ('Telangana FastLogix', 'Kiran Kumar', 'kiran@fastlogix.in', '+91 98490 55667', 'Central Hub (Hyderabad)', 'Telangana & Andhra Pradesh', true, 900000, 5120000)
ON CONFLICT DO NOTHING;

-- TOP B2B CUSTOMERS (Matching Dashboard Reference)
INSERT INTO customers (name, email, customer_type, total_spent, total_orders)
VALUES
  ('FitPro Gyms Pvt. Ltd.', 'accounts@fitprogyms.com', 'b2b_gym', 2860000, 48),
  ('PowerHouse Fitness', 'procurement@powerhouse.fit', 'b2b_gym', 2140000, 36),
  ('EduFit Colleges Network', 'campus@edufit.edu.in', 'b2b_college', 1890000, 30),
  ('Health First Hospitals Cafes', 'vendor@healthfirst.org', 'b2b_corporate', 1520000, 24),
  ('Corporate Connect Ltd.', 'wellness@corpconnect.com', 'b2b_corporate', 1370000, 22),
  ('Sports Arena India', 'inventory@sportsarena.in', 'b2b_sports_club', 1180000, 19),
  ('Muscle Mania Gym Chain', 'orders@musclemania.in', 'b2b_gym', 960000, 16),
  ('Wellness Clinics Group', 'supply@wellnessclinics.com', 'b2b_corporate', 790000, 14),
  ('Rapid Fitness Club', 'ops@rapidfitness.in', 'b2b_gym', 650000, 11),
  ('TrainHard Academy', 'admin@trainhard.academy', 'b2b_sports_club', 580000, 9),
  ('Aryan Patel (Direct Consumer)', 'aryan.patel@pulzonfan.com', 'direct_consumer', 18450, 6)
ON CONFLICT DO NOTHING;
