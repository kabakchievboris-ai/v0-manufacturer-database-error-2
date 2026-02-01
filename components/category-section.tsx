import Link from "next/link"
import { getProductsByCategory } from "@/lib/db"
import { ProductCard } from "./product-card"

interface CategorySectionProps {
  categoryName: string
  categoryPath: string
  limit?: number
}

export default async function CategorySection({ categoryName, categoryPath, limit = 10 }: CategorySectionProps) {
  try {
    // Fetch products for this category with limit
    const { data: products, error } = await getProductsByCategory(categoryPath)

    // Handle errors gracefully
    if (error) {
      console.error(`Error fetching products for category ${categoryName}:`, error)
      return (
        <div className="mb-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">{categoryName.split("|")[0].trim()}</h2>
            <Link
              href={`/catalog?category=${encodeURIComponent(categoryPath)}`}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Вижте всички
            </Link>
          </div>
          <p className="text-sm text-gray-500">Не можахме да заредим продуктите в тази категория.</p>
        </div>
      )
    }

    // Limit the number of products to display
    const limitedProducts = products?.slice(0, limit) || []

    if (limitedProducts.length === 0) {
      return null
    }

    // Truncate category name at the first pipe symbol
    const displayName = categoryName.split("|")[0].trim()

    return (
      <div className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">{displayName}</h2>
          <Link
            href={`/catalog?category=${encodeURIComponent(categoryPath)}`}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            Вижте всички
          </Link>
        </div>

        {/* Products grid with 2 columns */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {limitedProducts.map((product, index) => (
            <ProductCard key={index} product={product} />
          ))}
        </div>
      </div>
    )
  } catch (sectionError) {
    console.error(`Unexpected error in CategorySection for ${categoryName}:`, sectionError)
    return null
  }
}
