/**
 * Utility functions for exporting data to CSV and XLSX
 */

// Function to download a CSV file from a URL
export const downloadCSV = async (url: string, filename?: string) => {
  try {
    console.log("Downloading CSV from URL:", url)

    // Create a direct link and click it (more reliable than fetch in some cases)
    const a = document.createElement("a")
    a.href = url
    a.download = filename || `export-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()

    // Small delay before removing the element
    setTimeout(() => {
      document.body.removeChild(a)
    }, 100)

    return true
  } catch (error) {
    console.error("Error downloading CSV:", error)
    throw error
  }
}

// Function to trigger a file download
export const downloadFile = (data: string, filename: string, type: string) => {
  const blob = new Blob([data], { type })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  window.URL.revokeObjectURL(url)
  a.remove()
}

// Function to convert JSON data to CSV
export const jsonToCSV = (data: any[], headers?: string[]) => {
  if (!data || data.length === 0) return ""

  // Use provided headers or extract from first object
  const csvHeaders = headers || Object.keys(data[0])

  // Create header row
  let csv = csvHeaders.join(",") + "\n"

  // Add data rows
  data.forEach((item) => {
    const row = csvHeaders.map((header) => {
      const value = item[header]
      if (value === null || value === undefined) return ""
      const stringValue = typeof value === "object" ? JSON.stringify(value) : String(value)
      // Escape quotes and wrap in quotes if contains comma or quote
      if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    })
    csv += row.join(",") + "\n"
  })

  return csv
}

// Function to download XLSX from API
export const downloadXLSX = async (url: string) => {
  try {
    console.log("Downloading XLSX from URL:", url)

    const response = await fetch(url)

    // Check if response is OK
    if (!response.ok) {
      // Try to parse error as JSON
      let errorMessage = `HTTP error! status: ${response.status}`
      try {
        const errorData = await response.json()
        if (errorData?.error) {
          errorMessage = errorData.error
        }
      } catch (e) {
        // If we can't parse JSON, try to get text
        try {
          const errorText = await response.text()
          if (errorText) {
            // Limit the error text to a reasonable length
            errorMessage = errorText.substring(0, 100) + (errorText.length > 100 ? "..." : "")
          }
        } catch (textError) {
          // If we can't get text either, just use the status code
        }
      }
      throw new Error(errorMessage)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to export data")
    }

    // For now, we'll just download as CSV since we don't have XLSX generation
    // In a real app, you'd use a library like xlsx to generate an Excel file
    const csv = jsonToCSV(data.data, data.headers)
    downloadFile(csv, data.filename || "export.csv", "text/csv")
    return true
  } catch (error) {
    console.error("Error downloading XLSX:", error)
    throw error
  }
}
