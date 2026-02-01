"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Plus, ChevronRight, Check } from "lucide-react"
import { useCart } from "@/context/cart-context"

interface Product {
  product_id: number
  name_bg: string
  price: number
  image: string
  pricePerUnit?: string
}

export function MexicanInspiredMeals() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addedToCart, setAddedToCart] = useState<number | null>(null)

  const { addItem } = useCart()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/random-products?limit=6")

        if (!response.ok) {
          throw new Error("Failed to fetch products")
        }

        const data = await response.json()

        // Process the data to ensure we have all required fields
        const processedProducts = data.map((product: any) => ({
          product_id: product.product_id,
          name_bg: product.name_bg || product.name || "Product Name",
          price: Number(product.price) || 99.99,
          image: product.image || "/placeholder.svg?height=200&width=200&text=Product",
          pricePerUnit: "бр.",
        }))

        setProducts(processedProducts)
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
      <section className="py-8 sm:py-12 bg-gray-50">
        <div className="container mx-auto px-2 sm:px-4">
          <div className="flex items-center justify-between mb-6">
            <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            <div className="lg:w-1/3 rounded-lg overflow-hidden">
              <div className="relative h-64 lg:h-full w-full bg-gray-200 animate-pulse"></div>
            </div>

            <div className="lg:w-2/3">
              <div className="relative">
                <div className="flex overflow-x-auto pb-4 hide-scrollbar gap-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="flex-shrink-0 w-[200px] sm:w-[220px]">
                      <div className="relative border rounded-lg p-4 bg-white h-full flex flex-col">
                        <div className="h-40 bg-gray-200 rounded animate-pulse mb-4"></div>
                        <div className="h-6 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2 mb-4 animate-pulse"></div>
                        <div className="h-10 bg-gray-200 rounded animate-pulse mt-auto"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-8 sm:py-12 bg-gray-50">
        <div className="container mx-auto px-2 sm:px-4 text-center">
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
    <section className="py-8 sm:py-12 bg-gray-50">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Fishing Products</h2>
          <Link href="/catalog" className="text-red-600 font-medium hover:underline">
            View all
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Side - Camping Image */}
          <div className="lg:w-1/3 rounded-lg overflow-hidden">
            <div className="relative h-64 lg:h-full w-full">
              <Image
                src="/placeholder.svg?height=600&width=400&text=Fishing+Gear"
                alt="Fishing gear"
                fill
                className="object-cover rounded-lg"
              />
            </div>
          </div>

          {/* Right Side - Products Slider */}
          <div className="lg:w-2/3">
            <div className="relative">
              <div className="flex overflow-x-auto pb-4 hide-scrollbar gap-4">
                {products.map((product) => (
                  <Link
                    href={`/product/${product.product_id}`}
                    key={product.product_id}
                    className="flex-shrink-0 w-[200px] sm:w-[220px]"
                  >
                    <div className="relative border rounded-lg p-4 bg-white h-full flex flex-col">
                      {/* Add to list button */}
                      <button
                        className="absolute top-2 right-2 bg-white rounded-full p-1 border shadow-sm hover:bg-gray-100 transition-colors z-10"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          // Add functionality here
                        }}
                      >
                        <Plus size={20} className="text-gray-600" />
                      </button>

                      {/* Product Image */}
                      <div className="block relative h-40 mb-4">
                        <Image
                          src={product.image || "/placeholder.svg?height=200&width=200&text=Product"}
                          alt={product.name_bg}
                          fill
                          className="object-contain"
                        />
                        <div className="absolute top-0 right-0 bg-yellow-400 text-gray-800 text-xs font-bold px-2 py-1 rounded-bl-lg">
                          Coupon
                        </div>
                      </div>

                      {/* Product Price */}
                      <div className="mb-2">
                        <div className="flex items-baseline">
                          <span className="text-xl font-bold">{Number(product.price).toFixed(2)} лв.</span>
                          <span className="text-xs text-gray-500 ml-2">бр.</span>
                        </div>
                      </div>

                      {/* Product Name */}
                      <h3 className="text-sm font-medium mb-4 line-clamp-2 flex-grow">
                        <span className="hover:text-red-600">{product.name_bg}</span>
                      </h3>

                      {/* Add to Cart Button */}
                      <button
                        className={`w-full ${addedToCart === product.product_id ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"} text-white rounded-full py-2 font-medium transition-colors mt-auto flex items-center justify-center`}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          handleAddToCart(product)
                        }}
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
                  </Link>
                ))}
              </div>

              {/* Navigation Arrow - Only Right Side */}
              <button className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-md border hidden sm:block">
                <ChevronRight size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
