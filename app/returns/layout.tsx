import type React from "react"
import { WalmartNavbar } from "@/components/walmart-navbar"
import { Footer } from "@/components/footer"

export default function ReturnsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <WalmartNavbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
