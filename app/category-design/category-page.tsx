"use client"

import { useState, useEffect } from "react"
import { ChevronDown, Grid, SlidersHorizontal, ChevronLeft, List, X } from "lucide-react"
import Link from "next/link"

interface Product {
  id: number
  name: string
  price: number
  oldPrice?: number
  image: string
  category: string
  brand: string
  isNew?: boolean
  isSale?: boolean
}

// Sample product data
const sampleProducts: Product[] = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  name: `Специи ${i + 1}`,
  price: Math.floor(Math.random() * 1000) + 100,
  oldPrice: Math.random() > 0.5 ? Math.floor(Math.random() * 1500) + 500 : undefined,
  image: `/placeholder.svg?height=200&width=200&query=spice jar ${i + 1}`,
  category: ["Мельницы", "Контейнеры", "Наборы", "Органайзеры"][Math.floor(Math.random() * 4)],
  brand: ["Домашний", "Кухонный", "Специи+", "ГурманПро"][Math.floor(Math.random() * 4)],
  isNew: Math.random() > 0.8,
  isSale: Math.random() > 0.7,
}))

export default function CategoryPage() {
  const [products, setProducts] = useState<Product[]>(sampleProducts)
  const [isGridView, setIsGridView] = useState(true)
  const [isSaleOnly, setIsSaleOnly] = useState(false)
  const [filters, setFilters] = useState({
    categories: [] as string[],
    brands: [] as string[],
    priceRange: { min: 0, max: 2000 },
    delivery: [] as string[],
  })
  const [activeFilterCount, setActiveFilterCount] = useState(0)
  const [sortOption, setSortOption] = useState("popularity")

  // Filter products based on selected filters
  useEffect(() => {
    let filtered = [...sampleProducts]

    // Apply sale filter
    if (isSaleOnly) {
      filtered = filtered.filter((product) => product.isSale)
    }

    // Apply category filter
    if (filters.categories.length > 0) {
      filtered = filtered.filter((product) => filters.categories.includes(product.category))
    }

    // Apply brand filter
    if (filters.brands.length > 0) {
      filtered = filtered.filter((product) => filters.brands.includes(product.brand))
    }

    // Apply price filter
    filtered = filtered.filter(
      (product) => product.price >= filters.priceRange.min && product.price <= filters.priceRange.max,
    )

    // Apply sorting
    switch (sortOption) {
      case "price-asc":
        filtered.sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        filtered.sort((a, b) => b.price - a.price)
        break
      case "newest":
        filtered.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0))
        break
      default: // popularity - no sorting needed for demo
        break
    }

    setProducts(filtered)

    // Count active filters
    let count = 0
    if (isSaleOnly) count++
    if (filters.categories.length > 0) count++
    if (filters.brands.length > 0) count++
    if (filters.priceRange.min > 0 || filters.priceRange.max < 2000) count++
    if (filters.delivery.length > 0) count++
    setActiveFilterCount(count)
  }, [isSaleOnly, filters, sortOption])

  // Toggle category filter
  const toggleCategory = (category: string) => {
    setFilters((prev) => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category]
      return { ...prev, categories }
    })
  }

  // Toggle brand filter
  const toggleBrand = (brand: string) => {
    setFilters((prev) => {
      const brands = prev.brands.includes(brand) ? prev.brands.filter((b) => b !== brand) : [...prev.brands, brand]
      return { ...prev, brands }
    })
  }

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      priceRange: { min: 0, max: 2000 },
      delivery: [],
    })
    setIsSaleOnly(false)
  }

  // Get unique categories and brands for filter options
  const categories = [...new Set(sampleProducts.map((p) => p.category))]
  const brands = [...new Set(sampleProducts.map((p) => p.brand))]

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-gray-50 min-h-screen">
      {/* Top Navigation */}
      <nav className="mb-6">
        <ul className="flex space-x-6 text-gray-500 overflow-x-auto whitespace-nowrap pb-2">
          <li>
            <Link href="#" className="hover:text-gray-800">
              Главная
            </Link>
          </li>
          <li>
            <Link href="#" className="hover:text-gray-800">
              Экспресс
            </Link>
          </li>
          <li>
            <Link href="#" className="hover:text-gray-800">
              Дом
            </Link>
          </li>
          <li>
            <Link href="#" className="hover:text-gray-800">
              Кухня
            </Link>
          </li>
          <li>
            <Link href="#" className="text-gray-800">
              Аксессуары для специй
            </Link>
          </li>
        </ul>
      </nav>

      {/* Category Title and Product Count */}
      <div className="flex items-baseline mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mr-4">Аксессуары для специй</h1>
        <span className="text-gray-500">{products.length} товаров</span>
      </div>

      {/* Breadcrumb Navigation */}
      <div className="flex flex-wrap gap-2 mb-6 overflow-x-auto pb-2">
        <Link
          href="#"
          className="flex items-center px-5 py-3 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 whitespace-nowrap"
        >
          <ChevronLeft size={18} className="mr-1" />
          <span>Экспресс</span>
        </Link>
        <Link
          href="#"
          className="flex items-center px-5 py-3 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 whitespace-nowrap"
        >
          <ChevronLeft size={18} className="mr-1" />
          <span>Дом</span>
        </Link>
        <Link
          href="#"
          className="flex items-center px-5 py-3 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 whitespace-nowrap"
        >
          <ChevronLeft size={18} className="mr-1" />
          <span>Кухня</span>
        </Link>
        <div className="flex items-center px-5 py-3 bg-gray-100 rounded-full text-gray-700 whitespace-nowrap">
          <span>Аксессуары для специй</span>
        </div>
      </div>

      {/* View Controls */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2">
          <button
            onClick={() => setIsGridView(true)}
            className={`p-2 ${isGridView ? "bg-gray-200 rounded" : ""}`}
            aria-label="Grid view"
          >
            <Grid size={24} className="text-gray-800" />
          </button>
          <button
            onClick={() => setIsGridView(false)}
            className={`p-2 ${!isGridView ? "bg-gray-200 rounded" : ""}`}
            aria-label="List view"
          >
            <List size={24} className="text-gray-800" />
          </button>
        </div>

        <div className="relative">
          <select
            className="appearance-none bg-transparent pr-8 py-2 text-gray-800 font-medium"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="popularity">По популярности</option>
            <option value="price-asc">По цене (возр.)</option>
            <option value="price-desc">По цене (убыв.)</option>
            <option value="newest">По новизне</option>
          </select>
          <ChevronDown size={16} className="absolute right-0 top-1/2 transform -translate-y-1/2 text-gray-800" />
        </div>

        <button
          className="p-2 relative"
          aria-label="Filter options"
          onClick={() => document.getElementById("filter-modal")?.classList.remove("hidden")}
        >
          <SlidersHorizontal size={24} className="text-gray-800" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Sale Toggle */}
      <div className="bg-purple-500 rounded-full p-4 flex justify-between items-center mb-6">
        <span className="text-white font-medium text-lg">РАСПРОДАЖА</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={isSaleOnly}
            onChange={() => setIsSaleOnly(!isSaleOnly)}
          />
          <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-white"></div>
        </label>
      </div>

      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {isSaleOnly && (
            <div className="px-3 py-1 bg-purple-100 rounded-full text-purple-800 flex items-center">
              <span>Распродажа</span>
              <button onClick={() => setIsSaleOnly(false)} className="ml-2">
                <X size={14} />
              </button>
            </div>
          )}

          {filters.categories.map((category) => (
            <div key={category} className="px-3 py-1 bg-purple-100 rounded-full text-purple-800 flex items-center">
              <span>{category}</span>
              <button onClick={() => toggleCategory(category)} className="ml-2">
                <X size={14} />
              </button>
            </div>
          ))}

          {filters.brands.map((brand) => (
            <div key={brand} className="px-3 py-1 bg-purple-100 rounded-full text-purple-800 flex items-center">
              <span>{brand}</span>
              <button onClick={() => toggleBrand(brand)} className="ml-2">
                <X size={14} />
              </button>
            </div>
          ))}

          {(filters.priceRange.min > 0 || filters.priceRange.max < 2000) && (
            <div className="px-3 py-1 bg-purple-100 rounded-full text-purple-800 flex items-center">
              <span>
                {filters.priceRange.min} - {filters.priceRange.max} ₽
              </span>
              <button
                onClick={() => setFilters((prev) => ({ ...prev, priceRange: { min: 0, max: 2000 } }))}
                className="ml-2"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <button onClick={clearFilters} className="px-3 py-1 bg-gray-200 rounded-full text-gray-700 hover:bg-gray-300">
            Сбросить все
          </button>
        </div>
      )}

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6 overflow-x-auto pb-2">
        <button
          className="px-5 py-3 bg-white rounded-full text-gray-800 font-medium flex items-center shadow-sm hover:shadow whitespace-nowrap"
          onClick={() => document.getElementById("category-dropdown")?.classList.toggle("hidden")}
        >
          <span>Категория</span>
          <ChevronDown size={16} className="ml-2" />
        </button>
        <button
          className="px-5 py-3 bg-white rounded-full text-gray-800 font-medium flex items-center shadow-sm hover:shadow whitespace-nowrap"
          onClick={() => document.getElementById("price-dropdown")?.classList.toggle("hidden")}
        >
          <span>Цена</span>
          <ChevronDown size={16} className="ml-2" />
        </button>
        <button
          className="px-5 py-3 bg-white rounded-full text-gray-800 font-medium flex items-center shadow-sm hover:shadow whitespace-nowrap"
          onClick={() => document.getElementById("delivery-dropdown")?.classList.toggle("hidden")}
        >
          <span>Срок доставки</span>
          <ChevronDown size={16} className="ml-2" />
        </button>
        <button
          className="px-5 py-3 bg-white rounded-full text-gray-800 font-medium flex items-center shadow-sm hover:shadow whitespace-nowrap"
          onClick={() => document.getElementById("brand-dropdown")?.classList.toggle("hidden")}
        >
          <span>Бренд</span>
          <ChevronDown size={16} className="ml-2" />
        </button>
      </div>

      {/* Product Grid */}
      <div
        className={`grid ${isGridView ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5" : "grid-cols-1"} gap-4`}
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="relative">
              <img
                src={product.image || "/placeholder.svg"}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
              {product.isNew && (
                <span className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">Новинка</span>
              )}
              {product.isSale && (
                <span className="absolute top-2 right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded">
                  Скидка
                </span>
              )}
            </div>
            <div className="p-3">
              <h3 className="font-medium text-sm mb-1">{product.name}</h3>
              <div className="flex items-baseline">
                <span className="font-bold text-lg">{product.price} ₽</span>
                {product.oldPrice && (
                  <span className="ml-2 text-sm text-gray-500 line-through">{product.oldPrice} ₽</span>
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1">{product.brand}</div>
              <button className="w-full mt-2 bg-purple-500 hover:bg-purple-600 text-white py-1 rounded text-sm">
                В корзину
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Modal (hidden by default) */}
      <div id="filter-modal" className="fixed inset-0 bg-black bg-opacity-50 z-50 hidden">
        <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white overflow-y-auto">
          <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
            <h2 className="text-lg font-bold">Фильтры</h2>
            <button onClick={() => document.getElementById("filter-modal")?.classList.add("hidden")}>
              <X size={24} />
            </button>
          </div>

          <div className="p-4">
            {/* Categories */}
            <div className="mb-6 border-b pb-4">
              <h3 className="font-medium mb-3">Категория</h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <label key={category} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(category)}
                      onChange={() => toggleCategory(category)}
                      className="mr-2 h-4 w-4"
                    />
                    <span>{category}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-6 border-b pb-4">
              <h3 className="font-medium mb-3">Цена</h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="От"
                  value={filters.priceRange.min || ""}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      priceRange: { ...prev.priceRange, min: Number(e.target.value) || 0 },
                    }))
                  }
                  className="border rounded p-2 w-full"
                />
                <input
                  type="number"
                  placeholder="До"
                  value={filters.priceRange.max || ""}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      priceRange: { ...prev.priceRange, max: Number(e.target.value) || 2000 },
                    }))
                  }
                  className="border rounded p-2 w-full"
                />
              </div>
            </div>

            {/* Brands */}
            <div className="mb-6 border-b pb-4">
              <h3 className="font-medium mb-3">Бренд</h3>
              <div className="space-y-2">
                {brands.map((brand) => (
                  <label key={brand} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.brands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="mr-2 h-4 w-4"
                    />
                    <span>{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-6">
              <button
                onClick={clearFilters}
                className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700"
              >
                Сбросить
              </button>
              <button
                onClick={() => document.getElementById("filter-modal")?.classList.add("hidden")}
                className="flex-1 py-2 px-4 bg-purple-500 text-white rounded-lg"
              >
                Применить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
