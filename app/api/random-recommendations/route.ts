import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const excludeProductId = searchParams.get("exclude_product_id")
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : 5
    const offset = searchParams.get("offset") ? Number.parseInt(searchParams.get("offset")!) : 0

    // Convert parameters to numbers
    const excludeProductIdNum = excludeProductId ? Number.parseInt(excludeProductId) : 0

    // Check the data type of the status column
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

    // Use parameterized query with the sql template literal
    const result = await sql`
      SELECT * FROM product
      WHERE 
        product_id != ${excludeProductIdNum}
        AND ${statusCondition}
        AND price > 0
        AND image IS NOT NULL AND image != ''
      ORDER BY RANDOM()
      LIMIT ${limit}
      OFFSET ${offset}
    `

    console.log(`Found ${result.length} random recommendation products (offset: ${offset}, limit: ${limit})`)

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("Error fetching random recommendations:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch random recommendations",
        details: String(error),
      },
      { status: 500 },
    )
  }
}
