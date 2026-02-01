import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/stack-auth"
import { neon } from "@neondatabase/serverless"

export async function POST(request) {
  try {
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.json()
    const {
      firstName,
      lastName,
      email,
      phone,
      wantsInvoice,
      companyName,
      companyId,
      vatNumber,
      registrationCity,
      registrationAddress,
      personInCharge,
    } = formData

    // Basic validation
    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const sql = neon(process.env.DATABASE_URL)

    // Get current user data
    const users = await sql`
      SELECT * FROM users WHERE id = ${currentUser.id}
    `

    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const user = users[0]
    const currentMetadata = user.user_metadata || {}

    // Update user metadata with new values
    const updatedMetadata = {
      ...currentMetadata,
      first_name: firstName,
      last_name: lastName,
      phone: phone,
      wants_invoice: wantsInvoice,
      company_name: companyName,
      company_id: companyId,
      vat_number: vatNumber,
      registration_city: registrationCity,
      registration_address: registrationAddress,
      person_in_charge: personInCharge,
    }

    // Update name and metadata in database
    const name = `${firstName} ${lastName}`
    await sql`
      UPDATE users
      SET 
        name = ${name},
        user_metadata = ${JSON.stringify(updatedMetadata)},
        updated_at = NOW()
      WHERE id = ${currentUser.id}
    `

    // Only update email if it changed
    if (email !== user.email) {
      await sql`
        UPDATE users
        SET 
          email = ${email},
          updated_at = NOW()
        WHERE id = ${currentUser.id}
      `
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
    })
  } catch (error) {
    console.error("Error updating user profile:", error)
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
  }
}
