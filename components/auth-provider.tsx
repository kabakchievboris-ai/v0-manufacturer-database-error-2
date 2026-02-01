"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

// Define types
interface User {
  id: string | number
  email: string
  name: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  signOut: () => Promise<void>
  updateUser: (user: User) => void
}

// Create context
const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  signOut: async () => {},
  updateUser: () => {},
})

// Auth provider props
interface AuthProviderProps {
  children: ReactNode
  initialUser?: User | null
}

// Auth provider component
export function AuthProvider({ children, initialUser }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(initialUser || null)
  const [isLoading, setIsLoading] = useState(!initialUser)
  const router = useRouter()

  useEffect(() => {
    if (initialUser) {
      setUser(initialUser)
      setIsLoading(false)

      // Store customer ID in localStorage for wishlist functionality
      if (initialUser.id) {
        localStorage.setItem("customerId", initialUser.id.toString())
        // Fetch wishlist count
        fetchWishlistCount(initialUser.id.toString())
      }
      return
    }

    // Check if user is authenticated
    const checkAuth = async () => {
      try {
        setIsLoading(true)
        const response = await fetch("/api/auth/me")

        if (response.ok) {
          const data = await response.json()
          if (data.authenticated && data.user) {
            setUser(data.user)
            // Store customer ID in localStorage for wishlist functionality
            if (data.user.id) {
              localStorage.setItem("customerId", data.user.id.toString())
              // Fetch wishlist count
              fetchWishlistCount(data.user.id.toString())
            }
          } else {
            setUser(null)
            localStorage.removeItem("customerId")
            localStorage.removeItem("wishlistCount")
          }
        } else {
          setUser(null)
          localStorage.removeItem("customerId")
          localStorage.removeItem("wishlistCount")
        }
      } catch (error) {
        console.error("Error checking authentication:", error)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [initialUser])

  const fetchWishlistCount = async (userId: string) => {
    try {
      const response = await fetch(`/api/customer-wishlist?customerId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        if (data.products && Array.isArray(data.products)) {
          localStorage.setItem("wishlistCount", data.products.length.toString())
        }
      }
    } catch (error) {
      console.error("Error fetching wishlist count:", error)
    }
  }

  const signOut = async () => {
    try {
      const response = await fetch("/api/auth/signout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        setUser(null)
        localStorage.removeItem("customerId")
        localStorage.removeItem("wishlistCount")
        router.push("/signin")
      }
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    if (updatedUser?.id) {
      localStorage.setItem("customerId", updatedUser.id.toString())
    }
  }

  // Context value
  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    signOut,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook to use auth context
export function useAuth() {
  return useContext(AuthContext)
}
