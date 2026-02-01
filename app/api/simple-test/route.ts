import { NextResponse } from "next/server"

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      message: "API route is working",
      env: {
        hasDbUrl: !!process.env.DATABASE_URL,
        dbUrlLength: process.env.DATABASE_URL ? process.env.DATABASE_URL.length : 0,
      },
    })
  } catch (error) {
    console.error("Simple test error:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Simple test failed",
        error: String(error),
      },
      { status: 500 },
    )
  }
}
