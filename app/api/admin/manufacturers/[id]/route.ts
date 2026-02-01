import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    const result = await sql`
      SELECT * FROM manufacturer WHERE manufacturer_id = ${id}
    `

    if (!result || result.length === 0) {
      return NextResponse.json({ success: false, error: "Производителят не е намерен" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      manufacturer: result[0],
    })
  } catch (error) {
    console.error("Error fetching manufacturer:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const body = await request.json()
    const { name, image, sort_order, store } = body

    if (!name) {
      return NextResponse.json({ success: false, error: "Името е задължително" }, { status: 400 })
    }

    const result = await sql`
      UPDATE manufacturer
      SET name = ${name}, image = ${image || null}, sort_order = ${sort_order || 0}, store = ${store || null}
      WHERE manufacturer_id = ${id}
      RETURNING manufacturer_id, name, image, sort_order, store
    `

    if (!result || result.length === 0) {
      return NextResponse.json({ success: false, error: "Производителят не е намерен" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      manufacturer: result[0],
    })
  } catch (error: any) {
    console.error("Error updating manufacturer:", error)

    if (error.message?.includes("duplicate key") || error.message?.includes("unique")) {
      return NextResponse.json({ success: false, error: "Производител с това име вече съществува" }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    const result = await sql`
      DELETE FROM manufacturer WHERE manufacturer_id = ${id}
      RETURNING manufacturer_id
    `

    if (!result || result.length === 0) {
      return NextResponse.json({ success: false, error: "Производителят не е намерен" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Производителят е изтрит успешно",
    })
  } catch (error) {
    console.error("Error deleting manufacturer:", error)
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
  }
}
