-- Create the banners table for managing homepage promotional banners
CREATE TABLE IF NOT EXISTS banners (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  link VARCHAR(500) NOT NULL,
  image_url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_banners_active_order ON banners(is_active, display_order);

-- Insert default banners (migrating from hardcoded banners)
INSERT INTO banners (title, link, image_url, display_order, is_active) VALUES
  ('Mikado Promo', '/promotions/mikado', '/images/mikado-promo-banner.png', 1, true),
  ('Fishing Equipment', '/catalog/fishing-equipment', '/images/fishing-equipment-banner.png', 2, true),
  ('Fishing Lures & Baits Discount', '/promotions', '/images/20250512-1151-d0-a0-d0-b8-d0-b1-d0-be-d0-bb-d0-be-d0-b2-d0-bd-d0-b8-20-d0-a9-d1-83-d0-ba-d0-b8-20-d0-9e-d1-82-d1-81-d1-82-d1-8a-d0-bf-d0-ba-d0-b0-simple-compose-01jv1tywpsek5tgbregbngs068.png', 3, true),
  ('Promo Wobblers', '/catalog/fishing-lures', '/images/20250512-1209-d0-9f-d1-80-d0-be-d0-bc-d0-be-20-d0-92-d0-be-d0-b1-d0-bb-d0-b5-d1-80-d0-b8-20-d0-91-d0-b0-d0-bd-d0-b5-d1-80-simple-compose-01jv1w0q0qfa5vcsb9bgd32wxq.png', 4, true)
ON CONFLICT DO NOTHING;
