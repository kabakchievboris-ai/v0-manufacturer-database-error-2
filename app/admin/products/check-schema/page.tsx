"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

export default function CheckSchema() {
  const [schema, setSchema] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchSchema = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/admin/product-schema")
        const data = await response.json()

        if (data.success && data.columns) {
          setSchema(data.columns)
        } else {
          setError(data.error || "Failed to fetch schema")
        }
      } catch (error) {
        console.error("Error fetching schema:", error)
        setError(error instanceof Error ? error.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchSchema()
  }, [])

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Product Table Schema</h1>
        <Link href="/admin/products">
          <button className="px-4 py-2 bg-gray-200 rounded">Back to Products</button>
        </Link>
      </div>

      {loading ? (
        <p>Loading schema...</p>
      ) : error ? (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <h2 className="font-bold mb-2">Error</h2>
          <p>{error}</p>
        </div>
      ) : (
        <div>
          <p className="mb-4">Found {schema.length} columns in the product table:</p>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="py-2 px-4 border text-left">Column Name</th>
                  <th className="py-2 px-4 border text-left">Data Type</th>
                  <th className="py-2 px-4 border text-left">Nullable</th>
                  <th className="py-2 px-4 border text-left">Default Value</th>
                </tr>
              </thead>
              <tbody>
                {schema.map((column, index) => (
                  <tr key={index} className={index % 2 === 0 ? "bg-gray-50" : ""}>
                    <td className="py-2 px-4 border font-medium">{column.column_name}</td>
                    <td className="py-2 px-4 border">{column.data_type}</td>
                    <td className="py-2 px-4 border">{column.is_nullable === "YES" ? "Yes" : "No"}</td>
                    <td className="py-2 px-4 border">{column.column_default || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <Link href="/admin/products/add">
              <button className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600">
                Try Adding a Product
              </button>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
