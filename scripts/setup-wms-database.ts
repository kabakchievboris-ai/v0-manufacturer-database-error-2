import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

async function setupDatabase() {
  console.log("[v0] Starting WMS database setup...")

  try {
    // Drop existing tables if they exist (in reverse order of dependencies)
    console.log("[v0] Dropping existing tables...")
    await sql`DROP TABLE IF EXISTS service_ticket_parts CASCADE`
    await sql`DROP TABLE IF EXISTS service_tickets CASCADE`
    await sql`DROP TABLE IF EXISTS purchase_order_items CASCADE`
    await sql`DROP TABLE IF EXISTS purchase_orders CASCADE`
    await sql`DROP TABLE IF EXISTS supplier_stock CASCADE`
    await sql`DROP TABLE IF EXISTS stock_movements CASCADE`
    await sql`DROP TABLE IF EXISTS product_stock CASCADE`
    await sql`DROP TABLE IF EXISTS warehouse_locations CASCADE`
    await sql`DROP TABLE IF EXISTS products CASCADE`
    await sql`DROP TABLE IF EXISTS suppliers CASCADE`
    await sql`DROP TABLE IF EXISTS warehouses CASCADE`
    await sql`DROP TABLE IF EXISTS user_roles CASCADE`
    await sql`DROP VIEW IF EXISTS view_total_stock CASCADE`
    await sql`DROP VIEW IF EXISTS view_warehouse_valuation CASCADE`
    await sql`DROP VIEW IF EXISTS view_supplier_available_stock CASCADE`

    // Create user_roles table
    console.log("[v0] Creating user_roles table...")
    await sql`
      CREATE TABLE user_roles (
        id SERIAL PRIMARY KEY,
        user_email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'warehouse_worker',
        can_view_cost_price BOOLEAN DEFAULT FALSE,
        can_view_reports BOOLEAN DEFAULT FALSE,
        can_manage_suppliers BOOLEAN DEFAULT FALSE,
        can_manage_products BOOLEAN DEFAULT TRUE,
        can_manage_warehouses BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create warehouses table
    console.log("[v0] Creating warehouses table...")
    await sql`
      CREATE TABLE warehouses (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        code VARCHAR(50) UNIQUE NOT NULL,
        type VARCHAR(50) NOT NULL,
        address TEXT,
        city VARCHAR(100),
        country VARCHAR(100) DEFAULT 'Bulgaria',
        manager_name VARCHAR(255),
        manager_phone VARCHAR(50),
        manager_email VARCHAR(255),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create warehouse_locations table
    console.log("[v0] Creating warehouse_locations table...")
    await sql`
      CREATE TABLE warehouse_locations (
        id SERIAL PRIMARY KEY,
        warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE CASCADE,
        location_code VARCHAR(100) NOT NULL,
        description TEXT,
        aisle VARCHAR(50),
        rack VARCHAR(50),
        shelf VARCHAR(50),
        bin VARCHAR(50),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(warehouse_id, location_code)
      )
    `

    // Create suppliers table
    console.log("[v0] Creating suppliers table...")
    await sql`
      CREATE TABLE suppliers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        code VARCHAR(50) UNIQUE NOT NULL,
        contact_person VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(50),
        address TEXT,
        api_enabled BOOLEAN DEFAULT FALSE,
        api_url TEXT,
        api_key TEXT,
        feed_type VARCHAR(50),
        feed_url TEXT,
        last_sync TIMESTAMP,
        payment_terms VARCHAR(100),
        notes TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create products table
    console.log("[v0] Creating products table...")
    await sql`
      CREATE TABLE products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(500) NOT NULL,
        description TEXT,
        sku VARCHAR(100) UNIQUE,
        mpn VARCHAR(100),
        ean VARCHAR(50),
        upc VARCHAR(50),
        isbn VARCHAR(50),
        jan VARCHAR(50),
        barcode VARCHAR(100),
        brand VARCHAR(255),
        category VARCHAR(255),
        cost_price DECIMAL(10, 2),
        selling_price DECIMAL(10, 2),
        margin_percent DECIMAL(5, 2),
        tax_rate DECIMAL(5, 2) DEFAULT 20.00,
        is_machine BOOLEAN DEFAULT FALSE,
        is_spare_part BOOLEAN DEFAULT FALSE,
        compatible_machines TEXT,
        warranty_months INTEGER DEFAULT 0,
        image_url TEXT,
        additional_images TEXT[],
        files TEXT[],
        weight DECIMAL(10, 2),
        dimensions VARCHAR(100),
        min_stock_level INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create product_stock table
    console.log("[v0] Creating product_stock table...")
    await sql`
      CREATE TABLE product_stock (
        id SERIAL PRIMARY KEY,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE CASCADE,
        location_id INTEGER REFERENCES warehouse_locations(id) ON DELETE SET NULL,
        quantity INTEGER DEFAULT 0,
        reserved_quantity INTEGER DEFAULT 0,
        available_quantity INTEGER GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
        serial_numbers TEXT[],
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(product_id, warehouse_id, location_id)
      )
    `

    // Create stock_movements table
    console.log("[v0] Creating stock_movements table...")
    await sql`
      CREATE TABLE stock_movements (
        id SERIAL PRIMARY KEY,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE CASCADE,
        location_id INTEGER REFERENCES warehouse_locations(id) ON DELETE SET NULL,
        movement_type VARCHAR(50) NOT NULL,
        quantity INTEGER NOT NULL,
        reference_type VARCHAR(50),
        reference_id INTEGER,
        notes TEXT,
        user_email VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create supplier_stock table
    console.log("[v0] Creating supplier_stock table...")
    await sql`
      CREATE TABLE supplier_stock (
        id SERIAL PRIMARY KEY,
        supplier_id INTEGER REFERENCES suppliers(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        supplier_sku VARCHAR(100),
        supplier_mpn VARCHAR(100),
        quantity INTEGER DEFAULT 0,
        price DECIMAL(10, 2),
        delivery_days INTEGER,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(supplier_id, product_id)
      )
    `

    // Create purchase_orders table
    console.log("[v0] Creating purchase_orders table...")
    await sql`
      CREATE TABLE purchase_orders (
        id SERIAL PRIMARY KEY,
        order_number VARCHAR(100) UNIQUE NOT NULL,
        supplier_id INTEGER REFERENCES suppliers(id) ON DELETE SET NULL,
        warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE SET NULL,
        status VARCHAR(50) DEFAULT 'draft',
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expected_delivery_date DATE,
        received_date TIMESTAMP,
        total_amount DECIMAL(10, 2),
        is_dropship BOOLEAN DEFAULT FALSE,
        customer_address TEXT,
        notes TEXT,
        created_by VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create purchase_order_items table
    console.log("[v0] Creating purchase_order_items table...")
    await sql`
      CREATE TABLE purchase_order_items (
        id SERIAL PRIMARY KEY,
        po_id INTEGER REFERENCES purchase_orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10, 2) NOT NULL,
        received_quantity INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create service_tickets table
    console.log("[v0] Creating service_tickets table...")
    await sql`
      CREATE TABLE service_tickets (
        id SERIAL PRIMARY KEY,
        ticket_number VARCHAR(100) UNIQUE NOT NULL,
        customer_name VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(50),
        customer_email VARCHAR(255),
        machine_name VARCHAR(255),
        serial_number VARCHAR(100),
        problem_description TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'received',
        warranty_status VARCHAR(50),
        estimated_cost DECIMAL(10, 2),
        actual_cost DECIMAL(10, 2),
        assigned_technician VARCHAR(255),
        warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE SET NULL,
        received_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_date TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create service_ticket_parts table
    console.log("[v0] Creating service_ticket_parts table...")
    await sql`
      CREATE TABLE service_ticket_parts (
        id SERIAL PRIMARY KEY,
        ticket_id INTEGER REFERENCES service_tickets(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        unit_cost DECIMAL(10, 2),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create views
    console.log("[v0] Creating views...")

    await sql`
      CREATE VIEW view_total_stock AS
      SELECT 
        p.id as product_id,
        p.name,
        p.sku,
        p.mpn,
        SUM(ps.quantity) as total_quantity,
        SUM(ps.available_quantity) as available_quantity,
        COUNT(DISTINCT ps.warehouse_id) as warehouse_count
      FROM products p
      LEFT JOIN product_stock ps ON p.id = ps.product_id
      GROUP BY p.id, p.name, p.sku, p.mpn
    `

    await sql`
      CREATE VIEW view_warehouse_valuation AS
      SELECT 
        w.id as warehouse_id,
        w.name as warehouse_name,
        COUNT(DISTINCT ps.product_id) as product_count,
        SUM(ps.quantity) as total_items,
        SUM(ps.quantity * p.cost_price) as total_cost_value,
        SUM(ps.quantity * p.selling_price) as total_selling_value,
        SUM(ps.quantity * (p.selling_price - p.cost_price)) as potential_profit
      FROM warehouses w
      LEFT JOIN product_stock ps ON w.id = ps.warehouse_id
      LEFT JOIN products p ON ps.product_id = p.id
      WHERE w.type != 'virtual'
      GROUP BY w.id, w.name
    `

    await sql`
      CREATE VIEW view_supplier_available_stock AS
      SELECT 
        s.id as supplier_id,
        s.name as supplier_name,
        p.id as product_id,
        p.name as product_name,
        p.sku,
        ss.supplier_mpn,
        ss.quantity,
        ss.price,
        ss.delivery_days
      FROM suppliers s
      JOIN supplier_stock ss ON s.id = ss.supplier_id
      JOIN products p ON ss.product_id = p.id
      WHERE s.is_active = TRUE AND ss.quantity > 0
    `

    // Insert default admin user
    console.log("[v0] Creating default admin user...")
    await sql`
      INSERT INTO user_roles (user_email, role, can_view_cost_price, can_view_reports, can_manage_suppliers, can_manage_products, can_manage_warehouses)
      VALUES ('admin@example.com', 'admin', TRUE, TRUE, TRUE, TRUE, TRUE)
      ON CONFLICT (user_email) DO NOTHING
    `

    // Insert default warehouse
    console.log("[v0] Creating default warehouse...")
    await sql`
      INSERT INTO warehouses (name, code, type, address, city, country)
      VALUES ('Главен склад', 'MAIN-01', 'main', 'ул. Примерна 1', 'София', 'Bulgaria')
      ON CONFLICT (code) DO NOTHING
    `

    console.log("[v0] ✅ WMS Database setup completed successfully!")
    console.log("[v0] Default admin user: admin@example.com")
    console.log("[v0] Default warehouse: Главен склад (MAIN-01)")
  } catch (error) {
    console.error("[v0] ❌ Database setup failed:", error)
    throw error
  }
}

setupDatabase()
