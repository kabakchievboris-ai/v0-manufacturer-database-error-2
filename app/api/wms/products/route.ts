import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit") as string) : 50
    const offset = searchParams.get("offset") ? Number.parseInt(searchParams.get("offset") as string) : 0

    // Query the products table - columns: id, name, sku, barcode, category, unit
    const products = await sql`
      SELECT 
        id,
        name,
        sku,
        barcode,
        category,
        unit,
        0 as total_stock,
        0 as available_stock
      FROM products
      ORDER BY id DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `

    return NextResponse.json({ success: true, products: products || [] })
  } catch (error: any) {
    console.error("[v0] Error fetching products:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Грешка при зареждане на продуктите",
        products: [], // Always return empty array on error
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      sku,
      barcode,
      name,
      category,
      unit,
    } = body

    if (!sku || !name) {
      return NextResponse.json({ success: false, error: "SKU и име са задължителни" }, { status: 400 })
    }

    // If category is a sub_sub_category ID, fetch the category name
    let categoryName = category
    if (category && !isNaN(Number(category))) {
      const catResult = await sql`
        SELECT name_bg FROM sub_sub_category WHERE id = ${Number(category)}
      `
      if (catResult.length > 0) {
        categoryName = catResult[0].name_bg
      }
    }

    const result = await sql`
      INSERT INTO products (
        sku, barcode, name, category, unit
      )
      VALUES (
        ${sku}, ${barcode || null}, ${name}, ${categoryName || null}, ${unit || "бр"}
      )
      RETURNING *
    `

    return NextResponse.json({ success: true, product: result[0] })
  } catch (error: any) {
    console.error("[v0] Error creating product:", error)

    if (error.message?.includes("duplicate key")) {
      return NextResponse.json({ success: false, error: "Продукт с този SKU вече съществува" }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: error.message || "Грешка при създаване на продукт" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json({ success: false, error: "ID е задължително" }, { status: 400 })
    }

    // Build dynamic update query
    const updates = Object.entries(updateData)
      .filter(([key, value]) => value !== undefined)
      .map(([key, _], index) => `${key} = $${index + 2}`)
      .join(", ")

    const values = Object.values(updateData).filter((v) => v !== undefined)

    const result = await sql.unsafe(
      `UPDATE products SET ${updates}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
      [id, ...values],
    )

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Продуктът не е намерен" }, { status: 404 })
    }

    return NextResponse.json({ success: true, product: result[0] })
  } catch (error) {
    console.error("[v0] Error updating product:", error)
    return NextResponse.json({ success: false, error: "Грешка при обновяване на продукта" }, { status: 500 })
  }
}
