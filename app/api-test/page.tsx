"use client"

import { useState } from "react"

export default function ApiTestPage() {
  const [basicResult, setBasicResult] = useState<any>(null)
  const [basicError, setBasicError] = useState<string | null>(null)
  const [dbResult, setDbResult] = useState<any>(null)
  const [dbError, setDbError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function testBasicEndpoint() {
    setLoading(true)
    setBasicResult(null)
    setBasicError(null)

    try {
      const response = await fetch("/api/basic-test")
      const data = await response.json()
      setBasicResult(data)
    } catch (error) {
      console.error("Error testing basic endpoint:", error)
      setBasicError(error instanceof Error ? error.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  async function testDbEndpoint() {
    setLoading(true)
    setDbResult(null)
    setDbError(null)

    try {
      const response = await fetch("/api/step-db-test")
      const data = await response.json()
      setDbResult(data)
    } catch (error) {
      console.error("Error testing DB endpoint:", error)
      setDbError(error instanceof Error ? error.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">API Test Page</h1>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Basic API Test</h2>
        <button
          onClick={testBasicEndpoint}
          className="px-4 py-2 bg-blue-500 text-white rounded mb-4"
          disabled={loading}
        >
          {loading ? "Testing..." : "Test Basic Endpoint"}
        </button>

        {basicResult && (
          <div className="p-4 bg-green-100 rounded">
            <h3 className="font-medium">Result:</h3>
            <pre className="mt-2 bg-white p-2 rounded overflow-auto">{JSON.stringify(basicResult, null, 2)}</pre>
          </div>
        )}

        {basicError && (
          <div className="p-4 bg-red-100 rounded">
            <h3 className="font-medium">Error:</h3>
            <p className="text-red-600">{basicError}</p>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-2">Database API Test</h2>
        <button onClick={testDbEndpoint} className="px-4 py-2 bg-blue-500 text-white rounded mb-4" disabled={loading}>
          {loading ? "Testing..." : "Test DB Endpoint"}
        </button>

        {dbResult && (
          <div className="p-4 bg-green-100 rounded">
            <h3 className="font-medium">Result:</h3>
            <pre className="mt-2 bg-white p-2 rounded overflow-auto">{JSON.stringify(dbResult, null, 2)}</pre>
          </div>
        )}

        {dbError && (
          <div className="p-4 bg-red-100 rounded">
            <h3 className="font-medium">Error:</h3>
            <p className="text-red-600">{dbError}</p>
          </div>
        )}
      </div>
    </div>
  )
}
