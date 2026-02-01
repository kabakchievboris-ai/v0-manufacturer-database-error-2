import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function POST(request) {
  try {
    const productData = await request.json()
    console.log("Received product data:", productData)

    // Validate required fields
    if (!productData.product_id || !productData.name_bg || !productData.model) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: product_id, name_bg, and model are required",
        },
        { status: 400 },
      )
    }

    // Convert product_id to number
    const productId = Number.parseInt(productData.product_id, 10)
    if (isNaN(productId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid product_id: must be a number",
        },
        { status: 400 },
      )
    }

    // Check if product_id already exists
    const existingProduct = await sql`
      SELECT product_id FROM product WHERE product_id = ${productId}
    `

    if (existingProduct.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Product with ID ${productId} already exists`,
        },
        { status: 400 },
      )
    }

    // Insert the product with explicit product_id
    const result = await sql`
      INSERT INTO product (
        product_id,
        model, 
        name_bg, 
        description_bg, 
        price, 
        image, 
        quantity, 
        status, 
        sku,
        date_added,
        date_modified
      ) VALUES (
        ${productId},
        ${productData.model}, 
        ${productData.name_bg}, 
        ${productData.description_bg || null}, 
        ${Number.parseFloat(productData.price) || 0}, 
        ${productData.image || null}, 
        ${Number.parseInt(productData.quantity) || 0}, 
        ${productData.status === "1" ? 1 : 0}, 
        ${productData.sku || null},
        ${new Date().toISOString()},
        ${new Date().toISOString()}
      )
      RETURNING product_id
    `

    console.log("Insert result:", result)

    return NextResponse.json({
      success: true,
      product_id: result[0]?.product_id,
      message: "Product added successfully",
    })
  } catch (error) {
    console.error("Error adding product:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to add product: " + (error.message || String(error)),
        details: error.stack,
      },
      { status: 500 },
    )
  }
}
