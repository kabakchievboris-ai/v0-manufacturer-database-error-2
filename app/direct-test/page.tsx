import { Pool } from "pg"

// Функция за тестване на връзката с базата данни с директно вградена връзка
async function testDirectConnection() {
  console.log("Starting direct connection test...")

  try {
    // Use the environment variable instead of hardcoding the connection string
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      console.error("DATABASE_URL environment variable is not set")
      return {
        success: false,
        error: "DATABASE_URL environment variable is not set",
      }
    }

    console.log("Creating PostgreSQL pool with direct connection string...")
    const pool = new Pool({
      connectionString,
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
    console.error("Direct connection error:", error)
    return {
      success: false,
      error: String(error),
    }
  }
}

export default async function DirectTestPage() {
  const result = await testDirectConnection()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Direct Database Connection Test</h1>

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
    </div>
  )
}
