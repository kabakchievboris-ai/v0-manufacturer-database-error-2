import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const locations = await sql`
      SELECT * FROM warehouse_locations
      WHERE is_active = TRUE
      ORDER BY location_name
    `

    return NextResponse.json({
      success: true,
      locations,
    })
  } catch (error) {
    console.error("Error fetching warehouse locations:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch warehouse locations" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { locationCode, locationName, description, address, contactPerson, contactPhone, manager } =
      await request.json()

    if (!locationCode || !locationName) {
      return NextResponse.json({ success: false, error: "Location code and name are required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO warehouse_locations (
        location_code, 
        location_name, 
        description,
        address,
        contact_person,
        contact_phone,
        manager
      )
      VALUES (
        ${locationCode}, 
        ${locationName}, 
        ${description || null},
        ${address || null},
        ${contactPerson || null},
        ${contactPhone || null},
        ${manager || null}
      )
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      location: result[0],
    })
  } catch (error: any) {
    console.error("Error creating warehouse location:", error)
    if (error.code === "23505") {
      return NextResponse.json({ success: false, error: "Warehouse with this code already exists" }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: "Failed to create warehouse location" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const {
      locationId,
      locationCode,
      locationName,
      description,
      address,
      contactPerson,
      contactPhone,
      manager,
      isActive,
    } = await request.json()

    if (!locationId) {
      return NextResponse.json({ success: false, error: "Location ID is required" }, { status: 400 })
    }

    const result = await sql`
      UPDATE warehouse_locations
      SET 
        location_code = COALESCE(${locationCode}, location_code),
        location_name = COALESCE(${locationName}, location_name),
        description = COALESCE(${description}, description),
        address = COALESCE(${address}, address),
        contact_person = COALESCE(${contactPerson}, contact_person),
        contact_phone = COALESCE(${contactPhone}, contact_phone),
        manager = COALESCE(${manager}, manager),
        is_active = COALESCE(${isActive}, is_active),
        updated_at = NOW()
      WHERE location_id = ${locationId}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Warehouse not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      location: result[0],
    })
  } catch (error) {
    console.error("Error updating warehouse location:", error)
    return NextResponse.json({ success: false, error: "Failed to update warehouse location" }, { status: 500 })
  }
}
