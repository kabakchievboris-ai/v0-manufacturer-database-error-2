"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function DirectAddProduct() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [debugInfo, setDebugInfo] = useState(null)
  const [formData, setFormData] = useState({
    product_id: "",
    model: "",
    name_bg: "",
    price: "0",
    quantity: "0",
    status: "1",
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")
    setDebugInfo(null)

    try {
      console.log("Submitting product data:", formData)

      const response = await fetch("/api/admin/products/direct-insert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      console.log("API response:", data)
      setDebugInfo(data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to add product")
      }

      if (data.success) {
        setSuccess(`Product added successfully! Product ID: ${data.product_id}`)
      } else {
        throw new Error(data.error || "Failed to add product")
      }
    } catch (error) {
      console.error("Error adding product:", error)
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const verifyProduct = async () => {
    if (!formData.product_id) {
      setError("Please enter a product ID to verify")
      return
    }

    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch(`/api/admin/products/verify?id=${formData.product_id}`)
      const data = await response.json()
      console.log("Verification response:", data)
      setDebugInfo(data)

      if (data.exists) {
        setSuccess(`Product with ID ${formData.product_id} exists in the database!`)
      } else {
        setError(`Product with ID ${formData.product_id} does NOT exist in the database.`)
      }
    } catch (error) {
      console.error("Error verifying product:", error)
      setError(error instanceof Error ? error.message : "An error occurred during verification")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Direct Add Product</h1>
        <Link href="/admin/products">
          <button className="px-4 py-2 bg-gray-200 rounded">Back to Products</button>
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          <p>{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mb-8 bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Basic Product Information</h2>

        <div>
          <label className="block mb-1 font-medium">
            Product ID <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="product_id"
            value={formData.product_id}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded"
          />
          <p className="text-sm text-gray-500 mt-1">Enter a unique numeric ID for this product</p>
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name_bg"
            value={formData.name_bg}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Model <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="model"
            value={formData.model}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Price</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            step="0.01"
            min="0"
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Quantity</label>
          <input
            type="number"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            min="0"
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded">
            <option value="1">Enabled</option>
            <option value="0">Disabled</option>
          </select>
        </div>

        <div className="pt-4 flex space-x-4">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 disabled:opacity-50"
          >
            {loading ? "Adding..." : "Add Product"}
          </button>
          <button
            type="button"
            onClick={verifyProduct}
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            Verify Product
          </button>
        </div>
      </form>

      {debugInfo && (
        <div className="mt-8 bg-gray-100 p-4 rounded">
          <h3 className="text-lg font-semibold mb-2">Debug Information</h3>
          <pre className="bg-gray-800 text-white p-4 rounded overflow-auto max-h-96">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}
