import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const manufacturers = await sql`
      SELECT 
        manufacturer_id,
        name,
        image,
        sort_order,
        store
      FROM manufacturer
      ORDER BY sort_order ASC, name ASC
    `

    return NextResponse.json({
      success: true,
      manufacturers: manufacturers || [],
    })
  } catch (error) {
    console.error("Error fetching manufacturers:", error)
    return NextResponse.json(
      {
        success: false,
        error: String(error),
        manufacturers: [],
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, image, sort_order, store } = body

    if (!name) {
      return NextResponse.json({ success: false, error: "Името е задължително" }, { status: 400 })
    }

    // Truncate values to fit database column limits
    const truncatedImage = image ? image.substring(0, 255) : null
    const truncatedName = name.substring(0, 100)
    const truncatedStore = store ? store.substring(0, 100) : null

    // Get the next available manufacturer_id (since it's not SERIAL/auto-increment)
    const maxIdResult = await sql`
      SELECT COALESCE(MAX(manufacturer_id), 0) + 1 as next_id FROM manufacturer
    `
    const nextId = maxIdResult[0]?.next_id || 1

    // Insert into the manufacturer table with explicit ID
    const result = await sql`
      INSERT INTO manufacturer (manufacturer_id, name, image, sort_order, store)
      VALUES (${nextId}, ${truncatedName}, ${truncatedImage}, ${sort_order || 0}, ${truncatedStore})
      RETURNING manufacturer_id, name, image, sort_order, store
    `

    return NextResponse.json({
      success: true,
      manufacturer: result[0],
    })
  } catch (error: any) {
    console.error("Error creating manufacturer:", error)

    if (error.message?.includes("duplicate key") || error.message?.includes("unique")) {
      return NextResponse.json({ success: false, error: "Производител с това име вече съществува" }, { status: 400 })
    }

    return NextResponse.json({ 
      success: false, 
      error: String(error),
      details: error.message || "Unknown error"
    }, { status: 500 })
  }
}
