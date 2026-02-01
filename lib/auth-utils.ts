import bcrypt from "bcryptjs"
import { sql } from "./db"
import { cookies } from "next/headers"
import { v4 as uuidv4 } from "uuid"

// Type definitions
export interface User {
  id: number
  email: string
  name: string
}

export interface Session {
  id: string
  userId: number
  expiresAt: string
}

export interface AuthResult {
  success: boolean
  user?: User
  session?: Session
  error?: string
  returnTo?: string
}

export interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}

// Hash password for secure storage
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10)
}

// Verify password against stored hash
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hashedPassword)
  } catch (error) {
    console.error("Error verifying password:", error)
    return false
  }
}

// Register a new user
export async function registerUser(userData: {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}) {
  try {
    // Check if user already exists
    const existingUsers = await sql`
      SELECT * FROM customers WHERE email = ${userData.email}
    `

    if (existingUsers.length > 0) {
      return { success: false, error: "Email already in use" }
    }

    // Hash password
    const hashedPassword = await hashPassword(userData.password)

    // Insert user into database
    const result = await sql`
      INSERT INTO customers (
        email, 
        password_hash, 
        first_name, 
        last_name, 
        phone,
        status, 
        created_at, 
        updated_at
      )
      VALUES (
        ${userData.email}, 
        ${hashedPassword}, 
        ${userData.firstName}, 
        ${userData.lastName}, 
        ${userData.phone || null}, 
        1, 
        NOW(), 
        NOW()
      )
      RETURNING customer_id, email, first_name, last_name
    `

    const user = result[0]

    // Create session
    const sessionId = uuidv4()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 days from now

    await sql`
      INSERT INTO sessions (session_id, customer_id, expires_at)
      VALUES (${sessionId}, ${user.customer_id}, ${expiresAt.toISOString()})
    `

    // Set session cookie
    cookies().set({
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
    console.error("Registration error:", error)
    return {
      success: false,
      error: "Failed to register user: " + (error instanceof Error ? error.message : String(error)),
    }
  }
}

// Authenticate a user
export async function authenticateUser(email: string, password: string) {
  try {
    // Get user from database
    const users = await sql`
      SELECT customer_id, email, password_hash, first_name, last_name
      FROM customers
      WHERE email = ${email}
    `

    if (users.length === 0) {
      return { success: false, error: "Invalid email or password" }
    }

    const user = users[0]

    // Check if password_hash exists
    if (!user.password_hash) {
      return { success: false, error: "Account has no password set" }
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.password_hash)

    if (!isPasswordValid) {
      return { success: false, error: "Invalid email or password" }
    }

    // Create session
    const sessionId = uuidv4()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30) // 30 days from now

    await sql`
      INSERT INTO sessions (session_id, customer_id, expires_at)
      VALUES (${sessionId}, ${user.customer_id}, ${expiresAt.toISOString()})
    `

    // Set session cookie
    cookies().set({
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
    console.error("Authentication error:", error)
    return {
      success: false,
      error: "Authentication failed: " + (error instanceof Error ? error.message : String(error)),
    }
  }
}

// Get current user from session
export async function getCurrentUser() {
  const sessionId = cookies().get("session_id")?.value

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

// Client-side auth state management
export const getAuthCookie = (): string | undefined => {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith("session_id="))
    ?.split("=")[1]
}

export const isAuthenticated = (): boolean => {
  return !!getAuthCookie()
}
