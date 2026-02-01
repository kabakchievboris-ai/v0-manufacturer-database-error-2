import { type NextRequest, NextResponse } from "next/server"
import { getFilteredProducts } from "@/lib/db"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const categoryPath = searchParams.get("category") || ""

  // Get filter parameters
  const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined
  const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined
  const brands = searchParams.getAll("brands") || []
  const subcategories = searchParams.getAll("subcategories") || []
  const onSale = searchParams.get("onSale") === "true"

  // Log the onSale parameter for debugging
  if (onSale) {
    console.log("SALE FILTER DETECTED IN API: Will show only products with price_special > 0")
  }

  const inStock = searchParams.get("inStock") === "true"
  const newArrivals = searchParams.get("newArrivals") === "true"
  const sort = searchParams.get("sort") || "popularity"

  // Construct filters object
  const filters = {
    minPrice,
    maxPrice,
    brands: brands.length > 0 ? brands : undefined,
    subcategories: subcategories.length > 0 ? subcategories : undefined,
    onSale, // Pass the onSale parameter to the database function
    inStock: inStock || undefined,
    newArrivals: newArrivals || undefined,
  }

  try {
    console.log(`Fetching filtered products for category: ${categoryPath}`)
    console.log("Applied filters:", JSON.stringify(filters))

    // Get filtered products
    const { data, error } = await getFilteredProducts(categoryPath, filters)

    if (error) {
      console.error("Error in filtered products API:", error)
      return NextResponse.json({ success: false, error: "Failed to fetch filtered products" }, { status: 500 })
    }

    console.log(`Found ${data?.length || 0} products matching filters`)

    // Sort the results
    const sortedData = [...(data || [])]
    if (sort === "price-asc") {
      sortedData.sort((a, b) => a.price - b.price)
    } else if (sort === "price-desc") {
      sortedData.sort((a, b) => b.price - a.price)
    } else if (sort === "newest") {
      // Sort by date if available
      sortedData.sort((a, b) => {
        const dateA = a.date_added ? new Date(a.date_added).getTime() : 0
        const dateB = b.date_added ? new Date(b.date_added).getTime() : 0
        return dateB - dateA
      })
    }

    return NextResponse.json({
      success: true,
      data: sortedData,
      count: sortedData.length,
    })
  } catch (error) {
    console.error("Exception in filtered products API:", error)
    return NextResponse.json({ success: false, error: "An unexpected error occurred" }, { status: 500 })
  }
}
