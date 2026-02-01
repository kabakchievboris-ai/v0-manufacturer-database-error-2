import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Get the database schema for the product table
    const schemaResult = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'product'
      ORDER BY ordinal_position
    `

    return NextResponse.json({
      success: true,
      schema: schemaResult,
    })
  } catch (error) {
    console.error("Error fetching product schema:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch product schema: " + (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 },
    )
  }
}
