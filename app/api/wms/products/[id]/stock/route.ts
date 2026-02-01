import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// Get stock for a specific product across all warehouses
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const productId = Number.parseInt(params.id)

    const stock = await sql`
      SELECT 
        ps.*,
        w.name as warehouse_name,
        w.code as warehouse_code,
        w.type as warehouse_type,
        wl.location_code
      FROM product_stock ps
      JOIN warehouses w ON ps.warehouse_id = w.id
      LEFT JOIN warehouse_locations wl ON ps.location_id = wl.id
      WHERE ps.product_id = ${productId}
      ORDER BY w.name, wl.location_code
    `

    return NextResponse.json({ success: true, stock })
  } catch (error) {
    console.error("[v0] Error fetching product stock:", error)
    return NextResponse.json({ success: false, error: "Грешка при зареждане на наличностите" }, { status: 500 })
  }
}

// Update stock for a product in a specific warehouse/location
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const productId = Number.parseInt(params.id)
    const body = await request.json()
    const { warehouseId, locationId, quantity, operation } = body

    if (!warehouseId) {
      return NextResponse.json({ success: false, error: "Склад е задължителен" }, { status: 400 })
    }

    // Check if stock record exists
    const existing = await sql`
      SELECT * FROM product_stock 
      WHERE product_id = ${productId} 
      AND warehouse_id = ${warehouseId}
      AND (location_id = ${locationId} OR (location_id IS NULL AND ${locationId} IS NULL))
    `

    let result

    if (existing.length > 0) {
      // Update existing record
      if (operation === "set") {
        result = await sql`
          UPDATE product_stock 
          SET quantity = ${quantity}, updated_at = CURRENT_TIMESTAMP
          WHERE product_id = ${productId} AND warehouse_id = ${warehouseId}
          AND (location_id = ${locationId} OR (location_id IS NULL AND ${locationId} IS NULL))
          RETURNING *
        `
      } else if (operation === "add") {
        result = await sql`
          UPDATE product_stock 
          SET quantity = quantity + ${quantity}, updated_at = CURRENT_TIMESTAMP
          WHERE product_id = ${productId} AND warehouse_id = ${warehouseId}
          AND (location_id = ${locationId} OR (location_id IS NULL AND ${locationId} IS NULL))
          RETURNING *
        `
      } else if (operation === "subtract") {
        result = await sql`
          UPDATE product_stock 
          SET quantity = quantity - ${quantity}, updated_at = CURRENT_TIMESTAMP
          WHERE product_id = ${productId} AND warehouse_id = ${warehouseId}
          AND (location_id = ${locationId} OR (location_id IS NULL AND ${locationId} IS NULL))
          RETURNING *
        `
      }
    } else {
      // Create new record
      result = await sql`
        INSERT INTO product_stock (product_id, warehouse_id, location_id, quantity)
        VALUES (${productId}, ${warehouseId}, ${locationId}, ${quantity})
        RETURNING *
      `
    }

    // Create stock movement record
    await sql`
      INSERT INTO stock_movements (
        product_id, to_warehouse_id, to_location_id, quantity, 
        movement_type, reason, performed_at
      )
      VALUES (
        ${productId}, ${warehouseId}, ${locationId}, ${quantity},
        'adjustment', 'Manual stock adjustment', CURRENT_TIMESTAMP
      )
    `

    return NextResponse.json({ success: true, stock: result[0] })
  } catch (error) {
    console.error("[v0] Error updating product stock:", error)
    return NextResponse.json({ success: false, error: "Грешка при обновяване на наличността" }, { status: 500 })
  }
}
