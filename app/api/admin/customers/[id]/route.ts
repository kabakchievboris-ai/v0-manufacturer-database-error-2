import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = params.id

    // Create database connection
    const dbClient = neon(process.env.DATABASE_URL!)

    // Fetch customer details
    const customerResult = await dbClient(
      `
      SELECT * FROM customers WHERE customer_id = $1
    `,
      [customerId],
    )

    if (!customerResult || customerResult.length === 0) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    // Fetch customer addresses
    const addressesResult = await dbClient(
      `
      SELECT * FROM addresses WHERE customer_id = $1
    `,
      [customerId],
    )

    return NextResponse.json({
      customer: customerResult[0],
      addresses: addressesResult || [],
    })
  } catch (error) {
    console.error("Error fetching customer details:", error)
    return NextResponse.json(
      { error: "Failed to fetch customer details", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = params.id
    const data = await request.json()

    // Create database connection
    const dbClient = neon(process.env.DATABASE_URL!)

    // Build the update query dynamically based on provided fields
    const updateFields = []
    const values = []
    let paramIndex = 1

    for (const [key, value] of Object.entries(data)) {
      // Skip customer_id as we don't want to update it
      if (key === "customer_id") continue

      updateFields.push(`${key} = $${paramIndex}`)
      values.push(value)
      paramIndex++
    }

    if (updateFields.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 })
    }

    // Add customer_id as the last parameter
    values.push(customerId)

    const query = `
      UPDATE customers 
      SET ${updateFields.join(", ")}, date_modified = NOW()
      WHERE customer_id = $${paramIndex}
      RETURNING *
    `

    const result = await dbClient(query, values)

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "Customer not found or update failed" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Customer updated successfully",
      customer: result[0],
    })
  } catch (error) {
    console.error("Error updating customer:", error)
    return NextResponse.json(
      { error: "Failed to update customer", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = params.id

    // Create database connection
    const dbClient = neon(process.env.DATABASE_URL!)

    // First delete related addresses
    await dbClient(
      `
      DELETE FROM addresses WHERE customer_id = $1
    `,
      [customerId],
    )

    // Then delete the customer
    const result = await dbClient(
      `
      DELETE FROM customers WHERE customer_id = $1 RETURNING customer_id
    `,
      [customerId],
    )

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "Customer not found or delete failed" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Customer deleted successfully",
      customerId: result[0].customer_id,
    })
  } catch (error) {
    console.error("Error deleting customer:", error)
    return NextResponse.json(
      { error: "Failed to delete customer", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}
