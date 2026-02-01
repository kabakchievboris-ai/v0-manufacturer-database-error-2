"use client"

import { useState } from "react"
import { ProductCard } from "@/components/product-card"
import { Pagination } from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import type { Product } from "@/types"

interface BrandProductsListProps {
  brand: string
  initialProducts: Product[]
  initialPagination: {
    total: number
    page: number
    limit: number
    pages: number
  }
}

export function BrandProductsList({ brand, initialProducts, initialPagination }: BrandProductsListProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [pagination, setPagination] = useState(initialPagination)
  const [loading, setLoading] = useState(false)

  const fetchProducts = async (page: number) => {
    setLoading(true)
    try {
      const response = await fetch(
        `/api/brand-products?brand=${encodeURIComponent(brand)}&page=${page}&limit=${pagination.limit}`,
      )
      if (response.ok) {
        const data = await response.json()
        setProducts(data.products)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    fetchProducts(page)
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: pagination.limit }).map((_, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm p-4">
            <Skeleton className="h-40 w-full mb-4" />
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2 mb-4" />
            <Skeleton className="h-6 w-1/3" />
          </div>
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Няма намерени продукти</h3>
        <p className="mt-2 text-sm text-gray-500">Опитайте с друг бранд или категория</p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {products.map((product) => (
          <ProductCard key={product.product_id} product={product} />
        ))}
      </div>

      {pagination.pages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={handlePageChange} />
        </div>
      )}
    </div>
  )
}
