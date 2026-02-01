"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, CreditCard, Star } from "lucide-react"

// Improved formatPrice function with better handling of different price formats
const formatPrice = (price: number | string | null | undefined) => {
  // Handle null, undefined, or empty values
  if (price === null || price === undefined || price === "") {
    return "N/A"
  }

  // Convert string to number if needed
  const numericPrice = typeof price === "string" ? Number.parseFloat(price) : price

  // Check if it's a valid number
  if (isNaN(numericPrice)) {
    return "N/A"
  }

  // Format the price with Bulgarian locale but without currency symbol
  const formatted = new Intl.NumberFormat("bg-BG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericPrice)

  // Return formatted price without currency symbol
  return formatted
}

// Reuse the existing product card component but export it as default
export interface ProductCardProps {
  product: {
    product_id: number
    name_bg: string
    price: number | string
    price_special?: number | string
    image: string
    description_bg?: string
    manufacturer?: string
    model?: string
    sku?: string
    rating?: number
    review_count?: number
  }
  showDescription?: boolean
  showActionButtons?: boolean
  onAddToCart?: (product: any) => void
  onBuyNow?: (product: any) => void
}

export default function ProductCard({
  product,
  showDescription = false,
  showActionButtons = false,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [customerId, setCustomerId] = useState<number | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [notification, setNotification] = useState<{ show: boolean; message: string; isError: boolean }>({
    show: false,
    message: "",
    isError: false,
  })

  // Generate a slug from the product name and ID
  const slug = product.model || product.sku || product.product_id.toString()

  // Convert price values to numbers for comparison
  const numericPrice =
    typeof product.price === "string"
      ? Number.parseFloat(product.price)
      : typeof product.price === "number"
        ? product.price
        : 0

  const numericSpecialPrice = product.price_special
    ? typeof product.price_special === "string"
      ? Number.parseFloat(product.price_special)
      : product.price_special
    : 0

  // Determine if the product is on sale (only if special price is valid and lower than regular price)
  const isOnSale = numericSpecialPrice > 0 && numericSpecialPrice < numericPrice

  // Format prices for display
  const formattedPrice = formatPrice(numericPrice)
  const formattedSpecialPrice = isOnSale ? formatPrice(numericSpecialPrice) : ""

  // Default image if none is provided
  const imageUrl = product.image || "/placeholder.svg"

  // Check if user is logged in
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const storedCustomerId = localStorage.getItem("customerId")

        if (storedCustomerId) {
          setIsLoggedIn(true)
          setCustomerId(Number.parseInt(storedCustomerId))
        }
      } catch (error) {
        console.error("Error checking login status:", error)
      }
    }

    checkLoginStatus()
  }, [])

  // Check if product is in wishlist
  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (!customerId || !product.product_id) return

      try {
        console.log(`Checking wishlist status for product ${product.product_id} and customer ${customerId}`)
        const response = await fetch(`/api/wishlist?customerId=${customerId}&productId=${product.product_id}`)

        if (!response.ok) {
          console.error("Error response from wishlist API:", response.status)
          return
        }

        const data = await response.json()
        console.log("Wishlist check response:", data)
        setIsWishlisted(data.isWishlisted)
      } catch (error) {
        console.error("Error checking wishlist status:", error)
      }
    }

    checkWishlistStatus()
  }, [customerId, product.product_id])

  // Toggle wishlist function
  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!isLoggedIn) {
      // Redirect to login with return URL
      window.location.href = `/signin?redirect=${encodeURIComponent(window.location.pathname)}`
      return
    }

    if (!customerId) {
      setNotification({
        show: true,
        message: "Моля, влезте в профила си, за да добавите продукта в любими",
        isError: true,
      })
      setTimeout(() => setNotification((prev) => ({ ...prev, show: false })), 3000)
      return
    }

    setIsLoading(true)

    try {
      console.log(`Toggling wishlist for product ${product.product_id} and customer ${customerId}`)
      console.log(`Current wishlist status: ${isWishlisted ? "In wishlist" : "Not in wishlist"}`)

      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId: customerId,
          productId: product.product_id,
          action: isWishlisted ? "remove" : "add",
        }),
      })

      const data = await response.json()
      console.log("Wishlist toggle response:", data)

      if (!response.ok) {
        throw new Error(data.error || `API error: ${response.status}`)
      }

      if (data.success) {
        // Toggle the wishlist state
        setIsWishlisted(!isWishlisted)

        // Show success notification
        setNotification({
          show: true,
          message: isWishlisted
            ? "Продуктът е премахнат от списъка с желания"
            : "Продуктът е добавен в списъка с желания",
          isError: false,
        })

        // Hide notification after 3 seconds
        setTimeout(() => {
          setNotification((prev) => ({ ...prev, show: false }))
        }, 3000)

        // Update localStorage wishlist count
        if (!isWishlisted) {
          const currentCount = Number.parseInt(localStorage.getItem("wishlistCount") || "0")
          localStorage.setItem("wishlistCount", (currentCount + 1).toString())
        } else {
          const currentCount = Number.parseInt(localStorage.getItem("wishlistCount") || "0")
          if (currentCount > 0) {
            localStorage.setItem("wishlistCount", (currentCount - 1).toString())
          }
        }
      } else {
        throw new Error(data.error || "Unknown error")
      }
    } catch (error) {
      console.error("Error updating wishlist:", error)

      // Show error notification
      setNotification({
        show: true,
        message: "Възникна грешка при обновяване на списъка с желания",
        isError: true,
      })

      // Hide notification after 3 seconds
      setTimeout(() => {
        setNotification((prev) => ({ ...prev, show: false }))
      }, 3000)
    } finally {
      setIsLoading(false)
    }
  }

  // Add to cart function
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (onAddToCart) {
      onAddToCart(product)
    }
  }

  // Buy now function
  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (onBuyNow) {
      onBuyNow(product)
    }
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md hover:shadow-lg transition-shadow">
      {/* Notification */}
      {notification.show && (
        <div
          className={`absolute top-0 left-0 right-0 z-10 p-2 text-center text-sm ${
            notification.isError ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
          }`}
        >
          {notification.message}
        </div>
      )}

      <div className="aspect-square overflow-hidden bg-white group-hover:opacity-75">
        <Link href={`/product/${slug}`}>
          <div className="relative h-full w-full object-cover object-center transition-all duration-300 group-hover:scale-105">
            <Image
              src={imageUrl || "/placeholder.svg"}
              alt={product.name_bg || "Product image"}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              priority={false}
            />
          </div>
        </Link>
      </div>

      <div className="flex flex-1 flex-col space-y-2 p-4">
        <h3 className="text-sm font-medium text-gray-900">
          <Link href={`/product/${slug}`}>
            <span aria-hidden="true" className="absolute inset-0" />
            {product.name_bg}
          </Link>
        </h3>

        {showDescription && product.description_bg && (
          <p className="text-sm text-gray-500 line-clamp-2">{product.description_bg.replace(/<[^>]*>/g, "")}</p>
        )}

        <div className="flex flex-1 flex-col justify-end">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-900 whitespace-nowrap">
              {isOnSale ? (
                <span className="flex items-baseline">
                  <span className="text-red-600">{formattedSpecialPrice} лв.</span>
                  <span className="ml-2 text-xs line-through text-gray-500">{formattedPrice} лв.</span>
                </span>
              ) : (
                <span>{formattedPrice} лв.</span>
              )}
            </p>
            <button
              onClick={toggleWishlist}
              className={`z-10 relative p-1.5 rounded-full transition-colors ${
                isWishlisted ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
              disabled={isLoading}
              aria-label={isWishlisted ? "Премахни от любими" : "Добави в любими"}
            >
              <Heart size={18} className={isWishlisted ? "fill-red-500 text-red-500" : ""} />
            </button>
          </div>
          {product.manufacturer && <p className="mt-1 text-xs text-gray-500">{product.manufacturer}</p>}
          {product.sku && <p className="mt-1 text-xs text-gray-500">SKU: {product.sku}</p>}
          {product.rating > 0 && (
            <div className="mt-1 flex items-center">
              <Star size={14} className="text-yellow-400 fill-yellow-400 mr-1" />
              <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
              {product.review_count > 0 && (
                <span className="text-xs text-gray-500 ml-1">• {product.review_count} оценки</span>
              )}
            </div>
          )}

          {/* Action buttons */}
          {showActionButtons && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={handleAddToCart}
                className="z-10 relative flex items-center justify-center py-2 px-3 bg-gradient-to-r from-green-500 via-green-600 to-green-700 text-white text-xs font-medium rounded hover:from-green-600 hover:via-green-700 hover:to-green-800 transition-colors shadow-md"
              >
                Добави в кошницата
              </button>
              <button
                onClick={handleBuyNow}
                className="z-10 relative flex items-center justify-center py-2 px-3 bg-purple-600 text-white text-xs font-medium rounded hover:bg-purple-700 transition-colors"
              >
                <CreditCard size={14} className="mr-1" />
                Купи сега
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
