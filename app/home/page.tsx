"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCart } from "@/context/cart-context"
// Import the banner slider component
import { BannerSlider } from "@/components/banner-slider"
// Import the new random products component
import { RandomProducts } from "@/components/random-products"
import { FeatureCards } from "@/components/feature-cards"
import { BrandsSection } from "@/components/brands-section"

export default function HomePage() {
  const router = useRouter()
  const [compareMode, setCompareMode] = useState(false)
  const [selectedProducts, setSelectedProducts] = useState<number[]>([])
  const [addedToCart, setAddedToCart] = useState<number | null>(null)

  // Add cart context
  const { addItem } = useCart()

  // Listen for compare mode changes from the navbar
  useEffect(() => {
    const handleCompareChange = (e: CustomEvent) => {
      setCompareMode(e.detail.compareMode)
      if (!e.detail.compareMode) {
        setSelectedProducts([])
      }
    }

    window.addEventListener("compareChange" as any, handleCompareChange)
    return () => {
      window.removeEventListener("compareChange", handleCompareChange)
    }
  }, [])

  // Toggle product selection for comparison
  const toggleProductSelection = (productId: number) => {
    if (selectedProducts.includes(productId)) {
      setSelectedProducts(selectedProducts.filter((id) => id !== productId))
    } else {
      if (selectedProducts.length < 3) {
        setSelectedProducts([...selectedProducts, productId])
      } else {
        alert("You can compare up to 3 products at a time")
      }
    }
  }

  // Go to compare page
  const goToComparePage = () => {
    if (selectedProducts.length > 0) {
      router.push("/compare")
    } else {
      alert("Please select at least one product to compare")
    }
  }

  // Add to cart function
  const handleAddToCart = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      pricePerUnit: product.pricePerUnit || "",
    })

    // Show feedback
    setAddedToCart(product.id)
    setTimeout(() => {
      setAddedToCart(null)
    }, 2000)
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f3f3f3]">
      {/* Compare Mode Banner - only shown when compare mode is active */}
      {compareMode && (
        <div className="bg-yellow-400 text-red-700 py-3 sticky top-[0px] z-40">
          <div className="container mx-auto px-4 flex items-center justify-between">
            <div className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mr-2"
              >
                <path d="M16 3h5v5"></path>
                <path d="M8 3H3v5"></path>
                <path d="M21 3l-7 7"></path>
                <path d="M3 3l7 7"></path>
                <path d="M16 21h5v-5"></path>
                <path d="M8 21H3v-5"></path>
                <path d="M3 21l7-7"></path>
                <path d="M21 21l-7-7"></path>
              </svg>
              <span className="font-bold">Compare Mode: </span>
              <span className="ml-2">Select up to 3 products to compare ({selectedProducts.length}/3 selected)</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={goToComparePage}
                disabled={selectedProducts.length === 0}
                className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
              >
                Compare Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Added custom class for spacing adjustments */}
      <main className="flex-grow -mt-4 compact-layout">
        {/* Banner Slider Component */}
        <BannerSlider />

        {/* Random Products from Database */}
        <RandomProducts style={{ marginBottom: "-3rem" }} />

        <FeatureCards />

        <BrandsSection />

        <RandomProducts />
      </main>

      {/* Add inline style to adjust spacing between banner and products */}
      <style jsx>{`
        .compact-layout > :nth-child(2) {
          margin-top: -2rem;
        }
      `}</style>
    </div>
  )
}
