import { neon, neonConfig } from "@neondatabase/serverless"

// Оптимизация за serverless среда
neonConfig.fetchConnectionCache = true

// Export the DATABASE_URL as required
export const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_tQ0VMZxXW9Js@ep-quiet-thunder-a21pxt97.eu-central-1.aws.neon.tech/neondb?sslmode=require"

// Създаваме SQL клиент с връзката към базата данни
export const sql = neon(DATABASE_URL)

// Проста функция за тестване на връзката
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
    const categories = await sql`
      SELECT c.*, COUNT(p.product_id) as product_count 
      FROM categories c
      LEFT JOIN product p ON c.category_id = p.category_id
      GROUP BY c.category_id
      ORDER BY c.sort_order, c.name_bg
    `
    return { success: true, data: categories, error: null }
  } catch (error) {
    console.error("Error fetching categories with product count:", error)
    return { success: false, data: [], error }
  }
}

// Get products by category path
export async function getProductsByCategory(categoryPath: string) {
  try {
    console.log(`Fetching products for category: ${categoryPath}`)

    // Try multiple matching patterns to ensure we find products
    const result = await sql`
      SELECT * FROM product 
      WHERE 
        product_category LIKE ${`%${categoryPath}%`} OR
        product_category LIKE ${`%${categoryPath}|%`} OR
        product_category LIKE ${`%|${categoryPath}%`} OR
        product_category = ${categoryPath}
      ORDER BY date_added DESC
    `

    console.log(`Fetched ${result.length} products for category ${categoryPath}`)

    // If no products found, try a more flexible search
    if (result.length === 0) {
      console.log("No products found with exact category path, trying more flexible search")

      // Get the last part of the category path (the category name)
      const categoryName = categoryPath.split(">").pop()?.trim() || categoryPath

      const flexibleResult = await sql`
        SELECT * FROM product 
        WHERE 
          product_category LIKE ${`%${categoryName}%`}
        ORDER BY date_added DESC
      `

      console.log(`Flexible search found ${flexibleResult.length} products for category name ${categoryName}`)
      return { success: true, data: flexibleResult, error: null }
    }

    return { success: true, data: result, error: null }
  } catch (error) {
    console.error("Error in getProductsByCategory:", error)
    return { success: false, data: null, error }
  }
}

// Extract brands from products
export async function extractBrandsFromProducts() {
  try {
    console.log("Extracting brands from products")
    const products = await sql`
      SELECT DISTINCT manufacturer FROM product 
      WHERE manufacturer IS NOT NULL AND manufacturer != ''
      ORDER BY manufacturer
    `
    console.log(`Found ${products.length} unique brands`)

    // Map to a more structured format
    const brands = products.map((product: any) => ({
      name: product.manufacturer,
      count: 0, // We'll count products per brand in the frontend
    }))

    return { success: true, data: brands, error: null }
  } catch (error) {
    console.error("Error extracting brands from products:", error)
    return { data: [], error }
  }
}

// Extract categories from products
export async function extractCategoriesFromProducts() {
  try {
    console.log("Extracting categories from products")
    const products = await sql`
      SELECT product_category FROM product 
      WHERE product_category IS NOT NULL AND product_category != ''
    `
    console.log(`Found ${products.length} products with categories`)

    // Set to store unique category paths
    const uniqueCategoryPaths = new Set<string>()

    // Process each product
    products.forEach((product: any) => {
      if (product.product_category) {
        // Split by pipe to get individual category paths
        const categoryPaths = product.product_category.split("|")

        // Add each path to the set
        categoryPaths.forEach((path: string) => {
          uniqueCategoryPaths.add(path.trim())
        })
      }
    })

    console.log(`Extracted ${uniqueCategoryPaths.size} unique category paths`)

    // Convert to array and create category objects
    const categories = Array.from(uniqueCategoryPaths).map((path: string) => {
      const parts = path.split(">").map((part: string) => part.trim())

      return {
        full_path_bg: path,
        name_bg: parts[parts.length - 1],
        parent_path: parts.length > 1 ? parts.slice(0, -1).join(" > ") : null,
        level: parts.length - 1,
        is_leaf: true, // This is a leaf category if products are directly assigned to it
      }
    })

    return { data: categories, error: null }
  } catch (error) {
    console.error("Error extracting categories from products:", error)
    return { data: [], error }
  }
}
