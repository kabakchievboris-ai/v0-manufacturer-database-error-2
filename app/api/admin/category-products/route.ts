import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get("category")

  if (!category) {
    return NextResponse.json({ success: false, error: "Category parameter is required" }, { status: 400 })
  }

  try {
    // Get products for the specified category
    const productsResult = await sql`
      SELECT 
        p.product_id,
        p.model,
        p.sku,
        p.quantity,
        p.price,
        p.image,
        p.name_bg,
        p.manufacturer,
        p.product_category
      FROM product p
      WHERE 
        p.product_category LIKE ${`%${category}%`}
      ORDER BY p.name_bg
      LIMIT 100
    `

    return NextResponse.json({
      success: true,
      products: productsResult,
    })
  } catch (error) {
    console.error("Error fetching category products:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch products" }, { status: 500 })
  }
}
