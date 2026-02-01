"use client"

import type React from "react"

import { ProductCard } from "@/components/product-card"
import { useState } from "react"
import { useCart } from "@/context/cart-context"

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

interface RelatedProductsProps {
  products: Product[]
  title?: string
  productId?: number
  categoryId?: number
}

// Форматиране на цената в лева
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("bg-BG", {
    style: "currency",
    currency: "BGN",
    currencyDisplay: "symbol",
  }).format(price)
}

export default function RelatedProducts({
  products: initialProducts,
  title = "Подобни продукти",
  productId,
  categoryId,
}: RelatedProductsProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts || [])
  const [addedToCart, setAddedToCart] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const { addItem } = useCart()

  if (!initialProducts || initialProducts.length === 0) {
    console.log("No related products available")
    return null
  }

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

  const loadMoreProducts = async () => {
    if (!categoryId || !productId) return

    try {
      setLoading(true)
      const nextPage = page + 1
      const limit = 5 // Number of products to load per page
      const offset = nextPage * limit

      console.log(
        `Fetching related products: category=${categoryId}, product=${productId}, limit=${limit}, offset=${offset}`,
      )

      const response = await fetch(
        `/api/related-products?category_id=${categoryId}&product_id=${productId}&limit=${limit}&offset=${offset}`,
        { cache: "no-store" },
      )

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to fetch more products: ${errorData.error || response.statusText}`)
      }

      const data = await response.json()
      console.log(`Received ${data.data?.length || 0} related products`)

      if (data.data && data.data.length > 0) {
        setProducts((prev) => [...prev, ...data.data])
        setPage(nextPage)
      }
    } catch (error) {
      console.error("Error loading more products:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {products.map((product) => (
          <div key={product.product_id} className="w-full">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
      {products.length > 0 && categoryId && (
        <div className="text-center mt-6 mb-8">
          <button
            onClick={loadMoreProducts}
            disabled={loading}
            className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors duration-200 disabled:opacity-70 shadow-md"
          >
            {loading ? "Зареждане..." : "Виж повече"}
          </button>
        </div>
      )}
    </div>
  )
}
