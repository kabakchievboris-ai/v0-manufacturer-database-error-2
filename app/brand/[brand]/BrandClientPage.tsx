"use client"

import { useState, useEffect } from "react"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { ProductCard } from "@/components/product-card"
import { ChevronDown, X, Star, Check, Filter, Tag, Clock, ArrowUpDown } from "lucide-react"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import type { Product } from "@/types"

interface BrandClientPageProps {
  products: Product[]
  totalProducts: number
  decodedBrand: string
}

export default function BrandClientPage({ products, totalProducts, decodedBrand }: BrandClientPageProps) {
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(products)
  const [filters, setFilters] = useState<any>({})
  const [localFilters, setLocalFilters] = useState<any>({})
  const [sortOption, setSortOption] = useState("popularity")
  const [viewMode, setViewMode] = useState("grid")
  const [showSaleOnly, setShowSaleOnly] = useState(false)
  const [showSortDropdown, setShowSortDropdown] = useState(false)
  const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false)
  const [activeQuickFilters, setActiveQuickFilters] = useState<Record<string, any>>({})
  const [availableBrands, setAvailableBrands] = useState<string[]>([])
  const [showBrandDrawer, setShowBrandDrawer] = useState(false)
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({ min: 0, max: 1000 })
  const [subcategories, setSubcategories] = useState<string[]>([])
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    brands: true,
    categories: true,
    rating: true,
    availability: true,
    attributes: true,
  })

  // Apply filters when they change
  useEffect(() => {
    let result = [...products]

    // Apply price filters
    if (filters.minPrice) {
      result = result.filter((product) => product.price >= filters.minPrice)
    }
    if (filters.maxPrice) {
      result = result.filter((product) => product.price <= filters.maxPrice)
    }

    // Apply brand filters
    if (filters.brands && filters.brands.length > 0) {
      result = result.filter((product) => filters.brands.includes(product.manufacturer))
    }

    // Apply rating filter
    if (filters.minRating) {
      result = result.filter((product) => (product.rating || 0) >= filters.minRating)
    }

    // Apply sale filter
    if (showSaleOnly) {
      result = result.filter((product) => product.price_special && product.price_special < product.price)
    }

    // Apply sorting
    if (sortOption === "price-asc") {
      result.sort((a, b) => a.price - b.price)
    } else if (sortOption === "price-desc") {
      result.sort((a, b) => b.price - a.price)
    } else if (sortOption === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    } else if (sortOption === "new") {
      // Assuming newer products have higher IDs
      result.sort((a, b) => Number.parseInt(b.id) - Number.parseInt(a.id))
    } else if (sortOption === "discount") {
      // Sort by discount percentage (descending)
      result.sort((a, b) => {
        const discountA = a.price_special ? (a.price - a.price_special) / a.price : 0
        const discountB = b.price_special ? (b.price - b.price_special) / b.price : 0
        return discountB - discountA
      })
    }
    // Default is popularity, no sorting needed as it's pre-sorted

    setFilteredProducts(result)
  }, [products, filters, sortOption, showSaleOnly])

  // Extract available brands from products
  useEffect(() => {
    const brands = [...new Set(products.map((p) => p.manufacturer).filter(Boolean))] as string[]
    setAvailableBrands(brands)

    // Extract price range from products
    if (products.length > 0) {
      const prices = products.map((p) => p.price)
      const min = Math.floor(Math.min(...prices))
      const max = Math.ceil(Math.max(...prices))
      setPriceRange({ min, max })
    }

    // Mock subcategories data - this would normally come from an API
    setSubcategories(["Въдици", "Макари", "Влакна", "Изкуствени примамки", "Куки", "Риболовно облекло", "Аксесоари"])
  }, [products])

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (showBrandDrawer || showAdvancedFilters) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [showBrandDrawer, showAdvancedFilters])

  // Reset local filters when filters change
  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  // Toggle sale filter
  const handleSaleToggle = () => {
    setShowSaleOnly(!showSaleOnly)
  }

  const handleBrandSelect = (brand: string) => {
    setFilters((prev: any) => ({
      ...prev,
      brands: prev.brands?.includes(brand)
        ? prev.brands.filter((b: string) => b !== brand)
        : [...(prev.brands || []), brand],
    }))
  }

  const handleFilterChange = (filterType: string, value: any) => {
    setActiveQuickFilters((prev) => ({ ...prev, [filterType]: value }))
    // Implement the actual filter logic here based on filterType and value
    if (filterType === "priceRange") {
      if (value === "low") {
        setFilters((prev: any) => ({ ...prev, minPrice: 0, maxPrice: 50 })) // Example price range
      } else {
        setFilters((prev: any) => ({ ...prev })) // Reset or handle other price ranges
      }
    } else if (filterType === "rating") {
      setFilters((prev: any) => ({ ...prev, minRating: 4 })) // Example minimum rating
    } else if (filterType === "new") {
      // Assuming you have a way to identify new products (e.g., a "new" property)
      setFilters((prev: any) => ({ ...prev, newProductsOnly: true }))
    }
  }

  // Toggle a brand in the filter
  const toggleBrand = (brand: string) => {
    setLocalFilters((prev: any) => {
      const currentBrands = prev.brands || []
      const updatedBrands = currentBrands.includes(brand)
        ? currentBrands.filter((b: string) => b !== brand)
        : [...currentBrands, brand]

      return {
        ...prev,
        brands: updatedBrands,
      }
    })
  }

  // Toggle a subcategory in the filter
  const toggleSubcategory = (subcategory: string) => {
    setLocalFilters((prev: any) => {
      const currentSubcategories = prev.subcategories || []
      const updatedSubcategories = currentSubcategories.includes(subcategory)
        ? currentSubcategories.filter((s: string) => s !== subcategory)
        : [...currentSubcategories, subcategory]

      return {
        ...prev,
        subcategories: updatedSubcategories,
      }
    })
  }

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  // Set rating filter
  const setRatingFilter = (rating: number) => {
    setLocalFilters((prev: any) => ({
      ...prev,
      minRating: prev.minRating === rating ? undefined : rating,
    }))
  }

  // Apply local filters
  const applyFilters = () => {
    setFilters(localFilters)
    setShowAdvancedFilters(false)
  }

  // Clear all filters
  const clearFilters = () => {
    setLocalFilters({})
    setFilters({})
    setShowAdvancedFilters(false)
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-4 pb-20">
          {/* Breadcrumbs */}
          <div className="mb-3">
            <Breadcrumbs
              items={[
                { label: "Начало", href: "/" },
                { label: "Каталог", href: "/catalog" },
              ]}
              categoryPath={decodedBrand}
            />
          </div>

          {/* Category Title */}
          <h1 className="text-2xl font-bold mb-4">{decodedBrand}</h1>

          {/* View Mode and Sort Controls */}
          <div className="flex items-center justify-between mb-4 bg-white p-3 rounded-lg shadow-sm">
            <div className="flex items-center gap-2">
              {/* Grid View Button */}
              <button
                className={`p-2 rounded-md transition-colors ${
                  viewMode === "grid" ? "bg-green-50 text-green-600" : "bg-white text-gray-500 hover:bg-gray-50"
                }`}
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                title="Grid view"
              >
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
                >
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
              </button>

              {/* List View Button */}
              <button
                className={`p-2 rounded-md transition-colors ${
                  viewMode === "list" ? "bg-green-50 text-green-600" : "bg-white text-gray-500 hover:bg-gray-50"
                }`}
                onClick={() => setViewMode("list")}
                aria-label="List view"
                title="List view"
              >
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
                >
                  <line x1="8" y1="6" x2="21" y2="6"></line>
                  <line x1="8" y1="12" x2="21" y2="12"></line>
                  <line x1="8" y1="18" x2="21" y2="18"></line>
                  <line x1="3" y1="6" x2="3.01" y2="6"></line>
                  <line x1="3" y1="12" x2="3.01" y2="12"></line>
                  <line x1="3" y1="18" x2="3.01" y2="18"></line>
                </svg>
              </button>

              <div className="h-6 w-px bg-gray-200 mx-1"></div>
            </div>

            <div className="flex items-center gap-2">
              {/* Sort dropdown */}
              <div className="relative">
                <button
                  className="flex items-center gap-1 px-3 py-2 border rounded-md bg-white hover:bg-gray-50 transition-colors text-sm"
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                >
                  <ArrowUpDown size={14} className="mr-1" />
                  <span>Сортирай</span>
                  <ChevronDown size={14} />
                </button>

                {showSortDropdown && (
                  <div className="absolute right-0 top-full mt-1 bg-white border rounded-md shadow-lg z-10 w-48">
                    <div className="py-1">
                      <button
                        className={`w-full text-left px-4 py-2 text-sm ${
                          sortOption === "popularity" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                        }`}
                        onClick={() => {
                          setSortOption("popularity")
                          setShowSortDropdown(false)
                        }}
                      >
                        Популярност
                      </button>
                      <button
                        className={`w-full text-left px-4 py-2 text-sm ${
                          sortOption === "price-asc" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                        }`}
                        onClick={() => {
                          setSortOption("price-asc")
                          setShowSortDropdown(false)
                        }}
                      >
                        Цена: ниска към висока
                      </button>
                      <button
                        className={`w-full text-left px-4 py-2 text-sm ${
                          sortOption === "price-desc" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                        }`}
                        onClick={() => {
                          setSortOption("price-desc")
                          setShowSortDropdown(false)
                        }}
                      >
                        Цена: висока към ниска
                      </button>
                      <button
                        className={`w-full text-left px-4 py-2 text-sm ${
                          sortOption === "rating" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                        }`}
                        onClick={() => {
                          setSortOption("rating")
                          setShowSortDropdown(false)
                        }}
                      >
                        Рейтинг
                      </button>
                      <button
                        className={`w-full text-left px-4 py-2 text-sm ${
                          sortOption === "new" ? "bg-green-50 text-green-600" : "hover:bg-gray-50"
                        }`}
                        onClick={() => {
                          setSortOption("new")
                          setShowSortDropdown(false)
                        }}
                      >
                        Най-нови
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Brand Button */}
              <button
                className="flex items-center gap-1 px-3 py-2 border rounded-md bg-white hover:bg-gray-50 transition-colors text-sm"
                onClick={() => setShowBrandDrawer(true)}
              >
                <Tag size={14} className="mr-1" />
                <span>Брандове</span>
                <ChevronDown size={14} />
              </button>
            </div>
          </div>

          {/* Sale Toggle Banner and Filter Buttons */}
          <div className="mb-6">
            {/* Sale Toggle Banner */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl flex items-center justify-between px-6 py-4 shadow-md mb-4">
              <div className="flex items-center">
                <Tag className="mr-3 h-6 w-6" />
                <span className="font-bold text-lg">РАЗПРОДАЖБА</span>
              </div>
              <div
                className="relative w-14 h-7 bg-white/30 backdrop-blur-sm rounded-full cursor-pointer transition-all duration-300"
                onClick={handleSaleToggle}
              >
                <div
                  className={`absolute top-[2px] w-6 h-6 rounded-full bg-white shadow-md transition-all duration-300 ${
                    showSaleOnly ? "left-[calc(100%-26px)]" : "left-[2px]"
                  }`}
                ></div>
              </div>
            </div>

            {/* Active Filters Display */}
            {Object.keys(filters).length > 0 && (
              <div className="bg-white rounded-lg p-3 mb-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-700">Активни филтри</h3>
                  <button
                    onClick={clearFilters}
                    className="text-xs text-red-600 hover:text-red-800 font-medium flex items-center"
                  >
                    <X size={12} className="mr-1" />
                    Изчисти всички
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {filters.minPrice && (
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                      От {filters.minPrice} лв
                      <button
                        onClick={() => setFilters({ ...filters, minPrice: undefined })}
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {filters.maxPrice && (
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                      До {filters.maxPrice} лв
                      <button
                        onClick={() => setFilters({ ...filters, maxPrice: undefined })}
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {filters.brands?.map((brand: string) => (
                    <span
                      key={brand}
                      className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center"
                    >
                      {brand}
                      <button
                        onClick={() =>
                          setFilters({
                            ...filters,
                            brands: filters.brands.filter((b: string) => b !== brand),
                          })
                        }
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  {filters.minRating && (
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                      {filters.minRating}+ звезди
                      <button
                        onClick={() => setFilters({ ...filters, minRating: undefined })}
                        className="ml-1 text-green-700 hover:text-green-900"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {showSaleOnly && (
                    <span className="bg-red-50 text-red-700 text-xs px-2 py-1 rounded-full flex items-center">
                      Само промоции
                      <button onClick={handleSaleToggle} className="ml-1 text-red-700 hover:text-red-900">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Quick Filter Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                className={`bg-white rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
                  activeQuickFilters.priceRange === "low" ? "ring-2 ring-green-500 ring-offset-1" : "border"
                }`}
                onClick={() => handleFilterChange("priceRange", "low")}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    activeQuickFilters.priceRange === "low"
                      ? "bg-green-100 text-green-600"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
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
                  >
                    <line x1="12" y1="1" x2="12" y2="23"></line>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                  </svg>
                </div>
                <span className="text-sm font-medium">Ниска цена</span>
              </button>

              <button
                className={`bg-white rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
                  activeQuickFilters.rating === "high" ? "ring-2 ring-green-500 ring-offset-1" : "border"
                }`}
                onClick={() => handleFilterChange("rating", "high")}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    activeQuickFilters.rating === "high" ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Star size={20} />
                </div>
                <span className="text-sm font-medium">Висок рейтинг</span>
              </button>

              <button
                className={`bg-white rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
                  activeQuickFilters.new === true ? "ring-2 ring-green-500 ring-offset-1" : "border"
                }`}
                onClick={() => handleFilterChange("new", true)}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    activeQuickFilters.new === true ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Clock size={20} />
                </div>
                <span className="text-sm font-medium">Нови продукти</span>
              </button>

              <button
                className="bg-white rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 border"
                onClick={() => setShowAdvancedFilters(true)}
              >
                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
                  <Filter size={20} />
                </div>
                <span className="text-sm font-medium">Всички филтри</span>
              </button>
            </div>
          </div>

          {/* Brand Bottom Drawer */}
          {showBrandDrawer && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
              <div
                className="bg-white w-full rounded-t-xl max-h-[60vh] overflow-y-auto"
                style={{
                  animation: "slideUp 0.3s ease-out forwards",
                  bottom: "56px", // Height of the bottom navigation bar
                  position: "absolute",
                }}
              >
                <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center">
                  <h3 className="font-medium text-lg">Избери бранд</h3>
                  <button
                    onClick={() => setShowBrandDrawer(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {availableBrands.map((brand) => (
                      <label key={brand} className="flex items-center p-3 border rounded-lg hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={(filters.brands || []).includes(brand)}
                          onChange={() => handleBrandSelect(brand)}
                          className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-sm">{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="sticky bottom-0 bg-white p-4 border-t">
                  <button
                    className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-shadow"
                    onClick={() => setShowBrandDrawer(false)}
                  >
                    Готово
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Advanced Filters Drawer */}
          {showAdvancedFilters && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
              <div
                className="bg-white w-full rounded-t-xl overflow-y-auto"
                style={{
                  animation: "slideUp 0.3s ease-out forwards",
                  bottom: "56px", // Height of the bottom navigation bar
                  position: "absolute",
                  maxHeight: "80vh", // Taller than the brand drawer
                }}
              >
                <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center z-10">
                  <h3 className="font-medium text-lg">Всички филтри</h3>
                  <button
                    onClick={() => setShowAdvancedFilters(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="px-4 py-2 overflow-y-auto">
                  {/* Price Range */}
                  <div className="border-b pb-4 mb-4">
                    <button
                      className="w-full flex justify-between items-center font-medium py-3"
                      onClick={() => toggleSection("price")}
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="12" y1="1" x2="12" y2="23"></line>
                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                          </svg>
                        </div>
                        <span>Цена</span>
                      </div>
                      {expandedSections.price ? (
                        <ChevronDown className="rotate-180" size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>

                    {expandedSections.price && (
                      <div className="mt-3 pl-11">
                        <div className="flex gap-3 mb-3">
                          <div className="flex-1">
                            <label className="text-xs text-gray-500 mb-1 block">Минимална цена</label>
                            <input
                              type="number"
                              placeholder={`От ${priceRange.min} лв`}
                              value={localFilters.minPrice || ""}
                              onChange={(e) =>
                                setLocalFilters({
                                  ...localFilters,
                                  minPrice: e.target.value ? Number(e.target.value) : undefined,
                                })
                              }
                              className="border rounded-lg p-2 w-full text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                              min={priceRange.min}
                              max={priceRange.max}
                            />
                          </div>
                          <div className="flex-1">
                            <label className="text-xs text-gray-500 mb-1 block">Максимална цена</label>
                            <input
                              type="number"
                              placeholder={`До ${priceRange.max} лв`}
                              value={localFilters.maxPrice || ""}
                              onChange={(e) =>
                                setLocalFilters({
                                  ...localFilters,
                                  maxPrice: e.target.value ? Number(e.target.value) : undefined,
                                })
                              }
                              className="border rounded-lg p-2 w-full text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                              min={priceRange.min}
                              max={priceRange.max}
                            />
                          </div>
                        </div>

                        {/* Price range slider */}
                        <div className="relative h-2 bg-gray-200 rounded-full mt-6 mb-2">
                          <div
                            className="absolute h-2 bg-green-500 rounded-full"
                            style={{
                              left: `${(((localFilters.minPrice || priceRange.min) - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
                              right: `${100 - (((localFilters.maxPrice || priceRange.max) - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`,
                            }}
                          ></div>
                        </div>
                        <div className="flex justify-between mt-1 text-xs text-gray-500">
                          <span>{priceRange.min} лв</span>
                          <span>{priceRange.max} лв</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Brands */}
                  <div className="border-b pb-4 mb-4">
                    <button
                      className="w-full flex justify-between items-center font-medium py-3"
                      onClick={() => toggleSection("brands")}
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                          <Tag size={16} />
                        </div>
                        <span>Брандове</span>
                      </div>
                      {expandedSections.brands ? (
                        <ChevronDown className="rotate-180" size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>

                    {expandedSections.brands && (
                      <div className="mt-3 pl-11 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
                        {availableBrands.map((brand) => (
                          <label key={brand} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                            <input
                              type="checkbox"
                              checked={(localFilters.brands || []).includes(brand)}
                              onChange={() => toggleBrand(brand)}
                              className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                            />
                            <span className="text-sm">{brand}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Categories */}
                  <div className="border-b pb-4 mb-4">
                    <button
                      className="w-full flex justify-between items-center font-medium py-3"
                      onClick={() => toggleSection("categories")}
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="3" width="7" height="7"></rect>
                            <rect x="14" y="3" width="7" height="7"></rect>
                            <rect x="14" y="14" width="7" height="7"></rect>
                            <rect x="3" y="14" width="7" height="7"></rect>
                          </svg>
                        </div>
                        <span>Категории</span>
                      </div>
                      {expandedSections.categories ? (
                        <ChevronDown className="rotate-180" size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>

                    {expandedSections.categories && (
                      <div className="mt-3 pl-11">
                        {subcategories.map((subcategory) => (
                          <label key={subcategory} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                            <input
                              type="checkbox"
                              checked={(localFilters.subcategories || []).includes(subcategory)}
                              onChange={() => toggleSubcategory(subcategory)}
                              className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                            />
                            <span className="text-sm">{subcategory}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="border-b pb-4 mb-4">
                    <button
                      className="w-full flex justify-between items-center font-medium py-3"
                      onClick={() => toggleSection("rating")}
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                          <Star size={16} />
                        </div>
                        <span>Рейтинг</span>
                      </div>
                      {expandedSections.rating ? (
                        <ChevronDown className="rotate-180" size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>

                    {expandedSections.rating && (
                      <div className="mt-3 pl-11">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => setRatingFilter(rating)}
                            className={`flex items-center py-2 w-full text-left hover:bg-gray-50 px-2 rounded-md ${
                              localFilters.minRating === rating ? "text-green-600" : ""
                            }`}
                          >
                            <div className="flex mr-2">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  size={16}
                                  className={i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                                />
                              ))}
                            </div>
                            <span className="text-sm">и повече</span>
                            {localFilters.minRating === rating && <Check size={16} className="ml-auto" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Availability */}
                  <div className="border-b pb-4 mb-4">
                    <button
                      className="w-full flex justify-between items-center font-medium py-3"
                      onClick={() => toggleSection("availability")}
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                        </div>
                        <span>Наличност</span>
                      </div>
                      {expandedSections.availability ? (
                        <ChevronDown className="rotate-180" size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>

                    {expandedSections.availability && (
                      <div className="mt-3 pl-11">
                        <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="checkbox"
                            checked={localFilters.inStockOnly || false}
                            onChange={() =>
                              setLocalFilters({
                                ...localFilters,
                                inStockOnly: !localFilters.inStockOnly,
                              })
                            }
                            className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">Само налични продукти</span>
                        </label>

                        <div className="mt-4">
                          <p className="font-medium mb-2 text-sm">Доставка</p>
                          <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                            <input
                              type="radio"
                              name="delivery"
                              checked={localFilters.deliveryTime === "today"}
                              onChange={() =>
                                setLocalFilters({
                                  ...localFilters,
                                  deliveryTime: "today",
                                })
                              }
                              className="mr-3 h-4 w-4 rounded-full border-gray-300 text-green-600 focus:ring-green-500"
                            />
                            <span className="text-sm">Днес</span>
                          </label>
                          <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                            <input
                              type="radio"
                              name="delivery"
                              checked={localFilters.deliveryTime === "3days"}
                              onChange={() =>
                                setLocalFilters({
                                  ...localFilters,
                                  deliveryTime: "3days",
                                })
                              }
                              className="mr-3 h-4 w-4 rounded-full border-gray-300 text-green-600 focus:ring-green-500"
                            />
                            <span className="text-sm">До 3 дни</span>
                          </label>
                          <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                            <input
                              type="radio"
                              name="delivery"
                              checked={localFilters.deliveryTime === "7days"}
                              onChange={() =>
                                setLocalFilters({
                                  ...localFilters,
                                  deliveryTime: "7days",
                                })
                              }
                              className="mr-3 h-4 w-4 rounded-full border-gray-300 text-green-600 focus:ring-green-500"
                            />
                            <span className="text-sm">До 7 дни</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="sticky bottom-0 bg-white p-4 border-t flex gap-3">
                  <button
                    className="flex-1 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                    onClick={clearFilters}
                  >
                    Изчисти
                  </button>
                  <button
                    className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-shadow"
                    onClick={applyFilters}
                  >
                    Покажи {filteredProducts.length} продукта
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div
            className={`grid ${
              viewMode === "grid" ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5" : "grid-cols-1"
            } gap-4`}
          >
            {filteredProducts.map((product) => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>

          <style jsx global>{`
            @keyframes slideUp {
              from {
                transform: translateY(100%);
              }
              to {
                transform: translateY(0);
              }
            }
          `}</style>
        </div>
      </main>
      <MobileBottomNav />
    </div>
  )
}
