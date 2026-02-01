-- Create warehouse inventory tables

-- Warehouse locations table
CREATE TABLE IF NOT EXISTS warehouse_locations (
  location_id SERIAL PRIMARY KEY,
  location_code VARCHAR(50) UNIQUE NOT NULL,
  location_name VARCHAR(255) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventory transactions table (stock movements)
CREATE TABLE IF NOT EXISTS inventory_transactions (
  transaction_id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES product(product_id) ON DELETE CASCADE,
  location_id INTEGER REFERENCES warehouse_locations(location_id),
  transaction_type VARCHAR(20) NOT NULL, -- 'IN', 'OUT', 'ADJUST', 'TRANSFER', 'COUNT'
  quantity INTEGER NOT NULL,
  previous_quantity INTEGER,
  new_quantity INTEGER,
  reference_number VARCHAR(100), -- Order number, PO number, etc.
  notes TEXT,
  barcode_scanned VARCHAR(255),
  created_by VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stock count sessions table (for physical inventory counts)
CREATE TABLE IF NOT EXISTS stock_count_sessions (
  session_id SERIAL PRIMARY KEY,
  session_name VARCHAR(255) NOT NULL,
  location_id INTEGER REFERENCES warehouse_locations(location_id),
  status VARCHAR(20) DEFAULT 'IN_PROGRESS', -- 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'
  started_by VARCHAR(100),
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  notes TEXT
);

-- Stock count items table
CREATE TABLE IF NOT EXISTS stock_count_items (
  count_item_id SERIAL PRIMARY KEY,
  session_id INTEGER NOT NULL REFERENCES stock_count_sessions(session_id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES product(product_id) ON DELETE CASCADE,
  expected_quantity INTEGER,
  counted_quantity INTEGER,
  difference INTEGER,
  barcode_scanned VARCHAR(255),
  notes TEXT,
  scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add barcode column to product table if it doesn't exist
ALTER TABLE product ADD COLUMN IF NOT EXISTS barcode VARCHAR(255);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_product ON inventory_transactions(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_created ON inventory_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stock_count_items_session ON stock_count_items(session_id);
CREATE INDEX IF NOT EXISTS idx_product_barcode ON product(barcode);
CREATE INDEX IF NOT EXISTS idx_product_sku ON product(sku);

-- Insert default warehouse location
INSERT INTO warehouse_locations (location_code, location_name, description)
VALUES ('MAIN', 'Основен склад', 'Основна складова локация')
ON CONFLICT (location_code) DO NOTHING;
