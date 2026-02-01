import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  console.log("Database Test API called")

  try {
    // Get database URL from environment
    const databaseUrl = process.env.DATABASE_URL
    if (!databaseUrl) {
      console.error("DATABASE_URL is not set")
      return NextResponse.json(
        { success: false, error: "Database connection string is not configured" },
        { status: 500 },
      )
    }

    console.log("Using database URL:", databaseUrl.replace(/:[^:]*@/, ":***@"))

    // Create a direct database connection
    const sql = neon(databaseUrl)

    // Test the connection
    const result = await sql`SELECT NOW() as time`
    console.log("Database connection test result:", result)

    // Get product table schema
    const schemaResult = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product'
      ORDER BY ordinal_position
    `

    // Count products
    const countResult = await sql`SELECT COUNT(*) as count FROM product`

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      time: result[0]?.time,
      schema: schemaResult,
      productCount: countResult[0]?.count,
    })
  } catch (error) {
    console.error("Error in database-test API:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Database connection failed: " + (error instanceof Error ? error.message : String(error)),
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
