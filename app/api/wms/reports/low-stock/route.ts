import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    const lowStock = await sql`
      SELECT 
        p.id,
        p.sku,
        p.name,
        p.brand,
        p.model,
        p.main_image,
        ps.warehouse_id,
        w.name as warehouse_name,
        ps.quantity,
        ps.available_quantity,
        ps.reorder_point,
        ps.min_stock_level,
        s.name as supplier_name
      FROM product_stock ps
      JOIN products p ON ps.product_id = p.id
      JOIN warehouses w ON ps.warehouse_id = w.id
      LEFT JOIN suppliers s ON p.primary_supplier_id = s.id
      WHERE 
        ps.available_quantity <= ps.reorder_point 
        AND ps.reorder_point > 0
        AND w.is_virtual = false
      ORDER BY ps.available_quantity ASC
      LIMIT 100
    `

    return NextResponse.json({ success: true, lowStock })
  } catch (error) {
    console.error("[v0] Error generating low stock report:", error)
    return NextResponse.json({ success: false, error: "Грешка при генериране на отчета" }, { status: 500 })
  }
}
