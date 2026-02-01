import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  console.log("Product add API called")

  try {
    const data = await request.json()
    console.log("Received product data:", data)

    // Validate required fields
    if (!data.product_id || !data.name_bg || !data.model) {
      return NextResponse.json({ success: false, error: "Product ID, name, and model are required" }, { status: 400 })
    }

    // Check if product_id already exists
    const existingProduct = await sql`
      SELECT product_id FROM product WHERE product_id = ${data.product_id}
    `

    if (existingProduct.length > 0) {
      return NextResponse.json({ success: false, error: "Product ID already exists" }, { status: 400 })
    }

    // Convert string values to appropriate types
    const productId = Number.parseInt(data.product_id)
    const quantity = Number.parseInt(data.quantity || "0")
    const price = Number.parseFloat(data.price || "0")
    const status = data.status === "1" ? 1 : 0
    const sortOrder = Number.parseInt(data.sort_order || "0")
    const stockStatusId = Number.parseInt(data.stock_status_id || "1")
    const manufacturer = data.manufacturer_id !== "0" ? data.manufacturer_id : null
    const mainCategoryId = data.main_category_id || (data.product_categories && data.product_categories[0]) || null

    // Basic product insertion - keeping it simple but with all fields
    try {
      // Insert into product table with all possible fields
      await sql`
        INSERT INTO product (
          product_id, model, sku, upc, ean, jan, isbn, mpn, location,
          quantity, stock_status_id, image, manufacturer, shipping,
          price, points, tax_class_id, date_available, weight,
          weight_class_id, length, width, height, length_class_id,
          subtract, minimum, sort_order, status, viewed,
          date_added, date_modified, name_bg, description_bg, product_category
        ) VALUES (
          ${productId}, 
          ${data.model}, 
          ${data.sku || ""}, 
          ${data.upc || ""}, 
          ${data.ean || ""}, 
          ${data.jan || ""}, 
          ${data.isbn || ""}, 
          ${data.mpn || ""}, 
          ${data.location || ""}, 
          ${quantity}, 
          ${stockStatusId}, 
          ${data.image || ""}, 
          ${manufacturer}, 
          ${data.shipping === "1" ? 1 : 0}, 
          ${price}, 
          ${Number.parseInt(data.points || "0")}, 
          ${Number.parseInt(data.tax_class_id || "0")}, 
          ${data.date_available || new Date().toISOString().split("T")[0]}, 
          ${Number.parseFloat(data.weight || "0")}, 
          ${Number.parseInt(data.weight_class_id || "1")}, 
          ${Number.parseFloat(data.length || "0")}, 
          ${Number.parseFloat(data.width || "0")}, 
          ${Number.parseFloat(data.height || "0")}, 
          ${Number.parseInt(data.length_class_id || "1")}, 
          ${data.subtract === "1" ? 1 : 0}, 
          ${Number.parseInt(data.minimum || "1")}, 
          ${sortOrder}, 
          ${status}, 
          ${Number.parseInt(data.viewed || "0")}, 
          ${data.date_added || new Date().toISOString()}, 
          ${data.date_modified || new Date().toISOString()},
          ${data.name_bg},
          ${data.description_bg || ""},
          ${data.product_category || ""}
        )
      `

      // Try to insert into product_description if it exists
      try {
        // Check if product_description table exists
        const tableCheck = await sql`
          SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_name = 'product_description'
          ) as exists
        `

        if (tableCheck[0]?.exists) {
          await sql`
            INSERT INTO product_description (
              product_id, name_bg, description_bg, meta_title, meta_description, meta_keyword, tag
            ) VALUES (
              ${productId},
              ${data.name_bg},
              ${data.description_bg || ""},
              ${data.meta_title || ""},
              ${data.meta_description || ""},
              ${data.meta_keyword || ""},
              ${data.tag || ""}
            )
          `
        }
      } catch (descError) {
        console.warn("Could not insert into product_description:", descError)
      }

      // Add product to categories if selected
      if (data.product_categories && data.product_categories.length > 0) {
        try {
          // Check if product_to_category table exists
          const tableCheck = await sql`
            SELECT EXISTS (
              SELECT FROM information_schema.tables 
              WHERE table_name = 'product_to_category'
            ) as exists
          `

          if (tableCheck[0]?.exists) {
            for (const categoryId of data.product_categories) {
              await sql`
                INSERT INTO product_to_category (product_id, category_id)
                VALUES (${productId}, ${categoryId})
              `
            }
          }
        } catch (catError) {
          console.warn("Could not insert into product_to_category:", catError)
        }
      }

      console.log("Product added successfully")
      return NextResponse.json({
        success: true,
        message: "Product added successfully",
        product_id: productId,
      })
    } catch (dbError) {
      console.error("Database error:", dbError)

      // Try a more minimal insertion if the first one fails
      try {
        console.log("Trying minimal product insertion")
        await sql`
          INSERT INTO product (
            product_id, model, name_bg, price, quantity, status
          ) VALUES (
            ${productId}, 
            ${data.model}, 
            ${data.name_bg},
            ${price},
            ${quantity},
            ${status}
          )
        `

        console.log("Minimal product insertion succeeded")
        return NextResponse.json({
          success: true,
          message: "Product added with minimal fields",
          product_id: productId,
        })
      } catch (minimalError) {
        console.error("Even minimal insertion failed:", minimalError)
        throw minimalError
      }
    }
  } catch (error) {
    console.error("Error adding product:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to add product: " + (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 },
    )
  }
}
