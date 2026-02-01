import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Just return a simple static response
    return NextResponse.json({
      success: true,
      message: "Basic test endpoint is working",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in basic test:", error)

    // Create a very simple error response
    return NextResponse.json(
      {
        success: false,
        error: "An error occurred",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
