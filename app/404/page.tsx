import { Suspense } from "react"
import { redirect } from "next/navigation"

// Client component wrapped in Suspense
function ErrorClientComponent() {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h1 className="text-3xl font-bold mb-4">404 - Page Not Found</h1>
      <p className="mb-6">The page you are looking for does not exist.</p>
      <a href="/" className="text-blue-500 hover:underline">
        Back to Homepage
      </a>
    </div>
  )
}

export default function NotFoundPage() {
  // Redirect to the root to avoid 404 issues
  redirect("/")

  // This won't be rendered due to the redirect
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ErrorClientComponent />
    </Suspense>
  )
}
