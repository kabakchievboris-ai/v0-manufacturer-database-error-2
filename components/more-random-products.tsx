"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { ProductCard } from "@/components/product-card"

interface Product {
  product_id: number
  name_bg: string
  price: number
  price_special?: number
  image: string
  model: string
  manufacturer?: string
  quantity?: number
  rating?: number
  review_count?: number
}

export function MoreRandomProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/random-recommendations?limit=5`)

        if (!response.ok) {
          throw new Error(`Failed to fetch products: ${response.status}`)
        }

        const data = await response.json()

        if (data.data && Array.isArray(data.data)) {
          setProducts(data.data)
        } else if (data.products && Array.isArray(data.products)) {
          setProducts(data.products)
        } else {
          // If no products found, just set an empty array
          setProducts([])
        }
      } catch (err) {
        console.error("Error fetching random products:", err)
        // Don't set any error message, just set an empty array
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // If no products or loading, don't render anything
  if (loading || products.length === 0) {
    return null
  }

  return (
    <div className="my-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Други продукти</h2>
        <Link href="/catalog" className="text-green-600 hover:text-green-700 text-sm font-medium flex items-center">
          Разгледайте още
          <ArrowRight size={16} className="ml-1" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {products.map((product) => (
          <div key={product.product_id} className="w-full">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  )
}
