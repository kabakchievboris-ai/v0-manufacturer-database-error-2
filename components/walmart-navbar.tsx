"use client"

import React from "react"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { Search, User, X, Home, ShoppingCart, Heart, Percent } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter, usePathname } from "next/navigation"
import { DynamicCategoryNav } from "./dynamic-category-nav"
import { useDebounce } from "use-debounce"
import { useCart } from "@/context/cart-context"
import { useAuth } from "@/components/auth-provider"

type SearchSuggestion = {
  id: number
  name: string
  model: string
  image: string
  price: number
  url: string
}

interface WalmartNavbarProps {
  cartCount?: number
  className?: string
}

export function WalmartNavbar({ cartCount = 0, className = "" }: WalmartNavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery] = useDebounce(searchQuery, 250) // Намалям времето от 300 на 250ms
  const [searchSuggestions, setSearchSuggestions] = useState<SearchSuggestion[]>([])
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [cachedResults, setCachedResults] = useState<Record<string, SearchSuggestion[]>>({})
  const router = useRouter()
  const pathname = usePathname()
  const { totalItems } = useCart()
  const { user, isAuthenticated, signOut } = useAuth()
  const isProductPage = pathname?.startsWith("/product/")
  const [wishlistCount, setWishlistCount] = useState(0)

  const handleSignOut = async () => {
    await signOut()
    router.push("/")
    router.refresh()
  }

  // Effect to get wishlist count from localStorage
  useEffect(() => {
    const getWishlistCount = () => {
      if (typeof window !== "undefined") {
        const wishlistItems = localStorage.getItem("wishlistItems")
        if (wishlistItems) {
          try {
            const items = JSON.parse(wishlistItems)
            return Array.isArray(items) ? items.length : 0
          } catch (e) {
            return 0
          }
        }
      }
      return 0
    }

    setWishlistCount(getWishlistCount())

    // Listen for storage events to update count when wishlist changes
    const handleStorageChange = () => {
      setWishlistCount(getWishlistCount())
    }

    window.addEventListener("storage", handleStorageChange)

    // Custom event for wishlist updates within the same page
    const handleWishlistUpdate = () => {
      setWishlistCount(getWishlistCount())
    }

    window.addEventListener("wishlistUpdated", handleWishlistUpdate)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate)
    }
  }, [])

  const searchRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Global event listener for menu toggle (from mobile nav)
  useEffect(() => {
    const handleMenuToggle = () => {
      setIsMenuOpen((prev) => !prev)
      document.body.style.overflow = !isMenuOpen ? "hidden" : ""
    }

    // Add the event listener
    window.addEventListener("menuToggle", handleMenuToggle)

    // Clean up when component unmounts
    return () => {
      window.removeEventListener("menuToggle", handleMenuToggle)
      document.body.style.overflow = ""
    }
  }, [isMenuOpen])

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("mobileMenuState", { detail: { isOpen: isMenuOpen } }))
  }, [isMenuOpen])

  // Fetch search suggestions when query changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedSearchQuery.length < 2) {
        setSearchSuggestions([])
        setIsLoadingSuggestions(false)
        return
      }

      // Проверка за кеширани резултати
      if (cachedResults[debouncedSearchQuery]) {
        setSearchSuggestions(cachedResults[debouncedSearchQuery])
        setIsLoadingSuggestions(false)
        return
      }

      setIsLoadingSuggestions(true)
      try {
        // Използваме AbortController за отказване на предишни заявки
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 3000) // Таймаут от 3 секунди

        const response = await fetch(`/api/search-suggestions?q=${encodeURIComponent(debouncedSearchQuery)}`, {
          signal: controller.signal,
        })
        clearTimeout(timeoutId)

        if (!response.ok) throw new Error("Network response was not ok")

        const data = await response.json()
        const suggestions = data.suggestions || []

        // Кеширане на резултатите
        setCachedResults((prev) => ({
          ...prev,
          [debouncedSearchQuery]: suggestions,
        }))

        setSearchSuggestions(suggestions)
      } catch (error) {
        // Игнориране на грешката, ако е от abort
        if (error instanceof DOMException && error.name === "AbortError") {
          console.log("Fetch aborted")
        } else {
          console.error("Error fetching search suggestions:", error)
          setSearchSuggestions([])
        }
      } finally {
        setIsLoadingSuggestions(false)
      }
    }

    fetchSuggestions()
  }, [debouncedSearchQuery, cachedResults])

  // Close suggestions dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
    document.body.style.overflow = !isMenuOpen ? "hidden" : ""
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setShowSuggestions(false)
    if (searchQuery.trim()) {
      router.push(`/search-results?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchQuery(value)

    // Само показваме предложенията ако имаме минимум 2 символа
    if (value.length >= 2) {
      setShowSuggestions(true)
      // Ако имаме кеширани резултати, показваме ги веднага
      if (cachedResults[value]) {
        setSearchSuggestions(cachedResults[value])
      } else {
        setIsLoadingSuggestions(true)
      }
    } else {
      setShowSuggestions(false)
    }
  }

  const handleSearchInputFocus = () => {
    setSearchFocused(true)
    if (searchQuery.length >= 2) {
      setShowSuggestions(true)
    }
  }

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setShowSuggestions(false)
    router.push(suggestion.url)
  }

  // Format price with Bulgarian currency
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("bg-BG", {
      style: "currency",
      currency: "BGN",
      currencyDisplay: "symbol",
    }).format(price)
  }

  const menuItems = [
    { icon: <Home size={20} />, label: "Начало", href: "/" },
    { icon: <ShoppingCart size={20} />, label: "Количка", href: "/cart" },
    { icon: <Heart size={20} />, label: "Любими", href: "/wishlist" },
    { icon: <Percent size={20} />, label: "Промоции", href: "/promotions" },
  ]

  // Използваме memo за оптимизация на рендерирането на предложенията
  const MemoizedSearchSuggestion = React.memo(
    ({ suggestion, onSelect }: { suggestion: SearchSuggestion; onSelect: () => void }) => (
      <div
        className="flex items-center p-2 hover:bg-gray-100 cursor-pointer rounded-lg transition-colors"
        onClick={onSelect}
      >
        <div className="relative h-12 w-12 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden mr-3">
          {suggestion.image ? (
            <Image
              src={suggestion.image || "/placeholder.svg"}
              alt={suggestion.name}
              fill
              className="object-contain p-1"
              sizes="48px"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <span className="text-gray-400 text-xs">No img</span>
            </div>
          )}
        </div>
        <div className="flex-grow min-w-0">
          <p className="text-sm font-medium text-gray-800 truncate">{suggestion.name}</p>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Model: {suggestion.model}</span>
            {suggestion.price && (
              <span className="text-sm font-bold text-[#0ea5e9]">{formatPrice(suggestion.price)}</span>
            )}
          </div>
        </div>
      </div>
    ),
    (prevProps, nextProps) => prevProps.suggestion.id === nextProps.suggestion.id,
  )

  return (
    <header
      className={cn(
        "sticky top-0 z-[9000] w-full text-[#1a4ba0] transition-all duration-300 bg-gradient-to-br from-[#5cb85c] via-[#4a9d4a] to-[#3d8b3d]",
        isProductPage ? "md:hidden" : "", // Hide on desktop for product pages, but keep on mobile
        className,
      )}
    >
      {/* Main navbar */}
      <div className="px-4 py-2">
        {/* Desktop and Mobile Header - First Row */}
        <div className="flex items-center justify-start md:mb-0 gap-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 transition-transform hover:scale-105 flex items-center">
            <div className="h-14 w-auto sm:h-16 relative flex-shrink-0">
              <Image
                src="/images/spados-20logo-01-20-282-29-photoroom.png"
                alt="SPADOS Logo"
                width={220}
                height={60}
                className="h-full w-auto object-contain"
                priority
              />
            </div>
          </Link>

          <div className="hidden md:flex w-[400px] lg:w-[500px] xl:w-[600px]">
            <form onSubmit={handleSearch} className="relative w-full">
              <div
                className={cn(
                  "w-full relative transition-all duration-300 rounded-full border-2 border-transparent bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-[2px]",
                  searchFocused ? "ring-2 ring-blue-400 shadow-lg" : "shadow-sm",
                )}
              >
                <div className="bg-white rounded-full">
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search..."
                    className="w-full rounded-full py-2 px-4 pr-10 text-black focus:outline-none text-sm"
                    value={searchQuery}
                    onChange={handleSearchInputChange}
                    onFocus={handleSearchInputFocus}
                    onBlur={() => setSearchFocused(false)}
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1/2 -translate-y-1/2 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 hover:from-blue-400 hover:via-blue-500 hover:to-blue-600 text-white p-1.5 rounded-full transition-colors"
                  >
                    <Search size={16} />
                  </button>
                </div>
              </div>

              {/* Search suggestions dropdown */}
              <AnimatePresence>
                {showSuggestions && (searchSuggestions.length > 0 || isLoadingSuggestions) && (
                  <motion.div
                    ref={suggestionsRef}
                    className="fixed left-0 right-0 mt-1 bg-white rounded-none md:rounded-b-lg shadow-lg overflow-hidden z-50 w-screen md:w-auto md:max-w-full"
                    style={{
                      top: searchRef.current ? searchRef.current.getBoundingClientRect().bottom + 8 : "auto",
                      left:
                        searchRef.current && window.innerWidth >= 768
                          ? searchRef.current.getBoundingClientRect().left
                          : 0,
                      right:
                        searchRef.current && window.innerWidth >= 768
                          ? window.innerWidth - searchRef.current.getBoundingClientRect().right
                          : 0,
                    }}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    {isLoadingSuggestions ? (
                      <div className="flex items-center justify-center p-4">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#1a4ba0] border-t-transparent"></div>
                        <span className="ml-2 text-sm text-gray-600">Searching...</span>
                      </div>
                    ) : (
                      <div className="max-h-[60vh] overflow-y-auto">
                        <div className="container mx-auto px-4 py-2">
                          <h3 className="text-sm font-medium text-gray-500 mb-2">Search Results</h3>
                          <div className="space-y-1">
                            {searchSuggestions.map((suggestion) => (
                              <MemoizedSearchSuggestion
                                key={suggestion.id}
                                suggestion={suggestion}
                                onSelect={() => handleSuggestionClick(suggestion)}
                              />
                            ))}
                          </div>
                          <div className="mt-3 text-center border-t pt-2">
                            <button
                              onClick={(e) => {
                                e.preventDefault()
                                setShowSuggestions(false)
                                router.push(`/search-results?q=${encodeURIComponent(searchQuery)}`)
                              }}
                              className="text-[#1a4ba0] hover:text-[#153a7f] text-sm font-medium"
                            >
                              See all results for "{searchQuery}"
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* Desktop icons */}
          <div className="hidden md:flex items-center gap-6 ml-auto">
            <div className="flex items-center gap-2 text-white px-4 py-0.5 rounded-lg">
              {/* Phone icon and contact info */}
              <div className="flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <div className="flex flex-col leading-tight">
                  <span className="text-xs">Поръчай по телефона:</span>
                  <span className="text-base font-bold">0700 45 004</span>
                </div>
              </div>

              {/* Vertical divider */}
              <div className="h-8 w-px bg-white/30"></div>

              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {/* Любими (Favorites) */}
                  <Link
                    href="/favorites"
                    className="flex flex-col items-center gap-0.5 hover:opacity-80 transition-opacity"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#2d5a2d] flex items-center justify-center">
                      <Heart size={18} className="text-white" />
                    </div>
                    <span className="text-xs">Любими</span>
                  </Link>

                  {/* Профил (Profile) */}
                  <Link
                    href="/account"
                    className="flex flex-col items-center gap-0.5 hover:opacity-80 transition-opacity"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#2d5a2d] flex items-center justify-center">
                      <User size={18} className="text-[#ff8c42]" />
                    </div>
                    <span className="text-xs">Профил</span>
                  </Link>

                  {/* Изход (Logout) */}
                  <button
                    onClick={handleSignOut}
                    className="flex flex-col items-center gap-0.5 hover:opacity-80 transition-opacity"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#2d5a2d] flex items-center justify-center">
                      <X size={18} className="text-white" />
                    </div>
                    <span className="text-xs">Изход</span>
                  </button>
                </div>
              ) : (
                <Link href="/signin" className="flex flex-col items-center hover:opacity-80 transition-opacity">
                  <User size={24} />
                  <span className="text-xs mt-1">Вход</span>
                </Link>
              )}
            </div>
          </div>

          {/* Hamburger Menu Button - Mobile only */}
          <button
            className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors ml-auto"
            onClick={toggleMenu}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            <div className="w-6 h-5 relative flex flex-col justify-between">
              <motion.span
                className="w-full h-0.5 bg-white rounded-full origin-left"
                animate={{
                  rotate: isMenuOpen ? 45 : 0,
                  y: isMenuOpen ? 0 : 0,
                  width: isMenuOpen ? "100%" : "100%",
                }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              />
              <motion.span
                className="w-full h-0.5 bg-white rounded-full"
                animate={{
                  opacity: isMenuOpen ? 0 : 1,
                  x: isMenuOpen ? 20 : 0,
                }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              />
              <motion.span
                className="w-full h-0.5 bg-white rounded-full origin-left"
                animate={{
                  rotate: isMenuOpen ? -45 : 0,
                  y: isMenuOpen ? 0 : 0,
                  width: isMenuOpen ? "100%" : "100%",
                }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              />
            </div>
          </button>
        </div>

        <div className="md:hidden mt-2">
          <form onSubmit={handleSearch} className="relative">
            <div
              className={cn(
                "w-full relative transition-all duration-300 rounded-full border-2 border-transparent bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-[2px]",
                searchFocused ? "ring-2 ring-blue-400 shadow-lg" : "shadow-sm",
              )}
            >
              <div className="bg-white rounded-full">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full rounded-full py-2 px-4 pr-10 text-black focus:outline-none text-sm"
                  value={searchQuery}
                  onChange={handleSearchInputChange}
                  onFocus={handleSearchInputFocus}
                  onBlur={() => setSearchFocused(false)}
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 hover:from-blue-400 hover:via-blue-500 hover:to-blue-600 text-white p-1.5 rounded-full transition-colors"
                >
                  <Search size={16} />
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Mobile menu - Blue Design matching screenshot */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              className="fixed inset-0 z-[9500]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.div
                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[9550]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={toggleMenu}
              />

              <motion.div
                className="fixed inset-y-0 right-0 w-full max-w-md h-full bg-[#1e5799] overflow-y-auto z-[9600] shadow-2xl"
                initial={{ x: "100%", scale: 0.95, opacity: 0 }}
                animate={{
                  x: 0,
                  scale: 1,
                  opacity: 1,
                  transition: {
                    type: "spring",
                    damping: 25,
                    stiffness: 200,
                    mass: 0.8,
                  },
                }}
                exit={{
                  x: "100%",
                  scale: 0.95,
                  opacity: 0,
                  transition: {
                    type: "spring",
                    damping: 30,
                    stiffness: 300,
                  },
                }}
              >
                <motion.div
                  className="flex items-center justify-between px-4 py-4 border-b-4 border-yellow-500 bg-[#1a4a7a]"
                  initial={{ y: -20, opacity: 0 }}
                  animate={{
                    y: 0,
                    opacity: 1,
                    transition: {
                      delay: 0.15,
                      type: "spring",
                      damping: 20,
                      stiffness: 300,
                    },
                  }}
                >
                  {/* Spacer for centering */}
                  <div className="w-10" />

                  {/* Centered title with fade in */}
                  <motion.span
                    className="text-white font-bold text-lg"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      transition: { delay: 0.25, duration: 0.3 },
                    }}
                  >
                    Меню
                  </motion.span>

                  <motion.button
                    onClick={toggleMenu}
                    className="relative w-10 h-10 flex items-center justify-center text-white hover:bg-white/10 rounded-lg transition-colors"
                    aria-label="Затвори менюто"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{
                      rotate: 0,
                      opacity: 1,
                      transition: { delay: 0.2, type: "spring", stiffness: 200 },
                    }}
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{
                      scale: 0.8,
                      rotate: 180,
                      transition: { duration: 0.2 },
                    }}
                  >
                    {/* Animated X using two bars */}
                    <motion.span
                      className="absolute w-6 h-0.5 bg-white rounded-full"
                      initial={{ rotate: 0, scaleX: 0 }}
                      animate={{
                        rotate: 45,
                        scaleX: 1,
                        transition: { delay: 0.3, duration: 0.3, ease: "backOut" },
                      }}
                    />
                    <motion.span
                      className="absolute w-6 h-0.5 bg-white rounded-full"
                      initial={{ rotate: 0, scaleX: 0 }}
                      animate={{
                        rotate: -45,
                        scaleX: 1,
                        transition: { delay: 0.35, duration: 0.3, ease: "backOut" },
                      }}
                    />
                  </motion.button>
                </motion.div>

                <motion.div
                  className="mt-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      delay: 0.25,
                      duration: 0.4,
                      ease: "easeOut",
                    },
                  }}
                >
                  <DynamicCategoryNav isMobile={true} onCategoryClick={toggleMenu} className="blue-mobile-menu" />
                </motion.div>

                <motion.div
                  className="p-6 text-center text-white/70 text-sm"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { delay: 0.4, duration: 0.3 },
                  }}
                >
                  © 2025 SPADOS. Всички права запазени.
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default WalmartNavbar
