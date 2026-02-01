import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { put, del } from "@vercel/blob"

const sql = neon(process.env.DATABASE_URL!)

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const formData = await request.formData()
    const title = formData.get("title") as string
    const link = formData.get("link") as string
    const displayOrder = Number.parseInt(formData.get("display_order") as string)
    const isActive = formData.get("is_active") === "true"
    const imageFile = formData.get("image") as File | null

    if (!title || !link) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    let imageUrl: string | undefined

    // If new image is uploaded, upload to Blob and delete old image
    if (imageFile && imageFile.size > 0) {
      // Get old banner to delete old image
      const oldBanner = await sql`
        SELECT image_url FROM banners WHERE id = ${params.id}
      `

      // Upload new image
      const blob = await put(imageFile.name, imageFile, {
        access: "public",
      })
      imageUrl = blob.url

      // Delete old image if it's from Blob (contains blob.vercel-storage.com)
      if (oldBanner[0]?.image_url?.includes("blob.vercel-storage.com")) {
        try {
          await del(oldBanner[0].image_url)
        } catch (error) {
          console.error("[v0] Error deleting old image:", error)
        }
      }
    }

    // Update banner in database
    const updateQuery = imageUrl
      ? sql`
          UPDATE banners
          SET title = ${title}, link = ${link}, image_url = ${imageUrl}, 
              display_order = ${displayOrder}, is_active = ${isActive},
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ${params.id}
          RETURNING id, title, link, image_url, display_order, is_active, created_at, updated_at
        `
      : sql`
          UPDATE banners
          SET title = ${title}, link = ${link}, 
              display_order = ${displayOrder}, is_active = ${isActive},
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ${params.id}
          RETURNING id, title, link, image_url, display_order, is_active, created_at, updated_at
        `

    const result = await updateQuery

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Banner not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: result[0] })
  } catch (error) {
    console.error("[v0] Error updating banner:", error)
    return NextResponse.json({ success: false, error: "Failed to update banner" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Get banner to delete image from Blob
    const banner = await sql`
      SELECT image_url FROM banners WHERE id = ${params.id}
    `

    if (banner.length === 0) {
      return NextResponse.json({ success: false, error: "Banner not found" }, { status: 404 })
    }

    // Delete banner from database
    await sql`
      DELETE FROM banners WHERE id = ${params.id}
    `

    // Delete image from Blob if it's from Blob storage
    if (banner[0].image_url?.includes("blob.vercel-storage.com")) {
      try {
        await del(banner[0].image_url)
      } catch (error) {
        console.error("[v0] Error deleting image from Blob:", error)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting banner:", error)
    return NextResponse.json({ success: false, error: "Failed to delete banner" }, { status: 500 })
  }
}
