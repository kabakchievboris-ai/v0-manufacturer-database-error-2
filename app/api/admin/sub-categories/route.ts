import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const mainCategoryId = searchParams.get("main_category_id")

    let subCategories
    if (mainCategoryId) {
      subCategories = await sql`
        SELECT 
          id as sub_category_id,
          main_category_id,
          name_bg,
          description_bg,
          image,
          status,
          sort_order,
          date_added,
          date_modified
        FROM sub_category 
        WHERE main_category_id = ${mainCategoryId}
        ORDER BY sort_order, name_bg
      `
    } else {
      subCategories = await sql`
        SELECT 
          id as sub_category_id,
          main_category_id,
          name_bg,
          description_bg,
          image,
          status,
          sort_order,
          date_added,
          date_modified
        FROM sub_category 
        ORDER BY sort_order, name_bg
      `
    }

    return NextResponse.json({
      success: true,
      categories: subCategories,
    })
  } catch (error) {
    console.error("Error fetching sub categories:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch categories" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.name_bg?.trim()) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 })
    }

    if (!body.main_category_id || body.main_category_id <= 0) {
      return NextResponse.json({ success: false, error: "Valid main category is required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO sub_category (main_category_id, name_bg, description_bg, image, status, sort_order)
      VALUES (${body.main_category_id}, ${body.name_bg}, ${body.description_bg || ""}, ${body.image || ""}, ${body.status !== undefined ? body.status : true}, ${body.sort_order || 0})
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      category: result[0],
    })
  } catch (error) {
    console.error("Error creating sub category:", error)
    return NextResponse.json({ success: false, error: "Failed to create category" }, { status: 500 })
  }
}
