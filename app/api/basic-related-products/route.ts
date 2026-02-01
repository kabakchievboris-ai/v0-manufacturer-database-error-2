import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const productId = searchParams.get("product_id")
    const categoryId = searchParams.get("category_id")
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : 5

    if (!productId && !categoryId) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameters: product_id or category_id",
        },
        { status: 400 },
      )
    }

    let products = []

    // Simplified query that just gets products from the same category
    if (categoryId) {
      const excludeCondition = productId ? sql`AND p.product_id != ${Number.parseInt(productId)}` : sql``

      products = await sql`
        SELECT 
          p.product_id, 
          p.name_bg, 
          p.price, 
          p.price_special, 
          p.image, 
          p.model,
          p.manufacturer,
          p.quantity
        FROM product p
        WHERE p.product_category LIKE ${"%" + categoryId + "%"}
        AND p.status = true
        AND p.price > 0
        ${excludeCondition}
        ORDER BY RANDOM()
        LIMIT ${limit}
      `
    } else if (productId) {
      // If we only have a product ID, get random products excluding this one
      products = await sql`
        SELECT 
          p.product_id, 
          p.name_bg, 
          p.price, 
          p.price_special, 
          p.image, 
          p.model,
          p.manufacturer,
          p.quantity
        FROM product p
        WHERE p.product_id != ${Number.parseInt(productId)}
        AND p.status = true
        AND p.price > 0
        ORDER BY RANDOM()
        LIMIT ${limit}
      `
    }

    return NextResponse.json({
      success: true,
      data: products,
    })
  } catch (error) {
    console.error("Error in basic related products API:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch basic related products",
        details: String(error),
      },
      { status: 500 },
    )
  }
}
