import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    let query = `
      SELECT 
        t.*,
        p.name_bg as product_name,
        p.model,
        p.sku,
        l.location_name
      FROM inventory_transactions t
      LEFT JOIN product p ON t.product_id = p.product_id
      LEFT JOIN warehouse_locations l ON t.location_id = l.location_id
      WHERE 1=1
    `

    const params: any[] = []
    let paramIndex = 1

    if (productId) {
      query += ` AND t.product_id = $${paramIndex}`
      params.push(Number.parseInt(productId))
      paramIndex++
    }

    query += ` ORDER BY t.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`
    params.push(limit, offset)

    const transactions = await sql.unsafe(query, params)

    return NextResponse.json({
      success: true,
      transactions,
    })
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch transactions" }, { status: 500 })
  }
}
