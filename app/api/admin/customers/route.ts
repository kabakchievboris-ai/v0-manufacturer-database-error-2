import { NextResponse } from "next/server"
import { sql } from "@/lib/db" // Using the sql function from your db.ts file

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = Number.parseInt(searchParams.get("page") || "1")
  const limit = Number.parseInt(searchParams.get("limit") || "10")
  const search = searchParams.get("search") || ""

  const offset = (page - 1) * limit

  try {
    console.log(`Fetching customers page ${page} with limit ${limit}`)

    let customers
    let countResult

    if (search) {
      // Use tagged template literals for search query
      const searchPattern = `%${search}%`

      customers = await sql`
        SELECT 
          customer_id, 
          firstname, 
          lastname, 
          email, 
          telephone, 
          status, 
          date_added, 
          active,
          fullname,
          customer_type,
          club,
          city,
          zone,
          address_1
        FROM customers
        WHERE 
          firstname ILIKE ${searchPattern} OR 
          lastname ILIKE ${searchPattern} OR 
          email ILIKE ${searchPattern} OR 
          fullname ILIKE ${searchPattern} OR
          telephone ILIKE ${searchPattern}
        ORDER BY customer_id DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      countResult = await sql`
        SELECT COUNT(*) as total 
        FROM customers
        WHERE 
          firstname ILIKE ${searchPattern} OR 
          lastname ILIKE ${searchPattern} OR 
          email ILIKE ${searchPattern} OR 
          fullname ILIKE ${searchPattern} OR
          telephone ILIKE ${searchPattern}
      `
    } else {
      // No search, just get all customers with pagination
      customers = await sql`
        SELECT 
          customer_id, 
          firstname, 
          lastname, 
          email, 
          telephone, 
          status, 
          date_added, 
          active,
          fullname,
          customer_type,
          club,
          city,
          zone,
          address_1
        FROM customers
        ORDER BY customer_id DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      countResult = await sql`
        SELECT COUNT(*) as total 
        FROM customers
      `
    }

    const total = Number.parseInt(countResult[0]?.total || "0")
    console.log(`Found ${customers.length} customers out of ${total} total`)

    return NextResponse.json({
      customers,
      pagination: {
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        limit,
      },
    })
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 })
  }
}
