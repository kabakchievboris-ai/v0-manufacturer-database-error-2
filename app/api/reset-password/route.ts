import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    // Check if the account exists
    const users = await sql`
      SELECT customer_id FROM customers
      WHERE email = ${email}
    `

    if (users.length === 0) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Update the password in the database
    await sql`
      UPDATE customers
      SET password_hash = ${hashedPassword}, updated_at = NOW()
      WHERE email = ${email}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Password reset error:", error)
    return NextResponse.json(
      { error: "Failed to reset password: " + (error instanceof Error ? error.message : String(error)) },
      { status: 500 },
    )
  }
}
