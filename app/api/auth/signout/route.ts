import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"

export async function POST() {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get("session_id")?.value

    if (sessionId) {
      try {
        await sql`
          DELETE FROM sessions
          WHERE sessiontoken = ${sessionId}
        `
      } catch (dbError) {
        console.error("Database cleanup error:", dbError)
        // Continue with cookie deletion even if database cleanup fails
      }
    }

    cookieStore.delete("session_id")

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Sign out error:", error)
    try {
      const cookieStore = await cookies()
      cookieStore.delete("session_id")
    } catch (cookieError) {
      console.error("Cookie deletion error:", cookieError)
    }
    return NextResponse.json({ error: "Failed to sign out" }, { status: 500 })
  }
}
