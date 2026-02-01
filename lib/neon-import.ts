import { neon } from "@neondatabase/serverless"
import { parse } from "papaparse"

// Get the SQL executor
const sql = neon(process.env.DATABASE_URL!)

// Function to import categories from CSV
export async function importCategoriesFromCSV(csvText: string) {
  try {
    // Parse CSV
    const { data, errors } = parse(csvText, {
      header: true,
      skipEmptyLines: true,
    })

    if (errors.length > 0) {
      return {
        success: false,
        message: "CSV parsing errors",
        errors,
      }
    }

    const categories = data as any[]
    const results = []
    let successCount = 0
    let failCount = 0

    // Process each category
    for (const category of categories) {
      try {
        // Clean up the category data
        const cleanCategory: Record<string, any> = {}

        Object.entries(category).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return

          // Handle special column names
          if (key === "column") {
            cleanCategory["column"] = Number.parseInt(value as string) || 0
            return
          }

          // Convert types
          if (key === "top" || key === "status") {
            cleanCategory[key] = value === "1" || value === "true" || value === "TRUE"
            return
          }

          if (key === "parent_id" || key === "sort_order" || key === "category_id") {
            cleanCategory[key] = Number.parseInt(value as string) || 0
            return
          }

          // Default: keep as string
          cleanCategory[key] = value
        })

        // Ensure required fields
        if (!cleanCategory.name_bg && cleanCategory.name) {
          cleanCategory.name_bg = cleanCategory.name
        }

        if (!cleanCategory.name_bg) {
          cleanCategory.name_bg = "Unnamed Category"
        }

        // Instead of using sql.raw, we'll use a different approach
        // We'll build a parameterized query with individual inserts

        // Create a direct SQL query string
        const columnNames = Object.keys(cleanCategory)
          .map((col) => {
            // Handle the 'column' reserved keyword
            if (col === "column") return '"column"'
            return col
          })
          .join(", ")

        // Create placeholders for values
        const placeholders = Object.keys(cleanCategory)
          .map((_, i) => `$${i + 1}`)
          .join(", ")

        // Values array
        const values = Object.values(cleanCategory)

        // Execute the query using direct SQL string
        // This avoids using the sql.raw method
        const queryText = `
          INSERT INTO categories (${columnNames})
          VALUES (${placeholders})
          RETURNING *
        `

        // Use the pg client directly
        const client = await sql.connect()
        try {
          const result = await client.query(queryText, values)

          results.push({
            name: cleanCategory.name_bg,
            success: true,
            data: result.rows[0],
          })

          successCount++
        } finally {
          client.release()
        }
      } catch (error: any) {
        console.error(`Error importing category:`, error)
        results.push({
          name: category.name_bg || category.name || "Unknown",
          success: false,
          error: error.toString(),
        })

        failCount++
      }
    }

    return {
      success: true,
      message: `Processed ${categories.length} categories`,
      successful: successCount,
      failed: failCount,
      results,
    }
  } catch (error: any) {
    console.error("Error in importCategoriesFromCSV:", error)
    return {
      success: false,
      message: "Error importing categories",
      error: error.toString(),
    }
  }
}
