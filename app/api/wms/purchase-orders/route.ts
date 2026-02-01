import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    let query = `
      SELECT 
        po.*,
        s.name as supplier_name,
        w.name as delivery_warehouse_name,
        COUNT(DISTINCT poi.id) as item_count,
        SUM(poi.quantity) as total_quantity
      FROM purchase_orders po
      LEFT JOIN suppliers s ON po.supplier_id = s.id
      LEFT JOIN warehouses w ON po.delivery_warehouse_id = w.id
      LEFT JOIN purchase_order_items poi ON po.id = poi.po_id
    `

    const params: any[] = []

    if (status) {
      query += ` WHERE po.status = $1`
      params.push(status)
    }

    query += ` GROUP BY po.id, s.name, w.name ORDER BY po.created_at DESC LIMIT 100`

    const orders = await sql.unsafe(query, params)

    return NextResponse.json({ success: true, orders })
  } catch (error) {
    console.error("[v0] Error fetching purchase orders:", error)
    return NextResponse.json({ success: false, error: "Грешка при зареждане на поръчките" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      supplierId,
      deliveryWarehouseId,
      deliveryAddress,
      items, // Array of { productId, quantity, unitPrice }
      isDropship,
      dropshipCustomerAddress,
      expectedDeliveryDate,
      notes,
    } = body

    if (!supplierId || !items || items.length === 0) {
      return NextResponse.json({ success: false, error: "Доставчик и артикули са задължителни" }, { status: 400 })
    }

    // Generate PO number
    const poNumber = `PO-${Date.now()}`

    // Calculate totals
    const subtotal = items.reduce((sum: number, item: any) => sum + item.quantity * item.unitPrice, 0)

    // Create purchase order
    const poResult = await sql`
      INSERT INTO purchase_orders (
        po_number, supplier_id, delivery_warehouse_id, delivery_address,
        status, subtotal, total_amount, order_date, expected_delivery_date,
        is_dropship, dropship_customer_address, notes
      )
      VALUES (
        ${poNumber}, ${supplierId}, ${deliveryWarehouseId}, ${deliveryAddress},
        'draft', ${subtotal}, ${subtotal}, CURRENT_DATE, ${expectedDeliveryDate},
        ${isDropship || false}, ${dropshipCustomerAddress}, ${notes}
      )
      RETURNING *
    `

    const poId = poResult[0].id

    // Create order items
    for (const item of items) {
      await sql`
        INSERT INTO purchase_order_items (po_id, product_id, quantity, unit_price)
        VALUES (${poId}, ${item.productId}, ${item.quantity}, ${item.unitPrice})
      `
    }

    return NextResponse.json({
      success: true,
      order: poResult[0],
      message: "Поръчката е създадена успешно",
    })
  } catch (error) {
    console.error("[v0] Error creating purchase order:", error)
    return NextResponse.json({ success: false, error: "Грешка при създаване на поръчка" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, status, actualDeliveryDate, dropshipTrackingNumber } = body

    if (!id) {
      return NextResponse.json({ success: false, error: "ID е задължително" }, { status: 400 })
    }

    const result = await sql`
      UPDATE purchase_orders
      SET 
        status = ${status},
        actual_delivery_date = ${actualDeliveryDate},
        dropship_tracking_number = ${dropshipTrackingNumber},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Поръчката не е намерена" }, { status: 404 })
    }

    return NextResponse.json({ success: true, order: result[0] })
  } catch (error) {
    console.error("[v0] Error updating purchase order:", error)
    return NextResponse.json({ success: false, error: "Грешка при обновяване на поръчката" }, { status: 500 })
  }
}
