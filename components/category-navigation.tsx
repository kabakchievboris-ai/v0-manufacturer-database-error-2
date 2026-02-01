"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ChevronDown, ChevronRight } from "lucide-react"

interface Category {
  category_id: number
  name_bg: string
  image?: string
  subcategories: Category[]
}

export default function CategoryNavigation() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedCategories, setExpandedCategories] = useState<number[]>([])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || ""
        const response = await fetch(`${apiUrl}/api/categories/hierarchical`)

        if (!response.ok) {
          throw new Error("Failed to fetch categories")
        }

        const data = await response.json()
        setCategories(data.categories || [])
      } catch (err) {
        console.error("Error fetching categories:", err)
        setError("Failed to load categories. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  const toggleCategory = (categoryId: number) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId],
    )
  }

  const renderCategory = (category: Category) => {
    const hasSubcategories = category.subcategories && category.subcategories.length > 0
    const isExpanded = expandedCategories.includes(category.category_id)

    return (
      <li key={category.category_id} className="relative">
        <div className="flex items-center justify-between py-2 px-4 hover:bg-gray-100">
          <Link href={`/category/${category.category_id}`} className="flex-grow text-gray-800 hover:text-blue-600">
            {category.name_bg}
          </Link>

          {hasSubcategories && (
            <button
              onClick={() => toggleCategory(category.category_id)}
              className="p-1 text-gray-500 hover:text-gray-800"
              aria-expanded={isExpanded}
              aria-label={isExpanded ? "Collapse category" : "Expand category"}
            >
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
          )}
        </div>

        {hasSubcategories && isExpanded && (
          <ul className="pl-4 border-l border-gray-200">{category.subcategories.map(renderCategory)}</ul>
        )}
      </li>
    )
  }

  if (loading) {
    return <div className="p-4 text-center">Loading categories...</div>
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">{error}</div>
  }

  if (categories.length === 0) {
    return <div className="p-4 text-center">No categories found</div>
  }

  return (
    <nav className="category-navigation border rounded-lg overflow-hidden">
      <div className="bg-gray-100 py-2 px-4 font-medium border-b">Browse Categories</div>
      <ul className="divide-y divide-gray-200">{categories.map(renderCategory)}</ul>
    </nav>
  )
}
