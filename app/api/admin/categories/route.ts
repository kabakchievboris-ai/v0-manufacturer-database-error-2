import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const mainCategoriesResult = await sql`
      SELECT * FROM main_category
      ORDER BY sort_order, name_bg
    `

    return NextResponse.json({
      success: true,
      categories: mainCategoriesResult,
    })
  } catch (error) {
    console.error("Error fetching categories:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch categories" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log("Received category data:", body)

    if (!body.name_bg?.trim()) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 })
    }

    const existingCategory = await sql`
      SELECT * FROM main_category WHERE name_bg = ${body.name_bg}
    `

    if (existingCategory.length > 0) {
      return NextResponse.json({ success: false, error: "Category with this name already exists" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO main_category (
        name_bg, 
        description_bg, 
        status, 
        sort_order, 
        date_added
      ) VALUES (
        ${body.name_bg || ""},
        ${body.description_bg || ""},
        ${body.status !== undefined ? body.status : true},
        ${body.sort_order || 0},
        NOW()
      )
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      message: "Category created successfully",
      category: result[0],
      categoryId: result[0].main_category_id,
    })
  } catch (error) {
    console.error("Error creating category:", error)
    return NextResponse.json(
      { success: false, error: `Error creating category: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 },
    )
  }
}
