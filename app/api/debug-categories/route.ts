import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    console.log("Debug: Fetching categories data")

    // Get all unique category paths from products
    const productCategories = await sql`
      SELECT DISTINCT product_category 
      FROM product 
      WHERE product_category IS NOT NULL AND product_category != ''
      LIMIT 100
    `

    // Get categories from categories table
    const categoriesTable = await sql`
      SELECT * FROM categories
      LIMIT 100
    `

    // Get main categories
    const mainCategories = await sql`
      SELECT DISTINCT 
        SPLIT_PART(product_category, '>', 1) as category_name,
        COUNT(*) as product_count
      FROM product 
      WHERE product_category IS NOT NULL AND product_category != ''
      GROUP BY SPLIT_PART(product_category, '>', 1)
      ORDER BY COUNT(*) DESC
      LIMIT 50
    `

    return NextResponse.json({
      productCategories: productCategories.length,
      productCategoriesSample: productCategories.slice(0, 10),
      categoriesTable: categoriesTable.length,
      categoriesTableSample: categoriesTable.slice(0, 10),
      mainCategories: mainCategories.length,
      mainCategoriesSample: mainCategories.slice(0, 10),
    })
  } catch (error) {
    console.error("Error in debug-categories API:", error)
    return NextResponse.json({ error: "Failed to fetch category debug data" }, { status: 500 })
  }
}
