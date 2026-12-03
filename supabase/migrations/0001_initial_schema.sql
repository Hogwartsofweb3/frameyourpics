-- =============================================================================
-- FrameYourPics (frameyourpics.com) — Initial PostgreSQL Schema + Strict RLS
-- Model: v2.0 Curated, Operator-Fulfilled Custom Photo Framing Platform
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('customer', 'staff', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE product_status AS ENUM ('active', 'draft', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE supplier_status AS ENUM ('active', 'paused', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM (
    'pending_payment',
    'order_received',
    'confirmed',
    'in_production',
    'quality_check',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'refunded'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded', 'partially_refunded');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE fulfilment_route AS ENUM ('hub', 'direct', 'hybrid');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE fulfilment_status AS ENUM (
    'awaiting_dispatch',
    'dispatched',
    'vendor_confirmed',
    'in_production',
    'ready_for_qc',
    'completed',
    'reassigned',
    'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE supplier_payment_status AS ENUM ('owed', 'paid', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE issue_status AS ENUM ('open', 'under_review', 'remake_ordered', 'refunded', 'resolved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 2. CORE TABLES
-- -----------------------------------------------------------------------------

-- Users (extends auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Customer Delivery Addresses
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home',
  recipient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT,
  lga_area TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Nigeria',
  postal_code TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Internal Suppliers Directory (STRICTLY HIDDEN FROM CUSTOMERS)
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT,
  location TEXT NOT NULL,
  specialities TEXT NOT NULL DEFAULT '',
  lead_time_days INTEGER NOT NULL DEFAULT 3,
  reliability_score NUMERIC(5,2) NOT NULL DEFAULT 95.00,
  payment_terms TEXT NOT NULL DEFAULT 'Weekly settlement',
  bank_name TEXT,
  bank_account_number TEXT,
  bank_account_name TEXT,
  notes TEXT,
  status supplier_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Curated Frame Products (Publicly visible without supplier IDs via view/API)
CREATE TABLE IF NOT EXISTS public.frame_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  material TEXT NOT NULL, -- Wood, Metal, PVC
  style TEXT NOT NULL,    -- Classic, Contemporary, Minimalist, Floating, Gallery
  colour TEXT NOT NULL,
  colour_hex TEXT NOT NULL DEFAULT '#4A3728',
  frame_width_mm NUMERIC(6,2) NOT NULL DEFAULT 22.0,
  frame_depth_mm NUMERIC(6,2) NOT NULL DEFAULT 28.0,
  rebate_mm NUMERIC(6,2) NOT NULL DEFAULT 6.0,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  texture_assets JSONB NOT NULL DEFAULT '{}'::jsonb, -- { cornerUrl, edgeUrl, colorHex, grainStyle }
  primary_supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  backup_supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  lead_time_days INTEGER NOT NULL DEFAULT 3,
  allow_empty_frame BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status product_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Frame Size Variants (Vendor Cost hidden from customers)
CREATE TABLE IF NOT EXISTS public.frame_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.frame_products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL UNIQUE,
  size_label TEXT NOT NULL,          -- e.g., '5x7', 'A5', '8x10', 'A4', '11x14', 'A3', '16x20', 'A2'
  inner_width_mm NUMERIC(8,2) NOT NULL,
  inner_height_mm NUMERIC(8,2) NOT NULL,
  weight_kg NUMERIC(6,2) NOT NULL DEFAULT 1.0,
  cost_price INTEGER NOT NULL,       -- NGN whole naira (vendor cost)
  selling_price INTEGER NOT NULL,    -- NGN whole naira (framed print retail)
  empty_frame_price INTEGER NOT NULL,-- NGN whole naira (empty frame only retail)
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mat / Mount Options
CREATE TABLE IF NOT EXISTS public.mat_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  colour_name TEXT NOT NULL,
  colour_hex TEXT NOT NULL DEFAULT '#F6F3EC',
  width_mm INTEGER NOT NULL DEFAULT 50,
  cost_price INTEGER NOT NULL DEFAULT 0,
  selling_price INTEGER NOT NULL DEFAULT 0,
  is_available BOOLEAN NOT NULL DEFAULT true
);

-- Glass / Glazing Options
CREATE TABLE IF NOT EXISTS public.glass_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_anti_glare BOOLEAN NOT NULL DEFAULT false,
  is_acrylic BOOLEAN NOT NULL DEFAULT false,
  cost_price INTEGER NOT NULL DEFAULT 0,
  selling_price INTEGER NOT NULL DEFAULT 0,
  is_available BOOLEAN NOT NULL DEFAULT true
);

-- Customer Uploaded Photo Assets (Stored privately in Cloudflare R2)
CREATE TABLE IF NOT EXISTS public.photo_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  guest_session_id TEXT,
  storage_key TEXT NOT NULL,        -- Private R2 key for untouched high-res original
  preview_key TEXT,                 -- R2 key for fast WebP working preview
  original_filename TEXT NOT NULL,
  width_px INTEGER NOT NULL,
  height_px INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  exif_orientation INTEGER NOT NULL DEFAULT 1,
  quality_score TEXT NOT NULL DEFAULT 'excellent',
  is_ordered BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMPTZ,           -- Auto-cleanup window for abandoned drafts
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Saved Frame Designs
CREATE TABLE IF NOT EXISTS public.designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  guest_session_id TEXT,
  photo_asset_id UUID REFERENCES public.photo_assets(id) ON DELETE SET NULL,
  product_id UUID NOT NULL REFERENCES public.frame_products(id) ON DELETE RESTRICT,
  variant_id UUID NOT NULL REFERENCES public.frame_variants(id) ON DELETE RESTRICT,
  mat_id UUID REFERENCES public.mat_options(id) ON DELETE SET NULL,
  mat_width_mm INTEGER NOT NULL DEFAULT 50,
  glass_id UUID REFERENCES public.glass_options(id) ON DELETE SET NULL,
  is_empty_frame BOOLEAN NOT NULL DEFAULT false,
  crop_params JSONB NOT NULL DEFAULT '{"x":0,"y":0,"scale":1}'::jsonb,
  rotation INTEGER NOT NULL DEFAULT 0,
  effective_dpi INTEGER,
  preview_image_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Delivery Zones (Nigeria-first)
CREATE TABLE IF NOT EXISTS public.delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  lgas JSONB NOT NULL DEFAULT '[]'::jsonb,
  fee_ngn INTEGER NOT NULL DEFAULT 3500,
  free_threshold_ngn INTEGER,
  estimated_days TEXT NOT NULL DEFAULT '3-5 business days',
  is_pickup BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Promo Codes
CREATE TABLE IF NOT EXISTS public.promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value INTEGER NOT NULL,
  min_order_ngn INTEGER NOT NULL DEFAULT 0,
  max_uses INTEGER,
  current_uses INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Store Settings (Singleton config — Configurable 7.5% VAT, margins, etc.)
CREATE TABLE IF NOT EXISTS public.store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'FrameYourPics',
  vat_enabled BOOLEAN NOT NULL DEFAULT true,
  vat_rate NUMERIC(5,2) NOT NULL DEFAULT 7.50,
  default_margin_percent NUMERIC(5,2) NOT NULL DEFAULT 40.00,
  support_whatsapp TEXT NOT NULL DEFAULT '+2348000000000',
  support_email TEXT NOT NULL DEFAULT 'support@frameyourpics.com',
  hub_address TEXT NOT NULL DEFAULT '12 Bishop Street, Lekki Phase 1, Lagos',
  low_dpi_block_checkout BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Shopping Carts
CREATE TABLE IF NOT EXISTS public.carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  guest_session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  design_id UUID NOT NULL REFERENCES public.designs(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price_snapshot INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE, -- e.g., FYP-1048
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  vat_rate_snapshot NUMERIC(5,2) NOT NULL DEFAULT 7.50,
  vat_amount INTEGER NOT NULL DEFAULT 0,
  discount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  status order_status NOT NULL DEFAULT 'pending_payment',
  payment_status payment_status NOT NULL DEFAULT 'pending',
  delivery_zone_id UUID REFERENCES public.delivery_zones(id) ON DELETE SET NULL,
  address_snapshot JSONB NOT NULL,
  gift_note TEXT,
  hide_price BOOLEAN NOT NULL DEFAULT false,
  estimated_delivery TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Order Items (Prices & vendor costs snapshotted immutably at checkout)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  design_id UUID REFERENCES public.designs(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  size_label TEXT NOT NULL,
  is_empty_frame BOOLEAN NOT NULL DEFAULT false,
  specs_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb, -- frame, mat, glass, mm, dpi, previewUrl
  quantity INTEGER NOT NULL DEFAULT 1,
  selling_price INTEGER NOT NULL,
  cost_price_snapshot INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fulfilment Tasks (Internal operator -> supplier dispatch)
CREATE TABLE IF NOT EXISTS public.fulfilment_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_item_id UUID NOT NULL REFERENCES public.order_items(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  fulfilment_route fulfilment_route NOT NULL DEFAULT 'hub',
  status fulfilment_status NOT NULL DEFAULT 'awaiting_dispatch',
  dispatched_at TIMESTAMPTZ,
  dispatched_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMPTZ,
  expected_ready_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Order Status Timeline Events
CREATE TABLE IF NOT EXISTS public.order_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status order_status NOT NULL,
  actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  note TEXT,
  is_customer_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Supplier Payments Ledger
CREATE TABLE IF NOT EXISTS public.supplier_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_code TEXT NOT NULL UNIQUE, -- e.g., TX-1092
  supplier_id UUID NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  fulfilment_task_id UUID REFERENCES public.fulfilment_tasks(id) ON DELETE SET NULL,
  amount_ngn INTEGER NOT NULL,
  status supplier_payment_status NOT NULL DEFAULT 'owed',
  paid_at TIMESTAMPTZ,
  payment_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Shipments
CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  fulfilment_route fulfilment_route NOT NULL DEFAULT 'hub',
  courier TEXT NOT NULL DEFAULT '',
  tracking_ref TEXT,
  status TEXT NOT NULL DEFAULT 'preparing',
  proof_of_delivery_url TEXT,
  dispatched_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payments (Paystack Transactions)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'paystack',
  provider_ref TEXT NOT NULL UNIQUE,
  amount_ngn INTEGER NOT NULL,
  status payment_status NOT NULL DEFAULT 'pending',
  raw_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Verified Customer Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id UUID REFERENCES public.order_items(id) ON DELETE SET NULL,
  product_id UUID NOT NULL REFERENCES public.frame_products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  reviewer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_verified BOOLEAN NOT NULL DEFAULT true,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Issues, Remakes & Refunds (48-Hour Guarantee)
CREATE TABLE IF NOT EXISTS public.issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_keys JSONB NOT NULL DEFAULT '[]'::jsonb,
  status issue_status NOT NULL DEFAULT 'open',
  resolution_notes TEXT,
  refund_amount_ngn INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  before_state JSONB,
  after_state JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 3. INDEXES
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_frame_variants_product ON public.frame_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_fulfilment_tasks_order ON public.fulfilment_tasks(order_id);
CREATE INDEX IF NOT EXISTS idx_fulfilment_tasks_supplier ON public.fulfilment_tasks(supplier_id);
CREATE INDEX IF NOT EXISTS idx_photo_assets_user ON public.photo_assets(user_id);
CREATE INDEX IF NOT EXISTS idx_designs_user ON public.designs(user_id);
CREATE INDEX IF NOT EXISTS idx_supplier_payments_supplier ON public.supplier_payments(supplier_id);

-- -----------------------------------------------------------------------------
-- 4. AUTH SYNC TRIGGER (Create public.users row on signup)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) HELPERS & POLICIES
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_staff_or_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('staff', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on ALL tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.frame_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.frame_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mat_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glass_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fulfilment_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Users: self read/update; staff/admin read all; admin manage
CREATE POLICY "users_select_own" ON public.users FOR SELECT USING (id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "users_update_own" ON public.users FOR UPDATE USING (id = auth.uid() OR public.is_admin());

-- Addresses: strictly own or staff/admin
CREATE POLICY "addresses_own" ON public.addresses FOR ALL USING (user_id = auth.uid() OR public.is_staff_or_admin());

-- Suppliers: STRICTLY STAFF & ADMIN ONLY (never exposed to customers)
CREATE POLICY "suppliers_staff_only" ON public.suppliers FOR ALL USING (public.is_staff_or_admin());

-- Public Catalogue Read (active items); Staff/Admin manage
CREATE POLICY "products_public_read" ON public.frame_products FOR SELECT USING (status = 'active' OR public.is_staff_or_admin());
CREATE POLICY "products_staff_write" ON public.frame_products FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "variants_public_read" ON public.frame_variants FOR SELECT USING (is_available = true OR public.is_staff_or_admin());
CREATE POLICY "variants_staff_write" ON public.frame_variants FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "mats_public_read" ON public.mat_options FOR SELECT USING (is_available = true OR public.is_staff_or_admin());
CREATE POLICY "mats_staff_write" ON public.mat_options FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "glass_public_read" ON public.glass_options FOR SELECT USING (is_available = true OR public.is_staff_or_admin());
CREATE POLICY "glass_staff_write" ON public.glass_options FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "zones_public_read" ON public.delivery_zones FOR SELECT USING (is_active = true OR public.is_staff_or_admin());
CREATE POLICY "zones_staff_write" ON public.delivery_zones FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "settings_public_read" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "settings_admin_write" ON public.store_settings FOR ALL USING (public.is_admin());

-- Photo Assets & Designs: strictly owner or staff/admin
CREATE POLICY "photos_own" ON public.photo_assets FOR ALL USING (user_id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "designs_own" ON public.designs FOR ALL USING (user_id = auth.uid() OR public.is_staff_or_admin());

-- Carts
CREATE POLICY "carts_own" ON public.carts FOR ALL USING (user_id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "cart_items_own" ON public.cart_items FOR ALL USING (
  EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND (c.user_id = auth.uid() OR public.is_staff_or_admin()))
);

-- Orders & Order Items: customer sees own; staff/admin sees all
CREATE POLICY "orders_select" ON public.orders FOR SELECT USING (user_id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "orders_staff_write" ON public.orders FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "order_items_select" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_staff_or_admin()))
);
CREATE POLICY "order_items_staff_write" ON public.order_items FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "order_events_select" ON public.order_events FOR SELECT USING (
  (is_customer_visible = true AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()))
  OR public.is_staff_or_admin()
);
CREATE POLICY "order_events_staff_write" ON public.order_events FOR ALL USING (public.is_staff_or_admin());

-- Internal Operations Tables: STRICTLY STAFF & ADMIN ONLY
CREATE POLICY "fulfilment_staff_only" ON public.fulfilment_tasks FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "supplier_payments_staff_only" ON public.supplier_payments FOR ALL USING (public.is_staff_or_admin());
CREATE POLICY "audit_logs_staff_only" ON public.audit_logs FOR ALL USING (public.is_staff_or_admin());

-- Shipments & Payments
CREATE POLICY "shipments_select" ON public.shipments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_staff_or_admin()))
);
CREATE POLICY "shipments_staff_write" ON public.shipments FOR ALL USING (public.is_staff_or_admin());

CREATE POLICY "payments_select" ON public.payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_staff_or_admin()))
);
CREATE POLICY "payments_staff_write" ON public.payments FOR ALL USING (public.is_staff_or_admin());

-- Reviews: public read approved; authenticated create own
CREATE POLICY "reviews_public_read" ON public.reviews FOR SELECT USING (is_approved = true OR public.is_staff_or_admin());
CREATE POLICY "reviews_user_insert" ON public.reviews FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "reviews_staff_write" ON public.reviews FOR ALL USING (public.is_staff_or_admin());

-- Issues: customer sees/creates own; staff/admin manages
CREATE POLICY "issues_select" ON public.issues FOR SELECT USING (user_id = auth.uid() OR public.is_staff_or_admin());
CREATE POLICY "issues_insert" ON public.issues FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "issues_staff_write" ON public.issues FOR ALL USING (public.is_staff_or_admin());
