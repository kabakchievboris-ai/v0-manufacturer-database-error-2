import { type NextRequest, NextResponse } from "next/server"
import { importCategoriesFromCSV } from "@/lib/simple-import"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ success: false, message: "No file provided" }, { status: 400 })
    }

    const text = await file.text()
    const result = await importCategoriesFromCSV(text)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error("Error in import-categories-simple API:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error importing categories",
        error: error.toString(),
      },
      { status: 500 },
    )
  }
}
