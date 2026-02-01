import type { NextRequest } from "next/server"
import { sql } from "@/lib/db"

// Helper function to parse CSV
function parseCSV(csvText: string) {
  const lines = csvText.split("\n")
  const headers = lines[0].split(",").map((h) => h.trim())

  const data = []
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue

    const values = lines[i].split(",")
    const row: Record<string, any> = {}

    for (let j = 0; j < headers.length; j++) {
      let value = values[j] || ""

      // Handle quoted values
      if (value.startsWith('"') && !value.endsWith('"')) {
        let k = j + 1
        while (k < values.length) {
          value += "," + values[k]
          if (values[k].endsWith('"')) break
          k++
        }
        j = k
      }

      // Remove quotes
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1).replace(/""/g, '"')
      }

      row[headers[j]] = value
    }

    data.push(row)
  }

  return { headers, data }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const fileType = formData.get("fileType") as string

    if (!file) {
      return new Response(JSON.stringify({ error: "No file provided" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Read file content
    const fileBuffer = await file.arrayBuffer()
    const fileContent = new TextDecoder().decode(fileBuffer)

    // Parse file based on type
    let parsedData
    if (fileType === "csv") {
      parsedData = parseCSV(fileContent)
    } else if (fileType === "xlsx") {
      // For XLSX, we'd normally use a library like xlsx
      // But for simplicity, we'll just return an error for now
      return new Response(
        JSON.stringify({
          error: "XLSX import is not yet implemented. Please use CSV format.",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      )
    } else {
      return new Response(JSON.stringify({ error: "Unsupported file type" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Validate required fields
    const requiredFields = ["product_id", "name_bg", "price"]
    const missingFields = requiredFields.filter((field) => !parsedData.headers.includes(field))

    if (missingFields.length > 0) {
      return new Response(
        JSON.stringify({
          error: `Missing required fields: ${missingFields.join(", ")}`,
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    // Process the data
    let importedCount = 0
    let errorCount = 0

    for (const row of parsedData.data) {
      try {
        // Check if product exists
        const existingProduct = await sql`
          SELECT product_id FROM product WHERE product_id = ${row.product_id}
        `

        if (Array.isArray(existingProduct) && existingProduct.length > 0) {
          // Update existing product
          const updateFields = []
          const updateValues = []

          for (const key in row) {
            if (key !== "product_id" && row[key] !== "") {
              updateFields.push(`${key} = ?`)
              updateValues.push(row[key])
            }
          }

          if (updateFields.length > 0) {
            updateValues.push(row.product_id)
            await sql.unsafe(
              `
              UPDATE product 
              SET ${updateFields.join(", ")} 
              WHERE product_id = ?
            `,
              updateValues,
            )
          }
        } else {
          // Insert new product
          const fields = []
          const placeholders = []
          const values = []

          for (const key in row) {
            if (row[key] !== "") {
              fields.push(key)
              placeholders.push("?")
              values.push(row[key])
            }
          }

          await sql.unsafe(
            `
            INSERT INTO product (${fields.join(", ")}) 
            VALUES (${placeholders.join(", ")})
          `,
            values,
          )
        }

        importedCount++
      } catch (error) {
        console.error(`Error importing product ${row.product_id}:`, error)
        errorCount++
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        importedCount,
        errorCount,
        totalRows: parsedData.data.length,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    )
  } catch (error) {
    console.error("Import error:", error)
    return new Response(JSON.stringify({ error: error.message || "Failed to import file" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
