import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Get the maximum product_id from the database
    const result = await sql`
      SELECT COALESCE(MAX(product_id), 0) + 1 as next_id FROM product
    `

    const nextId = result[0]?.next_id || 1

    return NextResponse.json({
      success: true,
      next_id: nextId,
    })
  } catch (error) {
    console.error("Error getting next product ID:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to get next product ID",
        next_id: 1, // Fallback to 1 if there's an error
      },
      { status: 500 },
    )
  }
}
