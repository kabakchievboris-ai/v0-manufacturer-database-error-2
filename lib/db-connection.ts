import { neon, neonConfig } from "@neondatabase/serverless"

// Optimize for serverless environment
neonConfig.fetchConnectionCache = true

// Get the database URL from environment variables
export const DATABASE_URL = process.env.DATABASE_URL || ""

// Create SQL client
export const sql = neon(DATABASE_URL)

// Test database connection
export async function testConnection() {
  try {
    const result = await sql`SELECT NOW() as current_time`
    return { success: true, time: result[0]?.current_time, error: null }
  } catch (error) {
    console.error("Database connection error:", error)
    return { success: false, time: null, error }
  }
}

// Функция за извличане на продукти
export async function getProducts(limit = 100, offset = 0) {
  try {
    const products = await sql`
      SELECT * FROM product 
      ORDER BY date_added DESC 
      LIMIT ${limit} OFFSET ${offset}
    `
    return { success: true, data: products, error: null }
  } catch (error) {
    console.error("Error fetching products:", error)
    return { success: false, data: [], error }
  }
}

// Функция за извличане на категории
export async function getCategories() {
  try {
    const categories = await sql`
      SELECT * FROM categories 
      ORDER BY sort_order, name_bg
    `
    return { success: true, data: categories, error: null }
  } catch (error) {
    console.error("Error fetching categories:", error)
    return { success: false, data: [], error }
  }
}

// Добавяме тази функция, ако липсва
export async function getCategoriesWithProductCount() {
  try {
    console.log("Fetching categories with product count")

    // First, get all categories
    const categories = await sql`
      SELECT 
        category_id, 
        name_bg, 
        parent_id,
        image,
        sort_order
      FROM 
        categories
      ORDER BY 
        sort_order, name_bg
    `

    // Get a sample product to inspect its schema
    const sampleProduct = await sql`SELECT * FROM product LIMIT 1`
    console.log("Sample product schema:", Object.keys(sampleProduct[0] || {}))

    // Determine which column refers to categories
    let categoryColumn = "category_id"
    if (sampleProduct.length > 0) {
      const productKeys = Object.keys(sampleProduct[0])
      if (productKeys.includes("categories_id")) {
        categoryColumn = "categories_id"
      } else if (productKeys.includes("category_id")) {
        categoryColumn = "category_id"
      }
    }
    console.log(`Using product table column: ${categoryColumn}`)

    // For each category, count products
    const categoriesWithCount = []
    for (const category of categories) {
      try {
        // Use dynamic column name based on schema inspection
        const query = `
          SELECT COUNT(*) as count 
          FROM product 
          WHERE ${categoryColumn} = $1
        `
        const productCount = await sql.query(query, [category.category_id])

        categoriesWithCount.push({
          ...category,
          product_count: Number.parseInt(productCount.rows[0]?.count || "0", 10),
        })
      } catch (error) {
        console.error(`Error counting products for category ${category.category_id}:`, error)
        categoriesWithCount.push({
          ...category,
          product_count: 0,
        })
      }
    }

    console.log(`Found ${categoriesWithCount.length} categories with product counts`)
    return { success: true, data: categoriesWithCount, error: null }
  } catch (error) {
    console.error("Error fetching categories with product count:", error)
    return { success: false, data: [], error }
  }
}
