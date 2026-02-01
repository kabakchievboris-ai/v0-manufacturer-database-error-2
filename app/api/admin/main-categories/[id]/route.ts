import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const category = await sql`SELECT * FROM main_category WHERE id = ${id}`

    if (category.length === 0) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      category: {
        ...category[0],
        main_category_id: category[0].id, // Map id to main_category_id for frontend compatibility
      },
    })
  } catch (error) {
    console.error("Error fetching main category:", error)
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
      UPDATE main_category SET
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

    return NextResponse.json({
      success: true,
      category: {
        ...result[0],
        main_category_id: result[0].id,
      },
    })
  } catch (error) {
    console.error("Error updating main category:", error)
    return NextResponse.json({ success: false, error: "Failed to update category" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    // Check if category has sub-categories
    const subCategories = await sql`SELECT * FROM sub_category WHERE main_category_id = ${id} LIMIT 1`

    if (subCategories.length > 0) {
      return NextResponse.json({ success: false, error: "Cannot delete category with sub-categories" }, { status: 400 })
    }

    await sql`DELETE FROM main_category WHERE id = ${id}`

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting main category:", error)
    return NextResponse.json({ success: false, error: "Failed to delete category" }, { status: 500 })
  }
}
