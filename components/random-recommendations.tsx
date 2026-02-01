"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useCart } from "@/context/cart-context"
import { ProductCard } from "@/components/product-card"
import { ChevronRight } from "lucide-react"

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
}

interface RandomRecommendationsProps {
  productId: number
  title?: string
}

// Форматиране на цената в лева
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("bg-BG", {
    style: "currency",
    currency: "BGN",
    currencyDisplay: "symbol",
  }).format(price)
}

export default function RandomRecommendations({ productId, title = "Може да ви харесат" }: RandomRecommendationsProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [addedToCart, setAddedToCart] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const { addItem } = useCart()
  const productsPerPage = 10 // Changed from 5 to 10

  const fetchRandomProducts = async (pageNumber: number, append = false) => {
    try {
      const isFirstPage = pageNumber === 1
      if (isFirstPage) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }

      const response = await fetch(
        `/api/random-recommendations?exclude_product_id=${productId}&limit=${productsPerPage}&offset=${
          (pageNumber - 1) * productsPerPage
        }`,
        {
          cache: "no-store",
        },
      )

      if (!response.ok) {
        throw new Error("Failed to fetch random products")
      }

      const data = await response.json()
      if (data.success && data.data) {
        if (append) {
          setProducts((prev) => [...prev, ...data.data])
        } else {
          setProducts(data.data)
        }

        // If we got fewer products than requested, there are no more to load
        setHasMore(data.data.length === productsPerPage)
      }
    } catch (error) {
      console.error("Error fetching random products:", error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    fetchRandomProducts(1)
  }, [productId])

  // Handle adding to cart
  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault()
    e.stopPropagation()

    addItem({
      id: product.product_id,
      name: product.name_bg,
      price: product.price,
      image: product.image || "/placeholder.svg",
      quantity: 1,
      pricePerUnit: "",
    })

    // Show feedback
    setAddedToCart(product.product_id)
    setTimeout(() => {
      setAddedToCart(null)
    }, 2000)
  }

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return

    const nextPage = page + 1
    setPage(nextPage)
    fetchRandomProducts(nextPage, true)
  }

  if (loading) {
    return (
      <div className="mb-0 pb-0">
        <h2 className="text-lg font-medium text-gray-900 mb-2">{title}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {[...Array(10)].map(
            (
              _,
              index, // Changed from 5 to 10
            ) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 animate-pulse"
              >
                <div className="h-32 bg-gray-200"></div>
                <div className="p-2">
                  <div className="h-10 bg-gray-200 mb-2"></div>
                  <div className="h-6 bg-gray-200 mb-1"></div>
                  <div className="h-10 bg-gray-200"></div>
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    )
  }

  if (!products || products.length === 0) {
    return null
  }

  return (
    <div className="mb-0 pb-0">
      <h2 className="text-lg font-medium text-gray-900 mb-2">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {products.map((product) => (
          <div key={product.product_id} className="w-full">
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {/* Loading more indicator */}
      {loadingMore && (
        <div className="flex justify-center mt-2 mb-0">
          <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Load more button with increased and equal top/bottom margins */}
      <div className="flex justify-center my-10 pb-0 load-more-button-container">
        <button
          onClick={handleLoadMore}
          disabled={loadingMore || !hasMore}
          className={`px-6 py-3 rounded-full flex items-center transition-colors load-more-button ${
            hasMore ? "bg-green-600 text-white hover:bg-green-700" : "bg-gray-300 text-gray-600 cursor-not-allowed"
          } shadow-md`}
        >
          {hasMore ? "Виж повече" : "Няма повече продукти"}
          {hasMore && <ChevronRight size={16} className="ml-1" />}
        </button>
      </div>
    </div>
  )
}
