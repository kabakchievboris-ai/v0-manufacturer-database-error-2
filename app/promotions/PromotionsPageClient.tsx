"use client"

import { useEffect, useState, useCallback } from "react"
import { Clock, Fish, Anchor, Zap } from "lucide-react"
import { PromotionsFilters } from "./promotions-filters"
import { ProductCard } from "@/components/product-card"
import type { Product } from "@/types"

interface PromotionsPageClientProps {
  initialProducts?: Product[]
}

export default function PromotionsPageClient({ initialProducts = [] }: PromotionsPageClientProps) {
  const [scrollY, setScrollY] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(initialProducts)
  const [isLoading, setIsLoading] = useState(initialProducts.length === 0)

  // Calculate current date for the countdown
  const currentDate = new Date()
  const endDate = new Date(currentDate)
  endDate.setDate(endDate.getDate() + 3) // 3 days from now

  const formattedEndDate = endDate.toLocaleDateString("bg-BG", {
    day: "numeric",
    month: "long",
  })

  // Fetch promotional products if not provided
  useEffect(() => {
    if (initialProducts.length === 0) {
      setIsLoading(true)
      fetch("/api/promotions")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.products) {
            setProducts(data.products)
            setFilteredProducts(data.products)
          }
        })
        .catch((err) => console.error("Error fetching promotional products:", err))
        .finally(() => setIsLoading(false))
    }
  }, [initialProducts])

  useEffect(() => {
    // Set initial visibility after a short delay for entrance animation
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, 300)

    // Handle scroll for parallax effects
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    window.addEventListener("scroll", handleScroll)

    return () => {
      window.removeEventListener("scroll", handleScroll)
      clearTimeout(timer)
    }
  }, [])

  // Handle filter changes - memoize to prevent unnecessary re-renders
  const handleFilterChange = useCallback((filtered: Product[]) => {
    setFilteredProducts(filtered)
  }, [])

  // Calculate parallax positions based on scroll
  const parallaxOffset1 = scrollY * 0.1
  const parallaxOffset2 = scrollY * 0.05
  const parallaxOffset3 = scrollY * -0.03

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50 overflow-hidden">
      {/* Background decorative elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Top right decorative circle */}
        <div
          className="absolute -top-20 -right-20 w-96 h-96 bg-blue-500 rounded-full opacity-5 transform rotate-45"
          style={{ transform: `translate(${parallaxOffset2}px, ${-parallaxOffset1}px) rotate(45deg)` }}
        ></div>

        {/* Bottom left decorative circle */}
        <div
          className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-600 rounded-full opacity-5"
          style={{ transform: `translate(${-parallaxOffset3}px, ${parallaxOffset2}px)` }}
        ></div>

        {/* Middle decorative elements */}
        <div
          className="absolute top-1/3 right-1/4 w-64 h-64 bg-yellow-400 rounded-full opacity-5"
          style={{ transform: `translate(${parallaxOffset3 * 2}px, ${parallaxOffset1}px)` }}
        ></div>

        {/* Decorative dots pattern */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="h-full w-full"
            style={{
              backgroundImage: "radial-gradient(circle, #3b82f6 1px, transparent 1px)",
              backgroundSize: "30px 30px",
              transform: `translateY(${parallaxOffset1 * 0.5}px)`,
            }}
          ></div>
        </div>

        {/* Wave pattern at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-32 opacity-10">
          <svg viewBox="0 0 1440 320" className="w-full h-full" preserveAspectRatio="none">
            <path
              fill="#3b82f6"
              fillOpacity="1"
              d="M0,192L48,176C96,160,192,128,288,122.7C384,117,480,139,576,165.3C672,192,768,224,864,213.3C960,203,1056,149,1152,117.3C1248,85,1344,75,1392,69.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
              style={{ transform: `translateY(${parallaxOffset2 * 0.8}px)` }}
            ></path>
          </svg>
        </div>
      </div>

      <div className="container mx-auto px-0 sm:px-4 py-12 relative z-10 max-w-full sm:max-w-[1400px]">
        {/* Main promotional section */}
        <div
          className={`mb-8 relative overflow-hidden transition-all duration-1000 transform ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          } mx-4 sm:mx-0`}
        >
          <div className="relative bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl shadow-xl overflow-hidden">
            {/* Decorative elements inside promo box */}
            <div className="absolute top-0 right-0 w-full h-full overflow-hidden opacity-10">
              <svg
                viewBox="0 0 200 200"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute -right-24 -top-24 w-96 h-96 text-white"
              >
                <path
                  fill="currentColor"
                  d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-1.5C87,13.3,81.4,26.6,73.7,38.6C66.1,50.6,56.4,61.3,44.1,70.4C31.8,79.4,15.9,86.8,0.4,86.2C-15.1,85.5,-30.1,76.8,-43.9,67.7C-57.8,58.5,-70.5,48.9,-79.9,36C-89.3,23,-95.5,6.7,-93.1,-8.4C-90.8,-23.4,-79.9,-37.2,-67.8,-47.9C-55.7,-58.6,-42.3,-66.2,-28.9,-73.5C-15.5,-80.7,-2.1,-87.6,10.9,-85.8C23.8,-84,37.7,-73.5,44.7,-76.4Z"
                  transform="translate(100 100)"
                />
              </svg>
            </div>

            <div className="absolute bottom-0 left-0 w-full h-32 opacity-20">
              <svg viewBox="0 0 1440 320" className="w-full h-full" preserveAspectRatio="none">
                <path
                  fill="#ffffff"
                  fillOpacity="1"
                  d="M0,96L60,112C120,128,240,160,360,186.7C480,213,600,235,720,224C840,213,960,171,1080,149.3C1200,128,1320,128,1380,128L1440,128L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
                ></path>
              </svg>
            </div>

            {/* Rotating discount badge */}
            <div className="hidden md:block absolute -right-12 top-10 w-40 h-40 bg-yellow-400 rounded-full shadow-lg transform rotate-12 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full animate-[spin_20s_linear_infinite]">
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-blue-900 font-bold">
                  ОТСТЪПКА
                </div>
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-blue-900 font-bold">
                  ПРОМОЦИЯ
                </div>
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-900 font-bold">ОФЕРТА</div>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-blue-900 font-bold">СЕЗОН</div>
              </div>
              <div className="text-3xl font-extrabold text-blue-900 bg-white rounded-full w-24 h-24 flex items-center justify-center shadow-inner">
                -50%
              </div>
            </div>

            {/* Content */}
            <div className="p-8 md:p-12 text-white relative z-10">
              <div className="inline-block bg-yellow-500 text-blue-900 py-1 px-4 rounded-full text-sm font-bold mb-6 animate-pulse">
                ЕКСКЛУЗИВНО ПРЕДЛОЖЕНИЕ
              </div>

              <h2 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight max-w-3xl">
                Супер оферти на <span className="text-yellow-400">риболовно оборудване</span> този сезон
              </h2>

              <p className="text-blue-100 text-lg md:text-xl mb-8 max-w-2xl">
                Открийте нашата селекция от топ риболовно оборудване на невероятни цени. Не пропускайте шанса да
                обновите своята екипировка с отстъпки до 50%!
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <div className="bg-white bg-opacity-10 backdrop-blur-sm p-5 rounded-xl border border-white border-opacity-20 hover:transform hover:scale-105 transition-transform">
                  <div className="flex items-start">
                    <Clock className="text-yellow-400 mr-4 flex-shrink-0" size={28} />
                    <div>
                      <div className="text-blue-100 font-medium">Офертата изтича на</div>
                      <div className="text-white font-bold text-lg">{formattedEndDate}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white bg-opacity-10 backdrop-blur-sm p-5 rounded-xl border border-white border-opacity-20 hover:transform hover:scale-105 transition-transform">
                  <div className="flex items-start">
                    <Fish className="text-yellow-400 mr-4 flex-shrink-0" size={28} />
                    <div>
                      <div className="text-blue-100 font-medium">Риболовни аксесоари</div>
                      <div className="text-white font-bold text-lg">Над 500 продукта</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white bg-opacity-10 backdrop-blur-sm p-5 rounded-xl border border-white border-opacity-20 hover:transform hover:scale-105 transition-transform">
                  <div className="flex items-start">
                    <Anchor className="text-yellow-400 mr-4 flex-shrink-0" size={28} />
                    <div>
                      <div className="text-blue-100 font-medium">Най-търсени продукти</div>
                      <div className="text-white font-bold text-lg">Топ качество</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters section */}
        <div className="mx-4 sm:mx-0">
          <PromotionsFilters products={products} onFilterChange={handleFilterChange} />
        </div>

        {/* Products section with animated entrance */}
        <div
          className={`relative transition-all duration-1000 delay-300 transform ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          {/* Decorative elements for products section */}
          <div className="absolute -top-10 -left-10 w-20 h-20 bg-blue-200 rounded-full opacity-30"></div>
          <div className="absolute top-40 -right-10 w-16 h-16 bg-yellow-200 rounded-full opacity-30"></div>

          <div
            id="featured-promotions"
            className="relative z-10 bg-white bg-opacity-80 backdrop-blur-sm rounded-2xl p-0 sm:p-6 shadow-lg border border-blue-100 max-w-full sm:max-w-[1400px] mx-auto w-full"
          >
            {/* Custom engaging header for promotions */}
            <div className="px-4 py-6 sm:px-6 sm:py-8">
              <div className="flex flex-col items-start">
                <div className="flex items-center mb-2">
                  <Zap className="text-yellow-400 mr-2" size={24} />
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Горещи Оферти и Невероятни Намаления</h2>
                </div>
                <div className="w-20 h-1 bg-purple-600 rounded mb-4"></div>
                <p className="text-gray-600 max-w-2xl">
                  Открийте нашата колекция от топ продукти на специални цени. Побързайте, количествата са ограничени!
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <div className="w-12 h-12 border-4 border-t-blue-600 border-blue-200 rounded-full animate-spin"></div>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.product_id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">Няма намерени продукти, отговарящи на избраните филтри.</p>
                <button
                  onClick={() => setFilteredProducts(products)}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Изчисти филтрите
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
