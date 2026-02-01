"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { toast } from "sonner"

interface SimpleExportButtonProps {
  selectedIds: number[]
  disabled?: boolean
}

export function SimpleExportButton({ selectedIds, disabled = false }: SimpleExportButtonProps) {
  const [exporting, setExporting] = useState(false)

  // Direct export function - no dropdown, just CSV
  const exportDirectly = async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one product to export")
      return
    }

    console.log("Starting direct export for", selectedIds.length, "products")
    setExporting(true)
    toast.info(`Starting export of ${selectedIds.length} products...`)

    try {
      // Use the new direct export endpoint
      const url = `/api/admin/direct-export?ids=${selectedIds.join(",")}`

      // Open in new tab for download
      window.open(url, "_blank")

      toast.success(`Export started for ${selectedIds.length} products`)
    } catch (error) {
      console.error("Export error:", error)
      toast.error(`Export failed: ${error.message || "Unknown error"}`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <Button
      variant="default"
      disabled={disabled || exporting || selectedIds.length === 0}
      className="bg-yellow-400 hover:bg-yellow-500 text-gray-800"
      onClick={exportDirectly}
    >
      <Download className="mr-2 h-4 w-4" />
      {exporting ? "Exporting..." : `Export ${selectedIds.length} Selected`}
    </Button>
  )
}
