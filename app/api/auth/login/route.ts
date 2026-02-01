import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"

export async function POST(request: Request) {
  try {
    console.log("API: /api/auth/login called")

    const body = await request.json()
    const { email, password } = body

    console.log("Login attempt for email:", email)

    // Validate input
    if (!email || !password) {
      console.log("Missing email or password")
      return NextResponse.json({ success: false, error: "Email and password are required" }, { status: 400 })
    }

    // Get user from database
    console.log("Querying database for user")
    const users = await sql`
      SELECT customer_id, email, password_hash, first_name, last_name
      FROM customers
      WHERE email = ${email}
    `
    console.log("Users found:", users.length)

    if (users.length === 0) {
      console.log("No user found with this email")
      return NextResponse.json({ success: false, error: "Invalid email or password" }, { status: 400 })
    }

    const user = users[0]

    // Verify password
    console.log("Verifying password")
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)

    if (!isPasswordValid) {
      console.log("Invalid password")
      return NextResponse.json({ success: false, error: "Invalid email or password" }, { status: 400 })
    }

    // Generate session ID
    const sessionId = uuidv4()
    console.log("Generated session ID:", sessionId)

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 days from now
    console.log("Session expires at:", expiresAt)

    // Create session in database
    console.log("Creating session in database")
    await sql`
      INSERT INTO sessions (sessiontoken, userid, expires, createdat)
      VALUES (${sessionId}, ${user.customer_id}, ${expiresAt}, NOW())
    `

    // Set session cookie
    console.log("Setting session cookie")
    const cookieStore = await cookies()
    cookieStore.set({
      name: "session_id",
      value: sessionId,
      expires: expiresAt,
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    })

    // Return user data
    console.log("Login successful")
    return NextResponse.json({
      success: true,
      user: {
        id: user.customer_id,
        email: user.email,
        name: `${user.first_name} ${user.last_name}`,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Login failed",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
