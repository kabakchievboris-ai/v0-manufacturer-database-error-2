import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    // Get the column information from the database
    const schemaResult = await sql`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'categories'
      ORDER BY ordinal_position
    `

    return NextResponse.json({
      success: true,
      schema: schemaResult,
    })
  } catch (error) {
    console.error("Error fetching category schema:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch category schema" }, { status: 500 })
  }
}
