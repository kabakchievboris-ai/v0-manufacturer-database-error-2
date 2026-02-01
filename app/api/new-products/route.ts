import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const limit = url.searchParams.get("limit") ? Number.parseInt(url.searchParams.get("limit")!) : 10
    const offset = url.searchParams.get("offset") ? Number.parseInt(url.searchParams.get("offset")!) : 0

    // Fetch newest products
    const products = await sql`
      SELECT * FROM product 
      WHERE 
        status = 1 AND
        image IS NOT NULL AND
        image != ''
      ORDER BY date_added DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    return NextResponse.json({
      success: true,
      data: products,
    })
  } catch (error: any) {
    console.error("Error fetching new products:", error.message)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch new products",
        error: error.message,
      },
      { status: 500 },
    )
  }
}
