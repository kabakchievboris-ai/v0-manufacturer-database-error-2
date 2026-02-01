import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    // Total products
    const productCount = await sql`
      SELECT COUNT(*) as count FROM products WHERE is_active = true
    `

    // Total warehouses
    const warehouseCount = await sql`
      SELECT COUNT(*) as count FROM warehouses WHERE is_active = true AND is_virtual = false
    `

    // Total stock items
    const stockCount = await sql`
      SELECT SUM(quantity) as total FROM product_stock ps
      JOIN warehouses w ON ps.warehouse_id = w.id
      WHERE w.is_virtual = false
    `

    // Active service tickets
    const serviceTickets = await sql`
      SELECT COUNT(*) as count FROM service_tickets 
      WHERE status NOT IN ('delivered', 'cancelled')
    `

    // Low stock items
    const lowStockCount = await sql`
      SELECT COUNT(*) as count FROM product_stock ps
      JOIN warehouses w ON ps.warehouse_id = w.id
      WHERE ps.available_quantity <= ps.reorder_point 
      AND ps.reorder_point > 0
      AND w.is_virtual = false
    `

    return NextResponse.json({
      success: true,
      stats: {
        products: Number(productCount[0]?.count || 0),
        warehouses: Number(warehouseCount[0]?.count || 0),
        totalStock: Number(stockCount[0]?.total || 0),
        activeServiceTickets: Number(serviceTickets[0]?.count || 0),
        lowStockItems: Number(lowStockCount[0]?.count || 0),
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching dashboard stats:", error)
    return NextResponse.json({ success: false, error: "Грешка при зареждане на статистиките" }, { status: 500 })
  }
}
