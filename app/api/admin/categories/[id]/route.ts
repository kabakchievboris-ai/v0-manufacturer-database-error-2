import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 })
    }

    const category = await sql`SELECT * FROM main_category WHERE main_category_id = ${id}`

    if (category.length === 0) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      category: category[0],
    })
  } catch (error) {
    console.error("Error fetching category:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch category" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 })
    }

    const body = await request.json()

    if (!body.name_bg?.trim()) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 })
    }

    const existingCategory = await sql`SELECT * FROM main_category WHERE main_category_id = ${id}`
    if (existingCategory.length === 0) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }

    const result = await sql`
      UPDATE main_category SET
        name_bg = ${body.name_bg},
        description_bg = ${body.description_bg || ""},
        status = ${body.status !== undefined ? body.status : true},
        sort_order = ${body.sort_order || 0},
        date_modified = NOW()
      WHERE main_category_id = ${id}
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      category: result[0],
      message: "Category updated successfully",
    })
  } catch (error) {
    console.error("Error updating category:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update category",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 })
    }

    const existingCategory = await sql`SELECT * FROM main_category WHERE main_category_id = ${id}`
    if (existingCategory.length === 0) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }

    await sql`DELETE FROM main_category WHERE main_category_id = ${id}`

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting category:", error)
    return NextResponse.json({ success: false, error: "Failed to delete category" }, { status: 500 })
  }
}
