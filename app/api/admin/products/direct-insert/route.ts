import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function POST(request) {
  console.log("Direct Insert API called")

  try {
    // Parse the request body
    const productData = await request.json()
    console.log("Received product data:", productData)

    // Validate required fields
    if (!productData.product_id || !productData.name_bg || !productData.model) {
      console.error("Missing required fields")
      return NextResponse.json({ success: false, error: "Product ID, name, and model are required" }, { status: 400 })
    }

    // Get database URL from environment
    const databaseUrl = process.env.DATABASE_URL
    if (!databaseUrl) {
      console.error("DATABASE_URL is not set")
      return NextResponse.json(
        { success: false, error: "Database connection string is not configured" },
        { status: 500 },
      )
    }

    console.log("Using database URL:", databaseUrl.replace(/:[^:]*@/, ":***@"))

    // Create a direct database connection
    const sql = neon(databaseUrl)

    // Prepare data for insertion
    const product_id = Number.parseInt(productData.product_id, 10)
    const name_bg = productData.name_bg
    const model = productData.model
    const price = Number.parseFloat(productData.price) || 0
    const quantity = Number.parseInt(productData.quantity, 10) || 0
    const status = Number.parseInt(productData.status, 10) || 0
    const date_added = new Date().toISOString()
    const date_modified = new Date().toISOString()

    // Execute a direct SQL insert
    console.log("Executing direct SQL insert")
    const result = await sql`
      INSERT INTO product (
        product_id, name_bg, model, price, quantity, status, date_added, date_modified
      ) VALUES (
        ${product_id}, ${name_bg}, ${model}, ${price}, ${quantity}, ${status}, ${date_added}, ${date_modified}
      )
      RETURNING product_id
    `

    console.log("SQL insert result:", result)

    // Check if the product was actually inserted
    const verifyResult = await sql`
      SELECT product_id FROM product WHERE product_id = ${product_id}
    `

    console.log("Verification result:", verifyResult)

    if (verifyResult && verifyResult.length > 0) {
      return NextResponse.json({
        success: true,
        product_id: product_id,
        message: "Product added successfully",
        debug: {
          insert_result: result,
          verify_result: verifyResult,
        },
      })
    } else {
      return NextResponse.json({
        success: false,
        error: "Product was not found after insertion",
        debug: {
          insert_result: result,
          verify_result: verifyResult,
        },
      })
    }
  } catch (error) {
    console.error("Error in direct-insert API:", error)

    // Return detailed error information
    return NextResponse.json(
      {
        success: false,
        error: "Failed to add product: " + (error instanceof Error ? error.message : String(error)),
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
