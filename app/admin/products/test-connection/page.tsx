"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

export default function TestConnection() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const testConnection = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/admin/products/test-connection")
        const data = await response.json()

        setResult(data)
        if (!data.success) {
          setError(data.error || "Connection test failed")
        }
      } catch (error) {
        console.error("Error testing connection:", error)
        setError(error instanceof Error ? error.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    testConnection()
  }, [])

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Database Connection Test</h1>
        <Link href="/admin/products">
          <button className="px-4 py-2 bg-gray-200 rounded">Back to Products</button>
        </Link>
      </div>

      {loading ? (
        <p>Testing database connection...</p>
      ) : error ? (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <h2 className="font-bold mb-2">Connection Failed</h2>
          <p>{error}</p>
        </div>
      ) : (
        <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          <h2 className="font-bold mb-2">Connection Successful</h2>
          <p>Database is connected and working properly.</p>
          <p className="mt-2">Server time: {result?.time}</p>

          <div className="mt-4">
            <h3 className="font-bold mb-2">Raw Response:</h3>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-60">{JSON.stringify(result, null, 2)}</pre>
          </div>
        </div>
      )}

      <div className="mt-6">
        <Link href="/admin/products/add">
          <button className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600">
            Try Adding a Product
          </button>
        </Link>
      </div>
    </div>
  )
}
