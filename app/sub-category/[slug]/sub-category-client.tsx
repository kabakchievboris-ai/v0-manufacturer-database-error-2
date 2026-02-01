"use client"

import Image from "next/image"
import Link from "next/link"
import { Plus } from "lucide-react"

interface SubCategoryClientProps {
  subCategory: any
  subSubCategories: any[]
}

export function SubCategoryClient({ subCategory, subSubCategories }: SubCategoryClientProps) {
  const createSlug = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, "-")
  }

  console.log("[v0] Sub-category data:", subCategory)
  console.log("[v0] Sub-sub-categories:", subSubCategories)

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">{subCategory.name_bg}</h1>

      {subCategory.description_bg && (
        <p className="text-lg text-gray-600 mb-12" dangerouslySetInnerHTML={{ __html: subCategory.description_bg }} />
      )}

      {subSubCategories.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-gray-500">Няма налични подкатегории в момента.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {subSubCategories.map((subSubCategory) => {
            const imageUrl =
              subSubCategory.image && subSubCategory.image.trim() !== ""
                ? subSubCategory.image
                : "/placeholder.svg?height=340&width=300"

            console.log(`[v0] Image URL for ${subSubCategory.name_bg}:`, imageUrl)

            return (
              <Link
                key={subSubCategory.id}
                href={`/sub-sub-category/${createSlug(subSubCategory.name_bg)}`}
                className="group"
              >
                <div className="relative w-full h-[340px] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
                  <Image
                    src={imageUrl || "/placeholder.svg"}
                    alt={subSubCategory.name_bg}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />

                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-40 transition-opacity duration-300" />

                  {/* Card content */}
                  <div className="absolute bottom-8 left-6 right-6 bg-white p-6 rounded-xl transition-all duration-300 group-hover:bg-green-600">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-semibold text-gray-900 transition-colors duration-300 group-hover:text-white">
                        {subSubCategory.name_bg}
                      </h2>

                      <div
                        className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center text-white transition-all duration-300 shadow-md group-hover:bg-white group-hover:text-green-600"
                        aria-label={`Виж ${subSubCategory.name_bg}`}
                      >
                        <Plus className="w-6 h-6" strokeWidth={2.5} />
                      </div>
                    </div>

                    {subSubCategory.description_bg && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2 transition-colors duration-300 group-hover:text-white/90">
                        {subSubCategory.description_bg}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
