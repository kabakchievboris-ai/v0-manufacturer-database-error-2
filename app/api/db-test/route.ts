import { NextResponse } from "next/server"
import { testDatabaseConnection } from "@/lib/db-test"

export async function GET() {
  try {
    const result = await testDatabaseConnection()

    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to test database connection",
        error: String(error),
      },
      { status: 500 },
    )
  }
}
