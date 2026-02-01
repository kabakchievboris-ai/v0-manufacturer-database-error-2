import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const maxDuration = 60 // Maximum allowed for Hobby plan

export async function GET(request: Request) {
  try {
    console.log("Starting export all products process...")

    // Simple query to get all products without any filters
    const query = `
      SELECT p.product_id, p.model, p.sku, p.name_bg, p.price, p.quantity, 
             m.name as manufacturer, p.image, p.status
      FROM product p
      LEFT JOIN manufacturer m ON p.manufacturer_id = m.manufacturer_id
      ORDER BY p.product_id DESC
      LIMIT 5000
    `

    console.log("Export all query:", query)

    const products = await sql.unsafe(query)
    console.log(`Retrieved ${products.length} products`)

    if (!products || products.length === 0) {
      return new NextResponse("No products found in the database.", {
        status: 404,
        headers: {
          "Content-Type": "text/plain",
        },
      })
    }

    // Get all possible headers from the first product
    const allHeaders = Object.keys(products[0])
    console.log("Available columns:", allHeaders)

    // Generate CSV content
    let csv = allHeaders.join(",") + "\n"

    for (const product of products) {
      const row = allHeaders.map((header) => {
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
    const filename = `all-products-export-${timestamp}.csv`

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
    console.error("Error in export all products:", error)
    return new NextResponse(`Export failed: ${error.message || "Unknown error"}`, {
      status: 500,
      headers: {
        "Content-Type": "text/plain",
      },
    })
  }
}
