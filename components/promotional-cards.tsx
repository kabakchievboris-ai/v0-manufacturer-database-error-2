"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Plus, Check } from "lucide-react"
import { useCart } from "@/context/cart-context"

interface Product {
  product_id: number
  name_bg: string
  price: number
  image: string
  original_price?: number
  pricePerUnit?: string
}

interface PromoCard {
  id: number
  title: string
  discount: string
  products: Product[]
}

export function PromotionalCards() {
  const [promoCards, setPromoCards] = useState<PromoCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addedToCart, setAddedToCart] = useState<number | null>(null)

  const { addItem } = useCart()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)

        // Fetch products for each category
        const toolsResponse = await fetch("/api/random-products?limit=4")
        const grillsResponse = await fetch("/api/random-products?limit=2")
        const furnitureResponse = await fetch("/api/random-products?limit=4")

        if (!toolsResponse.ok || !grillsResponse.ok || !furnitureResponse.ok) {
          throw new Error("Failed to fetch products")
        }

        const toolsData = await toolsResponse.json()
        const grillsData = await grillsResponse.json()
        const furnitureData = await furnitureResponse.json()

        // Add original price (higher than actual price) for discount display
        const processProducts = (products: any[]) => {
          return products.map((product) => ({
            ...product,
            product_id: product.product_id,
            name_bg: product.name_bg || product.name || "Product Name",
            price: Number(product.price) || 99.99,
            image: product.image || "/placeholder.svg?height=200&width=200&text=Product",
            pricePerUnit: "бр.",
          }))
        }

        const cards: PromoCard[] = [
          {
            id: 1,
            title: "Up to 35% Off Select Tools",
            discount: "35%",
            products: processProducts(toolsData),
          },
          {
            id: 2,
            title: "Up to 20% Off Select Grills",
            discount: "20%",
            products: processProducts(grillsData),
          },
          {
            id: 3,
            title: "Up to 40% Off Select Patio Furniture",
            discount: "40%",
            products: processProducts(furnitureData),
          },
        ]

        setPromoCards(cards)
      } catch (err) {
        console.error("Error fetching products:", err)
        setError("Failed to load products. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // Add to cart function
  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.product_id,
      name: product.name_bg,
      price: product.price,
      image: product.image,
      quantity: 1,
      pricePerUnit: product.pricePerUnit || "",
    })

    // Show feedback
    setAddedToCart(product.product_id)
    setTimeout(() => {
      setAddedToCart(null)
    }, 2000)
  }

  if (loading) {
    return (
      <section className="py-12 sm:py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl overflow-hidden shadow-lg border border-gray-100 p-6 h-96 animate-pulse"
              >
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-6"></div>
                <div className="grid grid-cols-2 gap-5">
                  {[1, 2, 3, 4].slice(0, i === 2 ? 2 : 4).map((j) => (
                    <div key={j} className="h-40 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-12 sm:py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <p className="text-red-600">{error}</p>
          <button
            className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12 sm:py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {promoCards.map((card) => (
            <div
              key={card.id}
              className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
            >
              <div className="relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-red-600"></div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-800 relative">
                      <span className="relative">
                        {card.title}
                        <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-red-500 opacity-70"></span>
                      </span>
                    </h3>
                    <Link
                      href="/catalog"
                      className="text-red-600 text-sm font-medium hover:underline whitespace-nowrap flex items-center group"
                    >
                      View All
                      <svg
                        className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M5 12H19M19 12L12 5M19 12L12 19"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </div>

                  <div className={`grid ${card.id === 2 ? "grid-cols-1" : "grid-cols-2"} gap-5`}>
                    {card.products.map((product) => (
                      <Link
                        href={`/product/${product.product_id}`}
                        key={product.product_id}
                        className="group relative block"
                      >
                        <div className="relative h-36 sm:h-44 mb-3 rounded-lg overflow-hidden border border-gray-100 bg-white p-2 transition-all duration-300 group-hover:border-red-100 group-hover:shadow-md">
                          <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-red-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <Image
                            src={product.image || "/placeholder.svg?height=200&width=200&text=Product"}
                            alt={product.name_bg}
                            fill
                            className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            Промо
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-baseline space-x-2">
                            <span className="text-lg font-bold text-gray-900">
                              {Number(product.price).toFixed(2)} лв.
                            </span>
                          </div>
                          <p className="text-xs text-gray-700 line-clamp-2 group-hover:text-gray-900 transition-colors">
                            {product.name_bg}
                          </p>
                          <button
                            className={`w-full ${addedToCart === product.product_id ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"} text-white rounded-full py-1.5 text-xs font-medium transition-colors flex items-center justify-center shadow-sm hover:shadow`}
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              handleAddToCart(product)
                            }}
                          >
                            {addedToCart === product.product_id ? (
                              <>
                                <Check size={14} className="mr-1" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus size={14} className="mr-1" />
                                <span>Add to cart</span>
                              </>
                            )}
                          </button>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
