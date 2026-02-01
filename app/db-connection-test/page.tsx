"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function DbConnectionTest() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const testConnection = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch("/api/test-db-connection")
      const data = await response.json()

      setResult(data)
    } catch (err) {
      console.error("Error testing connection:", err)
      setError("Failed to test database connection")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>Database Connection Test</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={testConnection} disabled={loading} className="mb-4">
            {loading ? "Testing..." : "Test Database Connection"}
          </Button>

          {error && <div className="p-4 mb-4 text-red-700 bg-red-100 rounded-md">{error}</div>}

          {result && (
            <div className="p-4 border rounded-md">
              <h3 className="font-medium mb-2">Connection Result:</h3>
              <pre className="bg-gray-100 p-3 rounded overflow-auto">{JSON.stringify(result, null, 2)}</pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
