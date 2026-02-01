"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function AdminRedirect() {
  const router = useRouter()

  useEffect(() => {
    router.push("/admin/products")
  }, [router])

  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500">Redirecting to products...</p>
    </div>
  )
}
