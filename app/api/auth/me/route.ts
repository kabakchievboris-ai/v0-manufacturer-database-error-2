import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    console.log("API: /api/auth/me called")

    const cookieStore = await cookies()
    const sessionId = cookieStore.get("session_id")?.value
    console.log("Session ID from cookie:", sessionId)

    if (!sessionId) {
      console.log("No session ID found in cookies")
      return NextResponse.json({ authenticated: false, reason: "no_session_cookie" })
    }

    // Get session from database
    console.log("Querying database for session")
    const sessions = await sql`
      SELECT sessiontoken, userid, expires
      FROM sessions
      WHERE sessiontoken = ${sessionId}
    `
    console.log("Sessions found:", sessions.length)

    if (sessions.length === 0) {
      console.log("No session found in database")
      return NextResponse.json({ authenticated: false, reason: "session_not_found" })
    }

    const session = sessions[0]

    // Check if session is expired
    const now = new Date()
    const expiresAt = new Date(session.expires)

    console.log("Session expires at:", expiresAt)
    console.log("Current time:", now)

    if (expiresAt < now) {
      console.log("Session is expired")
      return NextResponse.json({ authenticated: false, reason: "session_expired" })
    }

    // Get user from database
    console.log("Querying database for user with ID:", session.userid)
    const users = await sql`
      SELECT customer_id, email, first_name, last_name
      FROM customers
      WHERE customer_id = ${session.userid}
    `
    console.log("Users found:", users.length)

    if (users.length === 0) {
      console.log("No user found in database")
      return NextResponse.json({ authenticated: false, reason: "user_not_found" })
    }

    const user = users[0]
    console.log("User found:", user.email)

    // Return user data
    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.customer_id,
        email: user.email,
        name: `${user.first_name} ${user.last_name}`,
      },
    })
  } catch (error) {
    console.error("Error in /api/auth/me:", error)
    return NextResponse.json(
      {
        authenticated: false,
        error: "Authentication check failed",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
