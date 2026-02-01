import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const id = params.id

  if (!id) {
    return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 })
  }

  try {
    const productResult = await sql`
      SELECT * FROM product WHERE product_id = ${id}
    `

    if (productResult.length === 0) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      product: productResult[0],
    })
  } catch (error) {
    console.error("Error fetching product:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch product" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const id = params.id

  if (!id) {
    return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 })
  }

  try {
    const productData = await request.json()

    // Remove product_id from the data as we don't want to update it
    const { product_id, ...dataToUpdate } = productData

    // Create a dynamic SQL template string with all the fields
    let setClause = ""
    const values = []

    Object.entries(dataToUpdate).forEach(([key, value], index) => {
      // Skip date_modified as we'll set it separately
      if (key === "date_modified") return

      // Add the field to the SET clause
      if (index > 0 && setClause.length > 0) {
        setClause += ", "
      }

      // Validate the column name to prevent SQL injection
      // Only allow alphanumeric characters and underscores in column names
      if (/^[a-zA-Z0-9_]+$/.test(key)) {
        setClause += `${key} = $${values.length + 1}`
        values.push(value)
      }
    })

    // Add date_modified
    if (setClause.length > 0) {
      setClause += ", "
    }
    setClause += "date_modified = NOW()"

    // Add the product_id for the WHERE clause
    values.push(id)

    // Execute the update query
    const query = `
      UPDATE product 
      SET ${setClause}
      WHERE product_id = $${values.length}
      RETURNING *
    `

    const result = await sql.query(query, values)

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Product not found or no changes made" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product: result[0],
    })
  } catch (error) {
    console.error("Error updating product:", error)
    return NextResponse.json(
      {
        success: false,
        error: `Failed to update product: ${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    )
  }
}
