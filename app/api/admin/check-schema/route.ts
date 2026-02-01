import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"

export async function GET() {
  try {
    // Check if the categories table exists
    const { data: tableExists, error: tableError } = await executeQuery(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'categories'
      );
    `)

    if (tableError) {
      return NextResponse.json(
        {
          success: false,
          message: "Error checking table existence",
          error: tableError,
        },
        { status: 500 },
      )
    }

    if (!tableExists[0].exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Categories table does not exist",
        },
        { status: 404 },
      )
    }

    // Get table columns
    const { data: columns, error: columnsError } = await executeQuery(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public'
      AND table_name = 'categories'
      ORDER BY ordinal_position;
    `)

    if (columnsError) {
      return NextResponse.json(
        {
          success: false,
          message: "Error getting table columns",
          error: columnsError,
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      tableExists: true,
      columns,
    })
  } catch (error) {
    console.error("Error checking schema:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error checking schema",
        error,
      },
      { status: 500 },
    )
  }
}
