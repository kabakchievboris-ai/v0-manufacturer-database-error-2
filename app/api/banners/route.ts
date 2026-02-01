import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    // Fetch active banners ordered by display_order
    const banners = await sql`
      SELECT id, title, link, image_url, display_order, is_active
      FROM banners
      WHERE is_active = true
      ORDER BY display_order ASC
    `

    return NextResponse.json({ success: true, data: banners })
  } catch (error) {
    console.error("[v0] Error fetching banners:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch banners" }, { status: 500 })
  }
}
