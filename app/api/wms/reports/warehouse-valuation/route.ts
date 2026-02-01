import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// ADMIN ONLY - Warehouse valuation report
export async function GET(request: NextRequest) {
  try {
    // In production, check user role here
    // if (userRole !== 'admin') return unauthorized response

    const valuation = await sql`
      SELECT 
        w.id as warehouse_id,
        w.name as warehouse_name,
        w.code as warehouse_code,
        COUNT(DISTINCT ps.product_id) as product_count,
        SUM(ps.quantity) as total_items,
        SUM(ps.quantity * p.purchase_price) as total_value_at_cost,
        SUM(ps.quantity * p.sell_price) as total_value_at_retail
      FROM warehouses w
      LEFT JOIN product_stock ps ON w.id = ps.warehouse_id
      LEFT JOIN products p ON ps.product_id = p.id
      WHERE w.is_virtual = false AND w.is_active = true
      GROUP BY w.id, w.name, w.code
      ORDER BY total_value_at_cost DESC NULLS LAST
    `

    // Calculate totals
    const totals = valuation.reduce(
      (acc, row) => ({
        total_items: acc.total_items + (Number(row.total_items) || 0),
        total_value_at_cost: acc.total_value_at_cost + (Number(row.total_value_at_cost) || 0),
        total_value_at_retail: acc.total_value_at_retail + (Number(row.total_value_at_retail) || 0),
      }),
      { total_items: 0, total_value_at_cost: 0, total_value_at_retail: 0 },
    )

    return NextResponse.json({
      success: true,
      valuation,
      totals,
    })
  } catch (error) {
    console.error("[v0] Error generating warehouse valuation:", error)
    return NextResponse.json({ success: false, error: "Грешка при генериране на отчета" }, { status: 500 })
  }
}
