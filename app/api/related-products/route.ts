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

    // First try: Get products from the same category that are related to this product
    if (productId) {
      try {
        // Get related products directly from the related_product_id field
        const relatedProductsQuery = await sql`
          SELECT related_product_id 
          FROM product 
          WHERE product_id = ${Number.parseInt(productId)} 
          AND related_product_id IS NOT NULL 
          AND related_product_id != ''
        `

        if (relatedProductsQuery.length > 0 && relatedProductsQuery[0].related_product_id) {
          // Parse the related product IDs
          const relatedIds = relatedProductsQuery[0].related_product_id
            .split(",")
            .map((id) => id.trim())
            .filter((id) => id !== "")
            .map((id) => Number.parseInt(id))
            .slice(0, limit)

          if (relatedIds.length > 0) {
            // Get the related products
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
              WHERE p.product_id IN (${relatedIds})
              AND p.status = true
              AND p.price > 0
              LIMIT ${limit}
            `
          }
        }
      } catch (error) {
        console.error("Error fetching related products by ID:", error)
        // Continue to fallback method
      }
    }

    // Second try: If no related products found, get products from the same category
    if (products.length === 0 && categoryId) {
      try {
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
          ORDER BY p.viewed DESC
          LIMIT ${limit}
        `
      } catch (error) {
        console.error("Error fetching related products by category:", error)
        // Continue to fallback method
      }
    }

    return NextResponse.json({
      success: true,
      data: products,
    })
  } catch (error) {
    console.error("Error in related products API:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch related products",
        details: String(error),
      },
      { status: 500 },
    )
  }
}
