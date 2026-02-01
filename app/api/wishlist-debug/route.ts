import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

// This is a debug endpoint to help diagnose wishlist issues
export async function GET() {
  try {
    console.log("Running wishlist debug checks...")

    // Step 1: Test database connection
    console.log("Step 1: Testing database connection")
    let connectionTest
    try {
      connectionTest = await sql`SELECT NOW() as time`
      console.log("Database connection successful:", connectionTest[0]?.time)
    } catch (connError) {
      console.error("Database connection failed:", connError)
      return NextResponse.json(
        {
          success: false,
          step: "database_connection",
          error: connError instanceof Error ? connError.message : String(connError),
        },
        { status: 500 },
      )
    }

    // Step 2: Check if wishlist table exists
    console.log("Step 2: Checking if wishlist table exists")
    let tableExists = false
    try {
      const tableCheck = await sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_name = 'wishlist'
        ) as exists
      `
      tableExists = tableCheck[0]?.exists
      console.log("Wishlist table exists:", tableExists)
    } catch (tableError) {
      console.error("Error checking if wishlist table exists:", tableError)
      return NextResponse.json(
        {
          success: false,
          step: "check_table_exists",
          error: tableError instanceof Error ? tableError.message : String(tableError),
        },
        { status: 500 },
      )
    }

    // Step 3: If table doesn't exist, create it
    if (!tableExists) {
      console.log("Step 3: Creating wishlist table")
      try {
        await sql`
          CREATE TABLE wishlist (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT NOW()
          )
        `
        console.log("Wishlist table created successfully")

        // Add unique constraint
        await sql`
          ALTER TABLE wishlist 
          ADD CONSTRAINT unique_user_product 
          UNIQUE (user_id, product_id)
        `
        console.log("Added unique constraint to wishlist table")
      } catch (createError) {
        console.error("Error creating wishlist table:", createError)
        return NextResponse.json(
          {
            success: false,
            step: "create_table",
            error: createError instanceof Error ? createError.message : String(createError),
          },
          { status: 500 },
        )
      }
    }

    // Step 4: Test insert and delete operations
    console.log("Step 4: Testing insert operation")
    try {
      // Insert a test record
      const insertResult = await sql`
        INSERT INTO wishlist (user_id, product_id)
        VALUES (9999, 9999)
        ON CONFLICT (user_id, product_id) DO NOTHING
        RETURNING id
      `
      console.log("Test insert result:", insertResult)

      // Delete the test record
      const deleteResult = await sql`
        DELETE FROM wishlist
        WHERE user_id = 9999 AND product_id = 9999
        RETURNING id
      `
      console.log("Test delete result:", deleteResult)
    } catch (operationError) {
      console.error("Error testing operations:", operationError)
      return NextResponse.json(
        {
          success: false,
          step: "test_operations",
          error: operationError instanceof Error ? operationError.message : String(operationError),
        },
        { status: 500 },
      )
    }

    // Step 5: Get table structure
    console.log("Step 5: Getting table structure")
    try {
      const tableStructure = await sql`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'wishlist'
      `
      console.log("Table structure:", tableStructure)
    } catch (structureError) {
      console.error("Error getting table structure:", structureError)
      // Don't fail the whole operation for this
    }

    return NextResponse.json({
      success: true,
      message: "Wishlist debug checks completed successfully",
      databaseConnected: true,
      tableExists: true,
      operationsSuccessful: true,
    })
  } catch (error) {
    console.error("Unexpected error in wishlist debug:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Unexpected error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
