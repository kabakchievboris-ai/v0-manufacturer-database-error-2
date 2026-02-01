"use client"

import { useState, useEffect } from "react"

export default function DbTestPage() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function testDb() {
      try {
        setLoading(true)
        const response = await fetch("/api/simple-db-test")

        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`API returned ${response.status}: ${errorText}`)
        }

        const data = await response.json()
        setResult(data)
      } catch (err) {
        console.error("Error testing database:", err)
        setError(err instanceof Error ? err.message : String(err))
      } finally {
        setLoading(false)
      }
    }

    testDb()
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Database Connection Test</h1>

      {loading && <p>Testing database connection...</p>}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          <p className="font-bold">Result:</p>
          <pre className="mt-2 bg-gray-100 p-2 rounded overflow-auto">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-2">Environment Variables</h2>
        <p>DATABASE_URL is set: {process.env.DATABASE_URL ? "Yes" : "No"}</p>
        <p className="text-sm text-gray-500">
          Note: This only shows if the variable is set on the client side. The actual value is not exposed.
        </p>
      </div>
    </div>
  )
}
