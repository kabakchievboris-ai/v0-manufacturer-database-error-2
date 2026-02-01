import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    // Log the beginning of the request
    console.log("Starting simple database test...")

    // Log the database URL (redacted for security)
    const dbUrl = process.env.DATABASE_URL || ""
    console.log("Database URL is set:", !!dbUrl)
    if (!dbUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "DATABASE_URL environment variable is not set",
        },
        { status: 500 },
      )
    }

    // Create a direct SQL client without any wrapper
    console.log("Creating SQL client...")
    const sql = neon(dbUrl)

    // Execute a very simple query
    console.log("Executing simple query...")
    const result = await sql`SELECT 1 as test`

    console.log("Query executed successfully:", result)

    // Return a simple response
    return new Response(
      JSON.stringify({
        success: true,
        message: "Database connection successful",
        result: result,
      }),
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    )
  } catch (error) {
    // Log the full error
    console.error("Database test failed with error:", error)

    // Create a safe error object
    const safeError = {
      message: error instanceof Error ? error.message : "Unknown error",
      name: error instanceof Error ? error.name : "Error",
      stack: error instanceof Error ? error.stack : undefined,
    }

    // Return a simple error response
    return new Response(
      JSON.stringify({
        success: false,
        error: safeError.message,
        errorDetails: safeError,
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    )
  }
}
