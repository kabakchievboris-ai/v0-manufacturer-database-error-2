/**
 * MAIN DATABASE UTILITY FILE
 * All database operations should use this file for consistency
 * Other database files (db-connection.ts, db-serverless.ts) are deprecated
 */
import { neon, neonConfig } from "@neondatabase/serverless"

// Optimize for serverless environment
neonConfig.fetchConnectionCache = true

// Get the database URL from environment variables
const databaseUrl = process.env.DATABASE_URL

// Create the SQL client with better error handling
export const sql = (() => {
  if (!databaseUrl) {
    console.error("DATABASE_URL is not set! Using fallback connection string.")
    // Use a fallback connection string if DATABASE_URL is not set
    // This is the same as the one in db-connection.ts
    const fallbackUrl =
      "postgresql://neondb_owner:npg_tQ0VMZxXW9Js@ep-quiet-thunder-a21pxt97.eu-central-1.aws.neon.tech/neondb?sslmode=require"
    return neon(fallbackUrl)
  }
  return neon(databaseUrl)
})()

// Test database connection early
try {
  console.log("Testing database connection...")
  sql`SELECT 1 as test`
    .then(() => {
      console.log("Database connection verified")
    })
    .catch((error) => {
      console.error("Database connection failed:", error)
    })
} catch (error) {
  console.error("Database connection test failed:", error)
}

// Helper function to execute SQL queries with proper error handling
export async function executeQuery(queryText: string, params: any[] = []) {
  try {
    console.log(`Executing query: ${queryText}`)
    console.log(`With params: ${JSON.stringify(params)}`)

    // If there are no parameters, use simple query
    if (params.length === 0) {
      const result = await sql`${queryText}`
      console.log(`Query result rows: ${result.length}`)
      return { data: result, error: null }
    } else {
      // For parameterized queries
      const result = await sql(queryText, params)
      console.log(`Query result rows: ${result.length}`)
      return { data: result, error: null }
    }
  } catch (error) {
    console.error("Database query error:", error)
    return { data: null, error }
  }
}

// Test database connection
export async function testConnection() {
  try {
    console.log("Testing database connection...")
    const result = await sql`SELECT NOW() as time`
    console.log("Database connection successful")
    return {
      success: true,
      data: result,
      time: result[0]?.time,
    }
  } catch (error) {
    console.error("Database connection error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

// Get all products with pagination
export async function getProducts(limit = 100, offset = 0) {
  try {
    console.log(`Fetching products with limit ${limit} and offset ${offset}`)
    const result = await sql`
      SELECT * FROM product 
      ORDER BY date_added DESC 
      LIMIT ${limit} OFFSET ${offset}
    `
    console.log(`Fetched ${result.length} products`)
    return { data: result, error: null }
  } catch (error) {
    console.error("Error in getProducts:", error)
    return { data: null, error }
  }
}

// Get products by category path - FIXED VERSION with rate limiting and error handling
export async function getProductsByCategory(categoryPath: string) {
  try {
    console.log(`Fetching products for category: ${categoryPath}`)

    // Escape special characters in the category path for LIKE patterns
    const escapedCategoryPath = categoryPath.replace(/%/g, "\\%").replace(/_/g, "\\_")

    // Implement a simple retry mechanism
    let retries = 3
    let result

    while (retries > 0) {
      try {
        // Try multiple matching patterns to ensure we find products - БЕЗ LIMIT
        result = await sql`
          SELECT * FROM product 
          WHERE 
            product_category LIKE ${`%${escapedCategoryPath}%`} OR
            product_category LIKE ${`%${escapedCategoryPath}|%`} OR
            product_category LIKE ${`%|${escapedCategoryPath}%`} OR
            product_category = ${categoryPath}
          ORDER BY date_added DESC
        `

        // If we got a result, break out of the retry loop
        break
      } catch (err) {
        retries--
        console.error(`Database query failed, retries left: ${retries}`, err)

        if (retries <= 0) throw err

        // Wait before retrying (exponential backoff)
        await new Promise((resolve) => setTimeout(resolve, (3 - retries) * 1000))
      }
    }

    console.log(`Fetched ${result?.length || 0} products for category ${categoryPath}`)

    // If no products found, try a more flexible search
    if (!result || result.length === 0) {
      console.log("No products found with exact category path, trying more flexible search")

      // Get the last part of the category path (the category name)
      const categoryName = categoryPath.split(">").pop()?.trim() || categoryPath
      const escapedCategoryName = categoryName.replace(/%/g, "\\%").replace(/_/g, "\\_")

      try {
        const flexibleResult = await sql`
          SELECT * FROM product 
          WHERE 
            product_category LIKE ${`%${escapedCategoryName}%`}
          ORDER BY date_added DESC
          LIMIT 50
        `

        console.log(`Flexible search found ${flexibleResult.length} products for category name ${categoryName}`)
        return { data: flexibleResult, error: null }
      } catch (flexErr) {
        console.error("Error in flexible category search:", flexErr)
        // Return empty array instead of null to prevent rendering errors
        return { data: [], error: `Error in flexible search: ${flexErr}` }
      }
    }

    return { data: result, error: null }
  } catch (error) {
    console.error("Error in getProductsByCategory:", error)
    // Return empty array instead of null to prevent rendering errors
    return { data: [], error }
  }
}

// Search products by name, description, or model
// Оптимизирана версия на searchProducts
export async function searchProducts(searchTerm: string, limit = 100) {
  try {
    console.log(`Searching products with term: ${searchTerm}`)

    // Нормализиране на термина за търсене
    const normalizedTerm = searchTerm.trim().toLowerCase()

    // Създаваме search patterns за SQL LIKE
    const searchPattern = `%${normalizedTerm}%`

    // Оптимизирана SQL заявка с подобрено sort order
    const result = await sql`
      SELECT 
        product_id, name_bg, model, sku, manufacturer, price, image
      FROM product 
      WHERE 
        name_bg ILIKE ${searchPattern} OR
        model ILIKE ${searchPattern} OR
        sku ILIKE ${searchPattern} OR
        manufacturer ILIKE ${searchPattern}
      ORDER BY 
        CASE 
          WHEN name_bg ILIKE ${`${normalizedTerm}%`} THEN 1
          WHEN model = ${normalizedTerm} THEN 2
          WHEN sku = ${normalizedTerm} THEN 3
          WHEN name_bg ILIKE ${searchPattern} THEN 4
          WHEN model ILIKE ${searchPattern} THEN 5
          WHEN sku ILIKE ${searchPattern} THEN 6
          WHEN manufacturer ILIKE ${searchPattern} THEN 7
          ELSE 8
        END,
        date_added DESC
      LIMIT ${limit}
    `

    console.log(`Found ${result.length} products matching search term "${searchTerm}"`)
    return { data: result, error: null }
  } catch (error) {
    console.error("Error in searchProducts:", error)
    return { data: null, error }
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

    return { data: brands, error: null }
  } catch (error) {
    console.error("Error extracting brands from products:", error)
    return { data: [], error }
  }
}

// Extract categories from products - IMPROVED VERSION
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
          const trimmedPath = path.trim()
          if (trimmedPath) {
            uniqueCategoryPaths.add(trimmedPath)

            // Also add all parent paths to ensure we have complete hierarchy
            const parts = trimmedPath.split(">")
            for (let i = 1; i < parts.length; i++) {
              const parentPath = parts.slice(0, i).join(" > ").trim()
              if (parentPath) {
                uniqueCategoryPaths.add(parentPath)
              }
            }
          }
        })
      }
    })

    console.log(`Extracted ${uniqueCategoryPaths.size} unique category paths`)

    // Convert to array of objects
    const categories = Array.from(uniqueCategoryPaths).map((path: string) => {
      const parts = path.split(">").map((part) => part.trim())

      return {
        full_path_bg: path,
        name_bg: parts[parts.length - 1],
        parent_path: parts.length > 1 ? parts.slice(0, -1).join(" > ") : null,
        level: parts.length - 1,
        is_leaf: true, // This is a leaf category if products are directly assigned to it
      }
    })

    // Log some sample categories for debugging
    console.log("Sample categories:", categories.slice(0, 5))

    return { data: categories, error: null }
  } catch (error) {
    console.error("Error extracting categories from products:", error)
    return { data: [], error }
  }
}

// Function to get all categories
export async function getCategories() {
  try {
    const categories = await sql`
      SELECT * FROM main_category 
      ORDER BY sort_order, name_bg
    `
    return { data: categories, error: null }
  } catch (error) {
    console.error("Error fetching categories:", error)
    return { data: null, error }
  }
}

// Function to create a new category
export async function createCategory(name: string, description: string) {
  try {
    const result = await sql`
      INSERT INTO main_category (name_bg, description_bg)
      VALUES (${name}, ${description})
      RETURNING *
    `
    return { data: result, error: null }
  } catch (error) {
    console.error("Error creating category:", error)
    return { data: null, error }
  }
}

// Function to create a new product
export async function createProduct(product: Record<string, any>) {
  try {
    const result = await sql`
      INSERT INTO product (
        model, name_bg, description_bg, price, category_id, image, quantity, status, sku, product_category, date_added, date_modified, viewed, sort_order
      ) VALUES (
        ${product.model}, ${product.name_bg}, ${product.description_bg}, ${product.price}, ${product.category_id}, ${product.image}, ${product.quantity}, ${product.status}, ${product.sku}, ${product.product_category}, ${product.date_added}, ${product.date_modified}, ${product.viewed}, ${product.sort_order}
      )
      RETURNING *
    `
    return { data: result, error: null }
  } catch (error) {
    console.error("Error creating product:", error)
    return { data: null, error }
  }
}

// Функция за извличане на продукт по ID
export async function getProductById(productId: number) {
  try {
    console.log(`Fetching product with ID: ${productId}`)
    const result = await sql`
      SELECT * FROM product
      WHERE product_id = ${productId}
    `

    if (result.length === 0) {
      return { data: null, error: "Product not found" }
    }

    console.log(`Found product: ${result[0].name_bg}`)
    return { data: result[0], error: null }
  } catch (error) {
    console.error("Error in getProductById:", error)
    return { data: null, error }
  }
}

// Функция за извличане на продукт по slug/model
export async function getProductBySlug(slug: string) {
  try {
    console.log(`Fetching product with slug: ${slug}`)

    // Първо опитваме точно съвпадение
    let result = await sql`
      SELECT * FROM product
      WHERE model = ${slug} OR sku = ${slug}
    `

    // Ако не намерим нищо, опитваме с LIKE
    if (result.length === 0) {
      console.log(`No exact match found for slug: ${slug}, trying with LIKE`)
      result = await sql`
        SELECT * FROM product
        WHERE model ILIKE ${`%${slug}%`} OR sku ILIKE ${`%${slug}%`}
        LIMIT 1
      `
    }

    if (result.length === 0) {
      console.log(`Product not found for slug: ${slug}`)
      return { data: null, error: "Product not found" }
    }

    console.log(`Found product: ${result[0].name_bg || result[0].name}`)
    return { data: result[0], error: null }
  } catch (error) {
    console.error("Error in getProductBySlug:", error)
    return { data: null, error: `Error fetching product: ${error}` }
  }
}

// Добавяме функцията getRelatedProducts към съществуващия файл
export async function getRelatedProducts(categoryId: number, productId: number, limit = 8, offset = 0) {
  try {
    // const client = await getClient()
    console.log(`Fetching related products for category ${categoryId}, excluding product ${productId}`)

    const query = `
      SELECT * FROM product
      WHERE category_id = ${categoryId} 
      AND product_id != ${productId}
      AND status = 1
      ORDER BY sort_order ASC, date_added DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `

    const result = await sql`${query}`
    // client.release()

    console.log(`Found ${result.length} related products`)

    return {
      data: result,
      error: null,
    }
  } catch (error) {
    console.error("Error in getRelatedProducts:", error)
    return {
      data: [],
      error: `Failed to fetch related products: ${error}`,
    }
  }
}

// Добавяме функцията getProductsByCategory към съществуващия файл
export async function getProductsByCategoryId(categoryId: number, excludeProductId: number, limit = 8) {
  try {
    console.log(`Fetching products from category ID ${categoryId}, excluding product ${excludeProductId}`)

    const result = await sql`
      SELECT * FROM product
      WHERE category_id = ${categoryId}
      AND product_id != ${excludeProductId}
      AND status = 1
      ORDER BY sort_order ASC, date_added DESC
      LIMIT ${limit}
    `

    console.log(`Found ${result.length} products in category ${categoryId}`)
    return { data: result, error: null }
  } catch (error) {
    console.error("Error in getProductsByCategoryId:", error)
    return { data: [], error: `Failed to fetch category products: ${error}` }
  }
}

// Function to get product images
export async function getProductImages(productId: number) {
  try {
    console.log(`Fetching product images for product ID: ${productId}`)
    const result = await sql`
      SELECT image FROM product
      WHERE product_id = ${productId}
    `

    if (result.length === 0) {
      return { data: null, error: "No images found for this product" }
    }

    console.log(`Found ${result.length} images for product ID: ${productId}`)
    return { data: result, error: null }
  } catch (error) {
    console.error("Error in getProductImages:", error)
    return { data: null, error }
  }
}

// Get all unique category paths directly from database
export async function getAllCategoryPaths() {
  try {
    console.log("Fetching all unique category paths from database")

    const result = await sql`
      SELECT DISTINCT product_category 
      FROM product 
      WHERE product_category IS NOT NULL AND product_category != ''
    `

    console.log(`Found ${result.length} unique product_category entries`)

    // Process the results to extract all unique paths
    const allPaths = new Set<string>()

    result.forEach((row: any) => {
      if (row.product_category) {
        // Split by pipe to get individual paths
        const paths = row.product_category.split("|")

        paths.forEach((path: string) => {
          const trimmedPath = path.trim()
          if (trimmedPath) {
            allPaths.add(trimmedPath)

            // Also add all parent paths
            const parts = trimmedPath.split(">")
            for (let i = 1; i < parts.length; i++) {
              const parentPath = parts.slice(0, i).join(" > ").trim()
              if (parentPath) {
                allPaths.add(parentPath)
              }
            }
          }
        })
      }
    })

    console.log(`Extracted ${allPaths.size} unique category paths`)

    // Convert to array of objects
    const categoryPaths = Array.from(allPaths).map((path: string) => {
      const parts = path.split(">").map((part) => part.trim())

      return {
        full_path_bg: path,
        name_bg: parts[parts.length - 1],
        parent_path: parts.length > 1 ? parts.slice(0, -1).join(" > ") : null,
        level: parts.length - 1,
      }
    })

    return { data: categoryPaths, error: null }
  } catch (error) {
    console.error("Error in getAllCategoryPaths:", error)
    return { data: [], error }
  }
}

// Добавям нова функция за извличане на главните категории
export async function getMainCategories() {
  try {
    console.log("Fetching main categories from database")

    // Извличаме всички уникални категории от първо ниво
    const result = await sql`
      SELECT DISTINCT 
        SPLIT_PART(product_category, '>', 1) as category_name,
        COUNT(*) as product_count
      FROM product 
      WHERE product_category IS NOT NULL AND product_category != ''
      GROUP BY SPLIT_PART(product_category, '>', 1)
      ORDER BY COUNT(*) DESC
    `

    console.log(`Found ${result.length} main categories`)

    return {
      data: result.map((row: any) => {
        // Truncate category name at the first pipe symbol
        const name = row.category_name.trim().split("|")[0].trim()
        return {
          name: name,
          count: row.product_count,
        }
      }),
      error: null,
    }
  } catch (error) {
    console.error("Error fetching main categories:", error)
    return { data: [], error }
  }
}

// Функция за извличане на случайни продукти от различни категории - подобрена версия с поддръжка на offset
export async function getRandomProductsFromDifferentCategories(limit = 6, offset = 0) {
  try {
    console.log(`Fetching random products with limit ${limit} and offset ${offset}`)

    // Директна заявка за извличане на случайни продукти с валидни данни
    const productsResult = await sql`
      SELECT * FROM product 
      WHERE 
        price > 0 AND
        image IS NOT NULL AND
        image != '' AND
        status = 1
      ORDER BY RANDOM()
      LIMIT ${limit} OFFSET ${offset}
    `

    if (productsResult.length === 0) {
      console.warn("No products found in database matching criteria")
      return { data: [], error: "No products found" }
    }

    console.log(`Found ${productsResult.length} random products`)

    // Добавяне на допълнителна информация за дебъгване
    const productSample =
      productsResult.length > 0 ? { id: productsResult[0].product_id, name: productsResult[0].name_bg } : "No products"
    console.log("Sample product:", productSample)

    return { data: productsResult, error: null }
  } catch (error) {
    console.error("Error in getRandomProductsFromDifferentCategories:", error)
    return { data: [], error: `Failed to fetch random products: ${error}` }
  }
}

// Добавяме нова функция за тестване на извличането на продукти по категория
export async function testCategoryProducts(categoryPath: string) {
  try {
    console.log(`Testing category products fetch for: ${categoryPath}`)

    // Директна заявка с по-прост подход
    const result = await sql`
      SELECT * FROM product 
      WHERE product_category LIKE ${`%${categoryPath}%`}
    `

    console.log(`Test query found ${result.length} products`)

    // Връщаме първите няколко продукта за дебъгване
    return {
      data: result,
      count: result.length,
      sample: result.length > 0 ? result[0] : null,
      error: null,
    }
  } catch (error) {
    console.error("Error in testCategoryProducts:", error)
    return { data: [], count: 0, sample: null, error }
  }
}

// Add this function to your db.ts file if it doesn't already exist

/**
 * Get categories with their subcategories in a hierarchical structure
 * This is optimized for navigation menus
 */
export async function getCategoriesWithSubcategories() {
  try {
    console.log("Fetching categories with subcategories from hierarchical tables")

    // Get all main categories
    const mainCategories = await sql`
      SELECT 
        id, 
        name_bg, 
        description_bg,
        image, 
        sort_order,
        status,
        date_added
      FROM main_category
      WHERE status = true
      ORDER BY sort_order, name_bg
    `

    // Get all sub categories
    const subCategories = await sql`
      SELECT 
        id,
        main_category_id,
        name_bg,
        description_bg,
        sort_order,
        status,
        date_added
      FROM sub_category
      WHERE status = true
      ORDER BY sort_order, name_bg
    `

    // Get all sub-sub categories with images
    const subSubCategories = await sql`
      SELECT 
        id,
        sub_category_id,
        name_bg,
        description_bg,
        image,
        sort_order,
        status,
        date_added
      FROM sub_sub_category
      WHERE status = true
      ORDER BY sort_order, name_bg
    `

    // Build the hierarchy
    const categoryMap = mainCategories.map((mainCat) => ({
      ...mainCat,
      subcategories: subCategories
        .filter((subCat) => subCat.main_category_id === mainCat.id)
        .map((subCat) => ({
          ...subCat,
          subsubcategories: subSubCategories.filter((subSubCat) => subSubCat.sub_category_id === subCat.id),
        })),
    }))

    console.log(`Built category hierarchy with ${categoryMap.length} main categories`)
    return { data: categoryMap, error: null }
  } catch (error) {
    console.error("Error in getCategoriesWithSubcategories:", error)
    return { data: [], error }
  }
}

// Function to ensure wishlist tables exist
export async function ensureWishlistTables() {
  try {
    // Create customers table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS customers (
        id SERIAL PRIMARY KEY,
        user_id INTEGER UNIQUE,
        email VARCHAR(255),
        name VARCHAR(255),
        phone VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `

    // Create wishlist table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS wishlist (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, product_id)
      )
    `

    return true
  } catch (error) {
    console.error("Error creating wishlist tables:", error)
    return false
  }
}

// Customer-related functions
export async function createCustomer(customerData: {
  email: string
  password_hash: string
  first_name: string
  last_name: string
  phone?: string
}) {
  try {
    const result = await sql`
      INSERT INTO customers (
        email, password_hash, first_name, last_name, phone
      ) VALUES (
        ${customerData.email}, 
        ${customerData.password_hash}, 
        ${customerData.first_name}, 
        ${customerData.last_name}, 
        ${customerData.phone || null}
      )
      RETURNING id
    `
    return { data: result[0], error: null }
  } catch (error) {
    console.error("Error creating customer:", error)
    return { data: null, error }
  }
}

export async function getCustomerByEmail(email: string) {
  try {
    const result = await sql`
      SELECT * FROM customers
      WHERE email = ${email}
    `
    return { data: result[0] || null, error: null }
  } catch (error) {
    console.error("Error fetching customer by email:", error)
    return { data: null, error }
  }
}

// Order-related functions
export async function createOrder(orderData: {
  customer_id?: number
  customer_name: string
  customer_email: string
  customer_phone?: string
  shipping_address: string
  billing_address?: string
  payment_method: string
  shipping_method: string
  total_amount: number
  status?: string
}) {
  try {
    const result = await sql`
      INSERT INTO orders (
        customer_id, customer_name, customer_email, customer_phone,
        shipping_address, billing_address, payment_method,
        shipping_method, total_amount, status
      ) VALUES (
        ${orderData.customer_id || null},
        ${orderData.customer_name},
        ${orderData.customer_email},
        ${orderData.customer_phone || null},
        ${orderData.shipping_address},
        ${orderData.billing_address || null},
        ${orderData.payment_method},
        ${orderData.shipping_method},
        ${orderData.total_amount},
        ${orderData.status || "pending"}
      )
      RETURNING id
    `
    return { data: result[0], error: null }
  } catch (error) {
    console.error("Error creating order:", error)
    return { data: null, error }
  }
}

export async function addOrderItems(
  orderId: number,
  items: Array<{
    product_id: number
    product_name: string
    sku: string
    quantity: number
    price: number
    total: number
  }>,
) {
  try {
    // Use a transaction to ensure all items are added
    const result = await sql.begin(async (sql) => {
      const insertedItems = []

      for (const item of items) {
        const result = await sql`
          INSERT INTO order_items (
            order_id, product_id, product_name, sku, quantity, price, total
          ) VALUES (
            ${orderId},
            ${item.product_id},
            ${item.product_name},
            ${item.sku},
            ${item.quantity},
            ${item.price},
            ${item.total}
          )
          RETURNING id
        `
        insertedItems.push(result[0])
      }

      return insertedItems
    })

    return { data: result, error: null }
  } catch (error) {
    console.error("Error adding order items:", error)
    return { data: null, error }
  }
}

export async function getOrderById(orderId: number) {
  try {
    const order = await sql`
      SELECT * FROM orders
      WHERE id = ${orderId}
    `

    if (order.length === 0) {
      return { data: null, error: "Order not found" }
    }

    const items = await sql`
      SELECT * FROM order_items
      WHERE order_id = ${orderId}
    `

    return {
      data: {
        ...order[0],
        items,
      },
      error: null,
    }
  } catch (error) {
    console.error("Error fetching order:", error)
    return { data: null, error }
  }
}

// Review-related functions
export async function addProductReview(reviewData: {
  product_id: number
  customer_name: string
  email?: string
  rating: number
  title?: string
  comment: string
}) {
  try {
    const result = await sql`
      INSERT INTO reviews (
        product_id, customer_name, email, rating, title, comment
      ) VALUES (
        ${reviewData.product_id},
        ${reviewData.customer_name},
        ${reviewData.email || null},
        ${reviewData.rating},
        ${reviewData.title || null},
        ${reviewData.comment}
      )
      RETURNING id
    `
    return { data: result[0], error: null }
  } catch (error) {
    console.error("Error adding product review:", error)
    return { data: null, error }
  }
}

export async function getProductReviews(productId: number) {
  try {
    const result = await sql`
      SELECT * FROM reviews
      WHERE product_id = ${productId} AND status = 1
      ORDER BY created_at DESC
    `
    return { data: result, error: null }
  } catch (error) {
    console.error("Error fetching product reviews:", error)
    return { data: [], error }
  }
}

// Wishlist functions
export async function addToWishlist(customerId: number, productId: number) {
  try {
    console.log(`Adding product ${productId} to wishlist for customer ${customerId}`)
    const result = await sql`
      INSERT INTO wishlist (customer_id, product_id, created_at)
      VALUES (${customerId}, ${productId}, NOW())
      ON CONFLICT (customer_id, product_id) DO NOTHING
      RETURNING id
    `
    console.log("Add to wishlist result:", result)
    return { data: result[0], error: null }
  } catch (error) {
    console.error("Error adding to wishlist:", error)
    return { data: null, error }
  }
}

export async function removeFromWishlist(customerId: number, productId: number) {
  try {
    console.log(`Removing product ${productId} from wishlist for customer ${customerId}`)
    const result = await sql`
      DELETE FROM wishlist
      WHERE customer_id = ${customerId} AND product_id = ${productId}
      RETURNING *
    `
    console.log("Remove from wishlist result:", result)
    return { success: result.length > 0, error: null }
  } catch (error) {
    console.error("Error removing from wishlist:", error)
    return { success: false, error }
  }
}

export async function getCustomerWishlist(customerId: number) {
  try {
    const result = await sql`
      SELECT w.*, p.name_bg, p.price, p.image, p.model
      FROM wishlist w
      JOIN product p ON w.product_id = p.id
      WHERE w.customer_id = ${customerId}
      ORDER BY w.created_at DESC
    `
    return { data: result, error: null }
  } catch (error) {
    console.error("Error fetching wishlist:", error)
    return { data: [], error }
  }
}

// Функция за извличане на производител по име
export async function getManufacturerByName(name: string) {
  try {
    console.log(`Fetching manufacturer with name: ${name}`)

    // Първо опитваме точно съвпадение
    let result = await sql`
      SELECT * FROM manufacturers 
      WHERE name = ${name} OR name_bg = ${name}
      LIMIT 1
    `

    // Ако не намерим нищо, опитваме с LIKE
    if (result.length === 0) {
      result = await sql`
        SELECT * FROM manufacturers 
        WHERE name ILIKE ${`%${name}%`} OR name_bg ILIKE ${`%${name}%`}
        LIMIT 1
      `
    }

    if (result.length === 0) {
      return { data: null, error: "Manufacturer not found" }
    }

    return { data: result[0], error: null }
  } catch (error) {
    console.error("Error in getManufacturerByName:", error)
    return { data: null, error: `Error fetching manufacturer: ${error}` }
  }
}
