"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"
import crypto from "crypto"

// Sign in action
export async function signIn(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { success: false, error: "Email and password are required" }
  }

  try {
    // Find user by email
    const users = await sql`
      SELECT customer_id, email, first_name, last_name, password_hash
      FROM customers
      WHERE email = ${email}
    `

    if (users.length === 0) {
      return { success: false, error: "Invalid email or password" }
    }

    const user = users[0]

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      return { success: false, error: "Invalid email or password" }
    }

    // Generate session ID
    const sessionId = crypto.randomUUID()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 days from now

    // Create session in database
    await sql`
      INSERT INTO sessions (session_id, customer_id, expires_at)
      VALUES (${sessionId}, ${user.customer_id}, ${expiresAt})
    `

    // Set session cookie
    ;(await cookies()).set({
      name: "session_id",
      value: sessionId,
      expires: expiresAt,
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    })

    return {
      success: true,
      user: {
        id: user.customer_id,
        email: user.email,
        name: `${user.first_name} ${user.last_name}`,
      },
    }
  } catch (error) {
    console.error("Sign in error:", error)
    return {
      success: false,
      error: "Authentication failed: " + (error instanceof Error ? error.message : String(error)),
    }
  }
}

// Register action
export async function signUp(formData: FormData) {
  try {
    // Extract all form fields
    const firstName = formData.get("firstName") as string
    const lastName = formData.get("lastName") as string
    const email = formData.get("email") as string
    const phone = (formData.get("phone") as string) || ""
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string
    const agreeTerms = formData.get("terms") === "on"

    // Validate inputs
    if (!firstName || !lastName || !email || !password) {
      return { success: false, error: "Name, email and password are required" }
    }

    if (password !== confirmPassword) {
      return { success: false, error: "Passwords do not match" }
    }

    if (!agreeTerms) {
      return { success: false, error: "You must agree to the terms and conditions" }
    }

    // Check if email already exists
    const existingUsers = await sql`
      SELECT customer_id FROM customers WHERE email = ${email}
    `

    if (existingUsers.length > 0) {
      return { success: false, error: "Email already in use" }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user
    const now = new Date()
    const result = await sql`
      INSERT INTO customers (
        first_name, last_name, email, phone, password_hash, status, created_at, updated_at
      )
      VALUES (
        ${firstName}, ${lastName}, ${email}, ${phone}, ${passwordHash}, 1, ${now}, ${now}
      )
      RETURNING customer_id
    `

    const userId = result[0].customer_id

    // Generate session ID
    const sessionId = crypto.randomUUID()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 days from now

    // Create session in database
    await sql`
      INSERT INTO sessions (session_id, customer_id, expires_at)
      VALUES (${sessionId}, ${userId}, ${expiresAt})
    `

    // Set session cookie
    ;(await cookies()).set({
      name: "session_id",
      value: sessionId,
      expires: expiresAt,
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    })

    return {
      success: true,
      user: {
        id: userId,
        email,
        name: `${firstName} ${lastName}`,
      },
    }
  } catch (error) {
    console.error("Registration error:", error)
    return { success: false, error: "Registration failed: " + (error instanceof Error ? error.message : String(error)) }
  }
}

// Sign out action
export async function signOut() {
  const sessionId = (await cookies()).get("session_id")?.value

  if (sessionId) {
    try {
      // Delete session from database
      await sql`
        DELETE FROM sessions
        WHERE session_id = ${sessionId}
      `

      // Clear cookie
      ;(await cookies()).delete("session_id")
    } catch (error) {
      console.error("Error during sign out:", error)
    }
  }

  redirect("/signin")
}

// Get current user from session
export async function getCurrentUser() {
  const sessionId = (await cookies()).get("session_id")?.value

  if (!sessionId) {
    return null
  }

  try {
    // Get session from database
    const sessions = await sql`
      SELECT session_id, customer_id, expires_at
      FROM sessions
      WHERE session_id = ${sessionId}
        AND expires_at > NOW()
    `

    if (sessions.length === 0) {
      return null
    }

    const session = sessions[0]

    // Get user from database
    const users = await sql`
      SELECT customer_id, email, first_name, last_name
      FROM customers
      WHERE customer_id = ${session.customer_id}
    `

    if (users.length === 0) {
      return null
    }

    const user = users[0]
    return {
      id: user.customer_id,
      email: user.email,
      name: `${user.first_name} ${user.last_name}`,
    }
  } catch (error) {
    console.error("Get current user error:", error)
    return null
  }
}
