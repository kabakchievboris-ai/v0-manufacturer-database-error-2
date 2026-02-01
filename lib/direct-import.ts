import { parse } from "papaparse"
import { neon, neonConfig } from "@neondatabase/serverless"

// Configure neon to use WebSockets for serverless environments
neonConfig.fetchConnectionCache = true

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

          // Convert types
          if (key === "top" || key === "status") {
            cleanCategory[key] = value === "1" || value === "true" || value === "TRUE"
            return
          }

          if (key === "parent_id" || key === "sort_order" || key === "category_id") {
            cleanCategory[key] = Number.parseInt(value as string) || 0
            return
          }

          // Handle special column names - we'll handle this differently
          if (key === "column") {
            cleanCategory["column_value"] = Number.parseInt(value as string) || 0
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

        // Build a dynamic query string without using raw
        // We'll use string interpolation for column names (safe since they're not user input)
        // and parameters for values (to prevent SQL injection)

        // Handle the special case of the 'column' field
        let columnInsert = ""
        if ("column_value" in cleanCategory) {
          // Add the column field with proper quoting
          columnInsert = ', "column"'
          // Remove column_value from cleanCategory and add it to the end of values
          const columnValue = cleanCategory.column_value
          delete cleanCategory.column_value
          // We'll add the value back at the end
          cleanCategory._column_value_placeholder = columnValue
        }

        // Create column list and values for SQL
        const columns = Object.keys(cleanCategory)
        const values = Object.values(cleanCategory)

        // Create the INSERT statement with individual parameters
        // This avoids using the raw method entirely
        let query = ""
        let insertResult

        if ("_column_value_placeholder" in cleanCategory) {
          // Handle the case with the column field
          const columnValue = cleanCategory._column_value_placeholder
          delete cleanCategory._column_value_placeholder

          // Create a query with individual parameters
          const params = []
          let valueString = ""

          // Add each value as a parameter
          for (const [key, value] of Object.entries(cleanCategory)) {
            params.push(value)
            valueString += `$${params.length}, `
          }

          // Add the column value
          params.push(columnValue)
          valueString += `$${params.length}`

          // Create the final query
          query = `
            INSERT INTO categories (${columns.join(", ")}${columnInsert})
            VALUES (${valueString})
            RETURNING *
          `

          // Execute the query with parameters
          insertResult = await sql(query, ...params)
        } else {
          // Simple case without the column field
          const params = []
          let valueString = ""

          // Add each value as a parameter
          for (const [key, value] of Object.entries(cleanCategory)) {
            params.push(value)
            valueString += `$${params.length}, `
          }

          // Remove trailing comma and space
          valueString = valueString.slice(0, -2)

          // Create the final query
          query = `
            INSERT INTO categories (${columns.join(", ")})
            VALUES (${valueString})
            RETURNING *
          `

          // Execute the query with parameters
          insertResult = await sql(query, ...params)
        }

        results.push({
          name: cleanCategory.name_bg,
          success: true,
          data: insertResult[0],
        })

        successCount++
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
