import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    // Fetch products with price_special > 0
    const promotions = await sql`
SELECT * FROM product 
WHERE price_special > 0 AND price_special < price AND status = true
ORDER BY date_added DESC
`

    return NextResponse.json({
      success: true,
      products: promotions,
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
