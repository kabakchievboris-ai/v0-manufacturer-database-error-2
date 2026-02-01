"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useCart } from "@/context/cart-context"
import { ProductCard } from "@/components/product-card"
import { useRouter } from "next/navigation"
import { ChevronRight } from "lucide-react"

interface Product {
  product_id: number
  name_bg: string
  price: number
  price_special?: number
  image: string
  model: string
  description_bg?: string
  manufacturer?: string
}

export function RandomProducts({ style }: { style?: React.CSSProperties }) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [addedToCart, setAddedToCart] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const [retryCount, setRetryCount] = useState(0)
  const [useFallbackApi, setUseFallbackApi] = useState(false)
  const maxRetries = 2

  const { addItem } = useCart()
  const router = useRouter()

  useEffect(() => {
    const fetchRandomProducts = async () => {
      try {
        setLoading(true)
        console.log(`Fetching products (attempt ${retryCount + 1})...`)

        // Use absolute URL to avoid double slash issues
        const baseUrl = window.location.origin
        // Use fallback API if main one failed
        const endpoint = useFallbackApi ? "simple-products" : "random-products"
        const url = `${baseUrl}/api/${endpoint}?limit=20`
        console.log("Fetching from URL:", url)

        const response = await fetch(url)

        if (!response.ok) {
          const errorText = await response.text()
          console.error("API error response:", errorText)

          let errorData
          try {
            errorData = JSON.parse(errorText)
          } catch (e) {
            errorData = { error: "Unknown error" }
          }

          throw new Error(errorData.error || "Failed to fetch products")
        }

        const data = await response.json()
        console.log(`Received data from API:`, data)

        if (Array.isArray(data)) {
          console.log(`Successfully parsed ${data.length} products`)
          setProducts(data)
          setRetryCount(0) // Reset retry count on success
        } else if (data.error) {
          console.error("API returned error:", data.error)
          throw new Error(data.error)
        } else {
          console.error("Unexpected data format:", data)
          throw new Error("Неочакван формат на данните")
        }
      } catch (err: any) {
        console.error("Error fetching products:", err)

        // Try fallback API if main one failed
        if (!useFallbackApi) {
          console.log("Switching to fallback API...")
          setUseFallbackApi(true)
          setRetryCount(0)
          return
        }

        // Retry logic
        if (retryCount < maxRetries) {
          console.log(`Retrying (${retryCount + 1}/${maxRetries})...`)
          setRetryCount((prev) => prev + 1)
          // Wait a bit before retrying
          setTimeout(
            () => {
              fetchRandomProducts()
            },
            1000 * (retryCount + 1),
          ) // Exponential backoff
          return
        }

        setError(`Неуспешно зареждане на продукти: ${err.message}`)
      } finally {
        setLoading(false)
      }
    }

    fetchRandomProducts()
  }, [retryCount, useFallbackApi])

  // Функция за зареждане на още продукти
  const loadMoreProducts = async () => {
    try {
      setLoadingMore(true)
      const nextPage = page + 1

      // Use absolute URL to avoid double slash issues
      const baseUrl = window.location.origin
      const endpoint = useFallbackApi ? "simple-products" : "random-products"
      const url = `${baseUrl}/api/${endpoint}?limit=20&page=${nextPage}`
      console.log("Loading more products from:", url)

      const response = await fetch(url)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("API error response when loading more:", errorText)
        throw new Error("Failed to fetch more products")
      }

      const data = await response.json()
      console.log(`Received ${Array.isArray(data) ? data.length : "unknown"} additional products`)

      if (Array.isArray(data) && data.length > 0) {
        setProducts((prevProducts) => [...prevProducts, ...data])
        setPage(nextPage)
      } else if (Array.isArray(data) && data.length === 0) {
        // No more products to load
        console.log("No more products available")
      } else {
        console.error("Unexpected data format when loading more:", data)
        throw new Error("Неочакван формат на данните")
      }
    } catch (err) {
      console.error("Error fetching more products:", err)
      setError("Неуспешно зареждане на още продукти. Моля, опитайте отново.")
    } finally {
      setLoadingMore(false)
    }
  }

  // Функция за добавяне в кошницата
  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.product_id,
      name: product.name_bg,
      price: Number(product.price),
      image: product.image,
      quantity: 1,
      pricePerUnit: "бр.",
    })

    // Показване на обратна връзка
    setAddedToCart(product.product_id)
    setTimeout(() => {
      setAddedToCart(null)
    }, 2000)
  }

  // Функция за повторен опит
  const handleRetry = () => {
    setError(null)
    setUseFallbackApi(false)
    setRetryCount(0) // This will trigger the useEffect to run again
  }

  if (loading) {
    return (
      <section className="pt-2 pb-12 bg-[#f3f3f3]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-lg p-4 animate-pulse h-64"></div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="pt-2 pb-12 bg-[#f3f3f3]">
        <div className="container mx-auto px-4 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md" onClick={handleRetry}>
            Опитайте отново
          </button>
        </div>
      </section>
    )
  }

  // If no products and no error, show empty state
  if (products.length === 0) {
    return (
      <section className="pt-2 pb-12 bg-[#f3f3f3]">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-600 mb-4">Няма намерени продукти</p>
          <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md" onClick={handleRetry}>
            Опитайте отново
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="pt-2 pb-12 bg-[#f3f3f3]">
      <div className="max-w-screen-2xl mx-auto px-4" style={style}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2 md:gap-2">
          {products.map((product) => (
            <div className="relative" key={product.product_id}>
              <ProductCard product={product} onAddToCart={() => handleAddToCart(product)} />
              {addedToCart === product.product_id && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg z-30">
                  <div className="bg-white px-4 py-2 rounded-full text-green-600 font-medium">
                    Добавено в кошницата!
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Бутон "Виж още" */}
        <div className="flex justify-center mt-8 mb-12">
          <button
            onClick={loadMoreProducts}
            disabled={loadingMore}
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-8 rounded-full transition-colors duration-300 shadow-md hover:shadow-lg flex items-center justify-center min-w-[200px]"
          >
            {loadingMore ? (
              <span className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Зареждане...
              </span>
            ) : (
              <>
                Виж още
                <ChevronRight className="ml-2 h-5 w-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  )
}
