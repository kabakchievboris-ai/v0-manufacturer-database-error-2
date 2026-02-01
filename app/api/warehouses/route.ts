import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    const warehouses = await sql`
      SELECT 
        w.*,
        COUNT(DISTINCT ps.product_id) as product_count,
        SUM(ps.quantity) as total_items
      FROM warehouses w
      LEFT JOIN product_stock ps ON w.id = ps.warehouse_id
      GROUP BY w.id
      ORDER BY w.created_at DESC
    `

    return NextResponse.json({ success: true, warehouses })
  } catch (error) {
    console.error("[v0] Error fetching warehouses:", error)
    return NextResponse.json({ success: false, error: "Грешка при зареждане на складовете" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, name, type, address, managerName, contactPhone, contactEmail, isVirtual, supplierId, notes } = body

    if (!code || !name || !type) {
      return NextResponse.json({ success: false, error: "Код, име и тип са задължителни" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO warehouses (
        code, name, type, address, manager_name, contact_phone, 
        contact_email, is_virtual, supplier_id, notes
      )
      VALUES (
        ${code}, ${name}, ${type}, ${address}, ${managerName}, ${contactPhone},
        ${contactEmail}, ${isVirtual || false}, ${supplierId}, ${notes}
      )
      RETURNING *
    `

    return NextResponse.json({ success: true, warehouse: result[0] })
  } catch (error: any) {
    console.error("[v0] Error creating warehouse:", error)

    if (error.message?.includes("duplicate key")) {
      return NextResponse.json({ success: false, error: "Складът с този код вече съществува" }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Грешка при създаване на склад" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, type, address, managerName, contactPhone, contactEmail, isActive, notes } = body

    if (!id) {
      return NextResponse.json({ success: false, error: "ID е задължително" }, { status: 400 })
    }

    const result = await sql`
      UPDATE warehouses
      SET 
        name = ${name},
        type = ${type},
        address = ${address},
        manager_name = ${managerName},
        contact_phone = ${contactPhone},
        contact_email = ${contactEmail},
        is_active = ${isActive},
        notes = ${notes},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Складът не е намерен" }, { status: 404 })
    }

    return NextResponse.json({ success: true, warehouse: result[0] })
  } catch (error) {
    console.error("[v0] Error updating warehouse:", error)
    return NextResponse.json({ success: false, error: "Грешка при обновяване на склада" }, { status: 500 })
  }
}
