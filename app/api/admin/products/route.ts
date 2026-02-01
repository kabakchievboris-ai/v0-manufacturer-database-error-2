import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit") as string) : 100
    const offset = searchParams.get("offset") ? Number.parseInt(searchParams.get("offset") as string) : 0
    const search = searchParams.get("search") || ""

    // Build the query
    let query = `
      SELECT p.*, m.name as manufacturer
      FROM product p
      LEFT JOIN manufacturer m ON p.manufacturer_id = m.manufacturer_id
      WHERE 1=1
    `

    const params = []

    // Add search condition if provided
    if (search) {
      query += ` AND (p.name_bg ILIKE $1 OR p.model ILIKE $1 OR p.sku ILIKE $1)`
      params.push(`%${search}%`)
    }

    // Add ordering
    query += ` ORDER BY p.product_id DESC`

    // Add limit and offset only if limit is not -1 (unlimited)
    if (limit !== -1) {
      query += ` LIMIT ${limit} OFFSET ${offset}`
    }

    const products = await sql.unsafe(query, params)

    return NextResponse.json({
      success: true,
      products,
      total: products.length,
    })
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const productData = await request.json()
    console.log("Received product data:", productData)

    // Validate required fields
    if (!productData.name_bg || !productData.model) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: name and model are required",
        },
        { status: 400 },
      )
    }

    // Get the database schema to check column names
    const schemaResult = await sql`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'product'
    `
    console.log("Database schema:", schemaResult)

    // Build dynamic query based on provided data
    const columns = []
    const values = []
    const placeholders = []
    let paramIndex = 1

    // Process each field in productData
    for (const [key, value] of Object.entries(productData)) {
      // Skip undefined values and auto-generated fields
      if (value === undefined || ["product_id"].includes(key)) continue

      // Check if this column exists in the schema
      const columnExists = schemaResult.some((col) => col.column_name === key)
      if (!columnExists) {
        console.log(`Skipping field ${key} as it doesn't exist in the database schema`)
        continue
      }

      columns.push(key)
      values.push(value)
      placeholders.push(`$${paramIndex}`)
      paramIndex++
    }

    // Add default values for date fields if not provided
    if (!columns.includes("date_added")) {
      columns.push("date_added")
      values.push(new Date().toISOString())
      placeholders.push(`$${paramIndex}`)
      paramIndex++
    }

    if (!columns.includes("date_modified")) {
      columns.push("date_modified")
      values.push(new Date().toISOString())
      placeholders.push(`$${paramIndex}`)
      paramIndex++
    }

    // Build and execute the query
    const query = `
      INSERT INTO product (${columns.join(", ")})
      VALUES (${placeholders.join(", ")})
      RETURNING product_id
    `
    console.log("Executing query:", query)
    console.log("With values:", values)

    const result = await sql.unsafe(query, values)
    console.log("Insert result:", result)

    return NextResponse.json({
      success: true,
      product_id: result[0]?.product_id,
      message: "Product added successfully",
    })
  } catch (error) {
    console.error("Error adding product:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to add product: " + (error instanceof Error ? error.message : String(error)),
        details: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
