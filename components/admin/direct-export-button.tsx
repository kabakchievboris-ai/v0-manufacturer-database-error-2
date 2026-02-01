"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { FileDown } from "lucide-react"
import { toast } from "sonner"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface DirectExportButtonProps {
  category?: string
  search?: string
  selectedIds?: number[]
  disabled?: boolean
}

export function DirectExportButton({ category, search, selectedIds, disabled = false }: DirectExportButtonProps) {
  const [exporting, setExporting] = useState(false)

  const handleExport = async (type: "full" | "simple" | "batched" | "basic" | "all") => {
    setExporting(true)
    try {
      // Build the URL with query parameters
      let url = "/api/admin/"

      // Choose the endpoint based on the export type
      if (type === "simple") {
        url += "simple-export/products?"
      } else if (type === "batched") {
        url += "direct-export/products?"
      } else if (type === "basic") {
        url += "basic-export/products"
      } else if (type === "all") {
        url += "export-all-products"
        // Open the URL in a new tab/window
        window.open(url, "_blank")
        toast.success("Exporting all products. Your download should begin shortly.")
        setExporting(false)
        return
      } else {
        url += "direct-export/products?"
      }

      // Add search parameter if provided
      if (search) {
        url += `search=${encodeURIComponent(search)}&`
      }

      // Add category parameter if provided
      if (category) {
        url += `category=${encodeURIComponent(category)}&`
      }

      // Add selected IDs if provided
      if (selectedIds && selectedIds.length > 0) {
        url += `selectedIds=${selectedIds.join(",")}&`
      }

      // Add timestamp to prevent caching
      url += `_t=${Date.now()}`

      console.log("Export URL:", url)

      // Open the URL in a new tab/window
      window.open(url, "_blank")

      toast.success("Export started. Your download should begin shortly.")
    } catch (error) {
      console.error("Export error:", error)
      toast.error(`Export failed: ${error.message || "Unknown error"}`)
    } finally {
      setExporting(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled || exporting}
          className="bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100"
        >
          <FileDown className="mr-2 h-4 w-4" />
          {exporting ? "Exporting..." : "Quick Export"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleExport("all")} className="font-bold text-green-600">
          Export All Products (No Filters)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("basic")}>Basic Export (Top 1000 Products)</DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("simple")}>Simple Export (Basic Fields)</DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("batched")}>Full Export (Batched)</DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("full")}>Full Export (All Fields)</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
