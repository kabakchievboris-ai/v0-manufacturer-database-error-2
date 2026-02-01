import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const subCategoryId = searchParams.get("sub_category_id")

    let subSubCategories
    if (subCategoryId) {
      subSubCategories = await sql`
        SELECT * FROM sub_sub_category 
        WHERE sub_category_id = ${subCategoryId}
        ORDER BY sort_order, name_bg
      `
    } else {
      subSubCategories = await sql`
        SELECT * FROM sub_sub_category ORDER BY sort_order, name_bg
      `
    }

    return NextResponse.json({
      success: true,
      categories: subSubCategories,
    })
  } catch (error) {
    console.error("Error fetching sub-sub categories:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch categories" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name_bg?.trim()) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 })
    }

    if (!body.sub_category_id) {
      return NextResponse.json({ success: false, error: "Sub category is required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO sub_sub_category (sub_category_id, name_bg, description_bg, image, status, sort_order)
      VALUES (${body.sub_category_id}, ${body.name_bg}, ${body.description_bg || ""}, ${body.image || ""}, ${body.status !== undefined ? body.status : true}, ${body.sort_order || 0})
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      category: result[0],
    })
  } catch (error) {
    console.error("Error creating sub-sub category:", error)
    return NextResponse.json({ success: false, error: "Failed to create category" }, { status: 500 })
  }
}
