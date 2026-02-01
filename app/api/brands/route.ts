import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export const dynamic = "force-dynamic" // Make this route dynamic

export async function GET() {
  try {
    console.log("Fetching all brands from database")

    // Single query to get brands with product counts
    const brands = await sql`
      SELECT 
        manufacturer as name,
        manufacturer as name_bg,
        COUNT(*) as product_count
      FROM product
      WHERE manufacturer IS NOT NULL AND manufacturer != ''
      GROUP BY manufacturer
      ORDER BY manufacturer ASC
    `

    console.log(`Found ${brands.length} brands`)

    // Format the response
    const formattedBrands = brands.map((brand) => ({
      name: brand.name,
      name_bg: brand.name_bg,
      image: null,
      description_bg: null,
      sort_order: 0,
      manufacturer_id: null,
      productCount: Number.parseInt(brand.product_count),
    }))

    return NextResponse.json({ brands: formattedBrands })
  } catch (error) {
    console.error("Error fetching brands:", error)

    // Better error handling
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error("Detailed error:", errorMessage)

    // Return a more helpful error response
    return NextResponse.json({ error: "Failed to fetch brands", details: errorMessage }, { status: 500 })
  }
}
