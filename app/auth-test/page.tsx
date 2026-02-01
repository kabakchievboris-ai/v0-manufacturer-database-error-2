"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

interface User {
  id: string
  email: string
  name?: string
}

export default function AuthTestPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me")

        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        } else {
          setUser(null)
        }
      } catch (error) {
        console.error("Auth check error:", error)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <p className="text-lg">Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h1 className="mb-6 text-center text-2xl font-bold">Authentication Test</h1>

        <div className="mb-6 rounded-md bg-gray-50 p-4">
          <p className="text-lg font-medium">
            Authenticated: <span className={user ? "text-green-600" : "text-red-600"}>{user ? "Yes" : "No"}</span>
          </p>

          {user && (
            <div className="mt-4 space-y-2">
              <p>
                <span className="font-medium">User ID:</span> {user.id}
              </p>
              <p>
                <span className="font-medium">Email:</span> {user.email}
              </p>
              {user.name && (
                <p>
                  <span className="font-medium">Name:</span> {user.name}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-2">
          {user ? (
            <form action="/api/auth/signout" method="post">
              <button
                type="submit"
                className="w-full rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Sign Out
              </button>
            </form>
          ) : (
            <>
              <Link
                href="/signin"
                className="w-full rounded-md bg-blue-600 px-4 py-2 text-center text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="w-full rounded-md bg-green-600 px-4 py-2 text-center text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
