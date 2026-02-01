// Helper functions for converting CSV data to database format

// Convert category CSV data to database format
export function convertCategoryData(csvData: any) {
  const result: Record<string, any> = {}

  // Process each field with proper naming and type conversion
  Object.entries(csvData).forEach(([key, value]) => {
    // Skip empty values
    if (value === undefined || value === null || value === "") {
      return
    }

    // Clean the key name (remove spaces, special chars)
    let cleanKey = key.trim()

    // Handle special column names
    if (cleanKey === "column") {
      cleanKey = '"column"'
    }

    // Handle special data types
    if (cleanKey === "top" || cleanKey === "status") {
      result[cleanKey] = value === "1" || value === "true" || value === "TRUE"
      return
    }

    if (cleanKey === "parent_id" || cleanKey === "sort_order" || cleanKey === "category_id") {
      const numValue = Number.parseInt(value as string)
      result[cleanKey] = isNaN(numValue) ? 0 : numValue
      return
    }

    if (cleanKey === "date_added" || cleanKey === "date_modified") {
      try {
        const date = new Date(value as string)
        result[cleanKey] = isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
      } catch (e) {
        result[cleanKey] = new Date().toISOString()
      }
      return
    }

    // Default: keep as string
    result[cleanKey] = value
  })

  // Ensure required fields
  if (!result.name_bg && result.name) {
    result.name_bg = result.name
  }

  if (!result.name_bg) {
    result.name_bg = "Unnamed Category"
  }

  return result
}

// Convert product CSV data to database format
export function convertProductData(csvData: any) {
  const result: Record<string, any> = {}

  // Process each field with proper naming and type conversion
  Object.entries(csvData).forEach(([key, value]) => {
    // Skip empty values
    if (value === undefined || value === null || value === "") {
      return
    }

    // Clean the key name
    const cleanKey = key.trim()

    // Handle special data types
    if (cleanKey === "status" || cleanKey === "subtract" || cleanKey === "shipping") {
      result[cleanKey] = value === "1" || value === "true" || value === "TRUE"
      return
    }

    if (
      cleanKey === "product_id" ||
      cleanKey === "quantity" ||
      cleanKey === "stock_status_id" ||
      cleanKey === "manufacturer_id" ||
      cleanKey === "tax_class_id" ||
      cleanKey === "weight_class_id" ||
      cleanKey === "length_class_id" ||
      cleanKey === "sort_order" ||
      cleanKey === "minimum"
    ) {
      const numValue = Number.parseInt(value as string)
      result[cleanKey] = isNaN(numValue) ? 0 : numValue
      return
    }

    if (
      cleanKey === "price" ||
      cleanKey === "price_special" ||
      cleanKey === "weight" ||
      cleanKey === "length" ||
      cleanKey === "width" ||
      cleanKey === "height"
    ) {
      const numValue = Number.parseFloat(value as string)
      result[cleanKey] = isNaN(numValue) ? 0 : numValue
      return
    }

    if (
      cleanKey === "date_added" ||
      cleanKey === "date_modified" ||
      cleanKey === "date_available" ||
      cleanKey === "special_price_for_group_1_start" ||
      cleanKey === "special_price_for_group_1_end"
    ) {
      try {
        const date = new Date(value as string)
        result[cleanKey] = isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
      } catch (e) {
        result[cleanKey] = new Date().toISOString()
      }
      return
    }

    // Default: keep as string
    result[cleanKey] = value
  })

  // Ensure required fields
  if (!result.name_bg && result.name) {
    result.name_bg = result.name
  }

  if (!result.model && result.name_bg) {
    result.model = result.name_bg
  }

  return result
}
