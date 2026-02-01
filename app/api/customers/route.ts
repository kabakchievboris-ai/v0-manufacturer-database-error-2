import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db-connection"
import bcrypt from "bcryptjs"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email")

    if (email) {
      // Get customer by email
      const customers = await sql`
        SELECT customer_id, email, first_name, last_name, phone, created_at, status
        FROM customers
        WHERE email = ${email}
      `

      if (customers.length === 0) {
        return NextResponse.json({ success: false, error: "Customer not found" }, { status: 404 })
      }

      return NextResponse.json({
        success: true,
        data: customers[0],
      })
    } else {
      // Get all customers (with pagination)
      const limit = Number.parseInt(searchParams.get("limit") || "20")
      const offset = Number.parseInt(searchParams.get("offset") || "0")

      const customers = await sql`
        SELECT customer_id, email, first_name, last_name, phone, created_at, status
        FROM customers
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `

      const countResult = await sql`
        SELECT COUNT(*) as total FROM customers
      `

      const total = countResult[0]?.total || 0

      return NextResponse.json({
        success: true,
        data: customers,
        pagination: {
          total,
          limit,
          offset,
          pages: Math.ceil(total / limit),
        },
      })
    }
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch customers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    const requiredFields = ["email", "password", "first_name", "last_name"]

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ success: false, error: `${field} is required` }, { status: 400 })
      }
    }

    // Check if email already exists
    const existingCustomer = await sql`
      SELECT customer_id FROM customers
      WHERE email = ${body.email}
    `

    if (existingCustomer.length > 0) {
      return NextResponse.json({ success: false, error: "Email already in use" }, { status: 409 })
    }

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(body.password, salt)

    // Create customer
    const result = await sql`
      INSERT INTO customers (
        email, password_hash, first_name, last_name, phone, created_at, updated_at, status
      ) VALUES (
        ${body.email},
        ${hashedPassword},
        ${body.first_name},
        ${body.last_name},
        ${body.phone || null},
        NOW(),
        NOW(),
        ${body.status || 1}
      )
      RETURNING customer_id
    `

    return NextResponse.json({
      success: true,
      message: "Customer created successfully",
      data: {
        customer_id: result[0]?.customer_id,
      },
    })
  } catch (error) {
    console.error("Error creating customer:", error)
    return NextResponse.json({ success: false, error: "Failed to create customer" }, { status: 500 })
  }
}
