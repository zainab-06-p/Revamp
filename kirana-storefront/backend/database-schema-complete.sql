-- ============================================================================
-- COMPLETE DATABASE SCHEMA FOR DYNAMIC STOREFRONT BUILDER
-- Run this in Supabase SQL editor to create all necessary tables
-- ============================================================================

-- ============================================================================
-- AUTHENTICATION & SESSIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  email TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'customer', -- 'customer', 'admin', 'staff'
  status TEXT DEFAULT 'active', -- 'active', 'inactive', 'banned'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(shop_slug, email)
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- ORDERS & ORDER TRACKING
-- ============================================================================

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  order_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, confirmed, processing, ready, out-for-delivery, delivered, cancelled
  items JSONB NOT NULL, -- [{name, quantity, price, custom_options}]
  total_amount DECIMAL NOT NULL,
  payment_status TEXT DEFAULT 'pending', -- pending, paid, failed, refunded
  delivery_address TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  special_instructions TEXT,
  estimated_delivery_time TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  message TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- APPOINTMENTS & SCHEDULING
-- ============================================================================

CREATE TABLE IF NOT EXISTS appointment_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  date DATE NOT NULL,
  time_start TIME NOT NULL,
  time_end TIME NOT NULL,
  service_type TEXT NOT NULL, -- 'consultation', 'haircut', 'facial', etc.
  provider_name TEXT,
  max_capacity INT DEFAULT 1,
  booked_count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(shop_slug, date, time_start, service_type)
);

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  slot_id UUID NOT NULL REFERENCES appointment_slots(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  service_type TEXT NOT NULL,
  status TEXT DEFAULT 'confirmed', -- confirmed, completed, cancelled, no-show
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- REVIEWS & TESTIMONIALS
-- ============================================================================

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  content TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, approved, rejected, spam
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- ADMIN TASKS & WORKFLOW
-- ============================================================================

CREATE TABLE IF NOT EXISTS admin_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  task_type TEXT NOT NULL, -- 'order_confirmation', 'refund_request', 'appointment_reminder'
  reference_id UUID, -- order_id, appointment_id, etc.
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- pending, completed, acknowledged
  priority TEXT DEFAULT 'normal', -- low, normal, high, urgent
  assigned_to TEXT,
  due_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- PRODUCTS & INVENTORY (OPTIONAL)
-- ============================================================================

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT,
  description TEXT,
  price DECIMAL NOT NULL,
  currency TEXT DEFAULT 'INR',
  stock_quantity INT DEFAULT 0,
  sku TEXT,
  image_url TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug) ON DELETE CASCADE,
  title TEXT,
  image_url TEXT NOT NULL,
  category TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_tasks ENABLE ROW LEVEL SECURITY;

-- Customers can view their own data
CREATE POLICY "customers_select" ON customers
  FOR SELECT USING (id = auth.uid());

-- Customers can update their own data
CREATE POLICY "customers_update" ON customers
  FOR UPDATE USING (id = auth.uid());

-- Orders: customers can only see their own orders
CREATE POLICY "orders_select" ON orders
  FOR SELECT USING (
    customer_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM customers 
      WHERE id = auth.uid() 
      AND role = 'admin' 
      AND shop_slug = orders.shop_slug
    )
  );

-- Appointments: customers can only see their own
CREATE POLICY "appointments_select" ON appointments
  FOR SELECT USING (
    customer_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM customers 
      WHERE id = auth.uid() 
      AND role = 'admin' 
      AND shop_slug = appointments.shop_slug
    )
  );

-- Reviews: public can see approved reviews
CREATE POLICY "reviews_select" ON reviews
  FOR SELECT USING (status = 'approved');

-- Admin tasks: only admins can see their shop's tasks
CREATE POLICY "admin_tasks_select" ON admin_tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM customers 
      WHERE id = auth.uid() 
      AND role = 'admin' 
      AND shop_slug = admin_tasks.shop_slug
    )
  );

-- ============================================================================
-- USEFUL VIEWS
-- ============================================================================

-- View for dashboard stats
CREATE OR REPLACE VIEW dashboard_stats AS
SELECT 
  s.slug,
  COUNT(DISTINCT o.id) as total_orders,
  COUNT(DISTINCT CASE WHEN o.status = 'pending' THEN o.id END) as pending_orders,
  COUNT(DISTINCT a.id) as total_appointments,
  COUNT(DISTINCT r.id) as total_reviews,
  ROUND(AVG(r.rating), 1) as average_rating
FROM shops s
LEFT JOIN orders o ON s.slug = o.shop_slug
LEFT JOIN appointments a ON s.slug = a.shop_slug
LEFT JOIN reviews r ON s.slug = r.shop_slug AND r.status = 'approved'
GROUP BY s.slug;

-- View for pending admin tasks
CREATE OR REPLACE VIEW pending_tasks_view AS
SELECT 
  id,
  shop_slug,
  task_type,
  title,
  priority,
  created_at,
  (SELECT COUNT(*) FROM admin_tasks 
   WHERE shop_slug = admin_tasks.shop_slug 
   AND status = 'pending') as pending_count
FROM admin_tasks
WHERE status = 'pending'
ORDER BY priority DESC, created_at ASC;

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_customers_shop_role ON customers(shop_slug, role);
CREATE INDEX IF NOT EXISTS idx_orders_shop_status_date ON orders(shop_slug, status, created_at);
CREATE INDEX IF NOT EXISTS idx_appointments_shop_date ON appointment_slots(shop_slug, date);
CREATE INDEX IF NOT EXISTS idx_reviews_shop_rating_date ON reviews(shop_slug, status, rating, created_at);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update trigger to tables
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_tasks_updated_at BEFORE UPDATE ON admin_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Clean expired sessions daily
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

-- All tables created successfully!
-- Next steps:
-- 1. Run backend route implementations
-- 2. Set up frontend service layer
-- 3. Create React pages and components
-- 4. Configure server.js with all routes
