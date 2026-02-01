import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"
import bcrypt from "bcryptjs"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = Number.parseInt(params.id)

    if (isNaN(customerId)) {
      return NextResponse.json({ success: false, error: "Invalid customer ID" }, { status: 400 })
    }

    // Get customer details (excluding password)
    const customers = await sql`
      SELECT customer_id, email, first_name, last_name, phone, created_at, status
      FROM customers
      WHERE customer_id = ${customerId}
    `

    if (customers.length === 0) {
      return NextResponse.json({ success: false, error: "Customer not found" }, { status: 404 })
    }

    // Get customer addresses
    const addresses = await sql`
      SELECT * FROM addresses
      WHERE customer_id = ${customerId}
      ORDER BY is_default DESC, created_at DESC
    `

    // Get customer orders
    const orders = await sql`
      SELECT order_id, created_at, status, total_amount
      FROM orders
      WHERE customer_id = ${customerId}
      ORDER BY created_at DESC
      LIMIT 5
    `

    return NextResponse.json({
      success: true,
      data: {
        ...customers[0],
        addresses,
        recent_orders: orders,
      },
    })
  } catch (error) {
    console.error("Error fetching customer:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch customer" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = Number.parseInt(params.id)
    const body = await request.json()

    if (isNaN(customerId)) {
      return NextResponse.json({ success: false, error: "Invalid customer ID" }, { status: 400 })
    }

    // Check if customer exists
    const existingCustomer = await sql`
      SELECT * FROM customers
      WHERE customer_id = ${customerId}
    `

    if (existingCustomer.length === 0) {
      return NextResponse.json({ success: false, error: "Customer not found" }, { status: 404 })
    }

    // If email is being changed, check if new email is already in use
    if (body.email && body.email !== existingCustomer[0].email) {
      const emailCheck = await sql`
        SELECT customer_id FROM customers
        WHERE email = ${body.email}
        AND customer_id != ${customerId}
      `

      if (emailCheck.length > 0) {
        return NextResponse.json({ success: false, error: "Email already in use" }, { status: 409 })
      }
    }

    // Prepare update query
    let updateQuery = `
      UPDATE customers
      SET
        first_name = ${body.first_name || existingCustomer[0].first_name},
        last_name = ${body.last_name || existingCustomer[0].last_name},
        phone = ${body.phone !== undefined ? body.phone : existingCustomer[0].phone},
        status = ${body.status !== undefined ? body.status : existingCustomer[0].status},
        updated_at = NOW()
    `

    // Add email to update if provided
    if (body.email) {
      updateQuery += `, email = ${body.email}`
    }

    // Add password to update if provided
    if (body.password) {
      const salt = await bcrypt.genSalt(10)
      const hashedPassword = await bcrypt.hash(body.password, salt)
      updateQuery += `, password_hash = ${hashedPassword}`
    }

    updateQuery += ` WHERE customer_id = ${customerId}`

    // Execute update
    await sql`${updateQuery}`

    return NextResponse.json({
      success: true,
      message: "Customer updated successfully",
    })
  } catch (error) {
    console.error("Error updating customer:", error)
    return NextResponse.json({ success: false, error: "Failed to update customer" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = Number.parseInt(params.id)

    if (isNaN(customerId)) {
      return NextResponse.json({ success: false, error: "Invalid customer ID" }, { status: 400 })
    }

    // Delete customer
    await sql`
      DELETE FROM customers
      WHERE customer_id = ${customerId}
    `

    return NextResponse.json({
      success: true,
      message: "Customer deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting customer:", error)
    return NextResponse.json({ success: false, error: "Failed to delete customer" }, { status: 500 })
  }
}
