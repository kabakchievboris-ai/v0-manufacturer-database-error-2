import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Admin - Customers",
  description: "Customer management in the admin panel",
}

export default function CustomersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
