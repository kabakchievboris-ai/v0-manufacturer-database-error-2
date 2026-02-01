"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { stackAuthClient } from "@/lib/stack-auth-client"

type User = {
  id: string
  email: string
  name: string
} | null

type AuthContextType = {
  user: User
  isLoading: boolean
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
})

export function useAuth() {
  return useContext(AuthContext)
}

export function StackAuthProvider({ children, initialUser }: { children: ReactNode; initialUser?: User }) {
  const [user, setUser] = useState<User>(initialUser || null)
  const [isLoading, setIsLoading] = useState(!initialUser)

  useEffect(() => {
    if (initialUser) {
      setUser(initialUser)
      setIsLoading(false)
      return
    }

    // If no initial user, check if we're authenticated
    const isAuthenticated = stackAuthClient.isAuthenticated()

    if (!isAuthenticated) {
      setIsLoading(false)
      return
    }

    // Fetch user data if needed
    async function fetchUser() {
      try {
        const response = await fetch("/api/auth/me")
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        }
      } catch (error) {
        console.error("Error fetching user:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUser()
  }, [initialUser])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
