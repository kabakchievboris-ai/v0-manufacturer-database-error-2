import { sql } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

// Get all stock with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const lowStockOnly = searchParams.get("lowStock") === "true"
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    let query = `
      SELECT 
        product_id,
        name_bg,
        model,
        sku,
        barcode,
        quantity,
        price,
        image,
        manufacturer,
        status
      FROM product
      WHERE 1=1
    `

    const params: any[] = []
    let paramIndex = 1

    if (search) {
      query += ` AND (name_bg ILIKE $${paramIndex} OR model ILIKE $${paramIndex} OR sku ILIKE $${paramIndex} OR barcode ILIKE $${paramIndex})`
      params.push(`%${search}%`)
      paramIndex++
    }

    if (lowStockOnly) {
      query += ` AND quantity < 10`
    }

    query += ` ORDER BY quantity ASC, name_bg ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`
    params.push(limit, offset)

    const products = await sql.unsafe(query, params)

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM product WHERE 1=1`
    const countParams: any[] = []
    let countParamIndex = 1

    if (search) {
      countQuery += ` AND (name_bg ILIKE $${countParamIndex} OR model ILIKE $${countParamIndex} OR sku ILIKE $${countParamIndex} OR barcode ILIKE $${countParamIndex})`
      countParams.push(`%${search}%`)
      countParamIndex++
    }

    if (lowStockOnly) {
      countQuery += ` AND quantity < 10`
    }

    const countResult = await sql.unsafe(countQuery, countParams)
    const total = Number.parseInt(countResult[0]?.total || "0")

    return NextResponse.json({
      success: true,
      products,
      total,
    })
  } catch (error) {
    console.error("Error fetching stock:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch stock" }, { status: 500 })
  }
}

// Update stock quantity
export async function POST(request: NextRequest) {
  try {
    const { productId, quantity, transactionType, notes, referenceNumber, locationId, createdBy } = await request.json()

    if (!productId || quantity === undefined) {
      return NextResponse.json({ success: false, error: "Product ID and quantity are required" }, { status: 400 })
    }

    // Get current product quantity
    const currentProduct = await sql`
      SELECT quantity FROM product WHERE product_id = ${productId}
    `

    if (currentProduct.length === 0) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 })
    }

    const previousQuantity = currentProduct[0].quantity || 0
    let newQuantity = previousQuantity

    // Calculate new quantity based on transaction type
    switch (transactionType) {
      case "IN":
        newQuantity = previousQuantity + quantity
        break
      case "OUT":
        newQuantity = previousQuantity - quantity
        break
      case "ADJUST":
        newQuantity = quantity
        break
      default:
        newQuantity = previousQuantity + quantity
    }

    // Ensure quantity doesn't go negative
    if (newQuantity < 0) {
      newQuantity = 0
    }

    // Update product quantity
    await sql`
      UPDATE product 
      SET quantity = ${newQuantity}, date_modified = NOW()
      WHERE product_id = ${productId}
    `

    // Record transaction
    await sql`
      INSERT INTO inventory_transactions (
        product_id,
        location_id,
        transaction_type,
        quantity,
        previous_quantity,
        new_quantity,
        reference_number,
        notes,
        created_by
      ) VALUES (
        ${productId},
        ${locationId || null},
        ${transactionType},
        ${quantity},
        ${previousQuantity},
        ${newQuantity},
        ${referenceNumber || null},
        ${notes || null},
        ${createdBy || "admin"}
      )
    `

    return NextResponse.json({
      success: true,
      previousQuantity,
      newQuantity,
      message: "Stock updated successfully",
    })
  } catch (error) {
    console.error("Error updating stock:", error)
    return NextResponse.json({ success: false, error: "Failed to update stock" }, { status: 500 })
  }
}
