import { type NextRequest, NextResponse } from "next/server"

// Social auth configuration
const providers = {
  google: {
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    clientId: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    scope: "openid email profile",
  },
  facebook: {
    authUrl: "https://www.facebook.com/v16.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v16.0/oauth/access_token",
    clientId: process.env.FACEBOOK_APP_ID || "",
    clientSecret: process.env.FACEBOOK_APP_SECRET || "",
    scope: "email,public_profile",
  },
}

// Debugging function to log important values
function logDebugInfo(message: string, data: any) {
  console.log(`DEBUG - ${message}:`, data)
}

// Find the GET function and update it to store the return_to parameter in a cookie
export async function GET(request: NextRequest, { params }: { params: { provider: string } }) {
  const provider = params.provider
  const searchParams = request.nextUrl.searchParams
  const returnTo = searchParams.get("return_to") || "/account"

  // Store the return URL in a cookie
  const response = NextResponse.redirect(`/api/auth/${provider}/callback`)
  response.cookies.set("auth_redirect", returnTo, {
    path: "/",
    httpOnly: true,
    maxAge: 60 * 10, // 10 minutes
    sameSite: "lax",
  })

  return response
}

// If there's a callback handler in this file, make sure it reads the auth_redirect cookie
// and redirects to that URL after successful authentication
