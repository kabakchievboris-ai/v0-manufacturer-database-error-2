"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FileDown, Download, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

interface ExportSelectorProps {
  columns: string[]
  onExport: (format: string, selectedColumns: string[], exportOption: string, selectedIds?: number[]) => Promise<void>
  entityName: string
  disabled?: boolean
  selectedItems?: any[]
  allItems?: any[]
  idField?: string
}

export function ExportSelector({
  columns,
  onExport,
  entityName,
  disabled = false,
  selectedItems = [],
  allItems = [],
  idField = "id",
}: ExportSelectorProps) {
  const [open, setOpen] = useState(false)
  const [selectedColumns, setSelectedColumns] = useState<string[]>(columns)
  const [exporting, setExporting] = useState(false)
  const [exportFormat, setExportFormat] = useState("csv")
  const [exportOption, setExportOption] = useState("all") // "all", "selected", "filtered"

  const handleSelectAll = () => {
    setSelectedColumns([...columns])
  }

  const handleSelectNone = () => {
    setSelectedColumns([])
  }

  const handleColumnToggle = (column: string) => {
    if (selectedColumns.includes(column)) {
      setSelectedColumns(selectedColumns.filter((col) => col !== column))
    } else {
      setSelectedColumns([...selectedColumns, column])
    }
  }

  const handleExport = async () => {
    if (selectedColumns.length === 0) {
      toast.error("Please select at least one column to export")
      return
    }

    setExporting(true)
    try {
      // Get selected IDs if we're exporting selected items
      const selectedIds =
        exportOption === "selected"
          ? selectedItems.map(
              (item) => item[idField] || item.id || item.product_id || item.order_id || item.category_id,
            )
          : undefined

      await onExport(exportFormat, selectedColumns, exportOption, selectedIds)
      setOpen(false)
    } catch (error) {
      console.error(`Error exporting ${entityName}:`, error)
      toast.error(`Failed to export ${entityName}: ${error.message || "Unknown error"}`)
    } finally {
      setExporting(false)
    }
  }

  // Format column name for display
  const formatColumnName = (column: string) => {
    return column
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  return (
    <>
      <Button
        variant="outline"
        disabled={disabled}
        onClick={() => {
          console.log("Export button clicked, opening dialog")
          setOpen(true)
        }}
      >
        <FileDown className="mr-2 h-4 w-4" />
        Export
      </Button>

      <Dialog
        open={open}
        onOpenChange={(isOpen) => {
          console.log("Dialog open state changed to:", isOpen)
          setOpen(isOpen)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export {entityName}</DialogTitle>
            <DialogDescription>Select what data to export and choose your preferred format.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Export Options</h4>
              <RadioGroup defaultValue="all" value={exportOption} onValueChange={setExportOption}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="export-all" />
                  <Label htmlFor="export-all">Export all {entityName.toLowerCase()}</Label>
                </div>
                {selectedItems.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="selected" id="export-selected" />
                    <Label htmlFor="export-selected">
                      Export selected {entityName.toLowerCase()} ({selectedItems.length})
                    </Label>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="filtered" id="export-filtered" />
                  <Label htmlFor="export-filtered">
                    Export current filtered {entityName.toLowerCase()} ({allItems.length})
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Tabs defaultValue="csv" className="mt-4" onValueChange={setExportFormat}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="csv">CSV Format</TabsTrigger>
                <TabsTrigger value="xlsx">Excel Format</TabsTrigger>
              </TabsList>
              <TabsContent value="csv" className="mt-2">
                <p className="text-sm text-muted-foreground">
                  Export as CSV (Comma Separated Values). This format can be opened in Excel, Google Sheets, or any text
                  editor.
                </p>
              </TabsContent>
              <TabsContent value="xlsx" className="mt-2">
                <p className="text-sm text-muted-foreground">
                  Export as Excel spreadsheet. This format is best for complex data and preserves formatting.
                </p>
              </TabsContent>
            </Tabs>

            <div className="flex items-center justify-between my-4">
              <div className="text-sm font-medium">Select Columns</div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleSelectAll}>
                  Select All
                </Button>
                <Button variant="outline" size="sm" onClick={handleSelectNone}>
                  Clear All
                </Button>
              </div>
            </div>

            <ScrollArea className="h-[300px] rounded-md border p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {columns.map((column) => (
                  <div key={column} className="flex items-center space-x-2">
                    <Checkbox
                      id={`column-${column}`}
                      checked={selectedColumns.includes(column)}
                      onCheckedChange={() => handleColumnToggle(column)}
                    />
                    <label
                      htmlFor={`column-${column}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {formatColumnName(column)}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button
              onClick={() => {
                console.log("Export button clicked in dialog")
                handleExport()
              }}
              disabled={exporting || selectedColumns.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              {exporting ? "Exporting..." : `Export ${selectedColumns.length} columns`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
