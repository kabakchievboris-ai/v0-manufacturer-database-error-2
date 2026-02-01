import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const parentId = searchParams.get("parent_id")

    let query = `
      SELECT * FROM categories 
      WHERE status = true
      AND name_bg != 'Изчерпани продукти'
    `

    if (parentId) {
      query += ` AND parent_id = ${parentId}`
    } else {
      query += ` AND (parent_id IS NULL OR parent_id = 0)`
    }

    query += ` ORDER BY sort_order, name_bg`

    const categories = await sql`${query}`

    return NextResponse.json({
      success: true,
      data: categories,
    })
  } catch (error) {
    console.error("Error fetching categories:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch categories" }, { status: 500 })
  }
}
