import { NextResponse } from "next/server"
import { testConnection } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const result = await testConnection()

    return NextResponse.json({
      success: result.success,
      message: result.success ? "Database connection successful" : "Database connection failed",
      details: {
        time: result.time,
        usingEnvVar: !!process.env.DATABASE_URL,
        error: result.error,
      },
    })
  } catch (error) {
    console.error("Error in test-db-connection route:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error testing database connection",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
