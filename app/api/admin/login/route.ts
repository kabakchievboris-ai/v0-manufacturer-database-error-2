import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password } = body

    console.log("Login attempt for username:", username)

    // Validate input
    if (!username || !password) {
      return NextResponse.json({ success: false, error: "Username and password are required" }, { status: 400 })
    }

    // Get user from database
    const users = await sql`
      SELECT user_id, username, password_hash, is_active
      FROM admin_users
      WHERE username = ${username}
    `

    console.log("Found users:", users.length)

    if (users.length === 0) {
      return NextResponse.json({ success: false, error: "Invalid username or password" }, { status: 400 })
    }

    const user = users[0]

    // Check if user is active
    if (!user.is_active) {
      return NextResponse.json({ success: false, error: "This account is inactive" }, { status: 403 })
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)
    console.log("Password valid:", isPasswordValid)

    if (!isPasswordValid) {
      return NextResponse.json({ success: false, error: "Invalid username or password" }, { status: 400 })
    }

    // Update last login time
    await sql`
      UPDATE admin_users
      SET last_login = NOW()
      WHERE user_id = ${user.user_id}
    `

    // Return success
    return NextResponse.json({
      success: true,
      user: {
        id: user.user_id,
        username: user.username,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Login failed: " + error.message,
      },
      { status: 500 },
    )
  }
}
