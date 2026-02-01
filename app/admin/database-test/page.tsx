"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

export default function DatabaseTestPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [dbInfo, setDbInfo] = useState(null)

  useEffect(() => {
    const testDatabase = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/admin/database-test")
        const data = await response.json()

        if (response.ok) {
          setDbInfo(data)
        } else {
          setError(data.error || "Failed to test database connection")
        }
      } catch (error) {
        console.error("Error testing database:", error)
        setError(error instanceof Error ? error.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    testDatabase()
  }, [])

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Database Connection Test</h1>
        <div className="space-x-2">
          <Link href="/admin/products/direct-add">
            <button className="px-4 py-2 bg-yellow-500 text-white rounded">Direct Add Product</button>
          </Link>
          <Link href="/admin/products">
            <button className="px-4 py-2 bg-gray-200 rounded">Back to Products</button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
        </div>
      ) : (
        dbInfo && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded shadow">
              <h2 className="text-xl font-semibold mb-4">Connection Status</h2>
              <div className="flex items-center">
                <div className={`w-4 h-4 rounded-full mr-2 ${dbInfo.success ? "bg-green-500" : "bg-red-500"}`}></div>
                <p>{dbInfo.success ? "Connected" : "Connection Failed"}</p>
              </div>
              <p className="mt-2">
                <strong>Server Time:</strong> {dbInfo.time}
              </p>
              <p className="mt-2">
                <strong>Product Count:</strong> {dbInfo.productCount}
              </p>
            </div>

            <div className="bg-white p-6 rounded shadow">
              <h2 className="text-xl font-semibold mb-4">Product Table Schema</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white">
                  <thead>
                    <tr>
                      <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left">Column Name</th>
                      <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left">Data Type</th>
                      <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left">Nullable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dbInfo.schema.map((column, index) => (
                      <tr key={index} className={index % 2 === 0 ? "bg-gray-50" : ""}>
                        <td className="py-2 px-4 border-b border-gray-200">{column.column_name}</td>
                        <td className="py-2 px-4 border-b border-gray-200">{column.data_type}</td>
                        <td className="py-2 px-4 border-b border-gray-200">
                          {column.is_nullable === "YES" ? "Yes" : "No"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white p-6 rounded shadow">
              <h2 className="text-xl font-semibold mb-4">Raw Response</h2>
              <pre className="bg-gray-800 text-white p-4 rounded overflow-auto max-h-96">
                {JSON.stringify(dbInfo, null, 2)}
              </pre>
            </div>
          </div>
        )
      )}
    </div>
  )
}
