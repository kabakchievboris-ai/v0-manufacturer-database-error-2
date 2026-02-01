import { NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"

export async function GET() {
  try {
    // Check if we already have reviews
    const existingReviews = await sql`SELECT COUNT(*) as count FROM reviews`

    if (existingReviews[0].count > 0) {
      return NextResponse.json({
        message: "Reviews already exist",
        count: existingReviews[0].count,
      })
    }

    // Sample reviews data
    const sampleReviews = [
      {
        product_id: 25641,
        customer_name: "Иван Петров",
        email: "ivan@example.com",
        rating: 5,
        title: "Отличен продукт!",
        comment: "Много съм доволен от покупката. Качеството е страхотно и доставката беше бърза.",
        created_at: new Date(2023, 5, 15),
        status: 1,
      },
      {
        product_id: 25641,
        customer_name: "Мария Иванова",
        email: "maria@example.com",
        rating: 4,
        title: "Добър продукт",
        comment: "Продуктът отговаря на описанието. Бих препоръчала.",
        created_at: new Date(2023, 6, 20),
        status: 1,
      },
      {
        product_id: 25641,
        customer_name: "Георги Димитров",
        email: "georgi@example.com",
        rating: 3,
        title: "Средно качество",
        comment: "Очаквах малко по-добро качество за тази цена, но като цяло е ок.",
        created_at: new Date(2023, 7, 5),
        status: 1,
      },
    ]

    // Insert sample reviews
    for (const review of sampleReviews) {
      await sql`
        INSERT INTO reviews (
          product_id, 
          customer_name, 
          email, 
          rating, 
          title, 
          comment, 
          created_at, 
          status
        ) VALUES (
          ${review.product_id}, 
          ${review.customer_name}, 
          ${review.email}, 
          ${review.rating}, 
          ${review.title}, 
          ${review.comment}, 
          ${review.created_at}, 
          ${review.status}
        )
      `
    }

    return NextResponse.json({
      success: true,
      message: "Sample reviews added successfully",
      count: sampleReviews.length,
    })
  } catch (error) {
    console.error("Error seeding reviews:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to seed reviews",
      },
      { status: 500 },
    )
  }
}
