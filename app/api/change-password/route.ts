import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"
import { getCurrentUser } from "@/lib/stack-auth"

export async function POST(request: NextRequest) {
  try {
    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "Всички полета са задължителни" }, { status: 400 })
    }

    // Get the current user
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Не сте влезли в системата" }, { status: 401 })
    }

    // Get the user's current password hash
    const users = await sql`
      SELECT * FROM users WHERE id = ${user.id}
    `

    if (users.length === 0) {
      return NextResponse.json({ error: "Потребителят не е намерен" }, { status: 404 })
    }

    const userMetadata = users[0].user_metadata || {}
    const storedHash = userMetadata.password_hash

    if (!storedHash) {
      return NextResponse.json({ error: "Не е намерена парола за този потребител" }, { status: 400 })
    }

    // Verify the current password
    const isPasswordValid = await bcrypt.compare(currentPassword, storedHash)

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Текущата парола е грешна" }, { status: 400 })
    }

    // Hash the new password
    const newPasswordHash = await bcrypt.hash(newPassword, 10)

    // Update the user's password
    const updatedMetadata = {
      ...userMetadata,
      password_hash: newPasswordHash,
    }

    await sql`
      UPDATE users 
      SET user_metadata = ${JSON.stringify(updatedMetadata)}, 
          updated_at = NOW() 
      WHERE id = ${user.id}
    `

    return NextResponse.json({ success: true, message: "Паролата е променена успешно" })
  } catch (error) {
    console.error("Error changing password:", error)
    return NextResponse.json({ error: "Възникна грешка при промяната на паролата" }, { status: 500 })
  }
}
