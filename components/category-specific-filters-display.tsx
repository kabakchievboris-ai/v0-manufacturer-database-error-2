"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ChevronDown,
  ChevronUp,
  Tag,
  Monitor,
  Smartphone,
  ShoppingBag,
  Utensils,
  Dumbbell,
  Home,
  Briefcase,
  BookOpen,
  Scissors,
  PackageOpen,
  X,
} from "lucide-react"

interface CategorySpecificFiltersDisplayProps {
  categoryPath: string
  activeFilters: Record<string, any>
  onFilterRemove: (filterType: string, value: string) => void
  onFilterClear: (filterType: string) => void
}

export function CategorySpecificFiltersDisplay({
  categoryPath,
  activeFilters,
  onFilterRemove,
  onFilterClear,
}: CategorySpecificFiltersDisplayProps) {
  const [filtersExpanded, setFiltersExpanded] = useState(false)
  const [categoryIcon, setCategoryIcon] = useState<React.ReactNode>(<Tag />)
  const [categoryTitle, setCategoryTitle] = useState("Филтри")

  // Определяне на иконата и заглавието според категорията
  useEffect(() => {
    const categoryLower = categoryPath.toLowerCase()

    if (categoryLower.includes("риболов") || categoryLower.includes("fishing")) {
      setCategoryIcon(<PackageOpen />)
      setCategoryTitle("Риболовни принадлежности")
    } else if (
      categoryLower.includes("електроника") ||
      categoryLower.includes("компютри") ||
      categoryLower.includes("electronics")
    ) {
      setCategoryIcon(<Monitor />)
      setCategoryTitle("Електроника")
    } else if (
      categoryLower.includes("смартфони") ||
      categoryLower.includes("телефони") ||
      categoryLower.includes("phones")
    ) {
      setCategoryIcon(<Smartphone />)
      setCategoryTitle("Смартфони и телефони")
    } else if (
      categoryLower.includes("облекло") ||
      categoryLower.includes("дрехи") ||
      categoryLower.includes("clothing")
    ) {
      setCategoryIcon(<ShoppingBag />)
      setCategoryTitle("Дрехи и облекло")
    } else if (
      categoryLower.includes("храни") ||
      categoryLower.includes("хранителни") ||
      categoryLower.includes("food")
    ) {
      setCategoryIcon(<Utensils />)
      setCategoryTitle("Храни и напитки")
    } else if (
      categoryLower.includes("спорт") ||
      categoryLower.includes("фитнес") ||
      categoryLower.includes("sports")
    ) {
      setCategoryIcon(<Dumbbell />)
      setCategoryTitle("Спорт и фитнес")
    } else if (categoryLower.includes("дом") || categoryLower.includes("градина") || categoryLower.includes("home")) {
      setCategoryIcon(<Home />)
      setCategoryTitle("Дом и градина")
    } else if (categoryLower.includes("книги") || categoryLower.includes("books")) {
      setCategoryIcon(<BookOpen />)
      setCategoryTitle("Книги и образование")
    } else if (
      categoryLower.includes("красота") ||
      categoryLower.includes("козметика") ||
      categoryLower.includes("beauty")
    ) {
      setCategoryIcon(<Scissors />)
      setCategoryTitle("Красота и козметика")
    } else if (categoryLower.includes("офис") || categoryLower.includes("бизнес") || categoryLower.includes("office")) {
      setCategoryIcon(<Briefcase />)
      setCategoryTitle("Офис и бизнес")
    } else {
      setCategoryIcon(<Tag />)
      setCategoryTitle("Филтри")
    }
  }, [categoryPath])

  if (Object.keys(activeFilters).length === 0) {
    return null
  }

  // Функция за групиране на филтрите по тип
  const groupedFilters = Object.entries(activeFilters).reduce(
    (groups, [key, value]) => {
      // Пропускаме празни филтри
      if (Array.isArray(value) && value.length === 0) return groups
      if (value === undefined || value === null) return groups

      // Определяме групата според типа филтър
      let group = "Други"

      if (key === "brands") group = "Марки"
      else if (key === "colors") group = "Цветове"
      else if (key === "sizes") group = "Размери"
      else if (key === "materials") group = "Материали"
      else if (key === "features") group = "Особености"
      else if (key === "weights") group = "Тегло"
      else if (key === "lengths") group = "Дължина"
      else if (key === "powerRatings") group = "Мощност"
      else if (key === "technologies") group = "Технологии"
      else if (key === "minPrice" || key === "maxPrice") group = "Цена"
      else if (key === "minRating") group = "Рейтинг"
      else if (key === "subcategories") group = "Подкатегории"
      else if (key === "attributes") group = "Характеристики"

      if (!groups[group]) groups[group] = []

      // Добавяме филтърa към съответната група
      if (key === "minPrice") {
        groups[group].push({ key, value: `От ${value} лв` })
      } else if (key === "maxPrice") {
        groups[group].push({ key, value: `До ${value} лв` })
      } else if (key === "minRating") {
        groups[group].push({ key, value: `${value}+ звезди` })
      } else if (Array.isArray(value)) {
        value.forEach((v) => groups[group].push({ key, value: v }))
      } else if (key === "attributes" && typeof value === "object") {
        Object.entries(value).forEach(([attrName, attrValues]) => {
          if (Array.isArray(attrValues)) {
            attrValues.forEach((v) => groups[group].push({ key: `${key}.${attrName}`, value: v }))
          }
        })
      } else {
        groups[group].push({ key, value })
      }

      return groups
    },
    {} as Record<string, Array<{ key: string; value: string | number }>>,
  )

  return (
    <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
            {categoryIcon}
          </div>
          <h3 className="text-sm font-medium">{categoryTitle} - Активни филтри</h3>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setFiltersExpanded(!filtersExpanded)} className="text-gray-500 hover:text-gray-700">
            {filtersExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
          <button
            onClick={() => Object.keys(activeFilters).forEach((key) => onFilterClear(key))}
            className="text-xs text-red-600 hover:text-red-800 font-medium flex items-center"
          >
            <X size={12} className="mr-1" />
            Изчисти всички
          </button>
        </div>
      </div>

      {filtersExpanded ? (
        <div className="space-y-3">
          {Object.entries(groupedFilters).map(([group, filters]) => (
            <div key={group} className="border-t pt-2">
              <h4 className="text-xs font-medium text-gray-500 mb-2">{group}</h4>
              <div className="flex flex-wrap gap-2">
                {filters.map(({ key, value }, index) => (
                  <Badge
                    key={`${key}-${value}-${index}`}
                    variant="outline"
                    className="bg-green-50 text-green-700 hover:bg-green-100 group"
                  >
                    {value.toString()}
                    <button
                      onClick={() => onFilterRemove(key, value.toString())}
                      className="ml-1 text-green-700 group-hover:text-green-900"
                    >
                      <X size={12} />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {Object.values(groupedFilters)
            .flat()
            .slice(0, 5)
            .map(({ key, value }, index) => (
              <Badge
                key={`${key}-${value}-${index}`}
                variant="outline"
                className="bg-green-50 text-green-700 hover:bg-green-100 group"
              >
                {value.toString()}
                <button
                  onClick={() => onFilterRemove(key, value.toString())}
                  className="ml-1 text-green-700 group-hover:text-green-900"
                >
                  <X size={12} />
                </button>
              </Badge>
            ))}

          {Object.values(groupedFilters).flat().length > 5 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-gray-500"
              onClick={() => setFiltersExpanded(true)}
            >
              +{Object.values(groupedFilters).flat().length - 5} още
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
