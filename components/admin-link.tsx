"use client"

import Link from "next/link"
import { Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export function AdminLink() {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const adminAuth = localStorage.getItem("admin-auth")
    setIsAdmin(adminAuth === "authenticated")
  }, [])

  return (
    <Button variant="ghost" size="icon" asChild>
      <Link href="/admin" aria-label="Admin Panel">
        <Settings className="w-5 h-5" />
      </Link>
    </Button>
  )
}
