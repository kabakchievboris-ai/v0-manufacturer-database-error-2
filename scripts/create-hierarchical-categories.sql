-- Create hierarchical category structure
-- main_category → sub_category → sub_sub_category

-- Main categories (top level)
CREATE TABLE IF NOT EXISTS main_category (
  id SERIAL PRIMARY KEY,
  name_bg VARCHAR(255) NOT NULL UNIQUE,
  description_bg TEXT,
  image VARCHAR(255),
  sort_order INTEGER DEFAULT 0,
  status BOOLEAN DEFAULT TRUE,
  seo_keyword_bg VARCHAR(255),
  date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sub categories (second level)
CREATE TABLE IF NOT EXISTS sub_category (
  id SERIAL PRIMARY KEY,
  main_category_id INTEGER NOT NULL REFERENCES main_category(id) ON DELETE CASCADE,
  name_bg VARCHAR(255) NOT NULL,
  description_bg TEXT,
  image VARCHAR(255),
  sort_order INTEGER DEFAULT 0,
  status BOOLEAN DEFAULT TRUE,
  seo_keyword_bg VARCHAR(255),
  date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(main_category_id, name_bg)
);

-- Sub-sub categories (third level)
CREATE TABLE IF NOT EXISTS sub_sub_category (
  id SERIAL PRIMARY KEY,
  sub_category_id INTEGER NOT NULL REFERENCES sub_category(id) ON DELETE CASCADE,
  name_bg VARCHAR(255) NOT NULL,
  description_bg TEXT,
  image VARCHAR(255),
  sort_order INTEGER DEFAULT 0,
  status BOOLEAN DEFAULT TRUE,
  seo_keyword_bg VARCHAR(255),
  date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(sub_category_id, name_bg)
);

-- Create indexes for better performance
CREATE INDEX idx_sub_category_main ON sub_category(main_category_id);
CREATE INDEX idx_sub_sub_category_sub ON sub_sub_category(sub_category_id);

-- Create a view to get full category hierarchy
CREATE OR REPLACE VIEW category_hierarchy AS
SELECT 
  mc.id as main_category_id,
  mc.name_bg as main_category_name,
  sc.id as sub_category_id,
  sc.name_bg as sub_category_name,
  ssc.id as sub_sub_category_id,
  ssc.name_bg as sub_sub_category_name,
  CONCAT(mc.name_bg, ' > ', sc.name_bg, ' > ', ssc.name_bg) as full_path
FROM main_category mc
LEFT JOIN sub_category sc ON mc.id = sc.main_category_id
LEFT JOIN sub_sub_category ssc ON sc.id = ssc.sub_category_id
WHERE mc.status = TRUE 
  AND (sc.status = TRUE OR sc.status IS NULL)
  AND (ssc.status = TRUE OR ssc.status IS NULL);
