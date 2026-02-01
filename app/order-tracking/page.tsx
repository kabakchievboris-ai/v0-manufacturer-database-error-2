"use client"

import type React from "react"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"

export default function OrderTrackingPage() {
  const searchParams = useSearchParams()
  const initialOrderId = searchParams.get("orderId") || ""
  const [orderId, setOrderId] = useState(initialOrderId)
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderDetails, setOrderDetails] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      // In a real application, you would fetch the order details from the server
      // For now, we'll simulate a successful response
      setTimeout(() => {
        if (orderId === initialOrderId) {
          setOrderDetails({
            orderId,
            status: "processing",
            date: new Date().toLocaleDateString(),
            items: [{ name: "Sample Product", quantity: 1, price: "49.99" }],
          })
        } else {
          setError("Order not found. Please check your order ID and email.")
        }
        setIsLoading(false)
      }, 1000)
    } catch (err) {
      setError("Failed to retrieve order details. Please try again.")
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Track Your Order</h1>

      {!orderDetails ? (
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="orderId" className="block text-sm font-medium text-gray-700 mb-1">
                Order Number *
              </label>
              <input
                type="text"
                id="orderId"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="mb-6">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-full disabled:opacity-50"
            >
              {isLoading ? "Searching..." : "Track Order"}
            </button>
          </form>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-lg font-medium mb-2">Order #{orderDetails.orderId}</h2>
            <p className="text-gray-600">Placed on {orderDetails.date}</p>
          </div>

          <div className="mb-6">
            <h3 className="text-md font-medium mb-2">Order Status</h3>
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded">
              <p className="font-medium">
                {orderDetails.status === "processing"
                  ? "Processing"
                  : orderDetails.status === "shipped"
                    ? "Shipped"
                    : orderDetails.status === "delivered"
                      ? "Delivered"
                      : "Pending"}
              </p>
              <p className="text-sm">
                {orderDetails.status === "processing"
                  ? "Your order is being processed and will be shipped soon."
                  : orderDetails.status === "shipped"
                    ? "Your order has been shipped and is on its way."
                    : orderDetails.status === "delivered"
                      ? "Your order has been delivered."
                      : "Your order is pending confirmation."}
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-md font-medium mb-2">Order Items</h3>
            <div className="border rounded-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orderDetails.items.map((item: any, index: number) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{item.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{item.quantity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{item.price} лв.</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-between">
            <Link
              href="/home"
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-full"
            >
              Continue Shopping
            </Link>

            <Link href="/contact" className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-full">
              Need Help?
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
