import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Check if tables exist
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `

    // Get sample data from product table
    let productSample = []
    try {
      productSample = await sql`SELECT * FROM product LIMIT 2`
    } catch (error: any) {
      console.error("Error fetching product sample:", error.message)
    }

    // Get sample data from categories table
    let categoriesSample = []
    try {
      categoriesSample = await sql`SELECT * FROM categories LIMIT 2`
    } catch (error: any) {
      console.error("Error fetching categories sample:", error.message)
    }

    return NextResponse.json({
      success: true,
      tables: tables.map((t: any) => t.table_name),
      productSample,
      categoriesSample,
    })
  } catch (error: any) {
    console.error("API error:", error.message)
    return NextResponse.json(
      {
        success: false,
        message: "Error checking tables",
        error: error.message,
      },
      { status: 500 },
    )
  }
}
