import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const addressId = Number.parseInt(params.id)

    if (isNaN(addressId)) {
      return NextResponse.json({ success: false, error: "Invalid address ID" }, { status: 400 })
    }

    const addresses = await sql`
      SELECT * FROM addresses 
      WHERE address_id = ${addressId}
    `

    if (addresses.length === 0) {
      return NextResponse.json({ success: false, error: "Address not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: addresses[0],
    })
  } catch (error) {
    console.error("Error fetching address:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch address" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const addressId = Number.parseInt(params.id)
    const body = await request.json()

    if (isNaN(addressId)) {
      return NextResponse.json({ success: false, error: "Invalid address ID" }, { status: 400 })
    }

    // Get the current address to check if we're changing the default status
    const currentAddress = await sql`
      SELECT customer_id, address_type, is_default
      FROM addresses
      WHERE address_id = ${addressId}
    `

    if (currentAddress.length === 0) {
      return NextResponse.json({ success: false, error: "Address not found" }, { status: 404 })
    }

    // If setting this address as default, unset any existing default of the same type
    if (body.is_default && !currentAddress[0].is_default) {
      await sql`
        UPDATE addresses
        SET is_default = false
        WHERE customer_id = ${currentAddress[0].customer_id}
        AND address_type = ${currentAddress[0].address_type}
        AND is_default = true
      `
    }

    // Update the address
    await sql`
      UPDATE addresses
      SET
        first_name = ${body.first_name || currentAddress[0].first_name},
        last_name = ${body.last_name || currentAddress[0].last_name},
        company = ${body.company || currentAddress[0].company},
        address_line1 = ${body.address_line1 || currentAddress[0].address_line1},
        address_line2 = ${body.address_line2 || currentAddress[0].address_line2},
        city = ${body.city || currentAddress[0].city},
        postal_code = ${body.postal_code || currentAddress[0].postal_code},
        country = ${body.country || currentAddress[0].country},
        region = ${body.region || currentAddress[0].region},
        is_default = ${body.is_default !== undefined ? body.is_default : currentAddress[0].is_default},
        updated_at = NOW()
      WHERE address_id = ${addressId}
    `

    return NextResponse.json({
      success: true,
      message: "Address updated successfully",
    })
  } catch (error) {
    console.error("Error updating address:", error)
    return NextResponse.json({ success: false, error: "Failed to update address" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const addressId = Number.parseInt(params.id)

    if (isNaN(addressId)) {
      return NextResponse.json({ success: false, error: "Invalid address ID" }, { status: 400 })
    }

    // Get the address details before deleting
    const address = await sql`
      SELECT customer_id, address_type, is_default
      FROM addresses
      WHERE address_id = ${addressId}
    `

    if (address.length === 0) {
      return NextResponse.json({ success: false, error: "Address not found" }, { status: 404 })
    }

    // Delete the address
    await sql`
      DELETE FROM addresses
      WHERE address_id = ${addressId}
    `

    // If this was a default address, set another address as default
    if (address[0].is_default) {
      const nextAddress = await sql`
        SELECT address_id
        FROM addresses
        WHERE customer_id = ${address[0].customer_id}
        AND address_type = ${address[0].address_type}
        ORDER BY created_at DESC
        LIMIT 1
      `

      if (nextAddress.length > 0) {
        await sql`
          UPDATE addresses
          SET is_default = true
          WHERE address_id = ${nextAddress[0].address_id}
        `
      }
    }

    return NextResponse.json({
      success: true,
      message: "Address deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting address:", error)
    return NextResponse.json({ success: false, error: "Failed to delete address" }, { status: 500 })
  }
}
