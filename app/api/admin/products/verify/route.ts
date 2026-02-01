import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET(request) {
  console.log("Verify Product API called")

  try {
    // Get product ID from query parameters
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 })
    }

    console.log(`Verifying product with ID: ${id}`)

    // Get database URL from environment
    const databaseUrl = process.env.DATABASE_URL
    if (!databaseUrl) {
      console.error("DATABASE_URL is not set")
      return NextResponse.json(
        { success: false, error: "Database connection string is not configured" },
        { status: 500 },
      )
    }

    // Create a direct database connection
    const sql = neon(databaseUrl)

    // Query the database
    const result = await sql`
      SELECT product_id, name_bg, model, price, quantity, status, date_added, date_modified
      FROM product
      WHERE product_id = ${id}
    `

    console.log("Verification result:", result)

    return NextResponse.json({
      success: true,
      exists: result && result.length > 0,
      product: result && result.length > 0 ? result[0] : null,
    })
  } catch (error) {
    console.error("Error in verify API:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to verify product: " + (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 },
    )
  }
}
