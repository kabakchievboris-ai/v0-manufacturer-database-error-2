import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const productId = searchParams.get("product_id")
  const limit = Number.parseInt(searchParams.get("limit") || "5")
  const offset = Number.parseInt(searchParams.get("offset") || "0")

  if (!productId) {
    return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
  }

  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Get the product's category to find similar products
    const productQuery = await sql`
      SELECT product_category, manufacturer_id 
      FROM product 
      WHERE product_id = ${productId}
    `

    if (!productQuery || productQuery.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const product = productQuery[0]
    const categoryPath = product.product_category
    const manufacturerId = product.manufacturer_id

    // Find similar products in the same category
    const similarProducts = await sql`
      SELECT 
        p.product_id, 
        p.name_bg, 
        p.price, 
        p.image, 
        p.model,
        p.manufacturer
      FROM product p
      WHERE 
        p.product_id != ${productId}
        AND p.product_category LIKE ${`%${categoryPath}%`}
        AND p.status = true
      ORDER BY 
        p.manufacturer_id = ${manufacturerId} DESC,
        p.viewed DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    return NextResponse.json({
      success: true,
      data: similarProducts,
    })
  } catch (error) {
    console.error("Error fetching similar products:", error)
    return NextResponse.json({ error: "Failed to fetch similar products" }, { status: 500 })
  }
}
