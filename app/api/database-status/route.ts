import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    // Test database connection
    const result = await sql`SELECT NOW() as current_time`

    // Get table counts
    const categoriesCount = await sql`SELECT COUNT(*) as count FROM categories`
    const productsCount = await sql`SELECT COUNT(*) as count FROM product`

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      timestamp: result[0]?.current_time || new Date().toISOString(),
      stats: {
        categories: categoriesCount[0]?.count || 0,
        products: productsCount[0]?.count || 0,
      },
    })
  } catch (error: any) {
    console.error("Database connection error:", error.message)

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
        error: error.message,
      },
      { status: 500 },
    )
  }
}
