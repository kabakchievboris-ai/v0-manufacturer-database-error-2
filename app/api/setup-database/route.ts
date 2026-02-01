import { NextResponse } from "next/server"
import { initializeDatabase } from "@/scripts/init-db"
import { seedDatabase } from "@/scripts/seed-db"

export async function POST() {
  try {
    // Initialize database (create tables)
    const initResult = await initializeDatabase()
    if (!initResult.success) {
      return NextResponse.json(initResult, { status: 500 })
    }

    // Seed database with sample data
    const seedResult = await seedDatabase()
    if (!seedResult.success) {
      return NextResponse.json(seedResult, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Database setup completed successfully. Tables created and sample data added.",
    })
  } catch (error) {
    console.error("Error in setup-database route:", error)
    return NextResponse.json(
      {
        success: false,
        message: `Error setting up database: ${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    )
  }
}
