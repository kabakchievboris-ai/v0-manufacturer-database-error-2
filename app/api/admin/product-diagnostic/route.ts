import { sql } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("id")

    console.log("Starting product diagnostic...")

    // Test basic database connection first
    const connectionTest = await sql`SELECT 1 as test`
    console.log("Connection test result:", connectionTest)

    // If no product ID is provided, return the first 5 products
    let result

    if (productId) {
      console.log(`Fetching product with ID: ${productId}`)
      result = await sql`SELECT * FROM product WHERE product_id = ${productId} LIMIT 1`
    } else {
      console.log("Fetching first 5 products")
      result = await sql`SELECT * FROM product ORDER BY product_id LIMIT 5`
    }

    // Log detailed information about the result
    console.log("Result type:", typeof result)
    console.log("Is array:", Array.isArray(result))
    console.log("Result length:", Array.isArray(result) ? result.length : "N/A")

    if (Array.isArray(result) && result.length > 0) {
      console.log("First product keys:", Object.keys(result[0]))
    }

    // Return diagnostic information
    return new Response(
      JSON.stringify(
        {
          connectionTest,
          resultType: typeof result,
          isArray: Array.isArray(result),
          resultLength: Array.isArray(result) ? result.length : "N/A",
          sampleProduct: Array.isArray(result) && result.length > 0 ? result[0] : null,
          fullResult: result,
        },
        null,
        2,
      ),
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    )
  } catch (error) {
    console.error("Error in product diagnostic:", error)
    return new Response(
      JSON.stringify(
        {
          error: error.message,
          stack: error.stack,
        },
        null,
        2,
      ),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    )
  }
}
