"use client"

import type React from "react"

import { useState } from "react"
import { ChevronUp, ChevronDown } from "lucide-react"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

interface Brand {
  manufacturer: string
}

interface DesktopFilterPanelProps {
  filters: any
  setFilters: (filters: any) => void
  priceRange: { min: number; max: number }
  availableBrands: string[]
  subcategories: string[]
}

export function DesktopFilterPanel({
  filters,
  setFilters,
  priceRange,
  availableBrands,
  subcategories,
}: DesktopFilterPanelProps) {
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    brands: true,
    subcategories: true,
  })

  const [localPriceRange, setLocalPriceRange] = useState([filters.minPrice || 0, filters.maxPrice || priceRange.max])

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const handlePriceChange = (values: number[]) => {
    setLocalPriceRange(values)
    setFilters({
      ...filters,
      minPrice: values[0],
      maxPrice: values[1],
    })
  }

  const handleMinPriceInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value)
    setLocalPriceRange([value, localPriceRange[1]])
    setFilters({ ...filters, minPrice: value })
  }

  const handleMaxPriceInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value)
    setLocalPriceRange([localPriceRange[0], value])
    setFilters({ ...filters, maxPrice: value })
  }

  const handleBrandToggle = (brand: string) => {
    const currentBrands = filters.brands || []
    const newBrands = currentBrands.includes(brand)
      ? currentBrands.filter((b: string) => b !== brand)
      : [...currentBrands, brand]
    setFilters({ ...filters, brands: newBrands })
  }

  const handleSubcategoryToggle = (subcategory: string) => {
    const currentSubcategories = filters.subcategories || []
    const newSubcategories = currentSubcategories.includes(subcategory)
      ? currentSubcategories.filter((s: string) => s !== subcategory)
      : [...currentSubcategories, subcategory]
    setFilters({ ...filters, subcategories: newSubcategories })
  }

  return (
    <div className="w-full space-y-4">
      {/* Price Filter */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900">Цена</h3>
          <button
            onClick={() => toggleSection("price")}
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            {expandedSections.price ? (
              <ChevronUp className="w-5 h-5 text-green-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-green-500" />
            )}
          </button>
        </div>

        {expandedSections.price && (
          <div className="space-y-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">
                {localPriceRange[0]} <span className="text-xs">лв.</span>
              </span>
              <span className="text-gray-500">
                {localPriceRange[1]} <span className="text-xs">лв.</span>
              </span>
            </div>

            <div className="px-2">
              <Slider
                value={localPriceRange}
                onValueChange={handlePriceChange}
                min={0}
                max={priceRange.max}
                step={1}
                className="[&_[role=slider]]:h-12 [&_[role=slider]]:w-12 [&_[role=slider]]:border-4 [&_[role=slider]]:border-white [&_[role=slider]]:shadow-lg [&_[role=slider]]:bg-green-500 [&_.relative]:h-2 [&_.relative]:bg-green-200"
              />
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Input
                type="number"
                value={localPriceRange[0]}
                onChange={handleMinPriceInput}
                className="flex-1 h-14 rounded-full border-2 border-gray-200 text-center text-lg font-medium"
              />
              <span className="text-gray-400 font-medium">-</span>
              <Input
                type="number"
                value={localPriceRange[1]}
                onChange={handleMaxPriceInput}
                className="flex-1 h-14 rounded-full border-2 border-gray-200 text-center text-lg font-medium"
              />
            </div>
          </div>
        )}
      </div>

      {/* Brands Filter - From database */}
      {availableBrands.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Марки</h3>
            <button
              onClick={() => toggleSection("brands")}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              {expandedSections.brands ? (
                <ChevronUp className="w-5 h-5 text-green-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-green-500" />
              )}
            </button>
          </div>

          {expandedSections.brands && (
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {availableBrands.map((brand) => (
                <div key={brand} className="flex items-center gap-3">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={(filters.brands || []).includes(brand)}
                    onCheckedChange={() => handleBrandToggle(brand)}
                    className="h-6 w-6 rounded-md border-2 border-gray-300 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                  />
                  <label htmlFor={`brand-${brand}`} className="text-base font-medium text-gray-700 cursor-pointer">
                    {brand}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subcategories Filter - From database */}
      {subcategories.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Категории</h3>
            <button
              onClick={() => toggleSection("subcategories")}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              {expandedSections.subcategories ? (
                <ChevronUp className="w-5 h-5 text-green-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-green-500" />
              )}
            </button>
          </div>

          {expandedSections.subcategories && (
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {subcategories.map((subcategory) => (
                <div key={subcategory} className="flex items-center gap-3">
                  <Checkbox
                    id={`subcategory-${subcategory}`}
                    checked={(filters.subcategories || []).includes(subcategory)}
                    onCheckedChange={() => handleSubcategoryToggle(subcategory)}
                    className="h-6 w-6 rounded-md border-2 border-gray-300 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                  />
                  <label
                    htmlFor={`subcategory-${subcategory}`}
                    className="text-base font-medium text-gray-700 cursor-pointer"
                  >
                    {subcategory}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
