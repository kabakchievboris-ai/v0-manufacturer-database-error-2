import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export function withAuth(handler: Function) {
  return async (request: NextRequest, ...args: any[]) => {
    try {
      // Get token from header
      const authHeader = request.headers.get("authorization")
      const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null

      if (!token) {
        return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 })
      }

      // Verify token
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key")
        // Add user to request
        request.headers.set("user", JSON.stringify(decoded))

        // Call the original handler
        return handler(request, ...args)
      } catch (error) {
        return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
      }
    } catch (error) {
      console.error("Auth middleware error:", error)
      return NextResponse.json({ success: false, error: "Authentication failed" }, { status: 500 })
    }
  }
}
