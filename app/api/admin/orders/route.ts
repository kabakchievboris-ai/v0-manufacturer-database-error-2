import { NextResponse, type NextRequest } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const page = Number.parseInt(searchParams.get("page") || "1", 10)
    const limit = Number.parseInt(searchParams.get("limit") || "50", 10) // Default to 50 records per page

    // Calculate offset for pagination
    const offset = (page - 1) * limit

    console.log(`Fetching orders with pagination: page=${page}, limit=${limit}, offset=${offset}`)

    let orders = []
    let totalCount = 0

    // First get the total count for pagination
    if (search) {
      const countResult = await sql`
        SELECT COUNT(*) as total FROM orders 
        WHERE CAST(order_id AS TEXT) ILIKE ${`%${search}%`}
      `
      totalCount = Number.parseInt(countResult[0]?.total || "0", 10)
    } else {
      const countResult = await sql`
        SELECT COUNT(*) as total FROM orders
      `
      totalCount = Number.parseInt(countResult[0]?.total || "0", 10)
    }

    // Then fetch the paginated results
    if (search) {
      orders = await sql`
        SELECT * FROM orders 
        WHERE CAST(order_id AS TEXT) ILIKE ${`%${search}%`}
        ORDER BY order_id DESC
        LIMIT ${limit} OFFSET ${offset}
      `
    } else {
      orders = await sql`
        SELECT * FROM orders 
        ORDER BY order_id DESC
        LIMIT ${limit} OFFSET ${offset}
      `
    }

    // Get a sample of column names if we have orders
    const sampleColumns = orders.length > 0 ? Object.keys(orders[0]) : []

    return NextResponse.json({
      success: true,
      data: orders,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
      columns: sampleColumns,
    })
  } catch (error) {
    console.error("Error fetching orders:", error)

    // Check for specific error types
    const errorMessage = error.message || "Unknown error"
    const statusCode = errorMessage.includes("too large") ? 413 : 500

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch orders",
        details: errorMessage,
      },
      { status: statusCode },
    )
  }
}
