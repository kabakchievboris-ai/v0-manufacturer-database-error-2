import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function GET() {
  try {
    // Test database connection
    const result = await sql`SELECT NOW() as time`

    // Test bcrypt
    const testPassword = "password123"
    const hashedPassword = await bcrypt.hash(testPassword, 10)
    const passwordMatch = await bcrypt.compare(testPassword, hashedPassword)

    return NextResponse.json({
      success: true,
      dbConnection: result.length > 0,
      time: result[0].time,
      bcryptWorking: passwordMatch,
      hashedPassword,
    })
  } catch (error) {
    console.error("Auth test error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
