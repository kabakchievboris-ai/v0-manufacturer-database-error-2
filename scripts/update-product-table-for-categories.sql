-- Update product table to reference only sub_sub_category
-- Products will be added at the sub_sub_category level

-- Add new column for sub_sub_category reference
ALTER TABLE product 
ADD COLUMN IF NOT EXISTS sub_sub_category_id INTEGER REFERENCES sub_sub_category(id) ON DELETE SET NULL;

-- Drop old category columns if they exist
ALTER TABLE product 
DROP COLUMN IF EXISTS category_id CASCADE,
DROP COLUMN IF EXISTS main_category_id CASCADE,
DROP COLUMN IF EXISTS sub_category_id CASCADE;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_product_sub_sub_category ON product(sub_sub_category_id);

-- Add comment to clarify the relationship
COMMENT ON COLUMN product.sub_sub_category_id IS 'Products are assigned to the most specific category level (sub_sub_category)';
