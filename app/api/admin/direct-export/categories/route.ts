import { sql } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const selectedIdsParam = searchParams.get("ids") || ""

    // Parse selected IDs
    const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map(Number) : []

    if (selectedIds.length === 0) {
      return new Response("No categories selected", { status: 400 })
    }

    console.log(`Exporting ${selectedIds.length} selected categories`)

    // Use template literals for the query
    let result
    if (selectedIds.length === 1) {
      // For a single ID, use a simple query
      result = await sql`
        SELECT * FROM categories 
        WHERE category_id = ${selectedIds[0]}
      `
    } else {
      // For multiple IDs, we need to build the query differently
      // Convert the array to a comma-separated string for the IN clause
      const idList = selectedIds.join(",")
      result = await sql.unsafe(`
        SELECT * FROM categories 
        WHERE category_id IN (${idList})
        ORDER BY category_id
      `)
    }

    console.log(`Query returned ${result?.length || 0} categories`)

    if (!result || result.length === 0) {
      return new Response("No categories found with the selected IDs", { status: 404 })
    }

    // Generate CSV content
    let csvContent = ""

    // Get headers from the first category
    const headers = Object.keys(result[0]).filter((key) => key !== "password" && key !== "password_hash")
    csvContent += headers.join(",") + "\n"

    // Add data rows
    for (const category of result) {
      const row = headers.map((header) => {
        const value = category[header]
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
    const filename = `categories-export-${timestamp}.csv`

    // Return CSV as a downloadable file
    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv;charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("Error exporting categories:", error)
    return new Response(`Error exporting categories: ${error.message}`, { status: 500 })
  }
}
