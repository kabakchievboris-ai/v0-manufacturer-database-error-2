import { sql } from "../lib/db"

async function setupDatabase() {
  console.log("Starting database setup...")

  try {
    // Test the connection first
    console.log("Testing database connection...")
    const connectionTest = await sql`SELECT NOW() as current_time`
    console.log(`Connection successful! Database time: ${connectionTest[0].current_time}`)

    // Create categories table
    console.log("Creating categories table...")
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        category_id SERIAL PRIMARY KEY,
        name_bg VARCHAR(255) NOT NULL,
        description_bg TEXT,
        image VARCHAR(255),
        parent_id INTEGER DEFAULT 0,
        top BOOLEAN DEFAULT FALSE,
        column INTEGER DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        status BOOLEAN DEFAULT TRUE,
        date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        date_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        seo_keyword_bg VARCHAR(255)
      )
    `

    // Create product table
    console.log("Creating product table...")
    await sql`
      CREATE TABLE IF NOT EXISTS product (
        product_id SERIAL PRIMARY KEY,
        model VARCHAR(64) NOT NULL,
        name_bg VARCHAR(255) NOT NULL,
        description_bg TEXT,
        price DECIMAL(15,4) NOT NULL DEFAULT 0,
        category_id INTEGER,
        image VARCHAR(255),
        quantity INTEGER NOT NULL DEFAULT 0,
        status BOOLEAN DEFAULT TRUE,
        date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        date_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        viewed INTEGER DEFAULT 0,
        weight DECIMAL(15,8) DEFAULT 0,
        length DECIMAL(15,8) DEFAULT 0,
        width DECIMAL(15,8) DEFAULT 0,
        height DECIMAL(15,8) DEFAULT 0,
        stock INTEGER DEFAULT 0
      )
    `

    // Seed categories
    console.log("Seeding categories...")
    const categories = [
      { name: "Fishing Rods", description: "High-quality fishing rods for all types of fishing" },
      { name: "Reels", description: "Spinning, baitcasting, and fly reels" },
      { name: "Lures", description: "Artificial lures to attract fish" },
      { name: "Tackle Boxes", description: "Storage solutions for your fishing gear" },
      { name: "Fishing Line", description: "Monofilament, fluorocarbon, and braided lines" },
    ]

    for (const category of categories) {
      await sql`
        INSERT INTO categories (name_bg, description_bg) 
        VALUES (${category.name}, ${category.description})
        ON CONFLICT (name_bg) DO NOTHING
      `
    }

    // Get the inserted categories to use their IDs
    const categoryResults = await sql`SELECT * FROM categories`
    const categoryMap = new Map()
    for (const cat of categoryResults) {
      categoryMap.set(cat.name_bg, cat.category_id)
    }

    // Seed products
    console.log("Seeding products...")
    const products = [
      {
        name: "Pro Angler Fishing Rod",
        description: "Professional-grade fishing rod with carbon fiber construction",
        price: 129.99,
        category_id: categoryMap.get("Fishing Rods"),
        image: "/images/fishing-rod-1.jpg",
        stock: 25,
      },
      {
        name: "Ultra-Light Spinning Reel",
        description: "Lightweight spinning reel with smooth drag system",
        price: 79.99,
        category_id: categoryMap.get("Reels"),
        image: "/images/reel-1.jpg",
        stock: 30,
      },
      {
        name: "Topwater Frog Lure Pack",
        description: "Set of 5 realistic frog lures for bass fishing",
        price: 12.99,
        category_id: categoryMap.get("Lures"),
        image: "/images/lure-1.jpg",
        stock: 100,
      },
      {
        name: "Deluxe Tackle Box",
        description: "Multi-compartment tackle box with adjustable dividers",
        price: 34.99,
        category_id: categoryMap.get("Tackle Boxes"),
        image: "/images/tackle-box-1.jpg",
        stock: 15,
      },
      {
        name: "Premium Braided Fishing Line",
        description: "Strong and durable braided fishing line, 30lb test",
        price: 19.99,
        category_id: categoryMap.get("Fishing Line"),
        image: "/images/line-1.jpg",
        stock: 50,
      },
    ]

    for (const product of products) {
      await sql`
        INSERT INTO product (
          model, 
          name_bg, 
          description_bg, 
          price, 
          category_id, 
          image, 
          stock,
          quantity
        ) 
        VALUES (
          ${product.name}, 
          ${product.name}, 
          ${product.description}, 
          ${product.price}, 
          ${product.category_id}, 
          ${product.image}, 
          ${product.stock},
          ${product.stock}
        )
        ON CONFLICT (model) DO NOTHING
      `
    }

    console.log("Database setup completed successfully!")
  } catch (error) {
    console.error("Error setting up database:", error)
  }
}

// Only run this script directly (not when imported)
if (require.main === module) {
  setupDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Database setup failed:", error)
      process.exit(1)
    })
}
