import { NextResponse } from "next/server"
import { getMainCategories } from "@/lib/db"

export const dynamic = "force-dynamic" // Make this route dynamic

export async function GET() {
  try {
    const { data, error } = await getMainCategories()

    if (error) {
      console.error("Error fetching main categories:", error)
      return NextResponse.json({ error: "Failed to fetch main categories" }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error("Unexpected error in main-categories route:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
