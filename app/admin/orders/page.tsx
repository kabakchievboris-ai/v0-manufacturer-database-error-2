"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, RefreshCw, ChevronLeft, ChevronRight, Download, ArrowLeft, ArrowRight } from "lucide-react"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import { Checkbox } from "@/components/ui/checkbox"

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState("")
  const [columns, setColumns] = useState([])
  const [selectedRows, setSelectedRows] = useState([])
  const [exporting, setExporting] = useState(false)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [tableWidth, setTableWidth] = useState(0)
  const [containerWidth, setContainerWidth] = useState(0)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })

  const fetchOrders = async (searchTerm = "", page = 1) => {
    setLoading(true)
    setError(null)
    try {
      // Request all columns by setting a large limit
      const response = await fetch(
        `/api/admin/orders?search=${searchTerm}&page=${page}&limit=${pagination.limit}&columns=all`,
      )
      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.status}`)
      }
      const data = await response.json()
      if (!data.success) {
        throw new Error(data.error || "Unknown error")
      }
      setOrders(data.data)

      // Get all columns from the first order
      if (data.data && data.data.length > 0) {
        const allColumns = Object.keys(data.data[0])
        setColumns(allColumns)
      } else if (data.columns) {
        setColumns(data.columns)
      }

      if (data.pagination) {
        setPagination(data.pagination)
      }

      // Clear selected rows when fetching new data
      setSelectedRows([])
    } catch (err) {
      console.error("Error fetching orders:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders("", pagination.page)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchOrders(search, 1) // Reset to first page on new search
  }

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return
    fetchOrders(search, newPage)
  }

  // Handle row selection
  const toggleRowSelection = (order) => {
    const orderId = order.order_id
    if (selectedRows.some((row) => row.order_id === orderId)) {
      setSelectedRows(selectedRows.filter((row) => row.order_id !== orderId))
    } else {
      setSelectedRows([...selectedRows, order])
    }
  }

  // Client-side CSV export function
  const exportSelectedOrders = async () => {
    if (selectedRows.length === 0) {
      toast.error("Please select at least one order to export")
      return
    }

    setExporting(true)
    toast.info(`Exporting ${selectedRows.length} orders...`)

    try {
      // Get all unique columns from selected orders
      const allColumns = new Set()
      selectedRows.forEach((order) => {
        Object.keys(order).forEach((key) => allColumns.add(key))
      })
      const columnsList = Array.from(allColumns)

      // Create CSV header row
      let csv = columnsList.map((col) => `"${col}"`).join(",") + "\n"

      // Add data rows
      selectedRows.forEach((order) => {
        const row = columnsList
          .map((col) => {
            const value = order[col]
            if (value === null || value === undefined) return '""'
            if (typeof value === "object") return `"${JSON.stringify(value).replace(/"/g, '""')}"`
            return `"${String(value).replace(/"/g, '""')}"`
          })
          .join(",")
        csv += row + "\n"
      })

      // Create a blob and download link
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.setAttribute("href", url)
      link.setAttribute("download", `orders_export_${new Date().toISOString().slice(0, 10)}.csv`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast.success(`Successfully exported ${selectedRows.length} orders`)
    } catch (error) {
      console.error("Export error:", error)
      toast.error(`Export failed: ${error.message || "Unknown error"}`)
    } finally {
      setExporting(false)
    }
  }

  // Format cell value based on type and column name
  const formatCellValue = (value, columnName) => {
    if (value === null || value === undefined) return "—"

    // Format dates
    if (
      columnName.includes("date") ||
      columnName.includes("time") ||
      columnName === "created_at" ||
      columnName === "updated_at"
    ) {
      try {
        return new Date(value).toLocaleString()
      } catch (e) {
        return value
      }
    }

    // Format currency/money fields
    if (
      columnName.includes("total") ||
      columnName.includes("price") ||
      columnName.includes("amount") ||
      columnName.includes("cost") ||
      columnName.includes("tax") ||
      columnName.includes("shipping") ||
      columnName.includes("discount")
    ) {
      try {
        return `$${Number.parseFloat(value).toFixed(2)}`
      } catch (e) {
        return value
      }
    }

    // Format status fields
    if (columnName === "status" || columnName === "order_status") {
      return (
        <Badge variant="outline" className={getStatusColor(value)}>
          {value}
        </Badge>
      )
    }

    // Format boolean values
    if (typeof value === "boolean") {
      return value ? "Yes" : "No"
    }

    // Format arrays or objects
    if (typeof value === "object") {
      try {
        return JSON.stringify(value)
      } catch (e) {
        return "[Complex Object]"
      }
    }

    // Default formatting
    return value.toString()
  }

  const getStatusColor = (status) => {
    if (!status) return ""

    const statusLower = status.toString().toLowerCase()
    if (statusLower.includes("pending") || statusLower === "new") {
      return "bg-yellow-100 text-yellow-800 border-yellow-200"
    } else if (statusLower.includes("processing")) {
      return "bg-blue-100 text-blue-800 border-blue-200"
    } else if (statusLower.includes("complete") || statusLower.includes("delivered")) {
      return "bg-green-100 text-green-800 border-green-200"
    } else if (statusLower.includes("cancel")) {
      return "bg-red-100 text-red-800 border-red-200"
    } else {
      return ""
    }
  }

  // Get a friendly display name for a column
  const getColumnDisplayName = (columnName) => {
    return columnName
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  // Handle scroll events to update scroll indicators
  const handleScroll = (e) => {
    const scrollContainer = e.currentTarget
    setScrollPosition(scrollContainer.scrollLeft)
    setTableWidth(scrollContainer.scrollWidth)
    setContainerWidth(scrollContainer.clientWidth)
  }

  // Check if we can scroll left or right
  const canScrollLeft = scrollPosition > 0
  const canScrollRight = containerWidth > 0 && scrollPosition < tableWidth - containerWidth - 10

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => fetchOrders(search, pagination.page)} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span className="ml-2 hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          placeholder="Search orders..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Button type="submit" disabled={loading}>
          <Search className="h-4 w-4 mr-2" />
          Search
        </Button>
      </form>

      {/* Selected rows info */}
      {selectedRows.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 flex justify-between items-center">
          <div className="text-sm">
            <span className="font-medium">{selectedRows.length}</span> orders selected
          </div>
          <div className="flex gap-2">
            <Button
              variant="default"
              size="sm"
              disabled={exporting}
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-800"
              onClick={exportSelectedOrders}
            >
              <Download className="mr-2 h-4 w-4" />
              {exporting ? "Exporting..." : `Export ${selectedRows.length} Selected`}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedRows([])}
              className="text-yellow-600 border-yellow-300"
            >
              Clear selection
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4">
          <p className="font-medium">Error loading orders</p>
          <p className="text-sm">{error}</p>
          {error.includes("too large") && (
            <p className="text-sm mt-2">
              The response is too large. Try using search filters or contact your administrator to optimize the
              database.
            </p>
          )}
        </div>
      )}

      {/* Scroll indicators */}
      <div className="flex justify-between items-center text-sm text-muted-foreground mb-2">
        <div>{columns.length > 0 && <span>Showing all {columns.length} columns</span>}</div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className={`p-1 ${!canScrollLeft ? "opacity-30" : ""}`}
            disabled={!canScrollLeft}
            onClick={() => {
              const scrollArea = document.querySelector(".scroll-area")
              if (scrollArea) {
                scrollArea.scrollLeft -= 200
              }
            }}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <span>Scroll for more</span>
          <Button
            variant="ghost"
            size="sm"
            className={`p-1 ${!canScrollRight ? "opacity-30" : ""}`}
            disabled={!canScrollRight}
            onClick={() => {
              const scrollArea = document.querySelector(".scroll-area")
              if (scrollArea) {
                scrollArea.scrollLeft += 200
              }
            }}
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="rounded-md border relative">
        <ScrollArea className="w-full scroll-area" onScroll={handleScroll}>
          <div className="min-w-max">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px] sticky left-0 bg-white z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                    <span className="sr-only">Select</span>
                  </TableHead>
                  {columns.map((column) => (
                    <TableHead key={column} className="whitespace-nowrap">
                      {getColumnDisplayName(column)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array(5)
                    .fill(0)
                    .map((_, index) => (
                      <TableRow key={index}>
                        <TableCell className="sticky left-0 bg-white z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                          <Skeleton className="h-4 w-4" />
                        </TableCell>
                        {columns.map((column) => (
                          <TableCell key={`${index}-${column}`}>
                            <Skeleton className="h-5 w-16" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={columns.length + 1} className="text-center py-4 text-muted-foreground">
                      No orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order) => (
                    <TableRow
                      key={order.order_id || order.id}
                      className={selectedRows.some((row) => row.order_id === order.order_id) ? "bg-yellow-50" : ""}
                    >
                      <TableCell className="sticky left-0 bg-white z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                        <Checkbox
                          checked={selectedRows.some((row) => row.order_id === order.order_id)}
                          onCheckedChange={() => toggleRowSelection(order)}
                          aria-label={`Select order ${order.order_id}`}
                        />
                      </TableCell>
                      {columns.map((column) => (
                        <TableCell key={`${order.order_id || order.id}-${column}`} className="whitespace-nowrap">
                          {formatCellValue(order[column], column)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      {/* Pagination controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total orders)
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="ml-1">Previous</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages || loading}
            >
              <span className="mr-1">Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
