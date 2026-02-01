"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { User, ShoppingCart } from "lucide-react"
import { useCart } from "@/context/cart-context"

type Category = {
  id: string
  name: string
  href: string
  fullName?: string
}

export function CategoryTabs() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(true)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { totalItems } = useCart()
  const [mainCategories, setMainCategories] = useState<Category[]>([
    { id: "promotions", name: "Промоции", href: "/promotions" },
  ])

  useEffect(() => {
    const handleMobileMenuState = (event: CustomEvent) => {
      setIsMobileMenuOpen(event.detail.isOpen)
    }

    window.addEventListener("mobileMenuState" as any, handleMobileMenuState)

    return () => {
      window.removeEventListener("mobileMenuState" as any, handleMobileMenuState)
    }
  }, [])

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true)
      try {
        const response = await fetch("/api/main-categories")
        const data = await response.json()

        if (data.data && Array.isArray(data.data)) {
          const categories: Category[] = [{ id: "promotions", name: "Промоции", href: "/promotions" }]
          const uniqueCategoryNames = new Set<string>()
          uniqueCategoryNames.add("Промоции")

          data.data.forEach((cat: any) => {
            if (cat.name) {
              const fullName = cat.name.trim()
              const mainCategoryName = fullName.split("|")[0].trim()

              if (!uniqueCategoryNames.has(mainCategoryName)) {
                uniqueCategoryNames.add(mainCategoryName)

                categories.push({
                  id: cat.id || `cat-${mainCategoryName}`,
                  name: mainCategoryName,
                  href: `/catalog?category=${encodeURIComponent(fullName)}`,
                  fullName: fullName,
                })
              }
            }
          })

          setMainCategories(categories)
        }
      } catch (error) {
        console.error("Error fetching categories:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()
  }, [])

  const isActive = (href: string, fullName?: string) => {
    if (href === "/promotions" && pathname === "/promotions") {
      return true
    }

    if (pathname === "/catalog") {
      const category = searchParams.get("category")
      if (!category) return false

      if (fullName) {
        return category === fullName
      }

      return href.includes(`category=${category}`)
    }

    return false
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  if (isMobileMenuOpen) {
    return null
  }

  return (
    <div className="w-full bg-white border-b border-gray-200 md:hidden sticky top-[120px] z-[9001]">
      <div className="flex items-stretch h-12">
        <Link
          href="/account"
          className="flex items-center justify-center bg-[#00a046] text-white px-6 rounded-bl-2xl rounded-br-2xl"
        >
          <User size={20} strokeWidth={2} />
        </Link>

        <button
          onClick={toggleMenu}
          className="flex-1 flex items-center justify-center bg-white text-gray-800 font-medium text-base"
        >
          <div className="flex items-center gap-2">
            <div className="flex flex-col gap-0.5">
              <div className="w-1 h-1 rounded-full bg-gray-800"></div>
              <div className="w-1 h-1 rounded-full bg-gray-800"></div>
              <div className="w-1 h-1 rounded-full bg-gray-800"></div>
            </div>
            <span>Меню</span>
          </div>
        </button>

        <Link
          href="/cart"
          className="flex items-center justify-center bg-[#0c4ba0] text-white px-6 rounded-bl-2xl rounded-br-2xl relative"
        >
          <ShoppingCart size={20} strokeWidth={2} />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 bg-white text-[#0c4ba0] text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </Link>
      </div>

      {isMenuOpen && (
        <div className="bg-white border-t border-gray-200">
          <div className="overflow-x-auto scrollbar-none">
            <div className="flex whitespace-nowrap px-2 py-2">
              {isLoading
                ? Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="inline-block px-4 py-2 animate-pulse bg-gray-200 rounded-md mx-1 h-8 w-16"
                      ></div>
                    ))
                : mainCategories.map((category) => (
                    <Link
                      key={category.id}
                      href={category.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={cn(
                        "inline-block px-4 py-2 text-sm font-medium hover:text-[#00a046] transition-colors",
                        isActive(category.href, category.fullName)
                          ? "text-black border-b-2 border-black"
                          : "text-gray-600",
                      )}
                    >
                      {category.name}
                    </Link>
                  ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
