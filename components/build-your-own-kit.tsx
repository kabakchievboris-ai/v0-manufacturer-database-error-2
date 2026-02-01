"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Plus, Check, Loader2, RefreshCw } from "lucide-react"
import { useCart } from "@/context/cart-context"

interface Product {
  product_id: number
  name_bg: string
  price: number
  image: string
  manufacturer?: string
  model?: string
  old_price?: number
  description_bg?: string
}

export function BuildYourOwnKit() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addedToCart, setAddedToCart] = useState<number | null>(null)

  const { addItem } = useCart()

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)

      // Добавяне на timestamp за предотвратяване на кеширане
      const timestamp = new Date().getTime()
      const response = await fetch(`/api/random-products?limit=6&t=${timestamp}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error("API error response:", response.status, errorData)
        throw new Error(`Error fetching products: ${response.status}`)
      }

      const data = await response.json()

      if (!data || data.length === 0) {
        throw new Error("No products returned from API")
      }

      console.log("Fetched products:", data.length)
      setProducts(data)
    } catch (err) {
      console.error("Failed to fetch random products:", err)
      setError("Failed to load products. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.product_id,
      name: product.name_bg,
      price: product.price,
      image: product.image,
      quantity: 1,
      pricePerUnit: "",
    })

    // Show feedback
    setAddedToCart(product.product_id)
    setTimeout(() => {
      setAddedToCart(null)
    }, 2000)
  }

  // Calculate discount percentage
  const getDiscountPercentage = (price: any, oldPrice?: any) => {
    const numPrice = Number(price)
    const numOldPrice = oldPrice ? Number(oldPrice) : 0
    if (!numOldPrice || numOldPrice <= numPrice) return null
    return Math.round(((numOldPrice - numPrice) / numOldPrice) * 100)
  }

  // Get discount label
  const getDiscountLabel = (price: number, oldPrice?: number) => {
    const percentage = getDiscountPercentage(price, oldPrice)
    if (percentage && percentage >= 20) return { text: `${percentage}% OFF`, type: "big" }
    if (percentage && percentage >= 10) return { text: `${percentage}% OFF`, type: "medium" }
    if (percentage) return { text: "Sale", type: "small" }
    return null
  }

  // Добавяне на случайни отстъпки за демонстрационни цели
  const applyRandomDiscount = (product: Product) => {
    if (!product.old_price) {
      const discountTypes = [0, 0, 0, 1, 1, 2] // 50% без отстъпка, 33% малка отстъпка, 17% голяма отстъпка
      const discountType = discountTypes[Math.floor(Math.random() * discountTypes.length)]
      const numPrice = Number(product.price)

      if (discountType === 1) {
        // Малка отстъпка 5-15%
        const discount = 5 + Math.floor(Math.random() * 11)
        const oldPrice = Math.round((numPrice / (1 - discount / 100)) * 100) / 100
        return { ...product, old_price: oldPrice }
      } else if (discountType === 2) {
        // Голяма отстъпка 20-30%
        const discount = 20 + Math.floor(Math.random() * 11)
        const oldPrice = Math.round((numPrice / (1 - discount / 100)) * 100) / 100
        return { ...product, old_price: oldPrice }
      }
    }
    return product
  }

  // Прилагане на случайни отстъпки към продуктите
  const productsWithDiscounts = products.map(applyRandomDiscount)

  if (loading) {
    return (
      <div className="py-8 sm:py-12">
        <div className="container mx-auto px-2 sm:px-4">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-800">Build your own fishing kit</h2>
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
            <span className="ml-2 text-gray-600">Loading products...</span>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-8 sm:py-12">
        <div className="container mx-auto px-2 sm:px-4">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-800">Build your own fishing kit</h2>
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-6 rounded-lg flex flex-col items-center">
            <p className="mb-4">{error}</p>
            <button
              className="flex items-center bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
              onClick={fetchProducts}
            >
              <RefreshCw size={18} className="mr-2" />
              Try again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-2 sm:px-4">
        <h2 className="text-2xl sm:text-3xl text-red-600 font-bold animate-pulse mb-6 bg-gradient-to-r from-red-400 to-blue-500 text-transparent bg-clip-text">
          Build your own fishing kit
        </h2>

        <div className="relative">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {productsWithDiscounts.map((product) => {
              const discount = getDiscountLabel(product.price, product.old_price)

              return (
                <div key={product.product_id} className="border rounded-lg p-4 flex flex-col">
                  <div className="relative mb-4">
                    <button className="absolute top-0 right-0 text-gray-500 z-10">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M19 11H13V5C13 4.45 12.55 4 12 4C11.45 4 11 4.45 11 5V11H5C4.45 11 4 11.45 4 12C4 12.55 4.45 13 5 13H11V19C11 19.55 11.45 20 12 20C12.55 20 13 19.55 13 19V13H19C19.55 13 20 12.55 20 12C20 11.45 19.55 11 19 11Z"
                          fill="currentColor"
                        />
                      </svg>
                    </button>
                    <Link href={`/product/${product.model || product.product_id}`} className="block">
                      <div className="relative h-48 sm:h-56 w-full">
                        <Image
                          src={product.image || "/placeholder.svg?height=200&width=200&text=No+Image"}
                          alt={product.name_bg}
                          fill
                          className="object-contain"
                        />
                      </div>
                    </Link>
                    {discount && (
                      <div
                        className={`absolute top-0 left-0 ${
                          discount.type === "big"
                            ? "bg-red-600"
                            : discount.type === "medium"
                              ? "bg-orange-500"
                              : "bg-amber-500"
                        } text-white text-xs font-bold px-2 py-1 rounded-tl-lg rounded-br-lg`}
                      >
                        {discount.text}
                      </div>
                    )}
                  </div>
                  <div className="mt-auto">
                    <p className="font-bold text-lg">
                      {Number(product.price).toFixed(2)} лв.
                      {product.old_price && Number(product.old_price) > Number(product.price) && (
                        <span className="text-xs font-normal text-gray-500 line-through">
                          {Number(product.old_price).toFixed(2)} лв.
                        </span>
                      )}
                    </p>
                    <p className="text-sm mb-2">
                      <Link href={`/product/${product.model || product.product_id}`} className="hover:text-red-600">
                        {product.name_bg}
                      </Link>
                    </p>
                    {product.manufacturer && <p className="text-xs text-gray-500 mb-2">{product.manufacturer}</p>}
                    {product.description_bg && <p className="text-sm mb-2 text-red-500">{product.description_bg}</p>}
                    <button
                      className={`w-full ${addedToCart === product.product_id ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"} text-white rounded-full py-2 font-medium transition-colors flex items-center justify-center`}
                      onClick={() => handleAddToCart(product)}
                    >
                      {addedToCart === product.product_id ? (
                        <>
                          <Check size={18} className="mr-1" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus size={18} className="mr-1" />
                          <span>Add to cart</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
