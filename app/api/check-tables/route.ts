import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Add connection timeout and retry logic
    const MAX_RETRIES = 3
    let retries = 0
    let lastError = null

    while (retries < MAX_RETRIES) {
      try {
        // Test connection with a simple query first
        await sql`SELECT 1 as connection_test`

        // If we get here, connection is working
        break
      } catch (error) {
        lastError = error
        retries++
        console.log(`Database connection attempt ${retries} failed:`, error)

        // Wait before retrying (exponential backoff)
        if (retries < MAX_RETRIES) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * retries))
        }
      }
    }

    if (retries === MAX_RETRIES) {
      console.error("Failed to connect to database after multiple attempts:", lastError)
      return NextResponse.json(
        {
          error: "Database connection failed after multiple attempts",
          details: lastError,
        },
        { status: 503 },
      )
    }

    // Проверка дали таблицата wishlist съществува
    const checkWishlistTable = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'wishlist'
      ) as exists
    `

    const wishlistTableExists = checkWishlistTable[0]?.exists

    // Ако таблицата не съществува, я създаваме
    if (!wishlistTableExists) {
      console.log("Wishlist table does not exist, creating...")

      await sql`
        CREATE TABLE IF NOT EXISTS wishlist (
          wishlist_id SERIAL PRIMARY KEY,
          customer_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
          UNIQUE(customer_id, product_id)
        )
      `

      console.log("Wishlist table created successfully")
    }

    // Проверка дали таблицата customers съществува
    const checkCustomersTable = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'customers'
      ) as exists
    `

    const customersTableExists = checkCustomersTable[0]?.exists

    // Ако таблицата не съществува, я създаваме
    if (!customersTableExists) {
      console.log("Customers table does not exist, creating...")

      await sql`
        CREATE TABLE IF NOT EXISTS customers (
          customer_id SERIAL PRIMARY KEY,
          email VARCHAR(255) UNIQUE,
          first_name VARCHAR(255),
          last_name VARCHAR(255),
          password_hash VARCHAR(255),
          phone VARCHAR(255),
          status SMALLINT DEFAULT 1,
          created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
        )
      `

      console.log("Customers table created successfully")

      // Създаваме тестов потребител, ако няма потребители
      await sql`
        INSERT INTO customers (customer_id, email, first_name, last_name, password_hash, status)
        VALUES (999, 'test@example.com', 'Test', 'User', 'test_password_hash', 1)
        ON CONFLICT DO NOTHING
      `
    }

    return NextResponse.json({
      success: true,
      tables: {
        wishlist: wishlistTableExists || "created",
        customers: customersTableExists || "created",
      },
    })
  } catch (error) {
    console.error("Error checking or creating tables:", error)

    // More detailed error response
    let errorMessage = "Failed to check or create database tables"
    const errorDetails = error

    if (error instanceof Error) {
      errorMessage = error.message

      // Check for specific connection errors
      if (
        errorMessage.includes("connection") ||
        errorMessage.includes("ECONNREFUSED") ||
        errorMessage.includes("timeout")
      ) {
        errorMessage = "Database connection error: " + errorMessage
      }
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails,
        suggestion: "Check your database connection settings and ensure the database server is running.",
      },
      { status: 500 },
    )
  }
}
