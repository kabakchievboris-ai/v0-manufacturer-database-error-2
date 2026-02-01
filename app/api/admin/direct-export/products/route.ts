import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const maxDuration = 60 // Maximum allowed for Hobby plan

export async function GET(request: Request) {
  try {
    console.log("Starting direct export process...")
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const category = searchParams.get("category") || ""
    const selectedIdsParam = searchParams.get("selectedIds") || ""

    console.log("Export parameters:", { search, category, selectedIdsParam })

    // Parse selected IDs
    const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map((id) => Number.parseInt(id)) : []

    // First, get the count to know what we're dealing with
    let countQuery = `
      SELECT COUNT(*) as total
      FROM product p
      WHERE 1=1
    `

    const countParams = []
    let paramIndex = 1

    // Add search condition if provided
    if (search) {
      countQuery += ` AND (p.name_bg ILIKE $${paramIndex} OR p.model ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex})`
      countParams.push(`%${search}%`)
      paramIndex++
    }

    // Add category condition if provided
    if (category) {
      countQuery += `
        AND p.product_id IN (
          SELECT product_id FROM product_to_category ptc
          JOIN category c ON ptc.category_id = c.category_id
          WHERE c.name_bg = $${paramIndex}
        )
      `
      countParams.push(category)
      paramIndex++
    }

    // Add selected IDs condition if provided
    if (selectedIds.length > 0) {
      countQuery += ` AND p.product_id IN (${selectedIds.join(",")})`
    }

    console.log("Count query:", countQuery)
    console.log("Count params:", countParams)

    const countResult = await sql.unsafe(countQuery, countParams)
    const totalCount = Number.parseInt(countResult[0]?.total || "0")

    console.log(`Total products to export: ${totalCount}`)

    if (totalCount === 0) {
      return NextResponse.json({ success: false, error: "No products found matching your criteria" }, { status: 404 })
    }

    // For large datasets, we need to use pagination to avoid timeouts
    const pageSize = 1000 // Process in chunks of 1000
    const totalPages = Math.ceil(totalCount / pageSize)

    console.log(`Will process in ${totalPages} batches of ${pageSize} records`)

    // Prepare CSV headers
    const headers = ["product_id", "model", "sku", "name_bg", "price", "quantity", "manufacturer", "image", "status"]
    let csv = headers.join(",") + "\n"

    // Process in batches
    for (let page = 0; page < totalPages; page++) {
      const offset = page * pageSize
      console.log(`Processing batch ${page + 1}/${totalPages}, offset: ${offset}`)

      // Build the query for this batch
      let query = `
        SELECT p.product_id, p.model, p.sku, p.name_bg, p.price, p.quantity, 
               m.name as manufacturer, p.image, p.status
        FROM product p
        LEFT JOIN manufacturer m ON p.manufacturer_id = m.manufacturer_id
        WHERE 1=1
      `

      const params = []
      let paramIndex = 1

      // Add search condition if provided
      if (search) {
        query += ` AND (p.name_bg ILIKE $${paramIndex} OR p.model ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex})`
        params.push(`%${search}%`)
        paramIndex++
      }

      // Add category condition if provided
      if (category) {
        query += `
          AND p.product_id IN (
            SELECT product_id FROM product_to_category ptc
            JOIN category c ON ptc.category_id = c.category_id
            WHERE c.name_bg = $${paramIndex}
          )
        `
        params.push(category)
        paramIndex++
      }

      // Add selected IDs condition if provided
      if (selectedIds.length > 0) {
        query += ` AND p.product_id IN (${selectedIds.join(",")})`
      }

      // Add ordering and pagination
      query += ` ORDER BY p.product_id DESC LIMIT ${pageSize} OFFSET ${offset}`

      console.log(`Batch ${page + 1} query:`, query)
      console.log(`Batch ${page + 1} params:`, params)

      try {
        const products = await sql.unsafe(query, params)
        console.log(`Retrieved ${products.length} products for batch ${page + 1}`)

        // Add products to CSV
        for (const product of products) {
          const row = headers.map((header) => {
            const value = product[header]
            // Handle null values and escape commas, quotes
            if (value === null || value === undefined) return ""
            const stringValue = typeof value === "object" ? JSON.stringify(value) : String(value)
            // Escape quotes and wrap in quotes if contains comma or quote
            if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
              return `"${stringValue.replace(/"/g, '""')}"`
            }
            return stringValue
          })
          csv += row.join(",") + "\n"
        }
      } catch (batchError) {
        console.error(`Error processing batch ${page + 1}:`, batchError)
        throw new Error(`Error processing batch ${page + 1}: ${batchError.message}`)
      }
    }

    console.log("Export completed successfully, generating file...")

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `products-export-${timestamp}.csv`

    // Return CSV as download
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    })
  } catch (error) {
    console.error("Error in direct export:", error)
    // Return a more detailed error message
    return NextResponse.json(
      {
        success: false,
        error: `Failed to export products: ${error.message || "Unknown error"}`,
        details: error.stack,
      },
      { status: 500 },
    )
  }
}
