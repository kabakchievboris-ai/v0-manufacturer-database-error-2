"use server"

import { neon } from "@neondatabase/serverless"

export async function testDatabaseConnection() {
  try {
    console.log("Testing database connection from server action...")

    // Get the database URL
    const dbUrl = process.env.DATABASE_URL
    if (!dbUrl) {
      return {
        success: false,
        error: "DATABASE_URL environment variable is not set",
      }
    }

    // Create SQL client
    const sql = neon(dbUrl)

    // Execute simple query
    const result = await sql`SELECT NOW() as time`

    return {
      success: true,
      message: "Database connection successful",
      time: result[0]?.time,
    }
  } catch (error) {
    console.error("Database connection error:", error)

    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      errorObject: JSON.stringify(error, Object.getOwnPropertyNames(error)),
    }
  }
}
