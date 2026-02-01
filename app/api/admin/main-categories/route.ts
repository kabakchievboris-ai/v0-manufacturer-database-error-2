import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const mainCategories = await sql`
      SELECT * FROM main_category ORDER BY sort_order, name_bg
    `

    const mappedCategories = mainCategories.map((cat: any) => ({
      ...cat,
      main_category_id: cat.id,
    }))

    return NextResponse.json({
      success: true,
      categories: mappedCategories,
    })
  } catch (error) {
    console.error("Error fetching main categories:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch categories" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name_bg?.trim()) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO main_category (name_bg, description_bg, image, status, sort_order)
      VALUES (${body.name_bg}, ${body.description_bg || ""}, ${body.image || ""}, ${body.status !== undefined ? body.status : true}, ${body.sort_order || 0})
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      category: result[0],
    })
  } catch (error) {
    console.error("Error creating main category:", error)
    return NextResponse.json({ success: false, error: "Failed to create category" }, { status: 500 })
  }
}
