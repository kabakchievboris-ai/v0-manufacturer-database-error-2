import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"

// GET: List all admin users
export async function GET() {
  try {
    console.log("Fetching admin users")

    // Check if admin_users table exists, create if not
    await ensureAdminUsersTable()

    const users = await sql`
      SELECT user_id, username, email, is_active, created_at, last_login
      FROM admin_users
      ORDER BY username
    `

    return NextResponse.json({ success: true, data: users })
  } catch (error) {
    console.error("Error fetching admin users:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch admin users" }, { status: 500 })
  }
}

// POST: Create a new admin user
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password, email, is_active = true } = body

    // Validate input
    if (!username || !password) {
      return NextResponse.json({ success: false, error: "Username and password are required" }, { status: 400 })
    }

    // Check if admin_users table exists, create if not
    await ensureAdminUsersTable()

    // Check if username already exists
    const existingUsers = await sql`
      SELECT username FROM admin_users WHERE username = ${username}
    `

    if (existingUsers.length > 0) {
      return NextResponse.json({ success: false, error: "Username already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Insert new admin user
    const result = await sql`
      INSERT INTO admin_users (
        username, password_hash, email, is_active, created_at
      ) VALUES (
        ${username}, ${hashedPassword}, ${email || null}, ${is_active}, NOW()
      )
      RETURNING user_id, username, email, is_active, created_at
    `

    return NextResponse.json({
      success: true,
      message: "Admin user created successfully",
      data: result[0],
    })
  } catch (error) {
    console.error("Error creating admin user:", error)
    return NextResponse.json({ success: false, error: "Failed to create admin user" }, { status: 500 })
  }
}

// Helper function to ensure the admin_users table exists
async function ensureAdminUsersTable() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS admin_users (
        user_id SERIAL PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        email VARCHAR(100),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        last_login TIMESTAMP,
        CONSTRAINT admin_users_username_key UNIQUE (username)
      )
    `
    console.log("Admin users table checked/created")
    return true
  } catch (error) {
    console.error("Error ensuring admin_users table:", error)
    throw error
  }
}
