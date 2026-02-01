import { sql } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const format = searchParams.get("format") || "csv"
    const columnsParam = searchParams.get("columns") || ""
    const exportOption = searchParams.get("exportOption") || "all"
    const selectedIdsParam = searchParams.get("selectedIds") || ""

    console.log("Export categories request received:", {
      format,
      columns: columnsParam,
      exportOption,
      selectedIds: selectedIdsParam,
    })

    // Parse selected IDs if provided
    const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map(Number) : []

    // Build the query based on export options
    let query = "SELECT * FROM categories" // Changed from "category" to "categories"

    // Add WHERE clause for selected IDs if needed
    if (exportOption === "selected" && selectedIds.length > 0) {
      query += ` WHERE category_id IN (${selectedIds.join(",")})`
    }

    // Add ORDER BY
    query += " ORDER BY category_id"

    console.log("Export query:", query)

    // Execute the query
    const result = await sql.unsafe(query)
    console.log(`Query returned ${result.length} categories`)

    if (!result || result.length === 0) {
      return new Response("No categories found to export", { status: 404 })
    }

    // Generate CSV content
    let csvContent = ""

    // Get headers - either from params or from the first result
    const headers = columnsParam
      ? columnsParam.split(",")
      : Object.keys(result[0]).filter((key) => key !== "password" && key !== "password_hash")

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
    return new Response(
      JSON.stringify({
        success: false,
        error: `Failed to export categories: ${error.message}`,
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    )
  }
}
