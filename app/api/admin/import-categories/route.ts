import { type NextRequest, NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"
import { parse } from "papaparse"

// Helper function to clean and convert CSV data
function convertCategoryData(csvData: any) {
  const result: Record<string, any> = {}

  // Process each field with proper naming and type conversion
  Object.entries(csvData).forEach(([key, value]) => {
    // Skip empty values
    if (value === undefined || value === null || value === "") {
      return
    }

    // Clean the key name (remove spaces, special chars)
    let cleanKey = key.trim()

    // Handle special column names
    if (cleanKey === "column") {
      cleanKey = '"column"'
    }

    // Handle special data types
    if (cleanKey === "top" || cleanKey === "status") {
      result[cleanKey] = value === "1" || value === "true" || value === "TRUE"
      return
    }

    if (cleanKey === "parent_id" || cleanKey === "sort_order" || cleanKey === "category_id") {
      const numValue = Number.parseInt(value as string)
      result[cleanKey] = isNaN(numValue) ? 0 : numValue
      return
    }

    if (cleanKey === "date_added" || cleanKey === "date_modified") {
      try {
        const date = new Date(value as string)
        result[cleanKey] = isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
      } catch (e) {
        result[cleanKey] = new Date().toISOString()
      }
      return
    }

    // Default: keep as string
    result[cleanKey] = value
  })

  // Ensure required fields
  if (!result.name_bg && result.name) {
    result.name_bg = result.name
  }

  if (!result.name_bg) {
    result.name_bg = "Unnamed Category"
  }

  return result
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ success: false, message: "No file provided" }, { status: 400 })
    }

    const text = await file.text()

    // Parse CSV
    const { data, errors } = parse(text, {
      header: true,
      skipEmptyLines: true,
    })

    if (errors.length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 400 })
    }

    const categories = data as any[]
    const results = []

    // Process each category
    for (const category of categories) {
      try {
        // Convert and clean the category data
        const cleanCategory = convertCategoryData(category)

        // Get keys and values for the SQL query
        const insertKeys = Object.keys(cleanCategory)
        const insertValues = insertKeys.map((k) => cleanCategory[k])

        // Create placeholders for the SQL query
        const placeholders = insertKeys.map((_, index) => `$${index + 1}`)

        // Create the SQL query
        const query = `
          INSERT INTO categories (${insertKeys.join(", ")})
          VALUES (${placeholders.join(", ")})
          RETURNING *
        `

        const { data: insertedData, error } = await executeQuery(query, insertValues)

        if (error) {
          console.error(`Error creating category ${cleanCategory.name_bg}:`, error)
          results.push({
            name: cleanCategory.name_bg || "Unknown",
            success: false,
            error: error.toString(),
          })
        } else {
          results.push({
            name: cleanCategory.name_bg || "Unknown",
            success: true,
            data: insertedData,
          })
        }
      } catch (error: any) {
        console.error(`Error processing category:`, error)
        results.push({
          name: category.name_bg || category.name || "Unknown",
          success: false,
          error: error.toString(),
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${results.length} categories`,
      successful: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      results,
    })
  } catch (error: any) {
    console.error("Error importing categories:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error importing categories",
        error: error.toString(),
      },
      { status: 500 },
    )
  }
}
