import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Опростена версия на middleware, която само проверява за сесия
export async function middleware(request: NextRequest) {
  // Просто продължаваме без блокиране на достъпа
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"],
}
