import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { put } from "@vercel/blob"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    const banners = await sql`
      SELECT id, title, link, image_url, display_order, is_active, created_at, updated_at
      FROM banners
      ORDER BY display_order ASC
    `

    return NextResponse.json({ success: true, data: banners })
  } catch (error) {
    console.error("[v0] Error fetching banners:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch banners" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const title = formData.get("title") as string
    const link = formData.get("link") as string
    const displayOrder = Number.parseInt(formData.get("display_order") as string)
    const isActive = formData.get("is_active") === "true"
    const imageFile = formData.get("image") as File

    if (!title || !link || !imageFile) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    // Upload image to Vercel Blob
    const blob = await put(imageFile.name, imageFile, {
      access: "public",
    })

    // Insert banner into database
    const result = await sql`
      INSERT INTO banners (title, link, image_url, display_order, is_active)
      VALUES (${title}, ${link}, ${blob.url}, ${displayOrder}, ${isActive})
      RETURNING id, title, link, image_url, display_order, is_active, created_at, updated_at
    `

    return NextResponse.json({ success: true, data: result[0] })
  } catch (error) {
    console.error("[v0] Error creating banner:", error)
    return NextResponse.json({ success: false, error: "Failed to create banner" }, { status: 500 })
  }
}
