-- Create product warehouse stock table for multi-warehouse support
CREATE TABLE IF NOT EXISTS product_warehouse_stock (
  stock_id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES product(product_id) ON DELETE CASCADE,
  location_id INTEGER NOT NULL REFERENCES warehouse_locations(location_id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0,
  warehouse_location VARCHAR(100), -- Physical location in warehouse (e.g., "Shelf A-12", "Zone B-3")
  min_quantity INTEGER DEFAULT 0, -- Minimum quantity alert threshold
  max_quantity INTEGER DEFAULT 0, -- Maximum quantity for this location
  notes TEXT,
  last_counted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product_id, location_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_product_warehouse_product ON product_warehouse_stock(product_id);
CREATE INDEX IF NOT EXISTS idx_product_warehouse_location ON product_warehouse_stock(location_id);

-- Add warehouse location management fields to warehouse_locations
ALTER TABLE warehouse_locations 
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255),
  ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(50),
  ADD COLUMN IF NOT EXISTS manager VARCHAR(255);

-- Function to update product total quantity based on all warehouse stocks
CREATE OR REPLACE FUNCTION update_product_total_quantity()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE product 
  SET quantity = (
    SELECT COALESCE(SUM(quantity), 0) 
    FROM product_warehouse_stock 
    WHERE product_id = NEW.product_id
  ),
  date_modified = NOW()
  WHERE product_id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update product quantity
DROP TRIGGER IF EXISTS trigger_update_product_quantity ON product_warehouse_stock;
CREATE TRIGGER trigger_update_product_quantity
AFTER INSERT OR UPDATE OR DELETE ON product_warehouse_stock
FOR EACH ROW EXECUTE FUNCTION update_product_total_quantity();
