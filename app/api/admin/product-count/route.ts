import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    console.log("Checking product count...")

    // Try different table names
    const tables = ["product", "products", "oc_product"]

    for (const table of tables) {
      try {
        const result = await sql.unsafe(`SELECT COUNT(*) as total FROM ${table};`)
        if (result && result[0]) {
          return NextResponse.json({
            success: true,
            table,
            count: result[0].total,
          })
        }
      } catch (error) {
        console.log(`Table ${table} not found or error:`, error.message)
      }
    }

    // If we get here, no product table was found
    return NextResponse.json({
      success: false,
      error: "No product table found",
    })
  } catch (error) {
    console.error("Error checking product count:", error)
    return NextResponse.json({
      success: false,
      error: `Check failed: ${error.message || "Unknown error"}`,
    })
  }
}
