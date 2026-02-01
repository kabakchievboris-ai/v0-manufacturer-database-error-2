"use client"

import Image from "next/image"
import Link from "next/link"

interface Product {
  product_id: number
  name_bg: string
  price: number
  image: string
  model?: string
}

interface SimilarProductsProps {
  products: Product[]
  title?: string
  onLoadMore?: () => void
  loading?: boolean
}

export const SimilarProducts = ({
  products,
  title = "Similar Products",
  onLoadMore,
  loading = false,
}: SimilarProductsProps) => {
  if (!products || products.length === 0) return null

  return (
    <div>
      <h2 className="text-lg font-medium text-gray-900 mb-4">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {products.map((product) => (
          <div key={product.product_id} className="bg-white rounded-lg shadow-sm overflow-hidden">
            <Link href={`/product/${product.model || product.product_id}`} className="relative block h-32">
              <Image
                src={product.image || "/placeholder.svg"}
                alt={product.name_bg}
                fill
                className="object-contain p-2"
                sizes="(max-width: 768px) 50vw, 20vw"
              />
            </Link>
            <div className="p-2">
              <h3 className="font-medium text-sm text-gray-900 mb-1 line-clamp-2 h-10">
                <Link href={`/product/${product.model || product.product_id}`}>{product.name_bg}</Link>
              </h3>
              <p className="text-lg font-bold text-red-600">{product.price} лв.</p>
            </div>
          </div>
        ))}
      </div>

      {onLoadMore && (
        <div className="text-center mt-6 mb-8">
          <button
            onClick={onLoadMore}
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
