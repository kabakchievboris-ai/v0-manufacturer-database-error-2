import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const categoryId = url.searchParams.get("category_id")
    const excludeProductId = url.searchParams.get("exclude_product_id")
    const limit = url.searchParams.get("limit") ? Number.parseInt(url.searchParams.get("limit")!) : 8
    const offset = url.searchParams.get("offset") ? Number.parseInt(url.searchParams.get("offset")!) : 0

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameter: category_id",
        },
        { status: 400 },
      )
    }

    const categoryIdNum = Number.parseInt(categoryId)
    let query = sql`
      SELECT * FROM product 
      WHERE 
        category_id = ${categoryIdNum}
        AND status = 1
    `

    if (excludeProductId) {
      const excludeProductIdNum = Number.parseInt(excludeProductId)
      query = sql`
        SELECT * FROM product 
        WHERE 
          category_id = ${categoryIdNum}
          AND product_id != ${excludeProductIdNum}
          AND status = 1
      `
    }

    const result = await query

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error: any) {
    console.error("Error fetching category products:", error.message)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch category products",
        error: error.message,
      },
      { status: 500 },
    )
  }
}
