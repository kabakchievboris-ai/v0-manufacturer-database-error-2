"use client"

import React from "react"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ShoppingCart,
  Heart,
  Trash2,
  Plus,
  Minus,
  Star,
  Share2,
  Printer,
  X,
  ChevronDown,
  ChevronUp,
  Scale,
} from "lucide-react"
import { useCompare } from "@/context/compare-context"
import { useCart } from "@/context/cart-context"
import { toast } from "sonner"

export default function ComparePage() {
  const router = useRouter()
  const { compareProducts, removeCompareProduct, clearSelectedProducts } = useCompare()
  const { addToCart } = useCart()
  const [quantities, setQuantities] = useState<Record<number, number>>({})
  const [wishlist, setWishlist] = useState<number[]>([])
  const [expandedSpecs, setExpandedSpecs] = useState<boolean>(true)
  const [highlightDifferences, setHighlightDifferences] = useState<boolean>(false)
  const [showOnlyDifferences, setShowOnlyDifferences] = useState<boolean>(false)

  // Specs to compare
  const specsToCompare = [
    { label: "Марка", key: "brand" },
    { label: "Тегло", key: "weight" },
    { label: "Тип", key: "type" },
    { label: "Материал", key: "material" },
    { label: "Произход", key: "origin" },
    { label: "Съхранение", key: "storage" },
    { label: "Размер/Дължина", key: "size" },
    { label: "Издръжливост", key: "durability" },
  ]

  // Initialize quantities and load wishlist
  useEffect(() => {
    const initialQuantities: Record<number, number> = {}
    compareProducts.forEach((product) => {
      initialQuantities[product.id] = 1
    })
    setQuantities(initialQuantities)

    // Load wishlist from localStorage
    try {
      const savedWishlist = localStorage.getItem("wishlist")
      if (savedWishlist) {
        setWishlist(JSON.parse(savedWishlist))
      }
    } catch (error) {
      console.error("Error loading wishlist:", error)
    }
  }, [compareProducts])

  // Function to update quantity
  const updateQuantity = (productId: number, delta: number) => {
    setQuantities((prev) => {
      const newQuantity = Math.max(1, (prev[productId] || 1) + delta)
      return { ...prev, [productId]: newQuantity }
    })
  }

  // Function to add product to cart
  const handleAddToCart = (product: any) => {
    const quantity = quantities[product.id] || 1
    addToCart(product, quantity)
    toast.success(`${product.name} добавен в кошницата`)
  }

  // Function to toggle wishlist
  const toggleWishlist = (productId: number) => {
    const isInWishlist = wishlist.includes(productId)
    const newWishlist = isInWishlist ? wishlist.filter((id) => id !== productId) : [...wishlist, productId]

    setWishlist(newWishlist)
    localStorage.setItem("wishlist", JSON.stringify(newWishlist))

    toast.success(isInWishlist ? "Продуктът е премахнат от любими" : "Продуктът е добавен в любими")
  }

  // Function to print comparison
  const handlePrint = () => {
    window.print()
  }

  // Function to share comparison
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Сравнение на продукти",
        text: "Вижте моето сравнение на продукти",
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success("Линкът е копиран в клипборда")
    }
  }

  // Function to check if spec values are different
  const areSpecsDifferent = (specKey: string) => {
    if (compareProducts.length <= 1) return false

    const values = compareProducts.map((product) => {
      if (product.specs && product.specs[specKey]) {
        return product.specs[specKey]
      }
      // Fallback to product properties if specs doesn't have the key
      return product[specKey as keyof typeof product] || null
    })

    const uniqueValues = new Set(values.filter(Boolean))
    return uniqueValues.size > 1
  }

  // Function to determine if a spec row should be shown
  const shouldShowSpecRow = (specKey: string) => {
    if (!showOnlyDifferences) return true
    return areSpecsDifferent(specKey)
  }

  // Function to get spec value with fallbacks
  const getSpecValue = (product: any, specKey: string) => {
    // First try to get from specs object
    if (product.specs && product.specs[specKey]) {
      return product.specs[specKey]
    }

    // Then try to get directly from product
    if (product[specKey]) {
      return product[specKey]
    }

    // Provide default values for common specs
    if (specKey === "brand" && product.manufacturer) {
      return product.manufacturer
    }

    // Fallback to category-specific defaults
    if (product.category === "fishing" && specKey === "type") {
      return "Примамка"
    }

    if (product.category === "fishing" && specKey === "material") {
      return "Пластмаса"
    }

    // Return no data if nothing found
    return "Няма данни"
  }

  // Function to clear all products
  const handleClearAll = () => {
    if (typeof clearSelectedProducts === "function") {
      clearSelectedProducts()
    } else {
      // Fallback if clearSelectedProducts is not available
      compareProducts.forEach((product) => {
        removeCompareProduct(product.id)
      })
    }
    router.push("/")
  }

  // Render empty state
  if (compareProducts.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-10">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl shadow-md p-8 text-center max-w-2xl mx-auto">
            <div className="mb-6">
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
                  <Scale size={48} className="text-gray-400" />
                </div>
              </div>
            </div>
            <h1 className="text-2xl font-bold mb-4">Няма продукти за сравнение</h1>
            <p className="text-gray-600 mb-8">
              Добавете продукти към сравнението, за да видите техните характеристики една до друга.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center bg-[#0ea5e9] hover:bg-sky-700 text-white font-medium py-3 px-6 rounded-full transition-colors"
            >
              <ArrowLeft size={18} className="mr-2" />
              Към началната страница
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-800 to-sky-600 border-b sticky top-0 z-30 shadow-md print:hidden">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="mr-3 p-2 rounded-full hover:bg-sky-500/20 text-white transition-colors"
                aria-label="Назад"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                Сравнение на продукти ({compareProducts.length})
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button onClick={handleClearAll} className="text-sm text-white hover:text-sky-200 flex items-center">
                <Trash2 size={16} className="mr-1" />
                Изчисти всички
              </button>

              <div className="h-5 border-l border-sky-500 mx-1"></div>

              <button onClick={handlePrint} className="text-sm text-white hover:text-sky-200 flex items-center">
                <Printer size={16} className="mr-1" />
                Принтирай
              </button>

              <button onClick={handleShare} className="text-sm text-white hover:text-sky-200 flex items-center">
                <Share2 size={16} className="mr-1" />
                Сподели
              </button>

              <div className="h-5 border-l border-sky-500 mx-1"></div>

              <Link
                href="/"
                className="text-sm bg-white text-sky-700 hover:bg-sky-50 px-3 py-1 rounded-full font-medium transition-colors"
              >
                Продължи пазаруването
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Comparison Options */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6 print:hidden">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="highlight-differences"
                checked={highlightDifferences}
                onChange={() => setHighlightDifferences(!highlightDifferences)}
                className="mr-2 h-4 w-4 rounded border-gray-300 text-[#0ea5e9] focus:ring-[#0ea5e9]"
              />
              <label htmlFor="highlight-differences" className="text-sm font-medium text-gray-700">
                Открои различията
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="show-differences"
                checked={showOnlyDifferences}
                onChange={() => setShowOnlyDifferences(!showOnlyDifferences)}
                className="mr-2 h-4 w-4 rounded border-gray-300 text-[#0ea5e9] focus:ring-[#0ea5e9]"
              />
              <label htmlFor="show-differences" className="text-sm font-medium text-gray-700">
                Покажи само различията
              </label>
            </div>

            <button
              onClick={() => setExpandedSpecs(!expandedSpecs)}
              className="text-sm text-sky-600 hover:text-sky-800 flex items-center"
            >
              {expandedSpecs ? (
                <>
                  <ChevronUp size={16} className="mr-1" />
                  Свий спецификациите
                </>
              ) : (
                <>
                  <ChevronDown size={16} className="mr-1" />
                  Разгъни спецификациите
                </>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Comparison Table */}
        <div className="hidden md:block bg-white rounded-xl shadow-md overflow-hidden">
          <div className="grid" style={{ gridTemplateColumns: `200px repeat(${compareProducts.length}, 1fr)` }}>
            {/* Product Headers */}
            <div className="bg-gray-50 p-4 font-medium text-gray-500 border-b border-r">Продукт</div>

            {compareProducts.map((product, index) => (
              <div key={`header-${product.id}`} className="p-4 relative border-b">
                <button
                  onClick={() => removeCompareProduct(product.id)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-white shadow-sm hover:bg-gray-100 transition-colors"
                  aria-label="Премахни от сравнение"
                >
                  <X size={16} className="text-gray-400" />
                </button>

                <div className="flex flex-col items-center pt-6">
                  <div className="relative h-40 w-40 mb-4">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      className="object-contain"
                    />
                  </div>

                  <h3 className="font-medium text-center mb-2 line-clamp-2 h-12">
                    <Link href={`/product/${product.id}`} className="hover:text-[#0ea5e9] transition-colors">
                      {product.name}
                    </Link>
                  </h3>

                  <div className="flex items-center mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={
                          i < Math.floor(product.rating || 0) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                        }
                      />
                    ))}
                    <span className="text-xs text-gray-500 ml-1">{product.rating?.toFixed(1) || "0.0"}</span>
                    <span className="text-xs text-gray-500 ml-1">({product.reviews || 0})</span>
                  </div>

                  <div className="flex items-baseline">
                    <span className="text-xl font-bold text-[#0ea5e9]">
                      {(Number(product.price) || 0).toFixed(2)} лв.
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">
                        {(Number(product.originalPrice) || 0).toFixed(2)} лв.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Actions Row */}
            <div className="bg-gray-50 p-4 font-medium text-gray-500 border-b border-r">Действия</div>

            {compareProducts.map((product) => (
              <div key={`actions-${product.id}`} className="p-4 border-b">
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center border rounded-full w-32">
                    <button
                      onClick={() => updateQuantity(product.id, -1)}
                      className="p-2 text-gray-500 hover:text-gray-700"
                      aria-label="Намали количеството"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="flex-grow text-center">{quantities[product.id] || 1}</span>
                    <button
                      onClick={() => updateQuantity(product.id, 1)}
                      className="p-2 text-gray-500 hover:text-gray-700"
                      aria-label="Увеличи количеството"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full bg-[#0ea5e9] hover:bg-sky-700 text-white rounded-full py-2 flex items-center justify-center transition-colors"
                  >
                    <ShoppingCart size={16} className="mr-1" />
                    <span>Добави в кошницата</span>
                  </button>

                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className={`w-full border rounded-full py-2 flex items-center justify-center transition-colors ${
                      wishlist.includes(product.id)
                        ? "bg-sky-50 border-sky-200 text-[#0ea5e9]"
                        : "border-gray-300 text-gray-700 hover:border-sky-300 hover:bg-sky-50"
                    }`}
                  >
                    <Heart size={16} className={`mr-1 ${wishlist.includes(product.id) ? "fill-[#0ea5e9]" : ""}`} />
                    <span>{wishlist.includes(product.id) ? "Запазено" : "Запази"}</span>
                  </button>
                </div>
              </div>
            ))}

            {/* Description Row */}
            <div className="bg-gray-50 p-4 font-medium text-gray-500 border-b border-r">Описание</div>

            {compareProducts.map((product) => (
              <div key={`desc-${product.id}`} className="p-4 border-b">
                <p className="text-sm text-gray-600 line-clamp-4">
                  {product.description ||
                    (product.category === "fishing"
                      ? "Примамка за улов на трофейни екземпляри щука и сом. Salmo Fatso е воблер, който притежава типичната игра на кранкбейт, независимо, че е lipless модел (без лопатка). Моделът е потъващ и с него ефективно могат да се обловят дори и големи дълбочини."
                      : "Няма описание")}
                </p>
              </div>
            ))}

            {/* Specifications Header */}
            <div
              className="bg-gray-50 p-4 font-medium text-gray-500 border-b border-r flex items-center justify-between cursor-pointer"
              onClick={() => setExpandedSpecs(!expandedSpecs)}
            >
              <span>Спецификации</span>
              {expandedSpecs ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>

            {compareProducts.map((product, index) => (
              <div
                key={`specs-header-${product.id}`}
                className="p-4 border-b bg-gray-50 font-medium"
                onClick={() => setExpandedSpecs(!expandedSpecs)}
              >
                <div className="flex justify-end cursor-pointer">
                  {expandedSpecs ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>
            ))}

            {/* Specifications Rows */}
            {expandedSpecs &&
              specsToCompare.map((spec) => {
                if (!shouldShowSpecRow(spec.key)) return null

                const isDifferent = highlightDifferences && areSpecsDifferent(spec.key)

                return (
                  <React.Fragment key={`spec-row-${spec.key}`}>
                    <div
                      className={`p-4 border-b border-r ${isDifferent ? "bg-sky-50 border-l-4 border-l-sky-400" : "bg-gray-50"}`}
                    >
                      <span className="text-sm font-medium text-gray-700">{spec.label}</span>
                    </div>

                    {compareProducts.map((product) => {
                      const specValue = getSpecValue(product, spec.key)

                      return (
                        <div
                          key={`spec-${spec.key}-${product.id}`}
                          className={`p-4 border-b ${isDifferent ? "bg-sky-50 border-l-4 border-l-sky-400" : ""}`}
                        >
                          <p className="text-sm text-gray-600">{specValue}</p>
                        </div>
                      )
                    })}
                  </React.Fragment>
                )
              })}

            {/* Add Product Row */}
            <div className="bg-gray-50 p-4 font-medium text-gray-500 border-b border-r">Добави продукт</div>

            <div className="p-4 border-b" style={{ gridColumn: `2 / span ${compareProducts.length}` }}>
              <Link
                href="/catalog"
                className="h-full border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center hover:border-[#0ea5e9] hover:bg-sky-50 transition-colors"
              >
                <Plus size={24} className="text-sky-400 mb-2" />
                <span className="text-gray-500 text-center">Добави още един продукт за сравнение</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Comparison Cards */}
        <div className="md:hidden space-y-6">
          {compareProducts.map((product) => (
            <div key={`mobile-${product.id}`} className="bg-white rounded-xl shadow-md overflow-hidden">
              {/* Product Header */}
              <div className="p-4 relative border-b">
                <button
                  onClick={() => removeCompareProduct(product.id)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white shadow-sm hover:bg-gray-100 transition-colors"
                  aria-label="Премахни от сравнение"
                >
                  <X size={16} className="text-gray-400" />
                </button>

                <div className="flex flex-col items-center pt-2">
                  <div className="relative h-40 w-40 mb-4">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      className="object-contain"
                    />
                  </div>

                  <h3 className="font-medium text-center mb-2">
                    <Link href={`/product/${product.id}`} className="hover:text-[#0ea5e9] transition-colors">
                      {product.name}
                    </Link>
                  </h3>

                  <div className="flex items-center mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={
                          i < Math.floor(product.rating || 0) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                        }
                      />
                    ))}
                    <span className="text-xs text-gray-500 ml-1">{product.rating?.toFixed(1) || "0.0"}</span>
                    <span className="text-xs text-gray-500 ml-1">({product.reviews || 0})</span>
                  </div>

                  <div className="flex items-baseline">
                    <span className="text-xl font-bold text-[#0ea5e9]">
                      {(Number(product.price) || 0).toFixed(2)} лв.
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">
                        {(Number(product.originalPrice) || 0).toFixed(2)} лв.
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="p-4 border-b">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-center border rounded-full w-32 mx-auto">
                    <button
                      onClick={() => updateQuantity(product.id, -1)}
                      className="p-2 text-gray-500 hover:text-gray-700"
                      aria-label="Намали количеството"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="flex-grow text-center">{quantities[product.id] || 1}</span>
                    <button
                      onClick={() => updateQuantity(product.id, 1)}
                      className="p-2 text-gray-500 hover:text-gray-700"
                      aria-label="Увеличи количеството"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="bg-[#0ea5e9] hover:bg-sky-700 text-white rounded-full py-2 flex items-center justify-center transition-colors"
                    >
                      <ShoppingCart size={16} className="mr-1" />
                      <span>Добави</span>
                    </button>

                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className={`border rounded-full py-2 flex items-center justify-center transition-colors ${
                        wishlist.includes(product.id)
                          ? "bg-sky-50 border-sky-200 text-[#0ea5e9]"
                          : "border-gray-300 text-gray-700 hover:border-sky-300 hover:bg-sky-50"
                      }`}
                    >
                      <Heart size={16} className={`mr-1 ${wishlist.includes(product.id) ? "fill-[#0ea5e9]" : ""}`} />
                      <span>{wishlist.includes(product.id) ? "Запазено" : "Запази"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="p-4 border-b">
                <h4 className="font-medium text-gray-900 mb-2">Описание</h4>
                <p className="text-sm text-gray-600">
                  {product.description ||
                    (product.category === "fishing"
                      ? "Примамка за улов на трофейни екземпляри щука и сом. Salmo Fatso е воблер, който притежава типичната игра на кранкбейт, независимо, че е lipless модел (без лопатка). Моделът е потъващ и с него ефективно могат да се обловят дори и големи дълбочини."
                      : "Няма описание")}
                </p>
              </div>

              {/* Specifications */}
              <div className="p-4">
                <div
                  className="flex items-center justify-between mb-3 cursor-pointer"
                  onClick={() => setExpandedSpecs(!expandedSpecs)}
                >
                  <h4 className="font-medium text-gray-900">Спецификации</h4>
                  {expandedSpecs ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>

                {expandedSpecs && (
                  <div className="space-y-2">
                    {specsToCompare.map((spec) => {
                      if (!shouldShowSpecRow(spec.key)) return null

                      const isDifferent = highlightDifferences && areSpecsDifferent(spec.key)
                      const specValue = getSpecValue(product, spec.key)

                      return (
                        <div
                          key={`mobile-spec-${spec.key}-${product.id}`}
                          className={`grid grid-cols-2 gap-2 p-2 rounded ${isDifferent ? "bg-sky-50" : ""}`}
                        >
                          <div className="text-sm font-medium text-gray-700">{spec.label}:</div>
                          <div className="text-sm text-gray-600">{specValue}</div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Add Product Button - Mobile */}
          <Link
            href="/catalog"
            className="bg-white rounded-xl shadow-md border-2 border-dashed border-gray-300 p-6 flex flex-col items-center justify-center hover:border-[#0ea5e9] hover:bg-sky-50 transition-colors"
          >
            <Plus size={24} className="text-sky-400 mb-2" />
            <span className="text-gray-500 text-center">Добави още един продукт за сравнение</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
