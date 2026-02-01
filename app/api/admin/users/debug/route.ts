import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    // Check if admin_users table exists
    const tableCheck = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'admin_users'
      ) as exists
    `

    const tableExists = tableCheck[0].exists

    if (!tableExists) {
      return NextResponse.json({
        success: false,
        error: "Admin users table does not exist",
      })
    }

    // Get table structure
    const tableStructure = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'admin_users'
      ORDER BY ordinal_position
    `

    // Count users
    const userCount = await sql`SELECT COUNT(*) as count FROM admin_users`

    // Get user list (without password hashes)
    const users = await sql`
      SELECT user_id, username, email, is_active, created_at, last_login
      FROM admin_users
      ORDER BY username
    `

    return NextResponse.json({
      success: true,
      tableExists,
      tableStructure,
      userCount: userCount[0].count,
      users,
    })
  } catch (error) {
    console.error("Debug error:", error)
    return NextResponse.json({
      success: false,
      error: "Debug failed: " + error.message,
    })
  }
}
