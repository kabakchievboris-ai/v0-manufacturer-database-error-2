import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"

// GET: Get a specific admin user
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)

    if (isNaN(userId)) {
      return NextResponse.json({ success: false, error: "Invalid user ID" }, { status: 400 })
    }

    const users = await sql`
      SELECT user_id, username, email, is_active, created_at, last_login
      FROM admin_users
      WHERE user_id = ${userId}
    `

    if (users.length === 0) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: users[0] })
  } catch (error) {
    console.error(`Error fetching admin user ${params.id}:`, error)
    return NextResponse.json({ success: false, error: "Failed to fetch admin user" }, { status: 500 })
  }
}

// PUT: Update an admin user
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)

    if (isNaN(userId)) {
      return NextResponse.json({ success: false, error: "Invalid user ID" }, { status: 400 })
    }

    const body = await request.json()
    const { username, password, email, is_active } = body

    // Check if user exists
    const existingUsers = await sql`
      SELECT user_id FROM admin_users WHERE user_id = ${userId}
    `

    if (existingUsers.length === 0) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    // If username is provided, check if it's already taken by another user
    if (username) {
      const usernameCheck = await sql`
        SELECT user_id FROM admin_users 
        WHERE username = ${username} AND user_id != ${userId}
      `

      if (usernameCheck.length > 0) {
        return NextResponse.json({ success: false, error: "Username already taken by another user" }, { status: 400 })
      }
    }

    // Build update query based on provided fields
    let updateQuery = "UPDATE admin_users SET "
    const updateValues = []
    const queryParams = []

    if (username) {
      updateValues.push(`username = $${updateValues.length + 1}`)
      queryParams.push(username)
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10)
      updateValues.push(`password_hash = $${updateValues.length + 1}`)
      queryParams.push(hashedPassword)
    }

    if (email !== undefined) {
      updateValues.push(`email = $${updateValues.length + 1}`)
      queryParams.push(email)
    }

    if (is_active !== undefined) {
      updateValues.push(`is_active = $${updateValues.length + 1}`)
      queryParams.push(is_active)
    }

    // Add updated_at timestamp
    updateValues.push(`updated_at = NOW()`)

    // If no fields to update, return success
    if (updateValues.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No changes to update",
      })
    }

    updateQuery += updateValues.join(", ")
    updateQuery += ` WHERE user_id = $${queryParams.length + 1} RETURNING user_id, username, email, is_active, created_at, last_login`
    queryParams.push(userId)

    // Execute update query
    const result = await sql.unsafe(updateQuery, queryParams)

    return NextResponse.json({
      success: true,
      message: "Admin user updated successfully",
      data: result[0],
    })
  } catch (error) {
    console.error(`Error updating admin user ${params.id}:`, error)
    return NextResponse.json({ success: false, error: "Failed to update admin user" }, { status: 500 })
  }
}

// DELETE: Delete an admin user
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const userId = Number.parseInt(params.id)

    if (isNaN(userId)) {
      return NextResponse.json({ success: false, error: "Invalid user ID" }, { status: 400 })
    }

    // Check if user exists
    const existingUsers = await sql`
      SELECT user_id FROM admin_users WHERE user_id = ${userId}
    `

    if (existingUsers.length === 0) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    // Delete the user
    await sql`
      DELETE FROM admin_users WHERE user_id = ${userId}
    `

    return NextResponse.json({
      success: true,
      message: "Admin user deleted successfully",
    })
  } catch (error) {
    console.error(`Error deleting admin user ${params.id}:`, error)
    return NextResponse.json({ success: false, error: "Failed to delete admin user" }, { status: 500 })
  }
}
