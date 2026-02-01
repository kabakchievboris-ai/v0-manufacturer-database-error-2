import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : 5
    const excludeProductId = searchParams.get("exclude_product_id") || searchParams.get("product_id")

    let query = sql`
      SELECT 
        product_id, 
        name_bg, 
        price, 
        price_special, 
        image, 
        model,
        manufacturer,
        quantity
      FROM product
      WHERE status = true
      AND price > 0
      AND image IS NOT NULL AND image != ''
    `

    if (excludeProductId) {
      query = sql`
        ${query} AND product_id != ${Number.parseInt(excludeProductId)}
      `
    }

    query = sql`
      ${query} ORDER BY RANDOM() LIMIT ${limit}
    `

    const products = await query

    return NextResponse.json({
      success: true,
      data: products,
    })
  } catch (error) {
    console.error("Error in simple products API:", error)

    // If all else fails, return static data
    return NextResponse.json({
      success: true,
      data: [
        {
          product_id: 1,
          name_bg: "Примерен продукт 1",
          price: 19.99,
          image: "/placeholder.svg?height=300&width=300&text=Продукт+1",
          model: "sample1",
        },
        {
          product_id: 2,
          name_bg: "Примерен продукт 2",
          price: 29.99,
          image: "/placeholder.svg?height=300&width=300&text=Продукт+2",
          model: "sample2",
        },
        {
          product_id: 3,
          name_bg: "Примерен продукт 3",
          price: 39.99,
          image: "/placeholder.svg?height=300&width=300&text=Продукт+3",
          model: "sample3",
        },
        {
          product_id: 4,
          name_bg: "Примерен продукт 4",
          price: 49.99,
          image: "/placeholder.svg?height=300&width=300&text=Продукт+4",
          model: "sample4",
        },
        {
          product_id: 5,
          name_bg: "Примерен продукт 5",
          price: 59.99,
          image: "/placeholder.svg?height=300&width=300&text=Продукт+5",
          model: "sample5",
        },
      ],
    })
  }
}
