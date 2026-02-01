import { type NextRequest, NextResponse } from "next/server"
import { getBrands, getPriceRange, getSubcategories } from "@/lib/db"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const categoryPath = searchParams.get("category") || ""

  try {
    console.log(`Fetching filter options for category: ${categoryPath}`)

    // Get brands
    const { data: brands, error: brandsError } = await getBrands()
    if (brandsError) {
      console.error("Error fetching brands:", brandsError)
    }

    // Get price range
    const { data: priceRange, error: priceRangeError } = await getPriceRange()
    if (priceRangeError) {
      console.error("Error fetching price range:", priceRangeError)
    }

    // Get subcategories for the given category path
    const { data: subcategories, error: subcategoriesError } = await getSubcategories(categoryPath)
    if (subcategoriesError) {
      console.error("Error fetching subcategories:", subcategoriesError)
    }

    return NextResponse.json({
      success: true,
      data: {
        brands: brands || [],
        priceRange: priceRange || { min: 0, max: 1000 },
        subcategories: subcategories || [],
      },
    })
  } catch (error) {
    console.error("Exception in catalog filters API:", error)
    return NextResponse.json({ success: false, error: "An unexpected error occurred" }, { status: 500 })
  }
}
