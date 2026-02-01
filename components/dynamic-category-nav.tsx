"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  Tag,
  Package,
  Layers,
  Fish,
  Anchor,
  Compass,
  FolderTree,
  Wrench,
  Flower2,
  UtensilsCrossed,
  Bath,
  Flame,
  Square,
  Lightbulb,
  Zap,
  HardHat,
  Paintbrush,
  Sofa,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { getCategoriesData } from "@/app/catalog/data"

// Helper function to map categories to specific catalog pages
const getCatalogUrlForCategory = (categoryPath: string) => {
  // Always return the catalog page with the category parameter
  return `/catalog?category=${encodeURIComponent(categoryPath)}`
}

// Добавяне на повече икони за категориите
const getCategoryIcon = (categoryName: string) => {
  const iconMap: Record<string, any> = {
    // Hardware store categories (matching screenshot)
    "Инструменти и железария": Wrench,
    Градина: Flower2,
    Кухня: UtensilsCrossed,
    Баня: Bath,
    "Отопление, Охлаждане и Вик": Flame,
    "Подови и стенни покрития": Square,
    "Освет­ление": Lightbulb,
    Електроматериали: Zap,
    "Строителни материали": HardHat,
    "Бои и лакове": Paintbrush,
    "Мебели и интериор": Sofa,
    // Fishing categories
    FishPro: Fish,
    Примамки: Tag,
    "Риболов на шаран": Fish,
    "Фидер риболов": Compass,
    "Спининг риболов": Compass,
    "Морски риболов": Anchor,
    "Риболов на плувка": Fish,
    "Тролинг риболов": Anchor,
    "Риболов на сом": Fish,
    "Риболов на щука": Fish,
    "Риболов на пъстърва": Fish,
    Къмпинг: Package,
    "Дрехи за риболов": Layers,
    "Комплекти за риболов": Package,
    Въдици: Tag,
    "Макари за риболов": Compass,
    "Куки за риболов": Anchor,
    "Влакна за риболов": Compass,
    "Монтажи и плувки": Package,
    "Изкуствени примамки": Tag,
    "Аксесоари за риболов": Layers,
    "Захранки и стръв": Package,
    "Облекло за риболов": Layers,
    "Ножове и макети": Tag,
    "Плувки за риболов": Fish,
    Сонари: Compass,
    "Лодки и двигатели": Anchor,
    "Ловни аксесоари": Package,
    // Default icon
    default: Tag,
  }

  const IconComponent = iconMap[categoryName] || iconMap.default
  return <IconComponent size={22} strokeWidth={1.5} className="flex-shrink-0" />
}

// Improved function to handle different data structures and ensure we have main categories
const getMainCategories = (dbCategories: any[]) => {
  console.log(`Processing ${dbCategories?.length || 0} database categories`)

  // Ensure dbCategories is an array
  const validDbCategories = Array.isArray(dbCategories) ? dbCategories : []

  // If we have enough categories from the database, use them
  if (validDbCategories.length > 8) {
    // Make sure we don't have duplicates in the database categories
    const uniqueCategories = []
    const seenNames = new Set()

    for (const category of validDbCategories) {
      // Skip invalid categories
      if (!category || !category.name_bg) continue

      if (!seenNames.has(category.name_bg)) {
        seenNames.add(category.name_bg)
        uniqueCategories.push({
          ...category,
          // Ensure these properties exist
          full_path_bg: category.full_path_bg || category.name_bg,
          subcategories: category.subcategories || [],
          level: category.level || 0,
        })
      }
    }

    console.log(`Returning ${uniqueCategories.length} unique categories from database`)
    return uniqueCategories
  }

  // Otherwise, add static categories
  const staticCategories = [
    {
      name_bg: "Комплекти за риболов",
      full_path_bg: "Комплекти за риболов",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Въдици",
      full_path_bg: "Въдици",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Макари за риболов",
      full_path_bg: "Макари за риболов",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Куки за риболов",
      full_path_bg: "Куки за риболов",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Влакна за риболов",
      full_path_bg: "Влакна за риболов",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Монтажи и плувки",
      full_path_bg: "Монтажи и плувки",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Изкуствени примамки",
      full_path_bg: "Изкуствени примамки",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Аксесоари за риболов",
      full_path_bg: "Аксесоари за риболов",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Захранки и стръв",
      full_path_bg: "Захранки и стръв",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Облекло за риболов",
      full_path_bg: "Облекло за риболов",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Къмпинг",
      full_path_bg: "Къмпинг",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Ножове и макети",
      full_path_bg: "Ножове и макети",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Плувки за риболов",
      full_path_bg: "Плувки за риболов",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Сонари",
      full_path_bg: "Сонари",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Лодки и двигатели",
      full_path_bg: "Лодки и двигатели",
      subcategories: [],
      level: 0,
    },
    {
      name_bg: "Ловни аксесоари",
      full_path_bg: "Ловни аксесоари",
      subcategories: [],
      level: 0,
    },
  ]

  // Combine categories from the database with static ones, avoiding duplicates
  const uniqueCategories = [...validDbCategories] // Start with all db categories
  const existingNames = new Set(validDbCategories.map((cat) => cat.name_bg))

  // Only add static categories that don't already exist
  for (const staticCat of staticCategories) {
    if (!existingNames.has(staticCat.name_bg)) {
      uniqueCategories.push(staticCat)
    }
  }

  console.log(`Returning ${uniqueCategories.length} combined categories (db + static)`)
  return uniqueCategories
}

export function DynamicCategoryNav({
  isMobile = false,
  onCategoryClick,
  className = "",
}: { isMobile?: boolean; onCategoryClick?: () => void; className?: string }) {
  const [categories, setCategories] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const dropdownTimeoutRef = useRef<Record<string, NodeJS.Timeout | null>>({})
  const [hoveredSubcategories, setHoveredSubcategories] = useState<string[]>([])
  const [expandedSubcategories, setExpandedSubcategories] = useState<Record<string, boolean>>({})
  const [debug, setDebug] = useState<string>("")

  // Модифициране на useEffect за зареждане на категории
  useEffect(() => {
    async function fetchCategories() {
      try {
        setIsLoading(true)
        const data = await getCategoriesData()
        console.log("Fetched categories:", data)

        if (!data || data.length === 0) {
          console.warn("No categories returned from API, using static categories")
          setCategories(getMainCategories([]))
        } else {
          // Ensure we have the right data structure
          const processedData = data.map((cat: any) => ({
            ...cat,
            name_bg: cat.name_bg || cat.name || "Unknown Category",
            full_path_bg: cat.full_path_bg || cat.name_bg || cat.name || "Unknown Category",
            subcategories: cat.subcategories || [],
          }))

          // Use the helper function to enhance categories
          const enhancedCategories = getMainCategories(processedData)
          setCategories(enhancedCategories)
        }

        setDebug(JSON.stringify(data?.slice(0, 2) || [], null, 2))
      } catch (error) {
        console.error("Error fetching categories:", error)
        // If there's an error, use only the static categories
        setCategories(getMainCategories([]))
        setDebug(`Error: ${error}`)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()

    // Clear all timeouts on unmount
    return () => {
      Object.values(dropdownTimeoutRef.current).forEach((timeout) => {
        if (timeout) clearTimeout(timeout)
      })
    }
  }, [])

  const toggleCategory = (categoryId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }

    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }))
  }

  const toggleSubcategory = (subcategoryId: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }

    setExpandedSubcategories((prev) => ({
      ...prev,
      [subcategoryId]: !prev[subcategoryId],
    }))
  }

  const handleMouseEnter = (categoryName: string, index: number) => {
    // Clear any existing timeout for this category
    if (dropdownTimeoutRef.current[categoryName]) {
      clearTimeout(dropdownTimeoutRef.current[categoryName])
      dropdownTimeoutRef.current[categoryName] = null
    }

    setActiveDropdown(categoryName)

    // Calculate position for the dropdown
    const categoryElement = categoryRefs.current[`category-${index}`]
    if (categoryElement) {
      const rect = categoryElement.getBoundingClientRect()
      setDropdownPosition({
        top: rect.bottom,
        left: rect.left,
      })
    }
  }

  const handleMouseLeave = (categoryName: string) => {
    // Set a timeout to close the dropdown
    dropdownTimeoutRef.current[categoryName] = setTimeout(() => {
      if (activeDropdown === categoryName) {
        setActiveDropdown(null)
        setHoveredSubcategories([])
      }
    }, 300) // 300ms delay before closing
  }

  const handleDropdownMouseEnter = (categoryName: string) => {
    // Clear the timeout when entering the dropdown
    if (dropdownTimeoutRef.current[categoryName]) {
      clearTimeout(dropdownTimeoutRef.current[categoryName])
      dropdownTimeoutRef.current[categoryName] = null
    }
  }

  const handleDropdownMouseLeave = (categoryName: string) => {
    // Set a timeout to close the dropdown when leaving it
    dropdownTimeoutRef.current[categoryName] = setTimeout(() => {
      if (activeDropdown === categoryName) {
        setActiveDropdown(null)
        setHoveredSubcategories([])
      }
    }, 300)
  }

  const handleSubcategoryMouseEnter = (subcategoryId: string) => {
    // Clear any existing timeouts
    Object.values(dropdownTimeoutRef.current).forEach((timeout) => {
      if (timeout) clearTimeout(timeout)
    })

    // Add this subcategory to the hovered list
    setHoveredSubcategories((prev) => {
      if (!prev.includes(subcategoryId)) {
        return [...prev, subcategoryId]
      }
      return prev
    })
  }

  const handleSubcategoryMouseLeave = (subcategoryId: string) => {
    // Add a small delay before removing from hovered list
    dropdownTimeoutRef.current[subcategoryId] = setTimeout(() => {
      setHoveredSubcategories((prev) => prev.filter((id) => id !== subcategoryId))
    }, 100)
  }

  useEffect(() => {
    return () => {
      // Clear all subcategory timeouts on unmount
      Object.keys(dropdownTimeoutRef.current).forEach((key) => {
        if (dropdownTimeoutRef.current[key]) {
          clearTimeout(dropdownTimeoutRef.current[key])
        }
      })
    }
  }, [])

  if (isLoading) {
    return (
      <div className="p-4 text-center">
        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-red-600 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
        <span className="ml-2 text-gray-600">Loading categories...</span>
      </div>
    )
  }

  // Improved recursive function to render mobile subcategories with better visibility
  const renderMobileSubcategories = (subcategories: any[], parentId: string, level = 1) => {
    if (!subcategories || subcategories.length === 0) return null

    return (
      <AnimatePresence>
        {expandedCategories[parentId] && (
          <motion.div
            className={`overflow-hidden bg-white text-black`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: "relative",
              zIndex: 10,
              marginLeft: `${level * 12}px`,
              borderLeft: `2px solid ${level === 1 ? "#bae6fd" : level === 2 ? "#93c5fd" : "#a5b4fc"}`,
            }}
          >
            {subcategories.map((subcat: any, idx) => {
              const subcatId = `${parentId}_${subcat.name_bg}_${idx}_level_${level}`
              const hasChildren = subcat.subcategories && subcat.subcategories.length > 0
              const isExpanded = expandedCategories[subcatId]

              return (
                <div key={subcat.full_path_bg || subcatId} className="my-1">
                  <div className={`rounded-md overflow-hidden ${hasChildren && isExpanded ? "bg-white mb-1" : ""}`}>
                    <div className="flex items-center">
                      <Link
                        href={getCatalogUrlForCategory(subcat.full_path_bg)}
                        onClick={onCategoryClick}
                        className={`flex-grow py-2 px-3 text-sm flex items-center text-black hover:bg-sky-50 ${
                          level === 2 ? "font-medium" : level === 3 ? "text-xs" : ""
                        }`}
                      >
                        {hasChildren ? (
                          <FolderTree
                            size={level === 1 ? 16 : level === 2 ? 14 : 12}
                            className={`mr-2 flex-shrink-0 ${
                              level === 1 ? "text-blue-500" : level === 2 ? "text-sky-500" : "text-indigo-500"
                            }`}
                          />
                        ) : (
                          <ChevronRight
                            size={level === 1 ? 14 : level === 2 ? 12 : 10}
                            className="mr-2 text-sky-500 flex-shrink-0"
                          />
                        )}
                        <span className="flex-grow">{subcat.name_bg}</span>
                        {hasChildren && null}
                      </Link>

                      {hasChildren && (
                        <button
                          className={`px-3 py-2 flex items-center justify-center ${
                            isExpanded ? "bg-sky-50" : "bg-white hover:bg-sky-50"
                          }`}
                          onClick={(e) => toggleCategory(subcatId, e)}
                          aria-label={isExpanded ? "Collapse subcategories" : "Expand subcategories"}
                        >
                          <ChevronDown
                            size={level === 1 ? 16 : level === 2 ? 14 : 12}
                            className={`transition-transform duration-200 ${isExpanded ? "rotate-180" : ""} text-sky-500`}
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Recursively render next level with improved styling */}
                  {hasChildren && renderMobileSubcategories(subcat.subcategories, subcatId, level + 1)}
                </div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    )
  }

  // Mobile version - Blue menu design only (matching screenshot)
  if (isMobile) {
    return (
      <div className="bg-[#1e5799]">
        {categories.map((category, index) => {
          const categoryId = category.main_category_id || category.name_bg || `category-${index}`
          const hasChildren = category.subcategories && category.subcategories.length > 0
          const isExpanded = expandedCategories[categoryId]

          return (
            <div key={categoryId}>
              {/* Category item */}
              <div className="flex items-center border-b border-white/10">
                <Link
                  href={getCatalogUrlForCategory(category.full_path_bg || category.name_bg)}
                  onClick={onCategoryClick}
                  className="flex-1 flex items-center gap-4 px-4 py-4 text-white hover:bg-white/5 transition-colors"
                >
                  <span className="text-white/90">{getCategoryIcon(category.name_bg)}</span>
                  <span className="text-base font-normal">{category.name_bg}</span>
                </Link>

                {hasChildren && (
                  <button
                    className="px-4 py-4 text-white hover:bg-white/5 transition-colors"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      toggleCategory(categoryId, e)
                    }}
                    aria-label={isExpanded ? "Collapse category" : "Expand category"}
                  >
                    {isExpanded ? <Minus size={20} /> : <Plus size={20} />}
                  </button>
                )}
              </div>

              {/* Expanded subcategories */}
              <AnimatePresence>
                {isExpanded && hasChildren && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden bg-[#164a7a]"
                  >
                    {category.subcategories.map((subcat: any, subIdx: number) => {
                      const subcatId = `${categoryId}_${subcat.name_bg}_${subIdx}`
                      const hasSubChildren = subcat.subcategories && subcat.subcategories.length > 0
                      const isSubExpanded = expandedCategories[subcatId]

                      return (
                        <div key={subcatId}>
                          <div className="flex items-center border-b border-white/5">
                            <Link
                              href={getCatalogUrlForCategory(subcat.full_path_bg || subcat.name_bg)}
                              onClick={onCategoryClick}
                              className="flex-1 flex items-center gap-3 px-6 py-3 text-white/90 hover:bg-white/5 transition-colors text-sm"
                            >
                              <ChevronRight size={14} className="text-white/50" />
                              <span>{subcat.name_bg}</span>
                            </Link>

                            {hasSubChildren && (
                              <button
                                className="px-4 py-3 text-white/70 hover:bg-white/5 transition-colors"
                                onClick={(e) => {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  toggleCategory(subcatId, e)
                                }}
                              >
                                {isSubExpanded ? <Minus size={16} /> : <Plus size={16} />}
                              </button>
                            )}
                          </div>

                          {/* Third level subcategories */}
                          <AnimatePresence>
                            {isSubExpanded && hasSubChildren && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden bg-[#0d3a5c]"
                              >
                                {subcat.subcategories.map((subSubcat: any, subSubIdx: number) => (
                                  <Link
                                    key={`${subcatId}_${subSubIdx}`}
                                    href={getCatalogUrlForCategory(subSubcat.full_path_bg || subSubcat.name_bg)}
                                    onClick={onCategoryClick}
                                    className="flex items-center gap-2 px-8 py-2.5 text-white/80 hover:bg-white/5 transition-colors text-sm border-b border-white/5"
                                  >
                                    <ChevronRight size={12} className="text-white/40" />
                                    <span>{subSubcat.name_bg}</span>
                                  </Link>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    )
  }

  // Redesigned renderDesktopSubcategories function
  const renderDesktopSubcategories = (subcategories: any[], level = 1) => {
    if (!subcategories || subcategories.length === 0) return null

    return (
      <div className="flex flex-col space-y-1 w-full">
        {subcategories.map((subcat: any, idx: number) => {
          const subcatId = `subcat-${subcat.full_path_bg}-${idx}-level-${level}`
          const hasChildren = subcat.subcategories && subcat.subcategories.length > 0
          const isExpanded = expandedSubcategories[subcatId] || hoveredSubcategories.includes(subcatId)

          return (
            <div
              key={subcat.full_path_bg || subcatId}
              className="relative w-full"
              onMouseEnter={() => handleSubcategoryMouseEnter(subcatId)}
              onMouseLeave={() => handleSubcategoryMouseLeave(subcatId)}
            >
              <div className="flex items-stretch w-full">
                <Link href={getCatalogUrlForCategory(subcat.full_path_bg)} className="flex-grow">
                  <motion.div
                    className={`py-2 px-3 text-sm hover:bg-gray-50 text-gray-700 cursor-pointer flex items-center rounded-md transition-all duration-200 border border-transparent hover:border-gray-200 ${
                      level === 2 ? "pl-5" : level === 3 ? "pl-7" : ""
                    } ${hoveredSubcategories.includes(subcatId) ? "bg-gray-50 border-gray-200" : ""}`}
                    whileHover={{ x: 3, backgroundColor: "#f9fafb" }}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx }}
                  >
                    {hasChildren ? (
                      <FolderTree
                        size={level === 1 ? 14 : level === 2 ? 12 : 10}
                        className={`mr-2 ${
                          level === 1 ? "text-blue-500" : level === 2 ? "text-green-500" : "text-purple-500"
                        }`}
                      />
                    ) : (
                      <ChevronRight
                        size={level === 1 ? 14 : level === 2 ? 12 : 10}
                        className={`mr-2 ${
                          level === 1 ? "text-gray-500" : level === 2 ? "text-gray-400" : "text-gray-300"
                        }`}
                      />
                    )}
                    <span className={`flex-grow ${level === 3 ? "text-xs" : ""}`}>{subcat.name_bg}</span>
                    {hasChildren &&
                      /* Remove subcategory count in nested subcategories */
                      /*
                      <span
                        className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${
                          level === 1
                            ? "bg-blue-100 text-blue-800"
                            : level === 2
                              ? "bg-green-100 text-green-800"
                            : "bg-purple-100 text-purple-800"
                        }`}
                      >
                        {subcat.subcategories.length}
                      </span>
                      */
                      null}
                  </motion.div>
                </Link>

                {hasChildren && (
                  <button
                    onClick={(e) => toggleSubcategory(subcatId, e)}
                    className={`px-3 flex items-center justify-center rounded-r-md ${
                      isExpanded
                        ? level === 1
                          ? "bg-blue-100"
                          : level === 2
                            ? "bg-green-100"
                            : "bg-purple-100"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                    aria-label={isExpanded ? "Collapse subcategory" : "Expand subcategory"}
                  >
                    <ChevronDown
                      size={level === 1 ? 14 : level === 2 ? 12 : 10}
                      className={`transition-transform duration-200 ${isExpanded ? "rotate-180" : ""} ${
                        level === 1 ? "text-blue-600" : level === 2 ? "text-green-600" : "text-purple-600"
                      }`}
                    />
                  </button>
                )}
              </div>

              {/* Nested subcategories - now displayed directly below the parent */}
              {hasChildren && (
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      className={`pl-4 mt-1 border-l-2 ${
                        level === 1 ? "border-blue-100" : level === 2 ? "border-green-100" : "border-purple-100"
                      }`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {renderDesktopSubcategories(subcat.subcategories, level + 1)}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // Desktop version with recursive subcategory rendering
  return (
    <>
      <div className="flex-1 overflow-x-auto scrollbar-thin bg-[#0ea5e9]">
        <div className="flex space-x-4 py-2 min-w-max px-2">
          {categories.map((category, index) => (
            <div
              key={category.full_path_bg || `category-${index}`}
              className="relative"
              ref={(el) => (categoryRefs.current[`category-${index}`] = el)}
              onMouseEnter={() => handleMouseEnter(category.name_bg, index)}
              onMouseLeave={() => handleMouseLeave(category.name_bg)}
            >
              <Link href={getCatalogUrlForCategory(category.full_path_bg)}>
                <motion.button
                  className="text-white py-2 px-4 text-base font-medium rounded-md hover:bg-[#0ea5e9] transition-colors whitespace-nowrap flex items-center border border-transparent hover:border-white"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                  whileHover={{ backgroundColor: "#0ea5e9", borderColor: "white" }}
                >
                  <span className="mr-2 text-[#00a046]">{getCategoryIcon(category.name_bg)}</span>
                  {category.name_bg}
                  {category.subcategories && category.subcategories.length > 0 && (
                    /* Replace subcategory count with just the ChevronDown icon */
                    /*
                    <>
                      <span className="ml-1.5 text-xs bg-red-100 text-red-800 px-1.5 py-0.5 rounded-full">
                        {category.subcategories.length}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`ml-1 transition-transform duration-200 ${
                          activeDropdown === category.name_bg ? "rotate-180" : ""
                        }`}
                      />
                    </>
                    */
                    <ChevronDown
                      size={16}
                      className={`ml-1 transition-transform duration-200 ${
                        activeDropdown === category.name_bg ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </motion.button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Dropdown Menu with better hover behavior */}
      <AnimatePresence>
        {activeDropdown && categories.find((c) => c.name_bg === activeDropdown)?.subcategories?.length > 0 && (
          <motion.div
            className="fixed bg-white shadow-xl rounded-lg border border-gray-200 overflow-hidden"
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              zIndex: 2147483647,
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
              minWidth: "400px",
              maxWidth: "500px",
              maxHeight: "85vh",
              overflowY: "auto",
            }}
            onMouseEnter={() => handleDropdownMouseEnter(activeDropdown)}
            onMouseLeave={() => handleDropdownMouseLeave(activeDropdown)}
          >
            <div className="py-3 px-4 bg-gradient-to-r from-gray-800 to-gray-700 text-white font-medium rounded-t-lg sticky top-0 z-10">
              <div className="flex items-center">
                <span className="mr-2 opacity-90">{getCategoryIcon(activeDropdown)}</span>
                <span>{activeDropdown}</span>
              </div>
            </div>

            <div className="p-3">
              {/* Featured subcategory if available */}
              {categories.find((c) => c.name_bg === activeDropdown)?.subcategories?.length > 0 && (
                <div className="mb-4">
                  <Link href={getCatalogUrlForCategory(activeDropdown)}>
                    <motion.div className="bg-white rounded-xl overflow-hidden" whileHover={{ scale: 1.02 }}>
                      <span className="text-gray-800 font-medium">View All {activeDropdown} Products</span>
                    </motion.div>
                  </Link>
                </div>
              )}

              {/* Render subcategories recursively */}
              {renderDesktopSubcategories(categories.find((c) => c.name_bg === activeDropdown)?.subcategories || [])}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
