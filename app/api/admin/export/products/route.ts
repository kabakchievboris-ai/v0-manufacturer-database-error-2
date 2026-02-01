import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const format = searchParams.get("format") || "csv"
    const search = searchParams.get("search") || ""
    const category = searchParams.get("category") || ""
    const columnsParam = searchParams.get("columns") || ""
    const exportOption = searchParams.get("exportOption") || "all"
    const selectedIdsParam = searchParams.get("selectedIds") || ""

    // Parse columns
    const columns = columnsParam ? columnsParam.split(",") : []

    // Parse selected IDs
    const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map((id) => Number.parseInt(id)) : []

    // Build the query
    let query = `
      SELECT p.*, m.name as manufacturer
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

    // Add selected IDs condition if exportOption is 'selected'
    if (exportOption === "selected" && selectedIds.length > 0) {
      query += ` AND p.product_id IN (${selectedIds.join(",")})`
    }

    // Add ordering
    query += ` ORDER BY p.product_id DESC`

    // No limit - export all matching products

    console.log("Export query:", query)
    console.log("Export params:", params)

    const products = await sql.unsafe(query, params)

    // Filter columns if specified
    let exportData = products
    if (columns.length > 0) {
      exportData = products.map((product) => {
        const filteredProduct = {}
        columns.forEach((column) => {
          if (product[column] !== undefined) {
            filteredProduct[column] = product[column]
          }
        })
        return filteredProduct
      })
    }

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `products-export-${timestamp}.${format}`

    return NextResponse.json({
      success: true,
      data: exportData,
      headers: columns.length > 0 ? columns : Object.keys(exportData[0] || {}),
      filename,
      total: exportData.length,
    })
  } catch (error) {
    console.error("Error exporting products:", error)
    return NextResponse.json({ success: false, error: "Failed to export products" }, { status: 500 })
  }
}
