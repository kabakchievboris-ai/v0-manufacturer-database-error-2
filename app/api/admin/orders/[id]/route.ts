import { NextResponse, type NextRequest } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const orderId = params.id

    // Get order details
    const orderResult = await sql`
      SELECT * FROM orders 
      WHERE order_id = ${Number(orderId)}
    `

    if (orderResult.length === 0) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 })
    }

    const order = orderResult[0]

    // Get order items
    const orderItems = await sql`
      SELECT * FROM order_items 
      WHERE order_id = ${Number(orderId)}
    `

    return NextResponse.json({
      success: true,
      data: {
        order,
        items: orderItems,
      },
    })
  } catch (error) {
    console.error("Error fetching order details:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch order details" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const orderId = params.id
    const body = await request.json()

    // Validate required fields
    if (!body.status) {
      return NextResponse.json({ success: false, error: "Status is required" }, { status: 400 })
    }

    // Update order
    await sql`
      UPDATE orders 
      SET 
        status = ${body.status},
        updated_at = NOW()
      WHERE order_id = ${Number(orderId)}
    `

    return NextResponse.json({
      success: true,
      message: "Order updated successfully",
    })
  } catch (error) {
    console.error("Error updating order:", error)
    return NextResponse.json({ success: false, error: "Failed to update order" }, { status: 500 })
  }
}
