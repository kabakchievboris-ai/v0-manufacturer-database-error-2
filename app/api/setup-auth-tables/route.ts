import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    console.log("Starting setup-auth-tables endpoint")

    // Check if sessions table exists
    const checkSessionsTable = await sql`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'sessions'
      ) as exists
    `

    const sessionsTableExists = checkSessionsTable[0]?.exists || false
    console.log("Sessions table exists:", sessionsTableExists)

    // Drop and recreate sessions table to ensure correct structure
    if (sessionsTableExists) {
      console.log("Dropping existing sessions table...")
      await sql`DROP TABLE sessions`
      console.log("Sessions table dropped")
    }

    console.log("Creating sessions table...")
    await sql`
      CREATE TABLE sessions (
        id SERIAL PRIMARY KEY,
        sessiontoken TEXT NOT NULL UNIQUE,
        userid INTEGER NOT NULL,
        expires TIMESTAMP NOT NULL,
        createdat TIMESTAMP NOT NULL DEFAULT NOW(),
        updatedat TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `
    console.log("Sessions table created successfully")

    return NextResponse.json({
      success: true,
      message: "Auth tables setup complete",
      sessionsTableExists: true,
    })
  } catch (error) {
    console.error("Setup auth tables error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error setting up auth tables",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
