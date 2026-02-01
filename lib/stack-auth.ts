import { sql } from "./db"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"
import { cookies } from "next/headers"

// Define types
type User = {
  id: number
  email: string
  name: string
  first_name?: string
  last_name?: string
}

type Session = {
  id: string
  user_id: number
  expires_at: string
}

type AuthResult = {
  success: boolean
  user?: User
  session?: Session
  error?: string
}

// Stack Auth service
export const stackAuth = {
  // Sign in a user
  async signIn({ email, password }: { email: string; password: string }): Promise<AuthResult> {
    try {
      console.log("Attempting to sign in user:", email)

      // Find user by email
      const users = await sql`
        SELECT customer_id, email, password_hash, first_name, last_name
        FROM customers
        WHERE email = ${email}
      `

      if (users.length === 0) {
        console.log("User not found:", email)
        return { success: false, error: "Invalid email or password" }
      }

      const user = users[0]
      console.log("User found:", user.customer_id)

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password_hash)

      if (!isPasswordValid) {
        console.log("Invalid password for user:", user.customer_id)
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

      console.log("Created session:", sessionId, "for user:", user.customer_id)

      return {
        success: true,
        user: {
          id: user.customer_id,
          email: user.email,
          name: `${user.first_name} ${user.last_name}`,
          first_name: user.first_name,
          last_name: user.last_name,
        },
        session: {
          id: sessionId,
          user_id: user.customer_id,
          expires_at: expiresAt.toISOString(),
        },
      }
    } catch (error) {
      console.error("Sign in error:", error)
      return { success: false, error: "Authentication failed" }
    }
  },

  // Sign up a new user
  async signUp({
    email,
    password,
    firstName,
    lastName,
    phone,
  }: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
  }): Promise<AuthResult> {
    try {
      console.log("Attempting to sign up user:", email)

      // Check if user already exists
      const existingUsers = await sql`
        SELECT customer_id FROM customers WHERE email = ${email}
      `

      if (existingUsers.length > 0) {
        console.log("User already exists:", email)
        return { success: false, error: "Email already in use" }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10)

      // Create user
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
          ${email}, 
          ${hashedPassword}, 
          ${firstName}, 
          ${lastName}, 
          ${phone || null},
          1,
          NOW(), 
          NOW()
        )
        RETURNING customer_id
      `

      if (!result || result.length === 0) {
        console.error("Failed to create user")
        return { success: false, error: "Failed to create user" }
      }

      const userId = result[0].customer_id
      console.log("Created user:", userId)

      // Create session
      const sessionId = uuidv4()
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 30) // 30 days from now

      await sql`
        INSERT INTO sessions (session_id, customer_id, expires_at)
        VALUES (${sessionId}, ${userId}, ${expiresAt.toISOString()})
      `

      console.log("Created session:", sessionId, "for user:", userId)

      return {
        success: true,
        user: {
          id: userId,
          email,
          name: `${firstName} ${lastName}`,
          first_name: firstName,
          last_name: lastName,
        },
        session: {
          id: sessionId,
          user_id: userId,
          expires_at: expiresAt.toISOString(),
        },
      }
    } catch (error) {
      console.error("Sign up error:", error)
      return {
        success: false,
        error: "Registration failed: " + (error instanceof Error ? error.message : String(error)),
      }
    }
  },

  // Sign out a user
  async signOut(sessionId: string): Promise<boolean> {
    try {
      console.log("Signing out session:", sessionId)

      await sql`
        DELETE FROM sessions
        WHERE session_id = ${sessionId}
      `

      return true
    } catch (error) {
      console.error("Sign out error:", error)
      return false
    }
  },

  // Get a session
  async getSession(sessionId: string): Promise<Session | null> {
    try {
      console.log("Getting session:", sessionId)

      const sessions = await sql`
        SELECT session_id, customer_id, expires_at
        FROM sessions
        WHERE session_id = ${sessionId}
          AND expires_at > NOW()
      `

      if (sessions.length === 0) {
        console.log("Session not found or expired:", sessionId)
        return null
      }

      const session = sessions[0]
      return {
        id: session.session_id,
        user_id: session.customer_id,
        expires_at: new Date(session.expires_at).toISOString(),
      }
    } catch (error) {
      console.error("Get session error:", error)
      return null
    }
  },

  // Get a user
  async getUser(userId: number): Promise<User | null> {
    try {
      console.log("Getting user:", userId)

      const users = await sql`
        SELECT customer_id, email, first_name, last_name
        FROM customers
        WHERE customer_id = ${userId}
      `

      if (users.length === 0) {
        console.log("User not found:", userId)
        return null
      }

      const user = users[0]
      return {
        id: user.customer_id,
        email: user.email,
        name: `${user.first_name} ${user.last_name}`,
        first_name: user.first_name,
        last_name: user.last_name,
      }
    } catch (error) {
      console.error("Get user error:", error)
      return null
    }
  },
}

export async function getCurrentUser() {
  const sessionId = (await cookies()).get("session_id")?.value

  if (!sessionId) {
    return null
  }

  try {
    // Get session from database
    const session = await stackAuth.getSession(sessionId)

    if (!session) {
      console.log("No valid session found for ID:", sessionId)
      return null
    }

    // Get user from database
    const user = await stackAuth.getUser(session.user_id)
    return user
  } catch (error) {
    console.error("Get current user error:", error)
    return null
  }
}

export async function getSessionId() {
  return (await cookies()).get("session_id")?.value
}
