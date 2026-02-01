import { sql } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const selectedIdsParam = searchParams.get("ids") || ""

    // Parse selected IDs
    const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map(Number) : []

    if (selectedIds.length === 0) {
      return new Response("No products selected", { status: 400 })
    }

    console.log(`Exporting ${selectedIds.length} selected products`)

    // Build the query to get selected products
    const query = `
      SELECT p.*, m.name as manufacturer
      FROM product p
      LEFT JOIN manufacturer m ON p.manufacturer_id = m.manufacturer_id
      WHERE p.product_id IN (${selectedIds.join(",")})
      ORDER BY p.product_id
    `

    console.log("Export query:", query)

    // Execute the query
    const result = await sql.unsafe(query)

    // Ensure we have an array of products
    const products = Array.isArray(result) ? result : result?.rows || []

    console.log(`Query returned data type: ${typeof result}`)
    console.log(`Is array: ${Array.isArray(result)}`)
    console.log(`Result structure:`, JSON.stringify(result).substring(0, 200) + "...")

    if (!products || products.length === 0) {
      return new Response("No products found with the selected IDs", { status: 404 })
    }

    console.log(`Found ${products.length} products to export`)

    // Generate CSV content
    let csvContent = ""

    // Get headers from the first product
    const headers = Object.keys(products[0] || {})
    csvContent += headers.join(",") + "\n"

    // Add data rows - with extra safety checks
    for (let i = 0; i < products.length; i++) {
      const product = products[i]
      const row = headers.map((header) => {
        const value = product[header]
        if (value === null || value === undefined) return ""

        // Handle special cases like objects, arrays, etc.
        const stringValue = typeof value === "object" ? JSON.stringify(value) : String(value)

        // Escape quotes and wrap in quotes if contains comma or quote
        if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
          return `"${stringValue.replace(/"/g, '""')}"`
        }
        return stringValue
      })
      csvContent += row.join(",") + "\n"
    }

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `selected-products-${timestamp}.csv`

    // Return CSV as a downloadable file
    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv;charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("Error exporting selected products:", error)
    return new Response(`Error exporting products: ${error.message}`, { status: 500 })
  }
}
