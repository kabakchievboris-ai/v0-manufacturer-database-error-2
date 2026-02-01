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

    console.log(`Direct export of ${selectedIds.length} selected products: ${selectedIds.join(", ")}`)

    // Try to fetch products one by one
    const products = []
    let successCount = 0
    let errorCount = 0

    for (const id of selectedIds) {
      try {
        // Use template literal syntax which works with your database
        const result = await sql`SELECT * FROM product WHERE product_id = ${id}`

        console.log(`Product ${id} query result:`, result ? "Found" : "Not found")

        if (Array.isArray(result) && result.length > 0) {
          products.push(result[0])
          successCount++
        } else {
          console.log(`No data found for product ${id}`)
          errorCount++
        }
      } catch (error) {
        console.error(`Error fetching product ${id}:`, error)
        errorCount++
      }
    }

    console.log(`Successfully fetched ${successCount} products, ${errorCount} errors`)

    if (products.length === 0) {
      return new Response("No products found. Please check the database connection.", { status: 404 })
    }

    console.log(`Successfully processed ${products.length} products for export`)
    console.log("First product sample:", JSON.stringify(products[0]).substring(0, 200) + "...")

    // Get all possible headers from all products
    const allHeaders = new Set()
    for (const product of products) {
      for (const key in product) {
        allHeaders.add(key)
      }
    }

    // Convert to array and prioritize important columns
    const priorityHeaders = ["product_id", "name_bg", "price", "model", "sku", "quantity", "manufacturer_id"]
    const otherHeaders = [...allHeaders].filter((h) => !priorityHeaders.includes(h))
    const headers = [...priorityHeaders, ...otherHeaders]

    // Generate CSV content manually without using forEach
    let csvContent = ""

    // Add headers
    csvContent += headers.join(",") + "\n"

    // Add rows using for loop instead of forEach
    for (let i = 0; i < products.length; i++) {
      const product = products[i]
      const rowValues = []

      for (let j = 0; j < headers.length; j++) {
        const header = headers[j]
        const value = product[header]

        if (value === null || value === undefined) {
          rowValues.push("")
          continue
        }

        const stringValue = typeof value === "object" ? JSON.stringify(value) : String(value)

        if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
          rowValues.push(`"${stringValue.replace(/"/g, '""')}"`)
        } else {
          rowValues.push(stringValue)
        }
      }

      csvContent += rowValues.join(",") + "\n"
    }

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `products-export-${timestamp}.csv`

    // Return CSV as a downloadable file
    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv;charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("Error in direct export:", error)
    return new Response(`Export failed: ${error.message}`, { status: 500 })
  }
}
