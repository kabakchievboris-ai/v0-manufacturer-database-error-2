import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const category = await sql`SELECT * FROM sub_category WHERE id = ${id}`

    if (category.length === 0) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }

    const mappedCategory = {
      ...category[0],
      sub_category_id: category[0].id,
    }

    return NextResponse.json({
      success: true,
      category: mappedCategory,
    })
  } catch (error) {
    console.error("Error fetching sub category:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch category" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()

    if (!body.name_bg?.trim()) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 })
    }

    const result = await sql`
      UPDATE sub_category SET
        main_category_id = ${body.main_category_id},
        name_bg = ${body.name_bg},
        description_bg = ${body.description_bg || ""},
        image = ${body.image || ""},
        status = ${body.status !== undefined ? body.status : true},
        sort_order = ${body.sort_order || 0}
      WHERE id = ${id}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }

    const mappedCategory = {
      ...result[0],
      sub_category_id: result[0].id,
    }

    return NextResponse.json({
      success: true,
      category: mappedCategory,
    })
  } catch (error) {
    console.error("Error updating sub category:", error)
    return NextResponse.json({ success: false, error: "Failed to update category" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Check if category has sub-sub-categories
    const subSubCategories = await sql`SELECT * FROM sub_sub_category WHERE sub_category_id = ${id} LIMIT 1`

    if (subSubCategories.length > 0) {
      return NextResponse.json(
        { success: false, error: "Cannot delete category with sub-sub-categories" },
        { status: 400 },
      )
    }

    await sql`DELETE FROM sub_category WHERE id = ${id}`

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting sub category:", error)
    return NextResponse.json({ success: false, error: "Failed to delete category" }, { status: 500 })
  }
}
