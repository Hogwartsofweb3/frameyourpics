-- =============================================================================
-- FrameYourPics — Initial Seed Data (Nigeria-First Curated Catalogue)
-- =============================================================================

-- 1. Store Settings (7.5% VAT configurable in Admin)
INSERT INTO public.store_settings (id, brand_name, vat_enabled, vat_rate, default_margin_percent, support_whatsapp, support_email, hub_address)
VALUES (
  1,
  'FrameYourPics',
  true,
  7.50,
  40.00,
  '+2348031234567',
  'support@frameyourpics.com',
  '12 Bishop Street, Lekki Phase 1, Lagos, Nigeria'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Internal Suppliers (Private Directory)
INSERT INTO public.suppliers (id, name, contact_person, whatsapp, email, location, specialities, lead_time_days, reliability_score, payment_terms, status)
VALUES
  ('11111111-1111-1111-1111-111111111101', 'Lagos Craft Frames', 'Gbenga O.', '+2348031112201', 'gbenga@lagoscraft.ng', 'Surulere, Lagos', 'Oak & Walnut', 3, 98.00, 'Weekly settlement', 'active'),
  ('11111111-1111-1111-1111-111111111102', 'Imo Artisan Workshops', 'Chidi N.', '+2348031112202', 'chidi@imoartisan.ng', 'Owerri, Imo', 'Ornate & Large', 5, 92.00, 'Pay on hub delivery', 'active'),
  ('11111111-1111-1111-1111-111111111103', 'Eko Woodworkers', 'Tunde A.', '+2348031112203', 'tunde@ekowood.ng', 'Yaba, Lagos', 'Modern & Natural Oak', 2, 95.00, 'Weekly settlement', 'active'),
  ('11111111-1111-1111-1111-111111111104', 'Classic Molding Co.', 'Sarah E.', '+2348031112204', 'sarah@classicmolding.ng', 'Ikeja, Lagos', 'Vintage & Premium Metal', 5, 89.00, 'Weekly settlement', 'active')
ON CONFLICT (id) DO NOTHING;

-- 3. Mat Options
INSERT INTO public.mat_options (id, name, colour_name, colour_hex, width_mm, cost_price, selling_price)
VALUES
  ('22222222-2222-2222-2222-222222222201', 'No Mat', 'None', '#FFFFFF', 0, 0, 0),
  ('22222222-2222-2222-2222-222222222202', 'Archival Off-White', 'Cream', '#F5F1E8', 50, 1800, 3500),
  ('22222222-2222-2222-2222-222222222203', 'Pure Gallery White', 'Pure White', '#FFFFFF', 50, 1800, 3500),
  ('22222222-2222-2222-2222-222222222204', 'Charcoal Black Mat', 'Black', '#1F2022', 50, 2200, 4000),
  ('22222222-2222-2222-2222-222222222205', 'Stone Grey Mat', 'Stone Grey', '#D6D3CD', 50, 2000, 3800)
ON CONFLICT (id) DO NOTHING;

-- 4. Glass Options
INSERT INTO public.glass_options (id, name, description, is_anti_glare, is_acrylic, cost_price, selling_price)
VALUES
  ('33333333-3333-3333-3333-333333333301', 'Standard Clear Glass', 'Crystal-clear optical glass for vivid colour fidelity.', false, false, 0, 0),
  ('33333333-3333-3333-3333-333333333302', 'Premium Anti-Glare Acrylic', 'Shatter-resistant museum-grade acrylic with matte anti-reflective finish.', true, true, 2500, 4500)
ON CONFLICT (id) DO NOTHING;

-- 5. Delivery Zones
INSERT INTO public.delivery_zones (id, name, region, lgas, fee_ngn, free_threshold_ngn, estimated_days, is_pickup)
VALUES
  ('44444444-4444-4444-4444-444444444401', 'Lagos Metro (Island & Lekki)', 'Lagos State', '["Lekki", "Victoria Island", "Ikoyi", "Ajah"]'::jsonb, 3500, 100000, '2-4 business days', false),
  ('44444444-4444-4444-4444-444444444402', 'Lagos Metro (Mainland)', 'Lagos State', '["Ikeja", "Surulere", "Yaba", "Gbagada", "Maryland", "Festac"]'::jsonb, 3000, 100000, '2-4 business days', false),
  ('44444444-4444-4444-4444-444444444403', 'Owerri Metro', 'Imo State', '["Owerri Municipal", "Owerri North", "Owerri West", "New Owerri"]'::jsonb, 3000, 100000, '3-5 business days', false),
  ('44444444-4444-4444-4444-444444444404', 'Interstate Nationwide Waybill', 'Nationwide', '["Abuja (FCT)", "Port Harcourt", "Enugu", "Ibadan", "Kano", "Other"]'::jsonb, 6500, 150000, '4-7 business days', false),
  ('44444444-4444-4444-4444-444444444405', 'Lekki Studio Hub Pickup', 'Lagos State', '["Lekki Phase 1 Hub"]'::jsonb, 0, 0, 'Ready in 2-3 business days', true)
ON CONFLICT (id) DO NOTHING;

-- 6. Curated Frame Products
INSERT INTO public.frame_products (id, slug, name, subtitle, description, material, style, colour, colour_hex, frame_width_mm, frame_depth_mm, rebate_mm, primary_supplier_id, backup_supplier_id, lead_time_days, is_featured, status)
VALUES
  ('55555555-5555-5555-5555-555555555501', 'the-naturalist-oak', 'The Naturalist - Oak', 'Sustainably sourced solid oak with warm satin grain', 'Our signature handcraft-vetted natural oak frame, featuring sustainably sourced solid wood and crisp mitred corners ideal for family portraits and warm interiors.', 'Wood', 'Contemporary', 'Natural Oak', '#C5A379', 24, 30, 6, '11111111-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111103', 3, true, 'active'),
  ('55555555-5555-5555-5555-555555555502', 'the-gallery-walnut', 'The Gallery Walnut', 'Rich dark walnut hardwood for museum-grade presence', 'Hand-finished deep walnut hardwood moulding with subtle grain variation. Pairs effortlessly with cream archival matting for landscapes and fine art prints.', 'Wood', 'Classic', 'Walnut', '#5C4033', 26, 32, 6, '11111111-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111102', 3, true, 'active'),
  ('55555555-5555-5555-5555-555555555503', 'the-modernist-matte-black', 'The Modernist - Matte Black', 'Sleek anodised matte black profile for crisp contrast', 'Ultra-clean matte black architectural profile engineered for monochrome photography, certificates, and contemporary gallery walls.', 'Metal', 'Minimalist', 'Black', '#1C1D1F', 18, 25, 5, '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111103', 3, true, 'active'),
  ('55555555-5555-5555-5555-555555555504', 'brushed-gold-classic', 'Brushed Gold Classic', 'Warm satin gold leaf finish for timeless elegance', 'Subtle brushed champagne-gold finish that elevates wedding portraits, editorial photography, and statement living room pieces.', 'Metal', 'Classic', 'Gold', '#C6A359', 22, 28, 6, '11111111-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111102', 4, true, 'active'),
  ('55555555-5555-5555-5555-555555555505', 'minimalist-white-gallery', 'Minimalist White', 'Bright gallery-white hardwood for airy modern spaces', 'Smooth satin-white solid wood profile designed to blend seamlessly into light walls while keeping full focus on your photograph.', 'Wood', 'Gallery', 'White', '#F4F3EF', 20, 28, 6, '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101', 2, false, 'active'),
  ('55555555-5555-5555-5555-555555555506', 'natural-oak-float', 'Natural Oak Float', 'Deep-set shadow box float profile in warm oak', 'Deep rabbet floating frame that gives prints subtle dimensional depth and shadow inside natural oak edges.', 'Wood', 'Floating', 'Natural Oak', '#CCA97E', 20, 42, 8, '11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111101', 4, false, 'active')
ON CONFLICT (id) DO NOTHING;
