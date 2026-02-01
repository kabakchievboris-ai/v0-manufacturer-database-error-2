"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ProductCard } from "@/components/product-card"
import { ChevronRight, Loader2 } from "lucide-react"

interface Product {
  product_id: number
  name_bg: string
  description_bg?: string
  price: number
  image?: string
  model?: string
  sku?: string
  quantity?: number
  status?: boolean
  date_added?: string
  date_modified?: string
  viewed?: number
  sort_order?: number
  category_id?: number
  product_category?: string
  manufacturer?: string
  price_old?: number
  price_special?: number
}

interface ProductShowcaseProps {
  title: string
  subtitle?: string
  productSource: "featured" | "new" | "popular" | "random" | "category" | "related"
  sourceId?: number
  excludeProductId?: number
  limit?: number
  viewAllLink?: string
  className?: string
}

export default function ProductShowcase({
  title,
  subtitle,
  productSource,
  sourceId,
  excludeProductId,
  limit = 5,
  viewAllLink,
  className = "",
}: ProductShowcaseProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    // Check if we're on mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640)
    }

    // Initial check
    checkMobile()

    // Add event listener for window resize
    window.addEventListener("resize", checkMobile)

    // Cleanup
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const fetchProducts = async (pageNum = 1, append = false) => {
    try {
      const isFirstLoad = pageNum === 1
      if (isFirstLoad) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }

      let url = ""
      const pageSize = limit

      // Determine which API endpoint to use based on productSource
      switch (productSource) {
        case "featured":
          url = `/api/featured-products?limit=${pageSize}&page=${pageNum}`
          break
        case "new":
          url = `/api/new-products?limit=${pageSize}&page=${pageNum}`
          break
        case "popular":
          url = `/api/popular-products?limit=${pageSize}&page=${pageNum}`
          break
        case "random":
          url = `/api/random-products?limit=${pageSize}&page=${pageNum}`
          break
        case "category":
          if (!sourceId) {
            throw new Error("Category ID is required for category products")
          }
          url = `/api/category-products?category_id=${sourceId}&limit=${pageSize}&page=${pageNum}`
          if (excludeProductId) {
            url += `&exclude_product_id=${excludeProductId}`
          }
          break
        case "related":
          if (!sourceId) {
            throw new Error("Product ID is required for related products")
          }
          url = `/api/related-products?product_id=${sourceId}&limit=${pageSize}&page=${pageNum}`
          break
        default:
          url = `/api/featured-products?limit=${pageSize}&page=${pageNum}`
      }

      const response = await fetch(url, { cache: "no-store" })

      if (!response.ok) {
        // Try fallback to simple products if the main endpoint fails
        console.warn(`Failed to fetch from ${url}, trying fallback...`)
        const fallbackResponse = await fetch(`/api/simple-products?limit=${pageSize}&page=${pageNum}`, {
          cache: "no-store",
        })

        if (!fallbackResponse.ok) {
          // If even the fallback fails, try static products
          console.warn("Fallback to simple products failed, trying static products...")
          const staticResponse = await fetch(`/api/static-products?limit=${pageSize}`, {
            cache: "no-store",
          })

          if (!staticResponse.ok) {
            throw new Error("All product fetch attempts failed")
          }

          const staticData = await staticResponse.json()
          if (append) {
            setProducts((prev) => [...prev, ...staticData.data])
          } else {
            setProducts(staticData.data)
          }

          // Static products don't have pagination, so no more to load
          setHasMore(false)
          return
        }

        const fallbackData = await fallbackResponse.json()
        if (append) {
          setProducts((prev) => [...prev, ...fallbackData.data])
        } else {
          setProducts(fallbackData.data)
        }

        setHasMore(fallbackData.data.length >= pageSize)
        return
      }

      const data = await response.json()

      if (append) {
        setProducts((prev) => [...prev, ...data.data])
      } else {
        setProducts(data.data)
      }

      // If we got fewer products than the limit, there are no more to load
      setHasMore(data.data.length >= pageSize)
    } catch (err) {
      console.error("Error fetching products:", err)
      setError("Failed to load products. Please try again later.")
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [productSource, sourceId, excludeProductId, limit])

  const loadMoreProducts = () => {
    if (loadingMore || !hasMore) return
    const nextPage = page + 1
    setPage(nextPage)
    fetchProducts(nextPage, true)
  }

  if (loading) {
    return (
      <div className={`py-8 ${className}`}>
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return null // Don't show error messages to users
  }

  if (!products || products.length === 0) {
    return null // Don't render anything if no products
  }

  const isMobileShowcase = className?.includes("mobile-showcase") || false

  return (
    <div className={`py-8 ${className}`}>
      <div className={`max-w-screen-2xl mx-auto ${isMobile && isMobileShowcase ? "px-0" : "px-4"}`}>
        {/* Enhanced header section with improved styling */}
        <div
          className={`flex justify-between items-center mb-6 pb-2 border-b border-gray-200 ${isMobile && isMobileShowcase ? "px-4" : ""}`}
        >
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
            {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
          </div>
          {viewAllLink && (
            <Link href={viewAllLink} className="text-blue-600 hover:text-blue-800 font-medium flex items-center">
              Виж всички <ChevronRight size={16} className="ml-1" />
            </Link>
          )}
        </div>

        {/* Product grid */}
        <div
          className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2 md:gap-2 ${isMobile && isMobileShowcase ? "px-0" : ""}`}
        >
          {products.map((product) => (
            <div key={product.product_id} className={isMobile && isMobileShowcase ? "w-full" : ""}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        {/* "Виж повече" button */}
        <div className="mt-8 mb-12 text-center">
          {hasMore ? (
            <button
              onClick={loadMoreProducts}
              disabled={loadingMore}
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors duration-200 disabled:opacity-70 min-w-[200px]"
            >
              {loadingMore ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Зареждане...
                </>
              ) : (
                <>Виж повече</>
              )}
            </button>
          ) : (
            viewAllLink && (
              <Link
                href={viewAllLink}
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors duration-200 min-w-[200px]"
              >
                Виж всички продукти
                <ChevronRight size={16} className="ml-1" />
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  )
}
