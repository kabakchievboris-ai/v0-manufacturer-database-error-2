"use client"

import type React from "react"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Tag,
  Package,
  Layers,
  Fish,
  Anchor,
  Compass,
  ShoppingBag,
  Tent,
  PocketKnifeIcon as Knife,
  Droplet,
  SirenIcon as Sonar,
  SailboatIcon as Boat,
  Target,
  Loader2,
} from "lucide-react"
import { getCategoriesData } from "@/app/catalog/data"

// Функция за получаване на URL за категория
const getCatalogUrlForCategory = (categoryPath: string) => {
  return `/catalog?category=${encodeURIComponent(categoryPath)}`
}

// Структура на категория
interface Category {
  name_bg: string
  full_path_bg: string
  icon?: React.ReactNode
  color?: string
}

// Функция за получаване на икона според името на категорията
const getCategoryIcon = (categoryName: string) => {
  const iconMap: Record<string, any> = {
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
    Къмпинг: Tent,
    "Дрехи за риболов": Layers,
    "Комплекти за риболов": Package,
    Въдици: Fish,
    "Макари за риболов": Compass,
    "Куки за риболов": Anchor,
    "Влакна за риболов": Compass,
    "Монтажи и плувки": Droplet,
    "Изкуствени примамки": Tag,
    "Аксесоари за риболов": ShoppingBag,
    "Захранки и стръв": Package,
    "Облекло за риболов": Layers,
    "Ножове и макети": Knife,
    "Плувки за риболов": Droplet,
    Сонари: Sonar,
    "Лодки и двигатели": Boat,
    "Ловни аксесоари": Target,
    // Default icon
    default: ShoppingBag,
  }

  const IconComponent = iconMap[categoryName] || iconMap.default
  return IconComponent
}

// Функция за получаване на цвят според името на категорията
const getCategoryColor = (categoryName: string) => {
  const name = categoryName.toLowerCase()

  if (name.includes("комплект")) return "bg-blue-500"
  if (name.includes("въдиц")) return "bg-green-500"
  if (name.includes("макар")) return "bg-orange-500"
  if (name.includes("кук")) return "bg-red-500"
  if (name.includes("влакн")) return "bg-blue-500"
  if (name.includes("монтаж") || name.includes("плувк")) return "bg-purple-500"
  if (name.includes("примамк")) return "bg-yellow-500"
  if (name.includes("аксесоар")) return "bg-gray-500"
  if (name.includes("захранк") || name.includes("стръв")) return "bg-green-500"
  if (name.includes("облекл") || name.includes("дрехи")) return "bg-blue-500"
  if (name.includes("къмпинг")) return "bg-amber-700"
  if (name.includes("нож")) return "bg-gray-600"
  if (name.includes("сонар")) return "bg-teal-500"
  if (name.includes("лодк")) return "bg-blue-600"
  if (name.includes("ловн")) return "bg-orange-500"
  if (name.includes("риболов")) return "bg-red-600"
  if (name.includes("фидер")) return "bg-red-700"
  if (name.includes("спининг")) return "bg-red-800"
  if (name.includes("морски")) return "bg-blue-700"
  if (name.includes("шаран")) return "bg-red-500"
  if (name.includes("щука")) return "bg-red-600"

  // Ако не намерим съвпадение, връщаме стандартен цвят
  return "bg-gray-500"
}

// Масив с предефинирани категории, които искаме да покажем
const predefinedCategories = [
  "Примамки",
  "Риболов на сом",
  "Риболов на шаран",
  "Риболов на щука",
  "Риболов на плувка",
  "Фидер риболов",
  "Спининг риболов",
  "Морски риболов",
  "FishPro",
  "Въдици",
  "Макари за риболов",
  "Куки за риболов",
  "Влакна за риболов",
  "Сонари",
  "Лодки и двигатели",
  "Къмпинг",
]

export function ShopByCategory() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoading(true)
        // Използваме същата функция за извличане на категории като в навигационната лента
        const data = await getCategoriesData()

        if (data && data.length > 0) {
          // Създаваме Map за бързо търсене на категории по име
          const categoryMap = new Map<string, Category>()

          // Добавяме всички категории в Map-а
          data.forEach((cat) => {
            categoryMap.set(cat.name_bg, cat)
          })

          // Филтрираме само уникалните категории от предефинирания списък
          const uniqueCategories: Category[] = []
          const addedNames = new Set<string>()

          // Първо добавяме категориите от предефинирания списък, ако съществуват
          for (const catName of predefinedCategories) {
            if (categoryMap.has(catName) && !addedNames.has(catName)) {
              uniqueCategories.push(categoryMap.get(catName)!)
              addedNames.add(catName)
            }
          }

          // Ако нямаме достатъчно категории, добавяме още от данните
          if (uniqueCategories.length < 16) {
            data.forEach((cat) => {
              if (cat.level === 0 && !addedNames.has(cat.name_bg) && uniqueCategories.length < 16) {
                uniqueCategories.push(cat)
                addedNames.add(cat.name_bg)
              }
            })
          }

          setCategories(uniqueCategories)
        } else {
          setError("No categories found")
        }
      } catch (err) {
        console.error("Error fetching categories:", err)
        setError("Failed to load categories")
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  if (loading) {
    return (
      <div className="py-8 px-4 flex justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-2">Зареждане на категории...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-8 px-4 text-center text-red-500">
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="py-8 px-4">
      <h2 className="text-2xl font-bold text-center mb-8">Shop by Category</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {categories.map((category, index) => {
          const IconComponent = getCategoryIcon(category.name_bg)
          const colorClass = getCategoryColor(category.name_bg)

          return (
            <motion.div
              key={category.full_path_bg || `category-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex flex-col items-center"
            >
              <Link href={getCatalogUrlForCategory(category.full_path_bg)}>
                <div className="flex flex-col items-center">
                  <div
                    className={`${colorClass} w-20 h-20 rounded-full flex items-center justify-center text-white mb-2 hover:scale-110 transition-transform`}
                  >
                    <IconComponent size={24} strokeWidth={1.75} />
                  </div>
                  <span className="text-xs text-center font-medium">{category.name_bg}</span>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
