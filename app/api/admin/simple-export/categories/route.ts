import { sql } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const selectedIdsParam = searchParams.get("ids") || ""

    // Parse selected IDs
    const selectedIds = selectedIdsParam ? selectedIdsParam.split(",").map(Number) : []

    console.log(`Exporting categories with IDs: ${selectedIds.join(", ")}`)

    // First, check if the categories table exists
    const tableCheck = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'category'
      );
    `

    const categoryTableExists = tableCheck?.[0]?.exists || false
    console.log(`Category table exists: ${categoryTableExists}`)

    if (!categoryTableExists) {
      // Try with categories (plural)
      const pluralTableCheck = await sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_name = 'categories'
        );
      `

      const categoriesTableExists = pluralTableCheck?.[0]?.exists || false
      console.log(`Categories table exists: ${categoriesTableExists}`)

      if (!categoriesTableExists) {
        return new Response("Neither 'category' nor 'categories' table exists in the database", { status: 404 })
      }
    }

    // Determine which table to use
    const tableName = categoryTableExists ? "category" : "categories"
    console.log(`Using table: ${tableName}`)

    // Get all categories if no IDs are provided
    let categories = []

    if (selectedIds.length === 0) {
      console.log("No IDs provided, fetching all categories")

      // Try to fetch all categories
      try {
        const result = await sql.unsafe(`SELECT * FROM ${tableName} LIMIT 1000`)
        console.log(`Fetched ${result?.length || 0} categories from ${tableName} table`)
        categories = result || []
      } catch (err) {
        console.error(`Error fetching all categories:`, err)
      }
    } else {
      console.log(`Fetching ${selectedIds.length} categories by ID`)

      // Try different approaches to fetch the categories
      // First, try with IN clause
      try {
        const idList = selectedIds.join(", ")
        const query = `SELECT * FROM ${tableName} WHERE category_id IN (${idList})`
        console.log("Executing query:", query)

        const result = await sql.unsafe(query)
        console.log(`Fetched ${result?.length || 0} categories with IN clause`)

        if (result && result.length > 0) {
          categories = result
        }
      } catch (err) {
        console.error(`Error fetching categories with IN clause:`, err)
      }

      // If that didn't work, try one by one
      if (categories.length === 0) {
        console.log("Trying to fetch categories one by one")
        for (const id of selectedIds) {
          try {
            const query = `SELECT * FROM ${tableName} WHERE category_id = ${id}`
            console.log("Executing query:", query)

            const result = await sql.unsafe(query)
            console.log(`Result for category ${id}:`, result)

            if (result && result.length > 0) {
              categories.push(result[0])
            }
          } catch (err) {
            console.error(`Error fetching category ${id}:`, err)
          }
        }
      }
    }

    console.log(`Found ${categories.length} categories`)

    // If still no categories, try a different approach - use the categories from the UI
    if (categories.length === 0) {
      console.log("No categories found in database, trying to use categories from request")

      // Try to get categories from the request
      const categoriesParam = searchParams.get("categories")
      if (categoriesParam) {
        try {
          const parsedCategories = JSON.parse(decodeURIComponent(categoriesParam))
          console.log(`Parsed ${parsedCategories.length} categories from request`)
          categories = parsedCategories
        } catch (err) {
          console.error("Error parsing categories from request:", err)
        }
      }
    }

    if (categories.length === 0) {
      return new Response("No categories found", { status: 404 })
    }

    // Log the first category to see its structure
    console.log("First category:", JSON.stringify(categories[0], null, 2))

    // Generate CSV content
    let csvContent = ""

    // Get headers from the first category
    const firstCategory = categories[0]
    if (!firstCategory) {
      return new Response("No categories found", { status: 404 })
    }

    const headers = Object.keys(firstCategory)
    csvContent += headers.join(",") + "\n"

    // Add data rows
    for (const category of categories) {
      const row = headers.map((header) => {
        const value = category[header]
        if (value === null || value === undefined) return ""

        // Handle special cases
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
