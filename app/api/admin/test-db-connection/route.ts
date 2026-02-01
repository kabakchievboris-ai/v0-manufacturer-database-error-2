import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    console.log("Testing database connection...")

    // Simple query to test connection
    const result = await sql`SELECT NOW() as time`

    console.log("Database connection successful:", result)

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      time: Array.isArray(result) && result.length > 0 ? result[0].time : null,
      result,
    })
  } catch (error) {
    console.error("Database connection error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message,
        stack: error.stack,
      },
      { status: 500 },
    )
  }
}
