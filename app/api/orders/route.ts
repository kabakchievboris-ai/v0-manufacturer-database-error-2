import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get("customer_id")

    if (!customerId) {
      return NextResponse.json({ success: false, error: "Customer ID is required" }, { status: 400 })
    }

    const orders = await sql`
      SELECT * FROM orders 
      WHERE customer_id = ${Number.parseInt(customerId)}
      ORDER BY created_at DESC
    `

    return NextResponse.json({
      success: true,
      data: orders,
    })
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch orders" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    const requiredFields = [
      "customer_id",
      "customer_name",
      "customer_email",
      "shipping_address",
      "payment_method",
      "shipping_method",
      "total_amount",
      "items",
    ]

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ success: false, error: `${field} is required` }, { status: 400 })
      }
    }

    // Create order
    const orderResult = await sql`
      INSERT INTO orders (
        customer_id, customer_name, customer_email, customer_phone,
        shipping_address, billing_address, payment_method,
        shipping_method, total_amount, status, created_at, updated_at
      ) VALUES (
        ${body.customer_id},
        ${body.customer_name},
        ${body.customer_email},
        ${body.customer_phone || null},
        ${body.shipping_address},
        ${body.billing_address || null},
        ${body.payment_method},
        ${body.shipping_method},
        ${body.total_amount},
        ${body.status || "pending"},
        NOW(),
        NOW()
      )
      RETURNING order_id
    `

    const orderId = orderResult[0].order_id

    // Insert order items
    for (const item of body.items) {
      await sql`
        INSERT INTO order_items (
          order_id, product_id, product_name, sku, quantity, price, total
        ) VALUES (
          ${orderId},
          ${item.product_id},
          ${item.product_name},
          ${item.sku || ""},
          ${item.quantity},
          ${item.price},
          ${item.total}
        )
      `
    }

    return NextResponse.json({
      success: true,
      data: {
        order_id: orderId,
      },
      message: "Order created successfully",
    })
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json({ success: false, error: "Failed to create order" }, { status: 500 })
  }
}
