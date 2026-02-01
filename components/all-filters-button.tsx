"use client"

import { useState } from "react"
import { FilterSidebar } from "@/app/catalog/filter-sidebar"
import { SlidersHorizontal } from "lucide-react"

// Добавяме нови интерфейси за по-подробни филтри
interface AttributeFilter {
  name: string
  values: string[]
}

interface CategorySpecificFilters {
  attributes: AttributeFilter[]
  features: string[]
  materials: string[]
  sizes: string[]
  colors: string[]
  weights: string[]
  powerRatings?: string[]
  lengths?: string[]
  technologies?: string[]
}

// Разширяваме интерфейса AllFiltersButtonProps
interface AllFiltersButtonProps {
  filters: any
  setFilters: (filters: any) => void
  productCount: number
  categoryPath: string
  className?: string
  categorySpecificFilters?: CategorySpecificFilters
}

export function AllFiltersButton({
  filters,
  setFilters,
  productCount,
  categoryPath,
  className = "",
  categorySpecificFilters,
}: AllFiltersButtonProps) {
  const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsFilterSidebarOpen(true)}
        className={`flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors ${className}`}
      >
        <SlidersHorizontal size={16} />
        <span>Всички филтри</span>
      </button>

      <FilterSidebar
        isOpen={isFilterSidebarOpen}
        onClose={() => setIsFilterSidebarOpen(false)}
        filters={filters}
        setFilters={setFilters}
        productCount={productCount}
        categoryPath={categoryPath}
        categorySpecificFilters={categorySpecificFilters}
      />
    </>
  )
}
