import { sql } from "./db"

export async function testDatabaseConnection() {
  try {
    console.log("Testing database connection...")
    const startTime = Date.now()

    // Try a simple query
    const result = await sql`SELECT 1 as test`

    const endTime = Date.now()
    const responseTime = endTime - startTime

    return {
      success: true,
      responseTime,
      message: `Database connection successful (${responseTime}ms)`,
      result,
    }
  } catch (error) {
    console.error("Database connection test failed:", error)

    return {
      success: false,
      message: `Database connection failed: ${error instanceof Error ? error.message : String(error)}`,
      error: error instanceof Error ? error.stack : String(error),
    }
  }
}
