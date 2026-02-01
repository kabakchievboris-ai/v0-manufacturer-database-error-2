import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const search = searchParams.get("search") || ""

    let query = `
      SELECT 
        st.*,
        p.name as product_name,
        p.brand,
        p.model,
        COUNT(DISTINCT spu.id) as parts_used_count
      FROM service_tickets st
      LEFT JOIN products p ON st.product_id = p.id
      LEFT JOIN service_parts_used spu ON st.id = spu.ticket_id
      WHERE 1=1
    `

    const params: any[] = []
    let paramIndex = 1

    if (status) {
      query += ` AND st.status = $${paramIndex}`
      params.push(status)
      paramIndex++
    }

    if (search) {
      query += ` AND (
        st.ticket_number ILIKE $${paramIndex} OR
        st.customer_name ILIKE $${paramIndex} OR
        st.serial_number ILIKE $${paramIndex} OR
        st.brand ILIKE $${paramIndex} OR
        st.model ILIKE $${paramIndex}
      )`
      params.push(`%${search}%`)
      paramIndex++
    }

    query += ` GROUP BY st.id, p.name, p.brand, p.model ORDER BY st.received_at DESC LIMIT 100`

    const tickets = await sql.unsafe(query, params)

    return NextResponse.json({ success: true, tickets })
  } catch (error) {
    console.error("[v0] Error fetching service tickets:", error)
    return NextResponse.json(
      { success: false, error: "Грешка при зареждане на сервизните заявки", tickets: [] },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      customerName,
      customerPhone,
      customerEmail,
      productId,
      serialNumber,
      brand,
      model,
      purchaseDate,
      problemDescription,
      estimatedCost,
    } = body

    if (!customerName || !customerPhone || !problemDescription) {
      return NextResponse.json(
        { success: false, error: "Име на клиент, телефон и описание на проблема са задължителни" },
        { status: 400 },
      )
    }

    // Generate ticket number
    const ticketNumber = `SRV-${Date.now()}`

    // Check warranty status
    let warrantyStatus = "out_of_warranty"
    if (purchaseDate) {
      const purchaseDateObj = new Date(purchaseDate)
      const twoYearsAgo = new Date()
      twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2)
      if (purchaseDateObj > twoYearsAgo) {
        warrantyStatus = "in_warranty"
      }
    }

    const result = await sql`
      INSERT INTO service_tickets (
        ticket_number, customer_name, customer_phone, customer_email,
        product_id, serial_number, brand, model, purchase_date,
        warranty_status, problem_description, estimated_cost, status
      )
      VALUES (
        ${ticketNumber}, ${customerName}, ${customerPhone}, ${customerEmail},
        ${productId}, ${serialNumber}, ${brand}, ${model}, ${purchaseDate},
        ${warrantyStatus}, ${problemDescription}, ${estimatedCost}, 'received'
      )
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      ticket: result[0],
      message: "Сервизната заявка е създадена успешно",
    })
  } catch (error) {
    console.error("[v0] Error creating service ticket:", error)
    return NextResponse.json({ success: false, error: "Грешка при създаване на сервизна заявка" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, status, technicianNotes, estimatedCost, finalCost, laborCost, partsCost } = body

    if (!id) {
      return NextResponse.json({ success: false, error: "ID е задължително" }, { status: 400 })
    }

    // Build update based on status transition
    const updates: any = {
      status,
      technician_notes: technicianNotes,
      estimated_cost: estimatedCost,
      final_cost: finalCost,
      labor_cost: laborCost,
      parts_cost: partsCost,
    }

    // Set timestamps based on status
    if (status === "diagnosed" && !updates.diagnosed_at) {
      updates.diagnosed_at = new Date().toISOString()
    } else if (status === "in_repair" && !updates.repair_started_at) {
      updates.repair_started_at = new Date().toISOString()
    } else if (status === "ready" && !updates.completed_at) {
      updates.completed_at = new Date().toISOString()
    } else if (status === "delivered" && !updates.delivered_at) {
      updates.delivered_at = new Date().toISOString()
    }

    const setClauses = Object.entries(updates)
      .filter(([_, value]) => value !== undefined)
      .map(([key, _], index) => `${key} = $${index + 2}`)
      .join(", ")

    const values = Object.values(updates).filter((v) => v !== undefined)

    const result = await sql.unsafe(
      `UPDATE service_tickets SET ${setClauses}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
      [id, ...values],
    )

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Заявката не е намерена" }, { status: 404 })
    }

    return NextResponse.json({ success: true, ticket: result[0] })
  } catch (error) {
    console.error("[v0] Error updating service ticket:", error)
    return NextResponse.json({ success: false, error: "Грешка при обновяване на заявката" }, { status: 500 })
  }
}
