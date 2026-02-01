import { Pool } from "pg"

// Функция за тестване на връзката с базата данни
async function testDbConnection() {
  console.log("Starting database connection test...")

  try {
    // Проверяваме дали DATABASE_URL е зададен
    if (!process.env.DATABASE_URL) {
      console.error("DATABASE_URL is not set")
      return {
        success: false,
        error: "DATABASE_URL environment variable is not set",
      }
    }

    console.log("Creating PostgreSQL pool...")
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
    })

    console.log("Connecting to database...")
    const client = await pool.connect()

    try {
      console.log("Executing query...")
      const result = await client.query("SELECT NOW() as current_time")
      console.log("Query result:", result.rows[0])

      return {
        success: true,
        time: result.rows[0].current_time,
        error: null,
      }
    } finally {
      console.log("Releasing client...")
      client.release()
    }
  } catch (error) {
    console.error("Database connection error:", error)
    return {
      success: false,
      error: String(error),
    }
  }
}

export default async function DbTestPage() {
  const result = await testDbConnection()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Database Connection Test</h1>

      {result.success ? (
        <div className="bg-green-100 p-4 rounded-lg">
          <p className="text-green-800 font-medium">Connection successful!</p>
          <p className="mt-2">Current database time: {result.time?.toString()}</p>
        </div>
      ) : (
        <div className="bg-red-100 p-4 rounded-lg">
          <p className="text-red-800 font-medium">Connection failed!</p>
          <p className="mt-2">Error: {result.error}</p>
        </div>
      )}

      <div className="mt-8 bg-gray-100 p-4 rounded-lg">
        <h2 className="text-lg font-medium mb-2">Environment Variables</h2>
        <p>DATABASE_URL set: {process.env.DATABASE_URL ? "Yes" : "No"}</p>
        {process.env.DATABASE_URL && <p>DATABASE_URL length: {process.env.DATABASE_URL.length} characters</p>}
      </div>
    </div>
  )
}
