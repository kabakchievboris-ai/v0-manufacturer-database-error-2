import { sql } from "@/lib/db"

export async function initializeDatabase() {
  try {
    console.log("Starting database initialization...")

    // Create categories table
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        category_id SERIAL PRIMARY KEY,
        name_bg VARCHAR(255) NOT NULL,
        description_bg TEXT,
        parent_id INTEGER REFERENCES categories(category_id),
        sort_order INTEGER DEFAULT 0,
        top BOOLEAN DEFAULT FALSE,
        seo_keyword_bg VARCHAR(255),
        full_path_bg TEXT,
        date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        date_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `
    console.log("Categories table created or already exists")

    // Create product table
    await sql`
      CREATE TABLE IF NOT EXISTS product (
        product_id SERIAL PRIMARY KEY,
        model VARCHAR(255),
        name_bg VARCHAR(255) NOT NULL,
        description_bg TEXT,
        price DECIMAL(15, 4) NOT NULL DEFAULT 0,
        category_id INTEGER REFERENCES categories(category_id),
        image VARCHAR(255),
        quantity INTEGER NOT NULL DEFAULT 0,
        status BOOLEAN DEFAULT TRUE,
        sku VARCHAR(64),
        product_category TEXT,
        date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        date_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        viewed INTEGER DEFAULT 0,
        sort_order INTEGER DEFAULT 0
      )
    `
    console.log("Product table created or already exists")

    // Add product_category column if it doesn't exist
    try {
      await sql`
        ALTER TABLE product 
        ADD COLUMN IF NOT EXISTS product_category TEXT
      `
      console.log("Added product_category column if it didn't exist")
    } catch (error) {
      console.log("product_category column already exists or couldn't be added:", error)
    }

    console.log("Database initialization completed successfully")
    return { success: true, message: "Database initialized successfully" }
  } catch (error) {
    console.error("Error initializing database:", error)
    return { success: false, message: `Error initializing database: ${error}` }
  }
}

// Only run this script directly (not when imported)
if (require.main === module) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Initialization failed:", error)
      process.exit(1)
    })
}
