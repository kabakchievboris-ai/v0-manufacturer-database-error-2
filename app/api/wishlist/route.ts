import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { DATABASE_URL } from "@/lib/db-connection"
import { getCurrentUser } from "@/lib/stack-auth"

export async function GET(request: Request) {
  try {
    // Get current authenticated user
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") || currentUser.id

    const sql = neon(DATABASE_URL)

    // Query to get all wishlist items with product details
    const items = await sql`
      SELECT 
        w.wishlist_id,
        w.product_id,
        p.name_bg,
        p.price,
        p.image,
        p.model
      FROM 
        wishlist w
      JOIN 
        product p ON w.product_id = p.product_id
      WHERE 
        w.customer_id = ${userId}
      ORDER BY 
        w.created_at DESC
    `

    return NextResponse.json({ items })
  } catch (error) {
    console.error("Error fetching wishlist:", error)
    return NextResponse.json({ error: "Failed to fetch wishlist" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { productId } = await request.json()

    // Get current authenticated user
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const sql = neon(DATABASE_URL)

    // Check if item already exists in wishlist
    const existingItems = await sql`
      SELECT * FROM wishlist
      WHERE customer_id = ${currentUser.id} AND product_id = ${productId}
    `

    if (existingItems.length > 0) {
      // Item already in wishlist, remove it
      await sql`
        DELETE FROM wishlist
        WHERE customer_id = ${currentUser.id} AND product_id = ${productId}
      `

      return NextResponse.json({
        success: true,
        action: "removed",
        message: "Product removed from wishlist",
      })
    } else {
      // Add item to wishlist
      await sql`
        INSERT INTO wishlist (customer_id, product_id, created_at)
        VALUES (${currentUser.id}, ${productId}, NOW())
      `

      return NextResponse.json({
        success: true,
        action: "added",
        message: "Product added to wishlist",
      })
    }
  } catch (error) {
    console.error("Error updating wishlist:", error)
    return NextResponse.json({ error: "Failed to update wishlist" }, { status: 500 })
  }
}
