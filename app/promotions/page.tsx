import type { Metadata } from "next"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { CatalogWithFilters } from "../catalog/catalog-with-filters"
import { sql } from "@/lib/db"

export const metadata: Metadata = {
  title: "Промоционални предложения | Риболовен свят",
  description: "Разгледайте нашите специални промоционални предложения за риболовно оборудване и аксесоари.",
}

async function getPromotionalProducts() {
  try {
    const products = await sql`
      SELECT * FROM product 
      WHERE price_special > 0 AND price_special < price AND status = true
      ORDER BY (price - price_special) / price DESC
    `
    return products
  } catch (error) {
    console.error("Error fetching promotional products:", error)
    return []
  }
}

export default async function PromotionsPage() {
  const promotionalProducts = await getPromotionalProducts()

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex-grow">
        <CatalogWithFilters products={promotionalProducts || []} categoryPath="Промоции" initialFilters={{}} />
      </main>
      <MobileBottomNav />
    </div>
  )
}
