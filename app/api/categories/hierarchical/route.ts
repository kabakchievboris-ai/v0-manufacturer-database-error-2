import { NextResponse } from "next/server"
import { getCategoriesWithSubcategories } from "@/lib/db"

export async function GET() {
  try {
    const { data, error } = await getCategoriesWithSubcategories()

    if (error) {
      console.error("Error fetching category hierarchy:", error)
      return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 })
    }

    return NextResponse.json({ categories: data })
  } catch (error) {
    console.error("Unexpected error in categories/hierarchical route:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
