"use client"

import { useState } from "react"
import { testDatabaseConnection } from "../actions/test-db-action"

export default function DirectDbTestPage() {
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function testDatabase() {
    setLoading(true)
    setResult(null)
    setError(null)

    try {
      // Call the server action directly
      const response = await testDatabaseConnection()
      setResult(response)

      if (!response.success) {
        setError(response.error || "Unknown error")
      }
    } catch (error) {
      console.error("Error testing database:", error)
      setError(error instanceof Error ? error.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Direct Database Test</h1>

      <button onClick={testDatabase} className="px-4 py-2 bg-blue-500 text-white rounded mb-4" disabled={loading}>
        {loading ? "Testing..." : "Test Database Connection"}
      </button>

      {result && (
        <div className="p-4 bg-green-100 rounded">
          <h3 className="font-medium">Result:</h3>
          <pre className="mt-2 bg-white p-2 rounded overflow-auto">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-100 rounded">
          <h3 className="font-medium">Error:</h3>
          <p className="text-red-600">{error}</p>
        </div>
      )}
    </div>
  )
}
