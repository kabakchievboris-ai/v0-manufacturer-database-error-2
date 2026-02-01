import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function POST(request) {
  console.log("Simple Add Product API called")

  try {
    // Parse the request body
    const productData = await request.json()
    console.log("Received product data:", productData)

    // Validate required fields
    if (!productData.name_bg || !productData.model) {
      console.error("Missing required fields")
      return NextResponse.json({ success: false, error: "Product name and model are required" }, { status: 400 })
    }

    // Prepare data for insertion
    const model = productData.model
    const name_bg = productData.name_bg
    const price = Number.parseFloat(productData.price) || 0
    const quantity = Number.parseInt(productData.quantity) || 0
    const status = productData.status === "1" || productData.status === 1 || productData.status === true ? 1 : 0
    const date_added = new Date().toISOString()
    const date_modified = new Date().toISOString()

    console.log("Formatted data for insertion:", {
      model,
      name_bg,
      price,
      quantity,
      status,
      date_added,
      date_modified,
    })

    // Execute a simple insert query with minimal fields
    const result = await sql`
      INSERT INTO product (
        model, 
        name_bg, 
        price, 
        quantity, 
        status, 
        date_added, 
        date_modified
      ) 
      VALUES (
        ${model}, 
        ${name_bg}, 
        ${price}, 
        ${quantity}, 
        ${status}, 
        ${date_added}, 
        ${date_modified}
      )
      RETURNING product_id
    `

    console.log("SQL insert result:", result)

    return NextResponse.json({
      success: true,
      product_id: result[0]?.product_id,
      message: "Product added successfully",
    })
  } catch (error) {
    console.error("Error in simple-add API:", error)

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
