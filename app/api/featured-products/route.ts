import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const limit = url.searchParams.get("limit") ? Number.parseInt(url.searchParams.get("limit")!) : 10
    const offset = url.searchParams.get("offset") ? Number.parseInt(url.searchParams.get("offset")!) : 0

    // First, let's check the data type of the status column
    const columnInfo = await sql`
      SELECT data_type 
      FROM information_schema.columns 
      WHERE table_name = 'product' AND column_name = 'status'
    `

    let statusCondition
    if (columnInfo.length > 0) {
      const dataType = columnInfo[0].data_type.toLowerCase()

      // Use the appropriate condition based on the column type
      if (dataType.includes("bool")) {
        statusCondition = sql`status = true`
      } else {
        statusCondition = sql`status = 1`
      }
    } else {
      // Fallback if we can't determine the type
      statusCondition = sql`(status = 1 OR status = true)`
    }

    // Use the determined status condition in the main query
    const products = await sql`
      SELECT * FROM product 
      WHERE 
        price_special > 0 
        AND price_special < price 
        AND ${statusCondition}
      ORDER BY (price - price_special) / price DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    return NextResponse.json({
      success: true,
      data: products,
    })
  } catch (error: any) {
    console.error("Error fetching featured products:", error.message)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch featured products",
        error: error.message,
      },
      { status: 500 },
    )
  }
}
