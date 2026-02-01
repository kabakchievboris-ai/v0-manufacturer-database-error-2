import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const search = searchParams.get("search") || ""
  const format = searchParams.get("format") || "csv"
  const columnsParam = searchParams.get("columns") || ""
  const exportOption = searchParams.get("exportOption") || "all"
  const selectedIdsParam = searchParams.get("selectedIds") || ""

  // Parse selected columns and IDs
  const selectedColumns = columnsParam ? columnsParam.split(",") : []
  const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map((id) => Number.parseInt(id, 10)) : []

  try {
    // First, get a sample row to determine available columns if none specified
    const sampleQuery = sql`SELECT * FROM orders LIMIT 1`
    const sampleResult = await sampleQuery

    if (!sampleResult.rows || sampleResult.rows.length === 0) {
      return NextResponse.json({ success: false, error: "No orders found" }, { status: 404 })
    }

    // Get all available columns
    const availableColumns = Object.keys(sampleResult.rows[0])

    // Use selected columns if provided, otherwise use all available columns
    const columnsToExport =
      selectedColumns.length > 0 ? selectedColumns.filter((col) => availableColumns.includes(col)) : availableColumns

    if (columnsToExport.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No valid columns selected for export",
          availableColumns,
        },
        { status: 400 },
      )
    }

    // Build the column selection part of the query
    const columnSelection = columnsToExport.join(", ")

    // Get orders based on export option
    let result

    if (exportOption === "selected" && selectedIds.length > 0) {
      // Export only selected orders by ID
      const idList = selectedIds.join(",")
      result = await sql`
        SELECT ${sql.raw(columnSelection)} FROM orders 
        WHERE order_id IN (${sql.raw(idList)})
        ORDER BY order_id DESC
      `
    } else if (search && (exportOption === "filtered" || exportOption === "all")) {
      // Use parameterized query with search
      const searchPattern = `%${search}%`
      result = await sql`
        SELECT ${sql.raw(columnSelection)} FROM orders 
        WHERE order_id::text ILIKE ${searchPattern}
        OR customer_id::text ILIKE ${searchPattern}
        OR email ILIKE ${searchPattern}
        OR firstname ILIKE ${searchPattern}
        OR lastname ILIKE ${searchPattern}
        OR status ILIKE ${searchPattern}
        ORDER BY order_id DESC
      `
    } else {
      // Simple query without search - export all orders
      result = await sql`SELECT ${sql.raw(columnSelection)} FROM orders ORDER BY order_id DESC`
    }

    if (!result.rows || result.rows.length === 0) {
      return NextResponse.json({ success: false, error: "No orders found matching your criteria" }, { status: 404 })
    }

    // Convert data to CSV
    const orders = result.rows
    const headers = columnsToExport

    if (format === "csv") {
      // Generate CSV content
      let csv = headers.join(",") + "\n"

      for (const order of orders) {
        const row = headers.map((header) => {
          const value = order[header]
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

      // Return CSV as download
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="orders-export-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      })
    } else if (format === "xlsx") {
      // For XLSX, we'll return JSON and let the client handle conversion
      return NextResponse.json({
        success: true,
        data: orders,
        headers,
        filename: `orders-export-${new Date().toISOString().split("T")[0]}.xlsx`,
      })
    }

    return NextResponse.json({ success: false, error: "Invalid format" }, { status: 400 })
  } catch (error) {
    console.error("Error exporting orders:", error)
    return NextResponse.json(
      {
        success: false,
        error: `Failed to export orders: ${error.message}`,
      },
      { status: 500 },
    )
  }
}
