import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const manufacturerId = searchParams.get("id")
    const manufacturerName = searchParams.get("name")

    if (!manufacturerId && !manufacturerName) {
      return NextResponse.json({ error: "Manufacturer ID or name is required" }, { status: 400 })
    }

    let manufacturer

    // Get manufacturer by ID
    if (manufacturerId) {
      manufacturer = await sql`
        SELECT * FROM manufacturer WHERE manufacturer_id = ${manufacturerId}
      `
    }
    // Get manufacturer by name
    else if (manufacturerName) {
      manufacturer = await sql`
        SELECT * FROM manufacturer WHERE name = ${manufacturerName}
      `

      // If not found by exact name, try with LIKE
      if (!manufacturer || manufacturer.length === 0) {
        manufacturer = await sql`
          SELECT * FROM manufacturer WHERE name ILIKE ${`%${manufacturerName}%`}
          LIMIT 1
        `
      }
    }

    if (!manufacturer || manufacturer.length === 0) {
      return NextResponse.json({ error: "Manufacturer not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      manufacturer: manufacturer[0],
    })
  } catch (error) {
    console.error("Error fetching manufacturer:", error)
    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 },
    )
  }
}
