import { neon } from "@neondatabase/serverless"
import { DATABASE_URL } from "./db-connection"

/**
 * Get a category by its slug
 */
export async function getCategoryBySlug(slug: string) {
  try {
    const sql = neon(DATABASE_URL)

    // Extract the category ID from the slug (assuming slug format is "category-name-123")
    const categoryIdMatch = slug.match(/-(\d+)$/)
    let query
    let params

    if (categoryIdMatch && categoryIdMatch[1]) {
      // If slug contains ID at the end
      const categoryId = Number.parseInt(categoryIdMatch[1], 10)
      query = `
        SELECT * FROM categories 
        WHERE category_id = $1
        LIMIT 1
      `
      params = [categoryId]
    } else {
      // If slug doesn't contain ID, try to match by name
      // Convert slug to a name format by replacing hyphens with spaces
      const nameSearch = slug.replace(/-/g, " ")
      query = `
        SELECT * FROM categories 
        WHERE LOWER(name_bg) LIKE $1
        LIMIT 1
      `
      params = [`%${nameSearch}%`]
    }

    const result = await sql(query, params)
    return result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("Error fetching category by slug:", error)
    return null
  }
}

/**
 * Get products by category ID
 */
export async function getProductsByCategory(categoryId: number, limit = 20, offset = 0) {
  try {
    const sql = neon(DATABASE_URL)

    // Parse product_category JSON to find products in this category
    const query = `
      SELECT p.* FROM product p
      WHERE p.product_category::text LIKE $1
      OR p.product_category::text LIKE $2
      ORDER BY p.date_modified DESC
      LIMIT $3 OFFSET $4
    `

    const params = [
      `%"${categoryId}"%`, // Match category ID in JSON array
      `%"category_id":"${categoryId}"%`, // Alternative format
      limit,
      offset,
    ]

    const products = await sql(query, params)
    return products
  } catch (error) {
    console.error("Error fetching products by category:", error)
    return []
  }
}

// Additional helper functions that might be useful
export async function getAllCategories() {
  try {
    const sql = neon(DATABASE_URL)
    const categories = await sql("SELECT * FROM categories ORDER BY sort_order ASC")
    return categories
  } catch (error) {
    console.error("Error fetching all categories:", error)
    return []
  }
}

export async function getProductById(productId: number) {
  try {
    const sql = neon(DATABASE_URL)
    const query = "SELECT * FROM product WHERE product_id = $1 LIMIT 1"
    const result = await sql(query, [productId])
    return result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("Error fetching product by ID:", error)
    return null
  }
}
