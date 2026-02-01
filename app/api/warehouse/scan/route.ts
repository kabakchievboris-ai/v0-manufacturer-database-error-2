import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { barcode } = await request.json()

    if (!barcode) {
      return NextResponse.json({ success: false, error: "Barcode is required" }, { status: 400 })
    }

    console.log(`Scanning barcode: ${barcode}`)

    // Search for product by barcode, SKU, or EAN
    const products = await sql`
      SELECT 
        product_id,
        name_bg,
        model,
        sku,
        barcode,
        ean,
        upc,
        price,
        quantity,
        image,
        manufacturer
      FROM product
      WHERE 
        barcode = ${barcode} OR
        sku = ${barcode} OR
        ean = ${barcode} OR
        upc = ${barcode} OR
        isbn = ${barcode} OR
        mpn = ${barcode}
      LIMIT 1
    `

    if (products.length === 0) {
      return NextResponse.json({
        success: false,
        error: "Product not found",
        barcode,
      })
    }

    const product = products[0]

    const warehouseStocks = await sql`
      SELECT 
        pws.*,
        wl.location_code,
        wl.location_name,
        wl.description as warehouse_description
      FROM product_warehouse_stock pws
      JOIN warehouse_locations wl ON pws.location_id = wl.location_id
      WHERE pws.product_id = ${product.product_id} AND wl.is_active = TRUE
      ORDER BY pws.quantity DESC, wl.location_name
    `

    // Get recent inventory transactions for this product
    const recentTransactions = await sql`
      SELECT 
        it.transaction_id,
        it.transaction_type,
        it.quantity,
        it.previous_quantity,
        it.new_quantity,
        it.reference_number,
        it.notes,
        it.created_at,
        wl.location_name
      FROM inventory_transactions it
      LEFT JOIN warehouse_locations wl ON it.location_id = wl.location_id
      WHERE it.product_id = ${product.product_id}
      ORDER BY it.created_at DESC
      LIMIT 5
    `

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        warehouseStocks,
        recentTransactions,
      },
    })
  } catch (error) {
    console.error("Error scanning barcode:", error)
    return NextResponse.json({ success: false, error: "Failed to scan barcode" }, { status: 500 })
  }
}
