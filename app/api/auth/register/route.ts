import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log("[v0] Registration request body:", body)

    const { firstName, lastName, email, phone, password } = body

    // Validate input
    if (!firstName || !lastName || !email || !password) {
      console.log("[v0] Validation failed - missing fields:", {
        firstName: !!firstName,
        lastName: !!lastName,
        email: !!email,
        password: !!password,
      })
      return NextResponse.json({ success: false, error: "All fields are required" }, { status: 400 })
    }

    console.log("[v0] Checking if email exists:", email)

    // Check if email already exists
    const existingUsers = await sql`
      SELECT customer_id FROM customers WHERE email = ${email}
    `

    console.log("[v0] Existing users check result:", existingUsers)

    if (existingUsers.length > 0) {
      return NextResponse.json({ success: false, error: "Email already in use" }, { status: 400 })
    }

    // Hash password
    console.log("[v0] Hashing password...")
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user
    const now = new Date()
    console.log("[v0] Inserting new user into database...")

    const result = await sql`
      INSERT INTO customers (
        first_name, last_name, email, phone, password_hash, status, created_at, updated_at
      )
      VALUES (
        ${firstName}, ${lastName}, ${email}, ${phone || null}, ${passwordHash}, 1, ${now}, ${now}
      )
      RETURNING customer_id, first_name, last_name, email
    `

    console.log("[v0] User created successfully:", result)

    if (!result || result.length === 0) {
      return NextResponse.json({ success: false, error: "Failed to create user" }, { status: 500 })
    }

    const user = result[0]
    const userId = user.customer_id

    // Generate session ID
    const sessionId = uuidv4()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 days from now

    // Create session in database
    await sql`
      INSERT INTO sessions (sessiontoken, userid, expires, createdat)
      VALUES (${sessionId}, ${userId}, ${expiresAt}, ${now})
    `

    // Set session cookie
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
    return NextResponse.json({
      success: true,
      user: {
        id: userId,
        email: user.email,
        name: `${user.first_name} ${user.last_name}`,
      },
    })
  } catch (error) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json({ success: false, error: "Registration failed" }, { status: 500 })
  }
}
