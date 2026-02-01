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

    // Process each category one by one with simple SQL
    for (const category of categories) {
      try {
        // Extract and clean up basic fields
        const name_bg = category.name_bg || category.name || "Unnamed Category"
        const parent_id = Number.parseInt(category.parent_id) || 0
        const sort_order = Number.parseInt(category.sort_order) || 0
        const status = category.status === "1" || category.status === "true" || category.status === "TRUE"
        const top = category.top === "1" || category.top === "true" || category.top === "TRUE"
        const image = category.image || ""
        const seo_keyword_bg = category.seo_keyword_bg || ""

        // Use a simple INSERT with individual parameters
        const insertQuery = `
          INSERT INTO categories (name_bg, parent_id, sort_order, status, top, image, seo_keyword_bg)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING *
        `

        const result = await sql(insertQuery, name_bg, parent_id, sort_order, status, top, image, seo_keyword_bg)

        results.push({
          name: name_bg,
          success: true,
          data: result[0],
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
