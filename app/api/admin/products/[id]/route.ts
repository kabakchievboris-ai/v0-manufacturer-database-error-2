import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

// Delete a product
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    if (!id) {
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 })
    }

    // Check if the product exists
    const existingProduct = await sql`SELECT * FROM product WHERE product_id = ${id}`
    if (existingProduct.length === 0) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 })
    }

    // Delete the product
    await sql`DELETE FROM product WHERE product_id = ${id}`

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting product:", error)
    return NextResponse.json({ success: false, error: "Failed to delete product" }, { status: 500 })
  }
}
