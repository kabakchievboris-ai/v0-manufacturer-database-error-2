import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const limit = url.searchParams.get("limit") ? Number.parseInt(url.searchParams.get("limit")!) : 10
    const offset = url.searchParams.get("offset") ? Number.parseInt(url.searchParams.get("offset")!) : 0

    // Fetch popular products based on views
    const products = await sql`
      SELECT * FROM product 
      WHERE 
        status = 1 AND
        image IS NOT NULL AND
        image != ''
      ORDER BY viewed DESC, sort_order ASC
      LIMIT ${limit} OFFSET ${offset}
    `

    return NextResponse.json({
      success: true,
      data: products,
    })
  } catch (error: any) {
    console.error("Error fetching popular products:", error.message)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch popular products",
        error: error.message,
      },
      { status: 500 },
    )
  }
}
