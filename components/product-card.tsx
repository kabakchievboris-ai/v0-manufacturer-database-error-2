"use client"

import type React from "react"

import Image from "next/image"
import { Heart, ThumbsUp, Star } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useCart } from "@/context/cart-context"

interface ProductCardProps {
  product: any
}

export function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isAdded, setIsAdded] = useState(false)
  const { addItem } = useCart()

  // Ensure prices are numbers
  const productPrice = typeof product.price === "number" ? product.price : Number.parseFloat(product.price || "0")
  const productSpecialPrice =
    typeof product.price_special === "number" ? product.price_special : Number.parseFloat(product.price_special || "0")

  // Изчисляване на отстъпка, ако има специална цена
  const hasDiscount = productSpecialPrice > 0 && productSpecialPrice < productPrice
  const discount = hasDiscount ? Math.round(((productPrice - productSpecialPrice) / productPrice) * 100) : 0

  // Използваме цената или специалната цена, ако има такава
  const currentPrice = hasDiscount ? productSpecialPrice : productPrice

  // Форматиране на цената с разделител за хиляди и 2 знака след десетичната запетая
  const formatPrice = (price: any) => {
    // Make sure price is a number
    const numPrice = typeof price === "number" ? price : Number.parseFloat(price || "0")

    // Handle NaN case
    if (isNaN(numPrice)) {
      return "0,00"
    }

    try {
      // Закръгляме до 2 знака след десетичната запетая
      const priceFixed = numPrice.toFixed(2)

      // Разделяме цялата и дробната част
      const [wholePart, decimalPart] = priceFixed.split(".")

      // Форматираме цялата част с разделители за хиляди
      const formattedWholePart = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, " ")

      // Връщаме форматираната цена с десетична запетая (вместо точка)
      return `${formattedWholePart},${decimalPart}`
    } catch (error) {
      console.error("Error formatting price:", error)
      return "0,00"
    }
  }

  // Извличане на информация за продукта
  const productName = product.name_bg || product.name || ""
  const productBrand = product.manufacturer || "Марка"
  const productImage = product.image || `/placeholder.svg?height=300&width=300&text=${encodeURIComponent(productName)}`
  const productRating = product.rating || 0
  const reviewCount = product.review_count || 0
  const productSku = product.sku || "N/A"
  const productSlug = product.model || product.product_id

  // Handle adding to cart
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    addItem({
      id: product.product_id,
      name: productName,
      price: currentPrice,
      image: productImage,
      quantity: 1,
      pricePerUnit: "",
    })

    // Show feedback
    setIsAdded(true)
    setTimeout(() => {
      setIsAdded(false)
    }, 2000)
  }

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    // e.stopPropagation() // Removed stopPropagation as per update

    // Функционалност за добавяне в любими
    console.log("Adding to wishlist:", productName)
  }

  return (
    <Link
      href={`/product/${productSlug}`}
      className="relative flex flex-col h-full rounded-2xl overflow-hidden bg-white shadow-md hover:shadow-lg transition-shadow block max-w-[280px] mx-auto"
    >
      {/* Продуктова снимка с бутон за любими */}
      <div className="relative">
        <div className="h-[180px] overflow-hidden bg-white">
          <Image
            src={productImage || "/placeholder.svg"}
            alt={productName}
            width={300}
            height={180}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Бутон за любими */}
        <button
          className="absolute top-2 right-2 z-10 bg-white/80 backdrop-blur-sm rounded-full p-1.5 shadow-sm hover:bg-white transition-colors"
          onClick={toggleWishlist}
        >
          <Heart size={20} className="text-gray-400" />
        </button>

        {/* Етикет за отстъпка */}
        {discount > 0 && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
            -{discount}%
          </div>
        )}
      </div>

      <div className="p-2.5 flex flex-col flex-grow">
        {/* Етикети */}
        <div className="flex flex-wrap gap-1 mb-2">
          {discount > 20 && (
            <div className="bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full flex items-center">
              <ThumbsUp size={12} className="mr-1" />
              <span>ДОБРА ЦЕНА</span>
            </div>
          )}

          {productSku && (
            <div className="bg-gray-800 text-white text-xs px-2 py-0.5 rounded-full">SKU: {productSku}</div>
          )}

          {discount > 30 && <div className="bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full">ИЗГОДНО</div>}
        </div>

        {/* Цена */}
        <div className="flex items-baseline flex-wrap mb-1">
          <span className="text-xl font-bold text-red-500 whitespace-nowrap">{formatPrice(currentPrice)} лв.</span>
          {hasDiscount && (
            <span className="text-xs text-gray-500 line-through ml-2 whitespace-nowrap">
              {formatPrice(productPrice)} лв.
            </span>
          )}
        </div>

        {/* Марка и име на продукта */}
        <div className="block mb-1">
          <div className="flex flex-col text-sm">
            <span className="font-medium">{productBrand}</span>
            <span className="text-gray-700 mt-1">{productName}</span>
          </div>
        </div>

        {/* Рейтинг */}
        <div className="flex items-center mb-3">
          {productRating > 0 ? (
            <>
              <Star size={14} className="text-yellow-400 fill-yellow-400 mr-1" />
              <span className="text-sm font-medium">
                {typeof productRating === "number" ? productRating.toFixed(1) : ""}
              </span>
              {reviewCount > 0 && <span className="text-xs text-gray-500 ml-1">• {reviewCount} оценки</span>}
            </>
          ) : reviewCount > 0 ? (
            <>
              <Star size={14} className="text-gray-300 mr-1" />
              <span className="text-xs text-gray-500">{reviewCount} оценки</span>
            </>
          ) : null}
        </div>

        {/* Бутон за добавяне в количката - красив дизайн */}
        <div className="mt-auto">
          <button
            className={`group relative w-full h-11 overflow-hidden rounded-xl ${
              isAdded
                ? "bg-green-700 text-white"
                : "bg-gradient-to-br from-green-500 via-green-600 to-green-700 text-white"
            } font-medium text-sm flex items-center transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] active:shadow-sm`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={handleAddToCart}
          >
            {/* Фон ефект при hover */}
            {!isAdded && (
              <span className="absolute inset-0 w-full h-full bg-gradient-to-br from-green-400 via-green-500 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            )}

            {/* Съдържание на бутона с центрирано съдържание */}
            <div className="relative flex items-center w-full justify-center">
              {isAdded ? (
                <>
                  <span className="animate-bounce">✓</span>
                  <span className="ml-2">Добавено!</span>
                </>
              ) : (
                <span className={`transition-transform duration-300 ${isHovered ? "translate-x-0.5" : ""}`}>
                  Добави в количката
                </span>
              )}
            </div>

            {/* Блясък ефект */}
            {!isAdded && (
              <span className="absolute top-0 -inset-full h-full w-1/3 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-40 group-hover:animate-shine"></span>
            )}
          </button>
        </div>
      </div>
    </Link>
  )
}
