import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const orderId = Number.parseInt(params.id)

    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: "Invalid order ID" }, { status: 400 })
    }

    // Get order details
    const orders = await sql`
      SELECT * FROM orders 
      WHERE order_id = ${orderId}
    `

    if (orders.length === 0) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 })
    }

    // Get order items
    const orderItems = await sql`
      SELECT * FROM order_items 
      WHERE order_id = ${orderId}
    `

    return NextResponse.json({
      success: true,
      data: {
        ...orders[0],
        items: orderItems,
      },
    })
  } catch (error) {
    console.error("Error fetching order:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch order" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const orderId = Number.parseInt(params.id)
    const body = await request.json()

    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: "Invalid order ID" }, { status: 400 })
    }

    // Update order status
    await sql`
      UPDATE orders 
      SET 
        status = ${body.status},
        updated_at = NOW()
      WHERE order_id = ${orderId}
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
