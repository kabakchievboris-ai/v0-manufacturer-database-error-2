import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const customerId = searchParams.get("customerId")

    if (!customerId) {
      return NextResponse.json({ error: "Missing required parameter: customerId" }, { status: 400 })
    }

    const customerIdNum = Number.parseInt(customerId)
    console.log(`Fetching wishlist for customer ID: ${customerIdNum}`)

    // Get all products in the customer's wishlist
    try {
      const wishlistProducts = await sql`
        SELECT w.*, p.*
        FROM wishlist w
        JOIN product p ON w.product_id = p.product_id
        WHERE w.customer_id = ${customerIdNum}
        ORDER BY w.created_at DESC
      `
      console.log(`Found ${wishlistProducts.length} products in wishlist`)

      return NextResponse.json({
        success: true,
        products: wishlistProducts,
      })
    } catch (queryError) {
      console.error("Error querying wishlist products:", queryError)
      return NextResponse.json(
        {
          error: "Database query error",
          details: queryError instanceof Error ? queryError.message : String(queryError),
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Unexpected error in customer wishlist GET:", error)
    return NextResponse.json(
      {
        error: "Unexpected error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
