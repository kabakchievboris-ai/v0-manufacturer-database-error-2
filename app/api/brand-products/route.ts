import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const brand = searchParams.get("brand")
  const page = Number.parseInt(searchParams.get("page") || "1")
  const limit = Number.parseInt(searchParams.get("limit") || "20")
  const offset = (page - 1) * limit

  if (!brand) {
    return NextResponse.json({ error: "Brand parameter is required" }, { status: 400 })
  }

  try {
    // Fetch products for the specified brand
    const products = await sql`
      SELECT * FROM product 
      WHERE manufacturer = ${brand} 
      AND status = 1
      ORDER BY sort_order ASC, date_added DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    // Get total count for pagination
    const countResult = await sql`
      SELECT COUNT(*) as total
      FROM product 
      WHERE manufacturer = ${brand} 
      AND status = 1
    `

    const total = countResult[0]?.total || 0

    return NextResponse.json({
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching brand products:", error)
    return NextResponse.json({ error: "Failed to fetch brand products" }, { status: 500 })
  }
}
