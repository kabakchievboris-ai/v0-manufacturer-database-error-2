import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    // Get all cookies
    const allCookies = cookies().getAll()

    // Get session ID from cookies
    const sessionCookie = cookies().get("session_id")

    let sessionInfo = null
    let userInfo = null

    // If we have a session ID, get session and user info
    if (sessionCookie) {
      const sessionId = sessionCookie.value

      // Get session from database
      const sessions = await sql`
        SELECT * FROM sessions WHERE session_id = ${sessionId}
      `

      if (sessions.length > 0) {
        sessionInfo = sessions[0]

        // Get user from database
        const users = await sql`
          SELECT customer_id, email, first_name, last_name
          FROM customers
          WHERE customer_id = ${sessionInfo.customer_id}
        `

        if (users.length > 0) {
          userInfo = users[0]
        }
      }
    }

    // Get all sessions from database
    const allSessions = await sql`
      SELECT * FROM sessions ORDER BY created_at DESC LIMIT 10
    `

    return NextResponse.json({
      cookies: allCookies,
      sessionCookie,
      sessionInfo,
      userInfo,
      allSessions,
    })
  } catch (error) {
    console.error("Error in debug session:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
