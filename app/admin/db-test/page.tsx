"use client"

import { useState, useEffect } from "react"

export default function DatabaseTestPage() {
  const [testResult, setTestResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const runTest = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/db-diagnostic")

      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setTestResult(data)
    } catch (err) {
      setError(`Test failed: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runTest()
  }, [])

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-2xl font-bold mb-4">Database Connection Test</h1>

      <div className="mb-4">
        <button
          onClick={runTest}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Running Test..." : "Run Test Again"}
        </button>
      </div>

      {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>}

      {testResult && (
        <div className="border rounded overflow-hidden">
          <div className="bg-gray-100 p-4 border-b">
            <h2 className="font-bold">Test Results</h2>
            <p className="text-sm text-gray-600">Timestamp: {testResult.timestamp}</p>
          </div>

          <div className="p-4">
            <h3 className="font-bold mb-2">Environment</h3>
            <pre className="bg-gray-50 p-3 rounded text-sm overflow-auto">
              {JSON.stringify(testResult.environment, null, 2)}
            </pre>

            <h3 className="font-bold mt-4 mb-2">Database Test</h3>
            <div
              className={`p-3 rounded text-sm ${
                testResult.databaseTest.success ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
              }`}
            >
              <p className="font-bold">{testResult.databaseTest.success ? "✅ Success" : "❌ Failed"}</p>
              <p>{testResult.databaseTest.message}</p>

              {testResult.databaseTest.responseTime && (
                <p className="mt-2">Response time: {testResult.databaseTest.responseTime}ms</p>
              )}

              {testResult.databaseTest.error && (
                <pre className="mt-2 p-2 bg-red-100 rounded overflow-auto">{testResult.databaseTest.error}</pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
