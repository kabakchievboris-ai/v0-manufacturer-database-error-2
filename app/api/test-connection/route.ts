import { NextResponse } from "next/server"
import { testConnection } from "@/lib/db-connection"

export async function GET() {
  try {
    const result = await testConnection()

    return NextResponse.json({
      success: result.success,
      message: result.success ? "Database connection successful" : "Database connection failed",
      time: result.time,
      error: result.error,
    })
  } catch (error) {
    console.error("Error testing database connection:", error)
    return NextResponse.json({ success: false, error: "Failed to test database connection" }, { status: 500 })
  }
}
