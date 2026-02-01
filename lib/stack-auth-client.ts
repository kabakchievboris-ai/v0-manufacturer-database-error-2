// Client-side authentication utilities
import { jwtDecode } from "jwt-decode"

type User = {
  id: string
  email: string
  name: string
  userMetadata?: any
} | null

// Client-side auth utilities
export const stackAuthClient = {
  // Check if the user is authenticated
  isAuthenticated(): boolean {
    try {
      // Check for session cookie
      const cookies = document.cookie.split(";").map((cookie) => cookie.trim())
      const sessionCookie = cookies.find((cookie) => cookie.startsWith("session_id="))

      if (!sessionCookie) {
        console.log("No session cookie found")
        return false
      }

      return true
    } catch (error) {
      console.error("Error checking authentication:", error)
      return false
    }
  },

  // Get the current user
  async getUser(): Promise<User> {
    try {
      const response = await fetch("/api/auth/me")

      if (!response.ok) {
        console.log("Failed to fetch user data:", response.status)
        return null
      }

      const data = await response.json()

      if (!data.success || !data.user) {
        console.log("No user data returned")
        return null
      }

      return {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name || "",
        userMetadata: data.user.userMetadata,
      }
    } catch (error) {
      console.error("Error fetching user:", error)
      return null
    }
  },

  // Sign out
  async signOut(): Promise<boolean> {
    try {
      const response = await fetch("/api/auth/signout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        console.error("Failed to sign out:", response.status)
        return false
      }

      return true
    } catch (error) {
      console.error("Error signing out:", error)
      return false
    }
  },

  // Get JWT token from cookie (if using JWT)
  getToken(): string | null {
    try {
      const cookies = document.cookie.split(";").map((cookie) => cookie.trim())
      const tokenCookie = cookies.find((cookie) => cookie.startsWith("auth_token="))

      if (!tokenCookie) {
        return null
      }

      return tokenCookie.split("=")[1]
    } catch (error) {
      console.error("Error getting token:", error)
      return null
    }
  },

  // Decode JWT token (if using JWT)
  decodeToken(token: string): any {
    try {
      return jwtDecode(token)
    } catch (error) {
      console.error("Error decoding token:", error)
      return null
    }
  },
}
