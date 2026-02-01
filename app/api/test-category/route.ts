import { NextResponse } from "next/server"
import { testCategoryProducts } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryPath = searchParams.get("category")

    if (!categoryPath) {
      return NextResponse.json({ error: "Category path is required" }, { status: 400 })
    }

    console.log(`API: Testing category products for: ${categoryPath}`)
    const result = await testCategoryProducts(categoryPath)

    return NextResponse.json({
      success: true,
      ...result,
    })
  } catch (error) {
    console.error("Error in test-category API:", error)
    return NextResponse.json({ error: "Failed to test category products" }, { status: 500 })
  }
}
