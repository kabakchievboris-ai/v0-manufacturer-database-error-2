import { NextResponse } from "next/server"
import { testDatabaseConnection } from "@/lib/db-test"

export async function GET() {
  try {
    // Test the database connection
    const dbTest = await testDatabaseConnection()

    // Get environment information
    const envInfo = {
      NODE_ENV: process.env.NODE_ENV,
      DATABASE_URL_SET: !!process.env.DATABASE_URL,
      VERCEL_ENV: process.env.VERCEL_ENV || "unknown",
      VERCEL_REGION: process.env.VERCEL_REGION || "unknown",
    }

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      environment: envInfo,
      databaseTest: dbTest,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: `Diagnostic failed: ${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    )
  }
}
