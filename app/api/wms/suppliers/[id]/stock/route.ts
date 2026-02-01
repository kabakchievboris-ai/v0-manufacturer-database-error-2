import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// Get virtual stock from supplier
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supplierId = Number.parseInt(params.id)

    const stock = await sql`
      SELECT 
        ss.*,
        p.name as our_product_name,
        p.sku as our_sku
      FROM supplier_stock ss
      LEFT JOIN products p ON ss.our_product_id = p.id
      WHERE ss.supplier_id = ${supplierId}
      ORDER BY ss.quantity DESC
    `

    return NextResponse.json({ success: true, stock })
  } catch (error) {
    console.error("[v0] Error fetching supplier stock:", error)
    return NextResponse.json({ success: false, error: "Грешка при зареждане на наличностите" }, { status: 500 })
  }
}

// Import/sync supplier stock
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supplierId = Number.parseInt(params.id)
    const body = await request.json()
    const { stockData } = body // Array of { supplierSku, quantity, price, mpn, ean, name }

    if (!stockData || !Array.isArray(stockData)) {
      return NextResponse.json({ success: false, error: "Невалидни данни" }, { status: 400 })
    }

    let imported = 0
    let updated = 0
    let matched = 0

    for (const item of stockData) {
      // Try to match with existing product by MPN or EAN
      let product = null
      if (item.mpn) {
        const products = await sql`SELECT id FROM products WHERE mpn = ${item.mpn} LIMIT 1`
        if (products.length > 0) product = products[0]
      }
      if (!product && item.ean) {
        const products = await sql`SELECT id FROM products WHERE ean = ${item.ean} LIMIT 1`
        if (products.length > 0) product = products[0]
      }

      const ourProductId = product?.id || null
      if (product) matched++

      // Upsert supplier stock
      const existing = await sql`
        SELECT id FROM supplier_stock 
        WHERE supplier_id = ${supplierId} AND supplier_sku = ${item.supplierSku}
      `

      if (existing.length > 0) {
        await sql`
          UPDATE supplier_stock
          SET 
            quantity = ${item.quantity || 0},
            price = ${item.price || 0},
            supplier_product_name = ${item.name || ""},
            mpn = ${item.mpn || null},
            ean = ${item.ean || null},
            our_product_id = ${ourProductId},
            availability_status = ${item.quantity > 0 ? "in_stock" : "out_of_stock"},
            last_synced_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ${existing[0].id}
        `
        updated++
      } else {
        await sql`
          INSERT INTO supplier_stock (
            supplier_id, supplier_sku, supplier_product_name,
            mpn, ean, our_product_id,
            quantity, price, availability_status
          )
          VALUES (
            ${supplierId}, ${item.supplierSku}, ${item.name || ""},
            ${item.mpn || null}, ${item.ean || null}, ${ourProductId},
            ${item.quantity || 0}, ${item.price || 0},
            ${item.quantity > 0 ? "in_stock" : "out_of_stock"}
          )
        `
        imported++
      }
    }

    // Update supplier last sync time
    await sql`
      UPDATE suppliers 
      SET last_sync_at = CURRENT_TIMESTAMP 
      WHERE id = ${supplierId}
    `

    return NextResponse.json({
      success: true,
      stats: {
        total: stockData.length,
        imported,
        updated,
        matched,
      },
    })
  } catch (error) {
    console.error("[v0] Error importing supplier stock:", error)
    return NextResponse.json({ success: false, error: "Грешка при импорт на наличности" }, { status: 500 })
  }
}
