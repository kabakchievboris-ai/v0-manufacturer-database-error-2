import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    const suppliers = await sql`
      SELECT 
        s.*,
        0 as product_count
      FROM suppliers s
      ORDER BY s.name
    `

    return NextResponse.json({ success: true, suppliers })
  } catch (error) {
    console.error("[v0] Error fetching suppliers:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Грешка при зареждане на доставчиците",
        suppliers: [], // Always return empty array on error
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      code,
      name,
      companyName,
      vatNumber,
      address,
      contactPerson,
      phone,
      email,
      website,
      apiEnabled,
      apiUrl,
      apiKey,
      feedType,
      feedUrl,
      feedSchedule,
      paymentTerms,
      minOrderAmount,
      shippingCost,
      supportsDropshipping,
      dropshipEmail,
      notes,
    } = body

    if (!code || !name) {
      return NextResponse.json({ success: false, error: "Код и име са задължителни" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO suppliers (
        code, name, company_name, vat_number, address,
        contact_person, phone, email, website,
        api_enabled, api_url, api_key, feed_type, feed_url, feed_schedule,
        payment_terms, min_order_amount, shipping_cost,
        supports_dropshipping, dropship_email, notes
      )
      VALUES (
        ${code}, ${name}, ${companyName}, ${vatNumber}, ${address},
        ${contactPerson}, ${phone}, ${email}, ${website},
        ${apiEnabled || false}, ${apiUrl}, ${apiKey}, ${feedType}, ${feedUrl}, ${feedSchedule},
        ${paymentTerms || 30}, ${minOrderAmount || 0}, ${shippingCost || 0},
        ${supportsDropshipping || false}, ${dropshipEmail}, ${notes}
      )
      RETURNING *
    `

    return NextResponse.json({ success: true, supplier: result[0] })
  } catch (error: any) {
    console.error("[v0] Error creating supplier:", error)

    if (error.message?.includes("duplicate key")) {
      return NextResponse.json({ success: false, error: "Доставчик с този код вече съществува" }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Грешка при създаване на доставчик" }, { status: 500 })
  }
}
