"use client"

import { useState, useEffect, useCallback } from "react"
import { X, Search, ChevronDown, ChevronUp, Tag, Filter } from "lucide-react"
import type { Product } from "@/types"

interface PriceRange {
  min: number
  max: number
}

interface PromotionsFiltersProps {
  products: Product[]
  onFilterChange: (filteredProducts: Product[]) => void
}

export function PromotionsFilters({ products, onFilterChange }: PromotionsFiltersProps) {
  const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false)
  const [filters, setFilters] = useState<any>({})
  const [localFilters, setLocalFilters] = useState<any>({})
  const [availableBrands, setAvailableBrands] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<PriceRange>({ min: 0, max: 1000 })
  const [subcategories, setSubcategories] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    brands: true,
    categories: true,
    discount: true,
  })
  const [activeQuickFilters, setActiveQuickFilters] = useState<Record<string, any>>({})

  // Extract available brands, price range, and categories from products
  useEffect(() => {
    if (products && products.length > 0) {
      // Extract brands
      const brands = [...new Set(products.map((p) => p.manufacturer).filter(Boolean))] as string[]
      setAvailableBrands(brands)

      // Extract price range
      const prices = products.map((p) => Number(p.price) || 0)
      const min = Math.floor(Math.min(...prices))
      const max = Math.ceil(Math.max(...prices))
      setPriceRange({ min, max })

      // Extract categories (this is a simplified approach)
      const categories = [...new Set(products.map((p) => p.product_category).filter(Boolean))] as string[]
      setSubcategories(categories)
    }
  }, [products])

  // Apply filters when they change - memoize the filtering function to prevent infinite loops
  const applyFiltersToProducts = useCallback(() => {
    if (!products || products.length === 0) return

    let filteredProducts = [...products]

    // Apply price filters
    if (filters.minPrice) {
      filteredProducts = filteredProducts.filter((product) => Number(product.price) >= filters.minPrice)
    }
    if (filters.maxPrice) {
      filteredProducts = filteredProducts.filter((product) => Number(product.price) <= filters.maxPrice)
    }

    // Apply brand filters
    if (filters.brands && filters.brands.length > 0) {
      filteredProducts = filteredProducts.filter((product) => filters.brands.includes(product.manufacturer))
    }

    // Apply category filters
    if (filters.subcategories && filters.subcategories.length > 0) {
      filteredProducts = filteredProducts.filter((product) => filters.subcategories.includes(product.product_category))
    }

    // Apply discount percentage filter
    if (filters.minDiscount) {
      filteredProducts = filteredProducts.filter((product) => {
        if (!product.price_special) return false
        const discountPercentage =
          ((Number(product.price) - Number(product.price_special)) / Number(product.price)) * 100
        return discountPercentage >= filters.minDiscount
      })
    }

    // Apply sorting
    if (filters.sort) {
      if (filters.sort === "price-asc") {
        filteredProducts.sort((a, b) => Number(a.price) - Number(b.price))
      } else if (filters.sort === "price-desc") {
        filteredProducts.sort((a, b) => Number(b.price) - Number(a.price))
      } else if (filters.sort === "discount") {
        filteredProducts.sort((a, b) => {
          const discountA = a.price_special ? (Number(a.price) - Number(a.price_special)) / Number(a.price) : 0
          const discountB = b.price_special ? (Number(b.price) - Number(b.price_special)) / Number(b.price) : 0
          return discountB - discountA
        })
      } else if (filters.sort === "newest") {
        filteredProducts.sort((a, b) => {
          const dateA = a.date_added ? new Date(a.date_added).getTime() : 0
          const dateB = b.date_added ? new Date(b.date_added).getTime() : 0
          return dateB - dateA
        })
      }
    }

    return filteredProducts
  }, [filters, products])

  // Call onFilterChange only when filters or products change
  useEffect(() => {
    const filteredProducts = applyFiltersToProducts()
    if (filteredProducts) {
      onFilterChange(filteredProducts)
    }
  }, [applyFiltersToProducts, onFilterChange])

  // Reset local filters when filters change
  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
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

  // Apply local filters
  const applyFilters = () => {
    setFilters(localFilters)
    setIsFilterSidebarOpen(false)
  }

  // Clear all filters
  const clearFilters = () => {
    setLocalFilters({})
    setFilters({})
    setIsFilterSidebarOpen(false)
    setActiveQuickFilters({})
  }

  // Handle quick filter change
  const handleFilterChange = (filterType: string, value: any) => {
    setActiveQuickFilters((prev) => ({
      ...prev,
      [filterType]: prev[filterType] === value ? undefined : value,
    }))

    // Apply the filter
    if (filterType === "discount") {
      if (value === "high" && activeQuickFilters.discount !== "high") {
        setFilters((prev: any) => ({ ...prev, minDiscount: 30, sort: "discount" }))
      } else {
        setFilters((prev: any) => {
          const { minDiscount, ...rest } = prev
          return rest
        })
      }
    } else if (filterType === "priceRange") {
      if (value === "low" && activeQuickFilters.priceRange !== "low") {
        setFilters((prev: any) => ({
          ...prev,
          maxPrice: priceRange.min + (priceRange.max - priceRange.min) * 0.3,
          sort: "price-asc",
        }))
      } else {
        setFilters((prev: any) => {
          const { maxPrice, ...rest } = prev
          return rest
        })
      }
    } else if (filterType === "new") {
      if (value === true && activeQuickFilters.new !== true) {
        setFilters((prev: any) => ({ ...prev, sort: "newest" }))
      } else {
        setFilters((prev: any) => {
          const newFilters = { ...prev }
          if (newFilters.sort === "newest") delete newFilters.sort
          return newFilters
        })
      }
    }
  }

  // Filter brands by search term
  const filteredBrands = availableBrands.filter((brand) => brand?.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="mb-6">
      {/* Quick Filter Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <button
          className={`bg-white rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
            activeQuickFilters.discount === "high" ? "ring-2 ring-green-500 ring-offset-1" : "border"
          }`}
          onClick={() => handleFilterChange("discount", "high")}
        >
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              activeQuickFilters.discount === "high" ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
            }`}
          >
            <Tag size={20} />
          </div>
          <span className="text-sm font-medium">Големи отстъпки</span>
        </button>

        <button
          className={`bg-white rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 ${
            activeQuickFilters.priceRange === "low" ? "ring-2 ring-green-500 ring-offset-1" : "border"
          }`}
          onClick={() => handleFilterChange("priceRange", "low")}
        >
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              activeQuickFilters.priceRange === "low" ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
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
            activeQuickFilters.new === true ? "ring-2 ring-green-500 ring-offset-1" : "border"
          }`}
          onClick={() => handleFilterChange("new", true)}
        >
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              activeQuickFilters.new === true ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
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
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <span className="text-sm font-medium">Нови промоции</span>
        </button>

        <button
          className="bg-white rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col items-center justify-center gap-2 border"
          onClick={() => setIsFilterSidebarOpen(true)}
        >
          <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
            <Filter size={20} />
          </div>
          <span className="text-sm font-medium">Всички филтри</span>
        </button>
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
            {filters.minDiscount && (
              <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                Отстъпка мин. {filters.minDiscount}%
                <button
                  onClick={() => setFilters({ ...filters, minDiscount: undefined })}
                  className="ml-1 text-green-700 hover:text-green-900"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {filters.brands?.map((brand: string) => (
              <span key={brand} className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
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
            {filters.subcategories?.map((category: string) => (
              <span
                key={category}
                className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center"
              >
                {category}
                <button
                  onClick={() =>
                    setFilters({
                      ...filters,
                      subcategories: filters.subcategories.filter((c: string) => c !== category),
                    })
                  }
                  className="ml-1 text-green-700 hover:text-green-900"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            {filters.sort && (
              <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full flex items-center">
                {filters.sort === "price-asc" && "Цена: ниска към висока"}
                {filters.sort === "price-desc" && "Цена: висока към ниска"}
                {filters.sort === "discount" && "Най-големи отстъпки"}
                {filters.sort === "newest" && "Най-нови"}
                <button
                  onClick={() => setFilters({ ...filters, sort: undefined })}
                  className="ml-1 text-green-700 hover:text-green-900"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Filter Sidebar */}
      {isFilterSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto rounded-l-xl shadow-xl">
            <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold">Филтри</h2>
              <button
                onClick={() => setIsFilterSidebarOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4">
              {/* Price Range */}
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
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
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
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

              {/* Discount Range */}
              <div className="mb-6 border-b pb-4">
                <button
                  className="w-full flex justify-between items-center font-medium mb-3"
                  onClick={() => toggleSection("discount")}
                >
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <Tag size={16} />
                    </div>
                    <span>Отстъпка</span>
                  </div>
                  {expandedSections.discount ? (
                    <ChevronUp size={18} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-500" />
                  )}
                </button>

                {expandedSections.discount && (
                  <div className="mt-3 pl-11">
                    <div className="space-y-2">
                      {[10, 20, 30, 40, 50].map((discount) => (
                        <label key={discount} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="radio"
                            name="discount"
                            checked={localFilters.minDiscount === discount}
                            onChange={() => setLocalFilters({ ...localFilters, minDiscount: discount })}
                            className="mr-3 h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">Над {discount}% отстъпка</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Brands */}
              {availableBrands.length > 0 && (
                <div className="mb-6 border-b pb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium mb-3"
                    onClick={() => toggleSection("brands")}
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
                          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                          <line x1="7" y1="7" x2="7.01" y2="7"></line>
                        </svg>
                      </div>
                      <span>Брандове</span>
                    </div>
                    {expandedSections.brands ? (
                      <ChevronUp size={18} className="text-gray-500" />
                    ) : (
                      <ChevronDown size={18} className="text-gray-500" />
                    )}
                  </button>

                  {expandedSections.brands && (
                    <>
                      <div className="relative mb-3 pl-11">
                        <input
                          type="text"
                          placeholder="Търсене на марка..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="border rounded-lg p-2 pl-8 w-full text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                        />
                        <Search
                          size={16}
                          className="absolute left-[3.25rem] top-1/2 transform -translate-y-1/2 text-gray-400"
                        />
                      </div>

                      <div className="max-h-48 overflow-y-auto space-y-1 pl-11 pr-2 scrollbar-thin">
                        {filteredBrands.length > 0 ? (
                          filteredBrands.map((brand, index) => (
                            <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                              <input
                                type="checkbox"
                                checked={(localFilters.brands || []).includes(brand)}
                                onChange={() => toggleBrand(brand)}
                                className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                              />
                              <span className="text-sm">{brand}</span>
                            </label>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500 text-center py-4">Марки не са намерени</p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Categories */}
              {subcategories.length > 0 && (
                <div className="mb-6 border-b pb-4">
                  <button
                    className="w-full flex justify-between items-center font-medium mb-3"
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
                      <ChevronUp size={18} className="text-gray-500" />
                    ) : (
                      <ChevronDown size={18} className="text-gray-500" />
                    )}
                  </button>

                  {expandedSections.categories && (
                    <div className="mt-3 pl-11 max-h-48 overflow-y-auto pr-2 scrollbar-thin">
                      {subcategories.map((category, index) => (
                        <label key={index} className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                          <input
                            type="checkbox"
                            checked={(localFilters.subcategories || []).includes(category)}
                            onChange={() => toggleSubcategory(category)}
                            className="mr-3 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm">{category}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Sorting */}
              <div className="mb-6">
                <h3 className="font-medium mb-3 pl-11">Сортиране</h3>
                <div className="space-y-2 pl-11">
                  <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                    <input
                      type="radio"
                      name="sort"
                      checked={localFilters.sort === "discount"}
                      onChange={() => setLocalFilters({ ...localFilters, sort: "discount" })}
                      className="mr-3 h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-sm">Най-големи отстъпки</span>
                  </label>
                  <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                    <input
                      type="radio"
                      name="sort"
                      checked={localFilters.sort === "price-asc"}
                      onChange={() => setLocalFilters({ ...localFilters, sort: "price-asc" })}
                      className="mr-3 h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-sm">Цена: ниска към висока</span>
                  </label>
                  <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                    <input
                      type="radio"
                      name="sort"
                      checked={localFilters.sort === "price-desc"}
                      onChange={() => setLocalFilters({ ...localFilters, sort: "price-desc" })}
                      className="mr-3 h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-sm">Цена: висока към ниска</span>
                  </label>
                  <label className="flex items-center py-2 hover:bg-gray-50 px-2 rounded-md">
                    <input
                      type="radio"
                      name="sort"
                      checked={localFilters.sort === "newest"}
                      onChange={() => setLocalFilters({ ...localFilters, sort: "newest" })}
                      className="mr-3 h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-sm">Най-нови</span>
                  </label>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-6 sticky bottom-0 bg-white pt-2 pb-4">
                <button
                  onClick={clearFilters}
                  className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Изчисти всички
                </button>
                <button
                  onClick={applyFilters}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition-shadow"
                >
                  Приложи филтрите
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
