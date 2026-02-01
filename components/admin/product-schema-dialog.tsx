"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Database, Loader2 } from "lucide-react"

export function ProductSchemaDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [columns, setColumns] = useState<any[]>([])
  const [error, setError] = useState("")

  const fetchSchema = async () => {
    if (columns.length > 0) return // Already loaded

    try {
      setLoading(true)
      setError("")

      const response = await fetch("/api/admin/product-schema")
      if (!response.ok) throw new Error("Failed to fetch schema")

      const data = await response.json()
      if (data.success && data.columns) {
        setColumns(data.columns)
      } else {
        throw new Error(data.error || "Failed to fetch schema")
      }
    } catch (error) {
      console.error("Error fetching schema:", error)
      setError(error instanceof Error ? error.message : "Failed to fetch schema")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" onClick={fetchSchema}>
          <Database className="mr-2 h-4 w-4" />
          View Database Schema
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Product Table Schema</DialogTitle>
          <DialogDescription>This shows all columns in the product table and their data types.</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border px-4 py-2 text-left">Column Name</th>
                  <th className="border px-4 py-2 text-left">Data Type</th>
                  <th className="border px-4 py-2 text-left">Nullable</th>
                  <th className="border px-4 py-2 text-left">Default Value</th>
                </tr>
              </thead>
              <tbody>
                {columns.map((column) => (
                  <tr key={column.column_name} className="hover:bg-gray-50">
                    <td className="border px-4 py-2 font-medium">
                      {column.column_name}
                      {column.column_name === "product_id" && (
                        <span className="ml-2 text-xs text-yellow-600">(Primary Key)</span>
                      )}
                    </td>
                    <td className="border px-4 py-2">{column.data_type}</td>
                    <td className="border px-4 py-2">{column.is_nullable === "YES" ? "Yes" : "No"}</td>
                    <td className="border px-4 py-2">
                      {column.column_default !== null ? column.column_default : <em className="text-gray-400">NULL</em>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
