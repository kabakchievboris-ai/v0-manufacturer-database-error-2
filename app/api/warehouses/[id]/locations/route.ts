import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const warehouseId = Number.parseInt(params.id)

    const locations = await sql`
      SELECT 
        wl.*,
        COUNT(DISTINCT ps.product_id) as product_count,
        SUM(ps.quantity) as total_items
      FROM warehouse_locations wl
      LEFT JOIN product_stock ps ON wl.id = ps.location_id
      WHERE wl.warehouse_id = ${warehouseId}
      GROUP BY wl.id
      ORDER BY wl.location_code
    `

    return NextResponse.json({ success: true, locations })
  } catch (error) {
    console.error("[v0] Error fetching warehouse locations:", error)
    return NextResponse.json({ success: false, error: "Грешка при зареждане на локациите" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const warehouseId = Number.parseInt(params.id)
    const body = await request.json()
    const { locationCode, description } = body

    if (!locationCode) {
      return NextResponse.json({ success: false, error: "Кодът на локацията е задължителен" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO warehouse_locations (warehouse_id, location_code, description)
      VALUES (${warehouseId}, ${locationCode}, ${description})
      RETURNING *
    `

    return NextResponse.json({ success: true, location: result[0] })
  } catch (error: any) {
    console.error("[v0] Error creating location:", error)

    if (error.message?.includes("duplicate key")) {
      return NextResponse.json(
        { success: false, error: "Локацията с този код вече съществува в склада" },
        { status: 400 },
      )
    }

    return NextResponse.json({ success: false, error: "Грешка при създаване на локация" }, { status: 500 })
  }
}
