import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const limit = url.searchParams.get("limit") ? Number.parseInt(url.searchParams.get("limit")!) : 10
    const offset = url.searchParams.get("offset") ? Number.parseInt(url.searchParams.get("offset")!) : 0
    const page = url.searchParams.get("page") ? Number.parseInt(url.searchParams.get("page")!) : 1

    // Calculate the correct offset based on page and limit
    const calculatedOffset = (page - 1) * limit + offset

    console.log(`Fetching random products with limit ${limit}, offset ${calculatedOffset}, page ${page}`)

    // Check the status column type in the database
    const statusTypeResult = await sql`
      SELECT data_type 
      FROM information_schema.columns 
      WHERE table_name = 'product' AND column_name = 'status'
    `

    const statusType = statusTypeResult[0]?.data_type
    console.log(`Status column type: ${statusType}`)

    // Adjust the query based on the status column type
    let products
    if (statusType === "boolean") {
      // If status is a boolean column
      products = await sql`
        SELECT * FROM product 
        WHERE 
          price > 0 AND
          image IS NOT NULL AND
          image != '' AND
          status = true
        ORDER BY RANDOM()
        LIMIT ${limit} OFFSET ${calculatedOffset}
      `
    } else {
      // If status is an integer column
      products = await sql`
        SELECT * FROM product 
        WHERE 
          price > 0 AND
          image IS NOT NULL AND
          image != '' AND
          status = 1
        ORDER BY RANDOM()
        LIMIT ${limit} OFFSET ${calculatedOffset}
      `
    }

    console.log(`Found ${products.length} random products`)

    return NextResponse.json(products)
  } catch (error: any) {
    console.error("Error fetching random products:", error.message)

    return NextResponse.json(
      {
        error: "Failed to fetch random products",
        details: error.message,
      },
      { status: 500 },
    )
  }
}
