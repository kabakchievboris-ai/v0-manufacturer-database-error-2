"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Database } from "lucide-react"
import { toast } from "sonner"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function DiagnosticButton() {
  const [loading, setLoading] = useState(false)

  const runDiagnostic = () => {
    window.open("/api/admin/product-diagnostic", "_blank")
  }

  const testDbConnection = async () => {
    setLoading(true)
    toast.info("Testing database connection...")

    try {
      const response = await fetch("/api/admin/test-db-connection")
      const data = await response.json()

      if (data.success) {
        toast.success(`Database connection successful! Server time: ${data.time}`)
      } else {
        toast.error(`Database connection failed: ${data.error}`)
      }
    } catch (error) {
      console.error("Error testing database connection:", error)
      toast.error(`Connection test failed: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={loading}>
          <Database className="mr-2 h-4 w-4" />
          {loading ? "Testing..." : "Diagnostics"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={runDiagnostic}>Run Product Diagnostic</DropdownMenuItem>
        <DropdownMenuItem onClick={testDbConnection}>Test Database Connection</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
