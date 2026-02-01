"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

export function BannerSlider() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [progress, setProgress] = useState(0)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)

  const BANNER_WIDTH_MOBILE = 360
  const BANNER_WIDTH_DESKTOP = 600
  const BANNER_HEIGHT = 480
  const AUTO_ADVANCE_TIME = 5000

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await fetch("/api/banners")
        const result = await response.json()
        if (result.success && result.data.length > 0) {
          setBanners(result.data)
        } else {
          setBanners([])
        }
      } catch (error) {
        console.error("[v0] Error fetching banners:", error)
        setBanners([])
      } finally {
        setLoading(false)
      }
    }

    fetchBanners()
  }, [])

  useEffect(() => {
    if (banners.length === 0) return

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextSlide()
          return 0
        }
        return prev + 2
      })
    }, 100)

    return () => clearInterval(interval)
  }, [currentSlide, banners.length])

  const infiniteBanners = banners.length > 0 ? [banners[banners.length - 1], ...banners, banners[0]] : []

  useEffect(() => {
    if (scrollContainerRef.current && infiniteBanners.length > 0) {
      const container = scrollContainerRef.current
      const isMobile = window.innerWidth < 768
      const bannerWidth = isMobile ? BANNER_WIDTH_MOBILE : BANNER_WIDTH_DESKTOP
      const gap = 24
      const containerWidth = container.offsetWidth

      const scrollPosition = (currentSlide + 1) * (bannerWidth + gap) - containerWidth / 2 + bannerWidth / 2

      container.scrollTo({
        left: scrollPosition,
        behavior: "smooth",
      })
    }
  }, [currentSlide, infiniteBanners.length])

  const nextSlide = () => {
    setIsTransitioning(true)
    setProgress(0)
    setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1))
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const prevSlide = () => {
    setIsTransitioning(true)
    setProgress(0)
    setCurrentSlide((prev) => (prev === 0 ? banners.length - 1 : prev - 1))
    setTimeout(() => setIsTransitioning(false), 500)
  }

  if (loading || banners.length === 0) {
    return null
  }

  return (
    <section className="w-full py-6 sm:py-8 mb-6">
      <div className="max-w-screen-2xl mx-auto px-4">
        <div className="relative">
          <div
            ref={scrollContainerRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {infiniteBanners.map((banner, index) => (
              <div
                key={`${banner.id}-${index}`}
                className={`flex-shrink-0 snap-center w-[360px] md:w-[600px] ${
                  index === 0 ? "ml-[calc(50%-180px)] md:ml-[calc(50%-300px)]" : ""
                }`}
              >
                <div className="relative rounded-2xl overflow-hidden shadow-lg">
                  <a href={banner.link} className="block">
                    <Image
                      src={banner.image_url || "/placeholder.svg"}
                      alt={banner.title}
                      width={1920}
                      height={1080}
                      className="w-full h-full object-cover"
                      style={{
                        height: `${BANNER_HEIGHT}px`,
                      }}
                      priority={index === 1}
                    />
                  </a>
                </div>
              </div>
            ))}
            <div className="flex-shrink-0 w-[calc(50%-180px)] md:w-[calc(50%-300px)]" />
          </div>

          <div className="absolute -bottom-8 md:-bottom-12 left-1/2 -translate-x-1/2 z-20 flex gap-4">
            <button
              className="w-10 h-10 md:w-16 md:h-16 bg-white hover:bg-gray-50 rounded-full shadow-lg transition-all flex items-center justify-center group"
              onClick={prevSlide}
              aria-label="Previous slide"
              disabled={isTransitioning}
            >
              <ChevronLeft className="w-5 h-5 md:w-8 md:h-8 text-[#17a34a]" strokeWidth={3} />
            </button>

            <button
              className="relative w-10 h-10 md:w-16 md:h-16 bg-white hover:bg-gray-50 rounded-full shadow-lg transition-all flex items-center justify-center group"
              onClick={nextSlide}
              aria-label="Next slide"
              disabled={isTransitioning}
            >
              <svg
                className="absolute inset-0 w-full h-full -rotate-90"
                viewBox="0 0 64 64"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="30"
                  fill="none"
                  stroke="#17a34a"
                  strokeWidth="4"
                  strokeDasharray={`${(progress / 100) * 188.4} 188.4`}
                  strokeLinecap="round"
                  className="transition-all duration-100 ease-linear"
                />
              </svg>
              <ChevronRight className="w-5 h-5 md:w-8 md:h-8 text-[#17a34a] relative z-10" strokeWidth={3} />
            </button>
          </div>
        </div>

        <style jsx global>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      </div>
    </section>
  )
}
