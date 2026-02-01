"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, CreditCard, RefreshCw, X } from "lucide-react"
import { useCart } from "@/context/cart-context"
import { useRouter } from "next/navigation"

// Define the product interface
interface WishlistProduct {
  product_id: number
  name_bg: string
  price: number | string
  price_special?: number | string
  image: string
  model?: string
  sku?: string
  manufacturer?: string
  wishlist_id?: number
}

// Format price function with improved handling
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

  // Format the price with Bulgarian locale
  return new Intl.NumberFormat("bg-BG", {
    style: "currency",
    currency: "BGN",
    currencyDisplay: "symbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericPrice)
}

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<WishlistProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [customerId, setCustomerId] = useState<number | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const { addItem } = useCart()
  const router = useRouter()

  // Check if the user is logged in
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        console.log("Checking login status for wishlist page...")
        const storedCustomerId = localStorage.getItem("customerId")

        if (storedCustomerId) {
          console.log(`User is logged in with ID: ${storedCustomerId}`)
          setIsLoggedIn(true)
          setCustomerId(Number.parseInt(storedCustomerId))
        } else {
          console.log("User is not logged in")
          setIsLoading(false)
        }
      } catch (error) {
        console.error("Error checking login status:", error)
        setIsLoading(false)
      }
    }

    checkLoginStatus()
  }, [])

  // Fetch wishlist products
  const fetchWishlist = async () => {
    if (!customerId) return

    try {
      setIsLoading(true)
      setError(null)
      console.log(`Fetching wishlist for customer ID: ${customerId}`)

      const response = await fetch(`/api/customer-wishlist?customerId=${customerId}`)

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`Error response from API: ${response.status} ${response.statusText}`, errorText)
        throw new Error(`Failed to fetch wishlist: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log("Wishlist data received:", data)

      if (data.products && Array.isArray(data.products)) {
        setWishlistItems(data.products)

        // Update localStorage with the count
        localStorage.setItem("wishlistCount", data.products.length.toString())
      } else {
        console.warn("No products found in wishlist or invalid data format:", data)
        setWishlistItems([])
        localStorage.setItem("wishlistCount", "0")
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error)
      setError("Възникна грешка при зареждане на списъка с любими продукти. Моля, опитайте отново по-късно.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (customerId) {
      fetchWishlist()
    }
  }, [customerId, retryCount])

  // Function to retry loading the wishlist
  const handleRetry = () => {
    setRetryCount((prev) => prev + 1)
  }

  // Function to add to cart
  const handleAddToCart = (product: WishlistProduct) => {
    // Get the correct price (special price if available, otherwise regular price)
    const numericPrice = typeof product.price === "string" ? Number.parseFloat(product.price) : product.price
    const numericSpecialPrice = product.price_special
      ? typeof product.price_special === "string"
        ? Number.parseFloat(product.price_special)
        : product.price_special
      : 0

    // Use special price only if it's valid and lower than regular price
    const finalPrice =
      numericSpecialPrice > 0 && numericSpecialPrice < numericPrice ? numericSpecialPrice : numericPrice

    addItem({
      id: product.product_id,
      name: product.name_bg,
      price: finalPrice,
      image: product.image,
      quantity: 1,
    })
  }

  // Function for "Buy Now" - adds to cart and redirects to checkout
  const handleBuyNow = (product: WishlistProduct) => {
    // Get the correct price (special price if available, otherwise regular price)
    const numericPrice = typeof product.price === "string" ? Number.parseFloat(product.price) : product.price
    const numericSpecialPrice = product.price_special
      ? typeof product.price_special === "string"
        ? Number.parseFloat(product.price_special)
        : product.price_special
      : 0

    // Use special price only if it's valid and lower than regular price
    const finalPrice =
      numericSpecialPrice > 0 && numericSpecialPrice < numericPrice ? numericSpecialPrice : numericPrice

    addItem({
      id: product.product_id,
      name: product.name_bg,
      price: finalPrice,
      image: product.image,
      quantity: 1,
    })

    // Redirect to checkout page
    router.push("/checkout")
  }

  // Function to remove from wishlist
  const handleRemoveFromWishlist = async (productId: number) => {
    if (!customerId) return

    try {
      // First determine which endpoint to use
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId: customerId,
          productId: productId,
          action: "remove",
        }),
      })

      if (response.ok) {
        // Remove the item from the local state
        setWishlistItems(wishlistItems.filter((item) => item.product_id !== productId))

        // Update localStorage with the new count
        const newCount = wishlistItems.length - 1
        localStorage.setItem("wishlistCount", newCount.toString())
      } else {
        console.error("Failed to remove item from wishlist")
        // Try to refresh the list
        handleRetry()
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Любими продукти</h1>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="flex justify-center mb-4">
            <Heart size={64} className="text-gray-300" />
          </div>
          <h2 className="text-xl font-medium mb-4">Трябва да влезете в профила си</h2>
          <p className="text-gray-600 mb-6">За да видите вашите любими продукти, трябва да влезете в профила си.</p>
          <Link
            href="/signin?redirect=/wishlist"
            className="inline-block bg-purple-600 text-white px-6 py-2 rounded-full font-medium hover:bg-purple-700 transition-colors"
          >
            Вход
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8 flex items-center">
        <Heart className="w-6 h-6 mr-2 text-red-500" />
        Моите любими продукти
      </h1>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-purple-500 rounded-full border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
          <p>{error}</p>
          <button
            className="mt-4 flex items-center justify-center bg-red-100 hover:bg-red-200 text-red-800 font-semibold py-2 px-4 rounded"
            onClick={handleRetry}
          >
            <RefreshCw size={16} className="mr-2" />
            Опитайте отново
          </button>
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-medium mb-2">Вашият списък с любими е празен</h2>
          <p className="text-gray-500 mb-6">Харесвайте продукти като натискате сърцето на продуктовите карти</p>
          <Link
            href="/"
            className="bg-purple-600 text-white px-6 py-2 rounded-full font-medium hover:bg-purple-700 transition-colors"
          >
            Разгледайте продуктите
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlistItems.map((item) => {
            // Calculate prices for each item
            const numericPrice = typeof item.price === "string" ? Number.parseFloat(item.price) : item.price
            const numericSpecialPrice = item.price_special
              ? typeof item.price_special === "string"
                ? Number.parseFloat(item.price_special)
                : item.price_special
              : 0

            // Determine if the product is on sale
            const isOnSale = numericSpecialPrice > 0 && numericSpecialPrice < numericPrice

            // Format prices for display
            const formattedPrice = formatPrice(numericPrice)
            const formattedSpecialPrice = isOnSale ? formatPrice(numericSpecialPrice) : ""

            return (
              <div
                key={item.product_id}
                className="relative group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
              >
                {/* Remove Button (X) */}
                <button
                  onClick={() => handleRemoveFromWishlist(item.product_id)}
                  className="absolute top-2 right-2 z-20 p-1 bg-white rounded-full shadow-md hover:bg-red-50 transition-colors"
                  aria-label="Премахни от любими"
                >
                  <X size={18} className="text-red-500" />
                </button>

                {/* Product Image */}
                <div className="aspect-square overflow-hidden bg-white group-hover:opacity-75">
                  <Link href={`/product/${item.model || item.sku || item.product_id}`}>
                    <div className="relative h-full w-full object-cover object-center transition-all duration-300 group-hover:scale-105">
                      <Image
                        src={item.image || "/placeholder.svg"}
                        alt={item.name_bg || "Product image"}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                        priority={false}
                      />
                    </div>
                  </Link>
                </div>

                {/* Product Info */}
                <div className="flex flex-1 flex-col space-y-2 p-4">
                  <h3 className="text-sm font-medium text-gray-900">
                    <Link href={`/product/${item.model || item.sku || item.product_id}`}>
                      <span aria-hidden="true" className="absolute inset-0" />
                      {item.name_bg}
                    </Link>
                  </h3>

                  {item.manufacturer && <p className="mt-1 text-xs text-gray-500">{item.manufacturer}</p>}

                  <div className="flex flex-1 flex-col justify-end">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">
                        {isOnSale ? (
                          <>
                            <span className="text-red-600">{formattedSpecialPrice}</span>
                            <span className="ml-2 line-through text-gray-500">{formattedPrice}</span>
                          </>
                        ) : (
                          formattedPrice
                        )}
                      </p>
                      <button
                        onClick={() => handleRemoveFromWishlist(item.product_id)}
                        className="z-10 relative p-1.5 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                        aria-label="Премахни от любими"
                      >
                        <Heart size={18} className="fill-red-500 text-red-500" />
                      </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleAddToCart(item)}
                        className="z-10 relative flex items-center justify-center py-2 px-3 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 transition-colors"
                      >
                        <ShoppingCart size={14} className="mr-1" />В кошницата
                      </button>
                      <button
                        onClick={() => handleBuyNow(item)}
                        className="z-10 relative flex items-center justify-center py-2 px-3 bg-purple-600 text-white text-xs font-medium rounded hover:bg-purple-700 transition-colors"
                      >
                        <CreditCard size={14} className="mr-1" />
                        Купи сега
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
