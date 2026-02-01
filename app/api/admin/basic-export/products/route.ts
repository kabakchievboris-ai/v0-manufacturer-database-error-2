import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function GET() {
  try {
    console.log("Starting basic export process...")

    // First, check if the product table exists
    const tableCheck = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'product'
      );
    `
    const tableExists = tableCheck[0]?.exists || false

    if (!tableExists) {
      // Try to find a products table with a different name
      const tables = await sql`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name LIKE '%product%';
      `

      if (tables.length > 0) {
        console.log("Found potential product tables:", tables)
        return new NextResponse(
          `Product table not found, but found similar tables: ${tables.map((t) => t.table_name).join(", ")}`,
          {
            status: 404,
            headers: { "Content-Type": "text/plain" },
          },
        )
      }

      return new NextResponse("Product table does not exist", {
        status: 404,
        headers: { "Content-Type": "text/plain" },
      })
    }

    // Check the structure of the product table
    const columns = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'product';
    `

    const columnNames = columns.map((col) => col.column_name)
    console.log("Available columns:", columnNames)

    // Determine which columns to use
    const essentialColumns = ["product_id", "model", "sku", "name", "name_bg", "price"]
    const availableColumns = essentialColumns.filter((col) => columnNames.includes(col))

    if (availableColumns.length === 0) {
      return new NextResponse(
        `No usable columns found in product table. Available columns: ${columnNames.join(", ")}`,
        {
          status: 500,
          headers: { "Content-Type": "text/plain" },
        },
      )
    }

    // Build a dynamic query based on available columns
    const columnsString = availableColumns.join(", ")
    const query = `SELECT ${columnsString} FROM product ORDER BY product_id DESC LIMIT 1000`

    console.log("Basic export query:", query)

    // Execute the query with better error handling
    let products = []
    try {
      const result = await sql.unsafe(query)
      // Ensure result is an array
      products = Array.isArray(result) ? result : []
      console.log(`Retrieved ${products.length} products for basic export`)
    } catch (sqlError) {
      console.error("SQL Error:", sqlError)
      return new NextResponse(`Database query failed: ${sqlError.message}`, {
        status: 500,
        headers: { "Content-Type": "text/plain" },
      })
    }

    // Check if we have products
    if (products.length === 0) {
      // Try a simpler query to see if there are any products at all
      const countResult = await sql`SELECT COUNT(*) as total FROM product;`
      const totalProducts = countResult[0]?.total || 0

      if (totalProducts === 0) {
        return new NextResponse("No products found in the database", {
          status: 404,
          headers: { "Content-Type": "text/plain" },
        })
      } else {
        return new NextResponse(`Database has ${totalProducts} products, but none were returned by the query`, {
          status: 500,
          headers: { "Content-Type": "text/plain" },
        })
      }
    }

    // Generate CSV content
    let csv = availableColumns.join(",") + "\n"

    for (const product of products) {
      const row = availableColumns.map((header) => {
        const value = product[header]
        if (value === null || value === undefined) return ""
        const stringValue = String(value)
        if (stringValue.includes(",") || stringValue.includes('"')) {
          return `"${stringValue.replace(/"/g, '""')}"`
        }
        return stringValue
      })
      csv += row.join(",") + "\n"
    }

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `products-basic-export-${timestamp}.csv`

    // Return CSV as download
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    })
  } catch (error) {
    console.error("Error in basic export:", error)
    return new NextResponse(`Export failed: ${error.message || "Unknown error"}`, {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    })
  }
}
