import { neon } from "@neondatabase/serverless"
import { DATABASE_URL } from "./db-connection"

// Create SQL client
const sql = neon(DATABASE_URL)

// Get product by ID
export async function getProductById(id: string) {
  try {
    console.log(`Fetching product with ID: ${id}`)
    const product = await sql`
      SELECT * FROM product 
      WHERE product_id = ${id}
      LIMIT 1
    `

    if (!product || product.length === 0) {
      return { data: null, error: "Product not found" }
    }

    return { data: product[0], error: null }
  } catch (error) {
    console.error(`Error fetching product: ${error}`)
    return { data: null, error: `Error fetching product: ${error}` }
  }
}

// Get product by slug (model or SKU)
export async function getProductBySlug(slug: string) {
  try {
    console.log(`Fetching product with slug: ${slug}`)
    const product = await sql`
      SELECT * FROM product 
      WHERE model = ${slug} OR sku = ${slug}
      LIMIT 1
    `

    if (!product || product.length === 0) {
      return { data: null, error: "Product not found" }
    }

    return { data: product[0], error: null }
  } catch (error) {
    console.error(`Error fetching product: ${error}`)
    return { data: null, error: `Error fetching product: ${error}` }
  }
}
