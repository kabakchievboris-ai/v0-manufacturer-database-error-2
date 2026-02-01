import { getProductsByCategory, getMainCategories } from "@/lib/db"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { CatalogWithFilters } from "./catalog-with-filters"
import CategorySection from "@/components/category-section"

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  // Get category from URL parameters
  const categoryParam = searchParams.category as string | undefined
  const categoryPath = categoryParam || "Всички категории"

  // Extract filter parameters from URL
  const initialFilters: any = {}

  // Handle price filters
  if (searchParams.minPrice) {
    initialFilters.minPrice = Number(searchParams.minPrice)
  }
  if (searchParams.maxPrice) {
    initialFilters.maxPrice = Number(searchParams.maxPrice)
  }

  // Handle brand filters
  if (searchParams.brands) {
    initialFilters.brands = Array.isArray(searchParams.brands) ? searchParams.brands : [searchParams.brands]
  }

  // Handle subcategory filters
  if (searchParams.subcategories) {
    initialFilters.subcategories = Array.isArray(searchParams.subcategories)
      ? searchParams.subcategories
      : [searchParams.subcategories]
  }

  // Handle sale filter
  if (searchParams.onSale === "true") {
    initialFilters.onSale = true
  }

  try {
    // Fetch products for this category
    const { data: products, error } = await getProductsByCategory(categoryPath)

    // Fetch main categories for the sections
    const { data: mainCategories } = await getMainCategories()

    // Show all categories instead of just top 5
    const allCategories = mainCategories || []

    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <main className="flex-grow">
          {error ? (
            <div className="container mx-auto px-4 py-8">
              <div className="bg-white p-8 rounded-lg shadow text-center">
                <h2 className="text-xl font-bold text-red-600 mb-4">Грешка при зареждане на продукти</h2>
                <p className="text-gray-700">{String(error)}</p>
              </div>
            </div>
          ) : (
            <>
              <CatalogWithFilters
                products={products || []}
                categoryPath={categoryPath.split("|")[0].trim()}
                initialFilters={initialFilters}
              />

              {/* Category sections - now showing all categories */}
              {categoryPath === "Всички категории" && (
                <div className="container mx-auto px-4 py-8">
                  <div className="space-y-12 mb-10">
                    {allCategories.slice(0, 10).map((category, index) => (
                      <CategorySection
                        key={index}
                        categoryName={category.name}
                        categoryPath={category.name}
                        limit={10}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
        <MobileBottomNav />
      </div>
    )
  } catch (pageError) {
    console.error("Unexpected error in CatalogPage:", pageError)

    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <main className="flex-grow">
          <div className="container mx-auto px-4 py-8">
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <h2 className="text-xl font-bold text-red-600 mb-4">Грешка при зареждане на страницата</h2>
              <p className="text-gray-700">Възникна неочаквана грешка. Моля, опитайте отново по-късно.</p>
            </div>
          </div>
        </main>
        <MobileBottomNav />
      </div>
    )
  }
}
