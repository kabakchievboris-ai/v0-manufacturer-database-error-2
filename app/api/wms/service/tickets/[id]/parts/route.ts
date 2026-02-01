import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// Get parts used in a service ticket
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const ticketId = Number.parseInt(params.id)

    const parts = await sql`
      SELECT 
        spu.*,
        p.name as product_name,
        p.sku,
        p.mpn,
        w.name as warehouse_name
      FROM service_parts_used spu
      JOIN products p ON spu.product_id = p.id
      LEFT JOIN warehouses w ON spu.from_warehouse_id = w.id
      WHERE spu.ticket_id = ${ticketId}
      ORDER BY spu.issued_at DESC
    `

    return NextResponse.json({ success: true, parts })
  } catch (error) {
    console.error("[v0] Error fetching service parts:", error)
    return NextResponse.json({ success: false, error: "Грешка при зареждане на частите" }, { status: 500 })
  }
}

// Issue parts for service ticket (изписване на части за сервиз)
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const ticketId = Number.parseInt(params.id)
    const body = await request.json()
    const { productId, quantity, unitPrice, warehouseId, locationId, userId } = body

    if (!productId || !quantity || !warehouseId) {
      return NextResponse.json(
        { success: false, error: "Продукт, количество и склад са задължителни" },
        { status: 400 },
      )
    }

    // Check if stock is available
    const stock = await sql`
      SELECT available_quantity FROM product_stock
      WHERE product_id = ${productId} AND warehouse_id = ${warehouseId}
      AND (location_id = ${locationId} OR (location_id IS NULL AND ${locationId} IS NULL))
    `

    if (stock.length === 0 || stock[0].available_quantity < quantity) {
      return NextResponse.json({ success: false, error: "Недостатъчна наличност" }, { status: 400 })
    }

    // Record part usage
    const result = await sql`
      INSERT INTO service_parts_used (
        ticket_id, product_id, quantity, unit_price,
        from_warehouse_id, from_location_id, issued_by_user_id
      )
      VALUES (
        ${ticketId}, ${productId}, ${quantity}, ${unitPrice},
        ${warehouseId}, ${locationId}, ${userId}
      )
      RETURNING *
    `

    // Update stock
    await sql`
      UPDATE product_stock
      SET quantity = quantity - ${quantity}, updated_at = CURRENT_TIMESTAMP
      WHERE product_id = ${productId} AND warehouse_id = ${warehouseId}
      AND (location_id = ${locationId} OR (location_id IS NULL AND ${locationId} IS NULL))
    `

    // Create stock movement record
    await sql`
      INSERT INTO stock_movements (
        product_id, from_warehouse_id, from_location_id,
        quantity, movement_type, reference_type, reference_id,
        reason, performed_at
      )
      VALUES (
        ${productId}, ${warehouseId}, ${locationId},
        ${quantity}, 'service', 'service_ticket', ${ticketId},
        'Изписано за сервиз', CURRENT_TIMESTAMP
      )
    `

    // Update ticket parts cost
    await sql`
      UPDATE service_tickets
      SET parts_cost = COALESCE(parts_cost, 0) + ${(unitPrice || 0) * quantity}
      WHERE id = ${ticketId}
    `

    return NextResponse.json({ success: true, part: result[0] })
  } catch (error) {
    console.error("[v0] Error issuing service part:", error)
    return NextResponse.json({ success: false, error: "Грешка при изписване на частта" }, { status: 500 })
  }
}
