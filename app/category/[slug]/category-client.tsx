"use client"

import { useState } from "react"
import ProductCard from "@/components/ProductCard"
import { DesktopFilterPanel } from "@/components/desktop-filter-panel"
import { AllFiltersButton } from "@/components/all-filters-button"

interface CategoryPageClientProps {
  category: any
  products: any[]
  priceRange: { min: number; max: number }
}

export function CategoryPageClient({ category, products, priceRange }: CategoryPageClientProps) {
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: priceRange.max,
    brochure: false,
    specialOffer: false,
    praktisSofia: false,
  })

  // Filter products based on current filters
  const filteredProducts = products.filter((product) => {
    const price = product.price || 0

    // Price filter
    if (price < filters.minPrice || price > filters.maxPrice) {
      return false
    }

    // Add more filter logic as needed
    return true
  })

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-2">{category.seo_h1_bg || category.name_bg || category.name}</h1>
      {category.seo_h2_bg && <h2 className="text-xl text-muted-foreground mb-4">{category.seo_h2_bg}</h2>}
      {category.description_bg && (
        <div className="mb-6 text-muted-foreground" dangerouslySetInnerHTML={{ __html: category.description_bg }} />
      )}

      {/* Mobile filter button */}
      <div className="mb-6 lg:hidden">
        <AllFiltersButton
          filters={filters}
          setFilters={setFilters}
          productCount={filteredProducts.length}
          categoryPath={category.name_bg || category.name}
        />
      </div>

      <div className="flex gap-6">
        {/* Desktop filters sidebar */}
        <aside className="hidden lg:block w-80 flex-shrink-0">
          <DesktopFilterPanel filters={filters} setFilters={setFilters} priceRange={priceRange} />
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">Няма намерени продукти с тези филтри.</p>
            </div>
          )}
        </div>
      </div>

      {category.seo_h3_bg && filteredProducts.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-2">{category.seo_h3_bg}</h3>
          <p className="text-muted-foreground">
            Открийте {filteredProducts.length} продукта в категория {category.name_bg}. Безплатна доставка, топ цени и
            гаранция за качество.
          </p>
        </div>
      )}
    </div>
  )
}
