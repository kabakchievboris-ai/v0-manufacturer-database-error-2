"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Menu,
  Drill,
  Hammer,
  UtensilsCrossed,
  Sofa,
  Lightbulb,
  PaintBucket,
  Bath,
  Flower,
  X,
  Phone,
  ShoppingCart,
} from "lucide-react"
import { motion } from "framer-motion"
import { getCategoriesData } from "@/app/catalog/data"
import { useCart } from "@/context/cart-context"

const getCategoryIcon = (categoryName: string) => {
  const name = categoryName.toLowerCase()
  if (name.includes("градина")) return <Flower size={20} />
  if (name.includes("машини") || name.includes("инструмент")) return <Drill size={20} />
  if (name.includes("подови") || name.includes("покрития")) return <Hammer size={20} />
  if (name.includes("строителство")) return <Hammer size={20} />
  if (name.includes("кухня")) return <UtensilsCrossed size={20} />
  if (name.includes("мебел")) return <Sofa size={20} />
  if (name.includes("осветление")) return <Lightbulb size={20} />
  if (name.includes("бои") || name.includes("лакове")) return <PaintBucket size={20} />
  if (name.includes("баня")) return <Bath size={20} />
  if (name.includes("телефони")) return <Phone size={20} />
  return <Flower size={20} />
}

const createSlug = (name: string) => {
  return name.toLowerCase().replace(/\s+/g, "-")
}

export function DesktopCategoriesMenu() {
  const [categories, setCategories] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [sidebarWidth, setSidebarWidth] = useState(220)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const { totalItems } = useCart()

  useEffect(() => {
    const updateSidebarWidth = () => {
      if (buttonRef.current) {
        setSidebarWidth(buttonRef.current.offsetWidth)
      }
    }

    updateSidebarWidth()
    window.addEventListener("resize", updateSidebarWidth)

    return () => {
      window.removeEventListener("resize", updateSidebarWidth)
    }
  }, [])

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }

    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isMenuOpen])

  useEffect(() => {
    async function fetchCategories() {
      try {
        setIsLoading(true)
        const data = await getCategoriesData()

        if (!data || data.length === 0) {
          setCategories([])
        } else {
          const allMainCategories = data.filter((cat: any) => !cat.parent_id || cat.parent_id === 0 || cat.level === 0)
          const uniqueIds = new Set()
          const mainCategories = allMainCategories.filter((cat: any) => {
            const id = cat.category_id || cat.name_bg || cat.name
            if (!id || uniqueIds.has(id)) {
              return false
            }
            uniqueIds.add(id)
            return true
          })
          setCategories(mainCategories)
        }
      } catch (error) {
        console.error("Error fetching categories for desktop menu:", error)
        setCategories([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  if (isLoading) {
    return (
      <div className="hidden md:block bg-white shadow-sm border-b border-gray-200 sticky top-0 z-[8999]">
        <div className="container mx-auto">
          <div className="h-12 flex items-center justify-center">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#1a4ba0] border-t-transparent"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="hidden md:block bg-white shadow-sm border-b border-gray-200 sticky top-[80px] z-[8999]">
      <div className="flex items-center justify-between h-12 relative">
        <button
          ref={buttonRef}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`group relative flex items-center gap-2 px-6 h-full transition-colors font-medium rounded-bl-2xl rounded-br-2xl font-montserrat overflow-hidden ${
            isMenuOpen
              ? "bg-white text-gray-900 hover:bg-gray-100"
              : "bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white"
          }`}
        >
          {!isMenuOpen && (
            <span className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
          )}
          <Menu size={18} className="relative z-10" />
          <span className="relative z-10">Всички продукти</span>
        </button>

        <nav
          className={`flex items-center gap-8 flex-1 justify-start ml-8 font-montserrat px-4 h-full transition-colors ${
            isMenuOpen ? "bg-[#429241]" : "bg-transparent"
          }`}
        >
          <Link
            href="/deals"
            className={`transition-colors text-sm font-medium whitespace-nowrap ${
              isMenuOpen ? "text-transparent" : "text-gray-700 hover:text-[#1a4ba0]"
            }`}
          >
            Купи изгодно
          </Link>
          <Link
            href="/careers"
            className={`transition-colors text-sm font-medium whitespace-nowrap ${
              isMenuOpen ? "text-transparent" : "text-gray-700 hover:text-[#1a4ba0]"
            }`}
          >
            Кариери
          </Link>
          <Link
            href="/services"
            className={`transition-colors text-sm font-medium whitespace-nowrap ${
              isMenuOpen ? "text-transparent" : "text-gray-700 hover:text-[#1a4ba0]"
            }`}
          >
            Услуги
          </Link>
          <Link
            href="/stores"
            className={`transition-colors text-sm font-medium whitespace-nowrap ${
              isMenuOpen ? "text-transparent" : "text-gray-700 hover:text-[#1a4ba0]"
            }`}
          >
            Магазини
          </Link>
          <Link
            href="/partnership"
            className={`transition-colors text-sm font-medium whitespace-nowrap ${
              isMenuOpen ? "text-transparent" : "text-gray-700 hover:text-[#1a4ba0]"
            }`}
          >
            Партньорство
          </Link>
          <Link
            href="/contact-us"
            className={`transition-colors text-sm font-medium whitespace-nowrap ${
              isMenuOpen ? "text-transparent" : "text-gray-700 hover:text-[#1a4ba0]"
            }`}
          >
            Контакти
          </Link>
        </nav>
        <Link
          href="/cart"
          className={`group relative flex items-center gap-3 px-6 h-full transition-all font-medium font-montserrat overflow-hidden ${
            isMenuOpen
              ? "bg-[#429241]"
              : "bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 rounded-bl-2xl rounded-br-2xl"
          }`}
        >
          {!isMenuOpen && (
            <span className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
          )}
          <ShoppingCart size={20} className={`relative z-10 ${isMenuOpen ? "text-transparent" : "text-white"}`} />
          <span className={`text-base font-semibold relative z-10 ${isMenuOpen ? "text-transparent" : "text-white"}`}>
            Вашата Количка
          </span>
          {totalItems > 0 && (
            <span
              className={`relative z-10 text-sm font-bold rounded-full h-6 w-6 flex items-center justify-center ${
                isMenuOpen ? "bg-transparent text-transparent" : "bg-white text-[#1a4ba0]"
              }`}
            >
              {totalItems}
            </span>
          )}
        </Link>
        {isMenuOpen && (
          <>
            <div
              ref={dropdownRef}
              className="fixed left-0 right-0 bg-white shadow-2xl z-[9999] overflow-y-auto"
              style={{ top: "calc(64px + 48px + 12px)", bottom: 0 }}
              onMouseLeave={() => setIsMenuOpen(false)}
            >
              <motion.div
                className="flex min-h-full"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  className="bg-white border-r border-gray-200 flex flex-col flex-shrink-0"
                  style={{ width: `${sidebarWidth}px` }}
                >
                  <div className="flex-1">
                    <div className="flex flex-col">
                      {categories.map((category, index) => (
                        <button
                          key={category.category_id || category.name_bg}
                          onMouseEnter={() => setHoveredCategory(category.name_bg)}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                            hoveredCategory === category.name_bg
                              ? "bg-[#2d3132] text-white font-medium"
                              : "text-gray-700 hover:bg-[#2d3132] hover:text-white"
                          } ${index !== categories.length - 1 ? "border-b border-[#e4e4e4]" : ""}`}
                        >
                          {category.image ? (
                            <div className="w-6 h-6 relative flex-shrink-0 rounded overflow-hidden">
                              <Image
                                src={category.image || "/placeholder.svg"}
                                alt={category.name_bg}
                                fill
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <span className={hoveredCategory === category.name_bg ? "text-white" : "text-gray-600"}>
                              {getCategoryIcon(category.name_bg)}
                            </span>
                          )}
                          <span className="flex-1">{category.name_bg}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full bg-[#1a4ba0] text-white py-3 px-4 flex items-center justify-center gap-2 hover:bg-[#153a7f] transition-colors font-medium sticky bottom-0 rounded-bl-2xl rounded-br-2xl"
                  >
                    <X size={18} />
                    <span>Затвори</span>
                  </button>
                </div>
                <div className="flex-1 bg-[#429241] overflow-y-auto mega-menu-scroll no-scrollbar">
                  <div className="p-8">
                    {hoveredCategory ? (
                      <div>
                        <h2 className="text-2xl font-bold text-white mb-6">{hoveredCategory}</h2>
                        <div className="grid grid-cols-2 gap-x-12 gap-y-4">
                          {categories
                            .find((cat) => cat.name_bg === hoveredCategory)
                            ?.subcategories?.map((subcat: any) => (
                              <Link
                                key={subcat.category_id || subcat.name_bg}
                                href={`/sub-category/${createSlug(subcat.name_bg)}`}
                                className="text-white/80 hover:text-white transition-colors text-sm py-1"
                                onClick={() => setIsMenuOpen(false)}
                              >
                                {subcat.name_bg}
                              </Link>
                            ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-white/60">
                        <p>Посочете категория, за да видите подкатегориите</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default DesktopCategoriesMenu
