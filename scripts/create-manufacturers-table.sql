-- Create manufacturer table for managing product brands/manufacturers
CREATE TABLE IF NOT EXISTS manufacturer (
    manufacturer_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    image VARCHAR(500),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_manufacturer_name ON manufacturer(name);
CREATE INDEX IF NOT EXISTS idx_manufacturer_sort_order ON manufacturer(sort_order);

-- Insert some sample data if the table is empty
INSERT INTO manufacturer (name, image, sort_order)
SELECT 'Примерен производител', NULL, 0
WHERE NOT EXISTS (SELECT 1 FROM manufacturer LIMIT 1);
