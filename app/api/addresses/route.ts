import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get("customer_id")

    if (!customerId) {
      return NextResponse.json({ success: false, error: "Customer ID is required" }, { status: 400 })
    }

    const addresses = await sql`
      SELECT * FROM addresses 
      WHERE customer_id = ${Number.parseInt(customerId)}
      ORDER BY is_default DESC, created_at DESC
    `

    return NextResponse.json({
      success: true,
      data: addresses,
    })
  } catch (error) {
    console.error("Error fetching addresses:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch addresses" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    const requiredFields = [
      "customer_id",
      "address_type",
      "first_name",
      "last_name",
      "address_line1",
      "city",
      "postal_code",
      "country",
    ]

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ success: false, error: `${field} is required` }, { status: 400 })
      }
    }

    // If this is the first address or marked as default, set it as default
    let isDefault = body.is_default || false

    if (isDefault) {
      // If this is a new default address, unset any existing default of the same type
      await sql`
        UPDATE addresses
        SET is_default = false
        WHERE customer_id = ${body.customer_id}
        AND address_type = ${body.address_type}
        AND is_default = true
      `
    } else {
      // Check if this is the first address of this type
      const existingAddresses = await sql`
        SELECT COUNT(*) as count
        FROM addresses
        WHERE customer_id = ${body.customer_id}
        AND address_type = ${body.address_type}
      `

      if (existingAddresses[0]?.count === "0") {
        isDefault = true
      }
    }

    // Insert the address
    const result = await sql`
      INSERT INTO addresses (
        customer_id, address_type, first_name, last_name,
        company, address_line1, address_line2, city,
        postal_code, country, region, is_default,
        created_at, updated_at
      ) VALUES (
        ${body.customer_id},
        ${body.address_type},
        ${body.first_name},
        ${body.last_name},
        ${body.company || null},
        ${body.address_line1},
        ${body.address_line2 || null},
        ${body.city},
        ${body.postal_code},
        ${body.country},
        ${body.region || null},
        ${isDefault},
        NOW(),
        NOW()
      ) RETURNING address_id
    `

    return NextResponse.json({
      success: true,
      message: "Address added successfully",
      data: {
        address_id: result[0]?.address_id,
      },
    })
  } catch (error) {
    console.error("Error adding address:", error)
    return NextResponse.json({ success: false, error: "Failed to add address" }, { status: 500 })
  }
}
