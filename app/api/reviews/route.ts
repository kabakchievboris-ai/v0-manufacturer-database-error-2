import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Replace the GET function with this updated version that handles missing columns
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    // Accept both productId and product_id parameters for backward compatibility
    const productId = searchParams.get("productId") || searchParams.get("product_id")

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    const productIdNum = Number.parseInt(productId)
    const sql = neon(process.env.DATABASE_URL!)

    // First, let's check the actual columns in the reviews table
    const tableInfo = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'reviews'
    `

    const columns = tableInfo.map((col: any) => col.column_name)
    console.log("Available columns in reviews table:", columns)

    // Get reviews for the product - using direct SQL query with proper parameterization
    const reviews = await sql`
      SELECT 
        review_id as id, 
        product_id as "productId", 
        customer_name as "userName", 
        email, 
        rating, 
        title, 
        comment, 
        created_at as date, 
        status,
        0 as helpful,
        0 as "notHelpful",
        false as verified
      FROM reviews 
      WHERE product_id = ${productIdNum}
      AND status = 1
      ORDER BY created_at DESC
    `

    // Calculate average rating
    const avgRatingResult = await sql`
      SELECT 
        AVG(rating) as average_rating, 
        COUNT(*) as total_reviews
      FROM reviews
      WHERE product_id = ${productIdNum}
      AND status = 1
    `

    // Ensure averageRating is a number
    const averageRating = avgRatingResult[0]?.average_rating ? Number.parseFloat(avgRatingResult[0].average_rating) : 0
    const totalReviews = Number.parseInt(avgRatingResult[0]?.total_reviews || "0")

    return NextResponse.json({
      reviews,
      averageRating,
      totalReviews,
    })
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { productId, userName, email, rating, title, comment } = body

    // Validate required fields
    if (!productId || !userName || !email || !rating || !comment) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL!)

    // Insert the review
    const result = await sql`
      INSERT INTO reviews (
        product_id, 
        customer_name, 
        email, 
        rating, 
        title, 
        comment, 
        created_at, 
        status
      ) 
      VALUES (
        ${productId}, 
        ${userName}, 
        ${email}, 
        ${rating}, 
        ${title || ""}, 
        ${comment}, 
        NOW(), 
        1
      )
      RETURNING review_id
    `

    if (result && result.length > 0) {
      return NextResponse.json({
        success: true,
        reviewId: result[0].review_id,
        message: "Review submitted successfully",
      })
    } else {
      throw new Error("Failed to insert review")
    }
  } catch (error) {
    console.error("Error submitting review:", error)
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 })
  }
}
