import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    console.log("Setting up sessions table...")

    // Create sessions table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        session_id VARCHAR(255) PRIMARY KEY,
        customer_id INTEGER NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `

    console.log("Sessions table setup complete")

    return NextResponse.json({
      success: true,
      message: "Sessions table created or already exists",
    })
  } catch (error) {
    console.error("Error setting up sessions table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to set up sessions table: " + (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 },
    )
  }
}
