"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ShoppingCart, Check } from "lucide-react"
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

interface CategoryProductsProps {
  products: Product[]
  title?: string
  categoryName?: string
  loading?: boolean
}

// Форматиране на цената в лева
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("bg-BG", {
    style: "currency",
    currency: "BGN",
    currencyDisplay: "symbol",
  }).format(price)
}

export default function CategoryProducts({
  products,
  title = "Продукти от категорията",
  categoryName,
  loading = false,
}: CategoryProductsProps) {
  const [addedToCart, setAddedToCart] = useState<number | null>(null)
  const { addItem } = useCart()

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

  if (loading) {
    return (
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">{title}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 animate-pulse">
              <div className="h-32 bg-white"></div>
              <div className="p-2">
                <div className="h-10 bg-gray-200 rounded mb-2"></div>
                <div className="h-6 bg-gray-200 rounded mb-1"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!products || products.length === 0) {
    return null
  }

  return (
    <div className="mt-8">
      <h2 className="text-lg font-medium text-gray-900 mb-4">
        {title} {categoryName && <span className="text-green-600">{categoryName}</span>}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {products.map((product) => (
          <div
            key={product.product_id}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all border border-gray-200 cursor-pointer"
          >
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
              <h3 className="font-medium text-sm text-gray-900 mb-2 line-clamp-2 h-10">
                <Link href={`/product/${product.model || product.product_id}`}>{product.name_bg}</Link>
              </h3>
              <div className="flex items-baseline mb-1">
                <span className="text-sm">Цена:</span>
                <span className="text-lg font-bold ml-1">{formatPrice(product.price)}</span>
              </div>

              <button
                onClick={(e) => handleAddToCart(e, product)}
                className={`w-full py-2 px-4 rounded-md flex items-center justify-center transition-colors ${
                  addedToCart === product.product_id
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-red-600 hover:bg-red-700 text-white"
                }`}
              >
                {addedToCart === product.product_id ? (
                  <>
                    <Check size={14} className="mr-1" />
                    <span>Добавено!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart size={14} className="mr-1" />
                    <span>В количката</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
