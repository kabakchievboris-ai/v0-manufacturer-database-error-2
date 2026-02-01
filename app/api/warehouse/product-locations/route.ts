import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

// Get product stock across all warehouses
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")

    if (!productId) {
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 })
    }

    const stocks = await sql`
      SELECT 
        pws.*,
        wl.location_code,
        wl.location_name,
        wl.description as warehouse_description
      FROM product_warehouse_stock pws
      JOIN warehouse_locations wl ON pws.location_id = wl.location_id
      WHERE pws.product_id = ${productId} AND wl.is_active = TRUE
      ORDER BY wl.location_name
    `

    return NextResponse.json({
      success: true,
      stocks,
    })
  } catch (error) {
    console.error("Error fetching product locations:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch product locations" }, { status: 500 })
  }
}

// Set or update product stock in a specific warehouse
export async function POST(request: NextRequest) {
  try {
    const { productId, locationId, quantity, warehouseLocation, minQuantity, maxQuantity, notes } = await request.json()

    if (!productId || !locationId || quantity === undefined) {
      return NextResponse.json(
        { success: false, error: "Product ID, location ID, and quantity are required" },
        { status: 400 },
      )
    }

    const result = await sql`
      INSERT INTO product_warehouse_stock (
        product_id,
        location_id,
        quantity,
        warehouse_location,
        min_quantity,
        max_quantity,
        notes,
        updated_at
      ) VALUES (
        ${productId},
        ${locationId},
        ${quantity},
        ${warehouseLocation || null},
        ${minQuantity || 0},
        ${maxQuantity || 0},
        ${notes || null},
        NOW()
      )
      ON CONFLICT (product_id, location_id)
      DO UPDATE SET
        quantity = ${quantity},
        warehouse_location = COALESCE(${warehouseLocation}, product_warehouse_stock.warehouse_location),
        min_quantity = COALESCE(${minQuantity}, product_warehouse_stock.min_quantity),
        max_quantity = COALESCE(${maxQuantity}, product_warehouse_stock.max_quantity),
        notes = COALESCE(${notes}, product_warehouse_stock.notes),
        updated_at = NOW()
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      stock: result[0],
    })
  } catch (error) {
    console.error("Error setting product location:", error)
    return NextResponse.json({ success: false, error: "Failed to set product location" }, { status: 500 })
  }
}
