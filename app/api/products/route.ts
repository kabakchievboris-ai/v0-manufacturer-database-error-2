import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = Number.parseInt(searchParams.get("offset") || "0")
    const category = searchParams.get("category")
    const search = searchParams.get("search")
    const sort = searchParams.get("sort") || "date_added"
    const order = searchParams.get("order") || "DESC"

    // Base query
    let query = `
      SELECT * FROM product 
      WHERE status = true
    `

    // Add category filter if provided
    if (category) {
      query += ` AND product_category LIKE '%${category}%'`
    }

    // Add search filter if provided
    if (search) {
      query += ` AND (
        name_bg ILIKE '%${search}%' OR 
        description_bg ILIKE '%${search}%' OR 
        model ILIKE '%${search}%' OR
        manufacturer ILIKE '%${search}%'
      )`
    }

    // Add sorting
    query += ` ORDER BY ${sort} ${order}`

    // Add pagination
    query += ` LIMIT ${limit} OFFSET ${offset}`

    const products = await sql`${query}`

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total FROM product 
      WHERE status = true
    `

    if (category) {
      countQuery += ` AND product_category LIKE '%${category}%'`
    }

    if (search) {
      countQuery += ` AND (
        name_bg ILIKE '%${search}%' OR 
        description_bg ILIKE '%${search}%' OR 
        model ILIKE '%${search}%' OR
        manufacturer ILIKE '%${search}%'
      )`
    }

    const countResult = await sql`${countQuery}`
    const total = countResult[0]?.total || 0

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        total,
        limit,
        offset,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch products" }, { status: 500 })
  }
}
