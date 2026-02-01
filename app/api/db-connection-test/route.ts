import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    console.log("Testing database connection...")

    // Simple query to test connection
    const result = await sql`SELECT NOW() as current_time`

    console.log("Database connection successful:", result)

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      time: result[0]?.current_time,
      connectionString: process.env.DATABASE_URL ? "Set" : "Not set",
    })
  } catch (error) {
    console.error("Database connection test failed:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Database connection failed",
        details: error instanceof Error ? error.message : String(error),
        connectionString: process.env.DATABASE_URL ? "Set" : "Not set",
      },
      { status: 500 },
    )
  }
}
