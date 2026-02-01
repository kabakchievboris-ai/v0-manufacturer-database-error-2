"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { toast } from "sonner"

export function ExportAllButton() {
  const [exporting, setExporting] = useState(false)

  const handleExportAll = async () => {
    setExporting(true)
    try {
      // Direct URL to export all products
      const url = `/api/admin/export-all-products?_t=${Date.now()}`

      // Open in a new tab
      window.open(url, "_blank")

      toast.success("Exporting all products. Your download should begin shortly.")
    } catch (error) {
      console.error("Export error:", error)
      toast.error(`Export failed: ${error.message || "Unknown error"}`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <Button onClick={handleExportAll} disabled={exporting} className="bg-green-600 hover:bg-green-700 text-white">
      <Download className="mr-2 h-4 w-4" />
      {exporting ? "Exporting..." : "Export All Products"}
    </Button>
  )
}
