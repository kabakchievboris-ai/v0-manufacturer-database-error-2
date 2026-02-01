import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    console.log("[v0] /api/user-profile called")

    // Get session ID from cookies
    const sessionId = cookies().get("session_id")?.value

    if (!sessionId) {
      console.log("[v0] No session ID found")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get session from database
    const sessions = await sql`
      SELECT customer_id, expires_at
      FROM sessions
      WHERE session_id = ${sessionId}
    `

    if (sessions.length === 0) {
      console.log("[v0] Session not found")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const session = sessions[0]

    // Check if session is expired
    if (new Date(session.expires_at) < new Date()) {
      console.log("[v0] Session expired")
      return NextResponse.json({ error: "Session expired" }, { status: 401 })
    }

    const customers = await sql`
      SELECT customer_id, email, first_name, last_name, phone
      FROM customers
      WHERE customer_id = ${session.customer_id}
    `

    if (customers.length === 0) {
      console.log("[v0] Customer not found")
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const customer = customers[0]

    const profileData = {
      firstName: customer.first_name || "",
      lastName: customer.last_name || "",
      email: customer.email || "",
      phone: customer.phone || "",
    }

    console.log("[v0] Profile data fetched successfully")
    return NextResponse.json(profileData)
  } catch (error) {
    console.error("[v0] Error fetching user profile:", error)
    return NextResponse.json({ error: "Failed to fetch user profile" }, { status: 500 })
  }
}
