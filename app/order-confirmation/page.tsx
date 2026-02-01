"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle } from "lucide-react"

export default function OrderConfirmationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // If no order ID is provided, redirect to home
    if (!orderId) {
      router.push("/home")
    } else {
      setIsLoading(false)
    }
  }, [orderId, router])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8 text-center">
        <div className="flex justify-center mb-6">
          <CheckCircle size={64} className="text-green-500" />
        </div>

        <h1 className="text-2xl font-bold mb-4">Thank You for Your Order!</h1>
        <p className="text-lg mb-2">Your order has been placed successfully.</p>
        <p className="text-gray-600 mb-6">
          Order Number: <span className="font-semibold">{orderId}</span>
        </p>

        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <p className="mb-2">We've sent a confirmation email with your order details.</p>
          <p>You will receive another notification when your order ships.</p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/home" className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-6 rounded-full">
            Continue Shopping
          </Link>

          <Link
            href={`/order-tracking?orderId=${orderId}`}
            className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 px-6 rounded-full"
          >
            Track Your Order
          </Link>
        </div>
      </div>
    </div>
  )
}
