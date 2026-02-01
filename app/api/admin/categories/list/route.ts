import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const mainCategoriesResult = await sql`
      SELECT 
        mc.id,
        mc.name_bg,
        mc.description_bg,
        mc.status,
        mc.sort_order,
        mc.date_added,
        mc.date_modified
      FROM main_category mc
      ORDER BY mc.sort_order, mc.name_bg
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
