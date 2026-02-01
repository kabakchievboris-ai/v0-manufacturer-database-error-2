import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const email = searchParams.get("email")

    if (!email) {
      return NextResponse.json({ error: "Email parameter is required" }, { status: 400 })
    }

    // Check if the account exists
    const users = await sql`
      SELECT customer_id, email, password_hash, first_name, last_name, created_at
      FROM customers
      WHERE email = ${email}
    `

    const accountExists = users.length > 0

    if (!accountExists) {
      return NextResponse.json({
        accountExists: false,
        recommendation:
          "This email address is not registered in the database. Please check for typos or register a new account.",
      })
    }

    const user = users[0]

    // Check if password is in bcrypt format (starts with $2a$, $2b$, or $2y$)
    const passwordHash = user.password_hash
    const validPasswordFormat =
      typeof passwordHash === "string" &&
      (passwordHash.startsWith("$2a$") || passwordHash.startsWith("$2b$") || passwordHash.startsWith("$2y$"))

    // Create a safe version of the user object without sensitive data
    const safeUser = {
      id: user.customer_id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      createdAt: user.created_at,
      passwordFormat: validPasswordFormat ? "bcrypt" : passwordHash ? "unknown" : "empty",
      passwordLength: passwordHash ? passwordHash.length : 0,
    }

    let recommendation = ""

    if (!validPasswordFormat) {
      recommendation =
        "The password is not stored in bcrypt format. You need to update the password hash in the database to use bcrypt format, or reset the password."
    } else {
      recommendation =
        "The account exists and the password appears to be in the correct format. If you still can't sign in, try resetting your password."
    }

    return NextResponse.json({
      accountExists: true,
      validPasswordFormat,
      accountDetails: safeUser,
      recommendation,
    })
  } catch (error) {
    console.error("Auth diagnostic error:", error)
    return NextResponse.json(
      { error: "Failed to check account: " + (error instanceof Error ? error.message : String(error)) },
      { status: 500 },
    )
  }
}
