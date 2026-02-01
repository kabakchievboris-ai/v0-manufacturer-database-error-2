import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    console.log("Setting up wishlist table...")

    // Test database connection first
    try {
      const testResult = await sql`SELECT 1 as test`
      console.log("Database connection test successful:", testResult)
    } catch (connectionError) {
      console.error("Database connection failed:", connectionError)
      return NextResponse.json(
        {
          success: false,
          error: "Database connection failed",
          details: connectionError instanceof Error ? connectionError.message : String(connectionError),
        },
        { status: 500 },
      )
    }

    // Drop existing table if it exists
    try {
      await sql`DROP TABLE IF EXISTS wishlist`
      console.log("Dropped existing wishlist table")
    } catch (dropError) {
      console.error("Error dropping wishlist table:", dropError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to drop existing wishlist table",
          details: dropError instanceof Error ? dropError.message : String(dropError),
        },
        { status: 500 },
      )
    }

    // Create new table
    try {
      await sql`
        CREATE TABLE wishlist (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          created_at TIMESTAMP DEFAULT NOW(),
          UNIQUE(user_id, product_id)
        )
      `
      console.log("Created new wishlist table")
    } catch (createError) {
      console.error("Error creating wishlist table:", createError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create wishlist table",
          details: createError instanceof Error ? createError.message : String(createError),
        },
        { status: 500 },
      )
    }

    // Create index for faster lookups
    try {
      await sql`
        CREATE INDEX IF NOT EXISTS idx_wishlist_user_id ON wishlist(user_id)
      `
      console.log("Created index on wishlist table")
    } catch (indexError) {
      console.error("Error creating index (non-critical):", indexError)
      // Continue even if index creation fails
    }

    return NextResponse.json({
      success: true,
      message: "Wishlist table setup completed successfully",
    })
  } catch (error) {
    console.error("Unexpected error in setup-wishlist-table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Unexpected error",
        details: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
