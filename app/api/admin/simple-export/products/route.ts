import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function GET(request: Request) {
  try {
    console.log("Starting simple export process...")
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const category = searchParams.get("category") || ""
    const selectedIdsParam = searchParams.get("selectedIds") || ""

    console.log("Export parameters:", { search, category, selectedIdsParam })

    // Parse selected IDs
    const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map((id) => Number.parseInt(id)) : []

    // Build a simpler, more efficient query
    let query = `
      SELECT 
        p.product_id, 
        p.model, 
        p.sku, 
        p.name_bg, 
        p.price
      FROM product p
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

    // Add ordering
    query += ` ORDER BY p.product_id DESC`

    console.log("Simple export query:", query)
    console.log("Simple export params:", params)

    // Execute the query with better error handling
    let products = []
    try {
      const result = await sql.unsafe(query, params)
      // Ensure result is an array
      products = Array.isArray(result) ? result : []
      console.log(`Retrieved ${products.length} products for simple export`)
    } catch (sqlError) {
      console.error("SQL Error:", sqlError)
      throw new Error(`Database query failed: ${sqlError.message}`)
    }

    // Check if we have products
    if (!products || products.length === 0) {
      // Return a simple text response instead of JSON
      return new NextResponse("No products found matching your criteria", {
        status: 404,
        headers: {
          "Content-Type": "text/plain",
        },
      })
    }

    // Generate CSV content
    const headers = ["product_id", "model", "sku", "name_bg", "price"]
    let csv = headers.join(",") + "\n"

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

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `products-simple-export-${timestamp}.csv`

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
    console.error("Error in simple export:", error)
    // Return a plain text error for better browser handling
    return new NextResponse(`Export failed: ${error.message || "Unknown error"}`, {
      status: 500,
      headers: {
        "Content-Type": "text/plain",
      },
    })
  }
}
