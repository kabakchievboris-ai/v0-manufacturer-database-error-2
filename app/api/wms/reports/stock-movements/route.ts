import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get("startDate") || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    const endDate = searchParams.get("endDate") || new Date().toISOString()
    const movementType = searchParams.get("type")

    let query = `
      SELECT 
        sm.*,
        p.sku,
        p.name as product_name,
        fw.name as from_warehouse_name,
        tw.name as to_warehouse_name
      FROM stock_movements sm
      JOIN products p ON sm.product_id = p.id
      LEFT JOIN warehouses fw ON sm.from_warehouse_id = fw.id
      LEFT JOIN warehouses tw ON sm.to_warehouse_id = tw.id
      WHERE sm.performed_at >= $1 AND sm.performed_at <= $2
    `

    const params: any[] = [startDate, endDate]

    if (movementType) {
      query += ` AND sm.movement_type = $3`
      params.push(movementType)
    }

    query += ` ORDER BY sm.performed_at DESC LIMIT 500`

    const movements = await sql.unsafe(query, params)

    return NextResponse.json({ success: true, movements })
  } catch (error) {
    console.error("[v0] Error generating stock movements report:", error)
    return NextResponse.json({ success: false, error: "Грешка при генериране на отчета" }, { status: 500 })
  }
}
