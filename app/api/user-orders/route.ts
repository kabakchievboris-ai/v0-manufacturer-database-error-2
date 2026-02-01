import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { DATABASE_URL } from "@/lib/db-connection"

export async function GET(request: Request) {
  try {
    // Get user ID from query params (in a real app, this would come from authentication)
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") || "1" // Default to user 1 for demo

    const sql = neon(DATABASE_URL)

    // Query to get all orders for a specific user with their items
    const orders = await sql`
      SELECT 
        o.order_id, 
        o.created_at, 
        o.updated_at,
        o.status, 
        o.total_amount, 
        o.payment_method, 
        o.shipping_method,
        o.customer_name,
        o.customer_email,
        o.customer_phone,
        o.shipping_address,
        o.billing_address,
        COUNT(oi.order_item_id) as item_count
      FROM 
        orders o
      LEFT JOIN 
        order_items oi ON o.order_id = oi.order_id
      WHERE 
        o.customer_id = ${userId}
      GROUP BY 
        o.order_id
      ORDER BY 
        o.created_at DESC
    `

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json()

    const sql = neon(DATABASE_URL)

    // Query to get order details including items
    const orderDetails = await sql`
      SELECT 
        o.order_id, 
        o.created_at, 
        o.status, 
        o.total_amount, 
        o.payment_method, 
        o.shipping_method,
        o.customer_name,
        o.shipping_address,
        o.billing_address,
        json_agg(
          json_build_object(
            'order_item_id', oi.order_item_id,
            'product_id', oi.product_id,
            'product_name', oi.product_name,
            'quantity', oi.quantity,
            'price', oi.price,
            'total', oi.total,
            'sku', oi.sku
          )
        ) as items
      FROM 
        orders o
      LEFT JOIN 
        order_items oi ON o.order_id = oi.order_id
      WHERE 
        o.order_id = ${orderId}
      GROUP BY 
        o.order_id
    `

    if (!orderDetails || orderDetails.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    return NextResponse.json({ order: orderDetails[0] })
  } catch (error) {
    console.error("Error fetching order details:", error)
    return NextResponse.json({ error: "Failed to fetch order details" }, { status: 500 })
  }
}
