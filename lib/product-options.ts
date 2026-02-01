export interface ProductOptionValue {
  option_value_id: number
  name: string
  description?: string
  image?: string
  price_modifier?: number
  color_code?: string
}

export interface ProductOption {
  option_id: number
  name: string
  description?: string
  type: string
  values: ProductOptionValue[]
  required?: boolean
}

// Parse product options from string format
export function parseProductOptions(optionsString: string): ProductOption[] {
  if (!optionsString || typeof optionsString !== "string") {
    return []
  }

  try {
    // First try to parse as JSON
    if (optionsString.trim().startsWith("{") || optionsString.trim().startsWith("[")) {
      return JSON.parse(optionsString)
    }

    // If not JSON, parse the custom format
    const options: ProductOption[] = []
    const optionStrings = optionsString.split("|").filter(Boolean)

    optionStrings.forEach((optionStr) => {
      const parts = optionStr.split(":")

      if (parts.length < 3) return // Skip invalid options

      const type = parts[0]
      const name = parts[1]

      // Check if this option already exists
      let option = options.find((o) => o.name === name)

      if (!option) {
        // Create new option
        const optionId = options.length + 1
        option = {
          option_id: optionId,
          name,
          type,
          values: [],
          required: true, // Default to required
        }
        options.push(option)
      }

      // Parse option value
      const valueName = parts[2]
      const priceModifier = parts[3] ? Number.parseFloat(parts[3].replace("=", "")) : 0
      const quantity = parts[4] ? Number.parseInt(parts[4]) : 0
      const status = parts[5] ? Number.parseInt(parts[5]) : 1
      const weight = parts[6] ? Number.parseFloat(parts[6].replace("=", "")) : 0
      const sku = parts[8] || ""

      option.values.push({
        option_value_id: option.values.length + 1,
        name: valueName,
        price_modifier: priceModifier,
        // Additional metadata that might be useful
        description: `Наличност: ${quantity} бр.`,
        // You can add custom properties as needed
        // quantity: quantity,
        // status: status,
        // weight: weight,
        // sku: sku
      })
    })

    return options
  } catch (error) {
    console.error("Error parsing product options:", error)
    return []
  }
}

// Променям функцията calculateTotalPrice, за да премахна фиксираната стойност
export function calculateTotalPrice(
  basePrice: number,
  selectedOptions: Record<number, number>,
  options: ProductOption[],
): number {
  // Ако базовата цена е невалидна, опитваме се да я коригираме
  if (typeof basePrice !== "number" || isNaN(basePrice)) {
    console.warn("Invalid base price provided:", basePrice)
    basePrice = 0 // Нулираме цената, ще добавим модификаторите от опциите
  }

  // Ако няма опции или няма избрани опции, връщаме базовата цена
  if (!options || options.length === 0 || !selectedOptions || Object.keys(selectedOptions).length === 0) {
    return basePrice > 0 ? basePrice : 0
  }

  let totalModifier = 0

  // Изчисляваме модификатора на цената за всяка избрана опция
  for (const [optionId, valueId] of Object.entries(selectedOptions)) {
    const option = options.find((o) => o.option_id === Number(optionId))
    if (!option) continue

    const value = option.values.find((v) => v.option_value_id === valueId)
    if (!value) continue

    // Добавяме модификатора на цената
    if (value.price_modifier) {
      totalModifier += Number(value.price_modifier)
    }
  }

  // Връщаме базовата цена плюс всички модификатори
  const finalPrice = basePrice + totalModifier
  return finalPrice
}

// Format selected options for display
export function formatSelectedOptions(selectedOptions: Record<number, number>, options: ProductOption[]): string {
  if (!options || !selectedOptions) {
    return ""
  }

  const formattedOptions = Object.entries(selectedOptions)
    .map(([optionIdStr, valueId]) => {
      const optionId = Number.parseInt(optionIdStr)
      const option = options.find((o) => o.option_id === optionId)

      if (option) {
        const value = option.values.find((v) => v.option_value_id === valueId)
        if (value) {
          return `${option.name}: ${value.name}`
        }
      }
      return null
    })
    .filter(Boolean)
    .join(", ")

  return formattedOptions
}

// Get color code from color name
export function getColorCode(colorName: string): string {
  const colorMap: Record<string, string> = {
    черен: "#000000",
    бял: "#FFFFFF",
    червен: "#FF0000",
    зелен: "#008000",
    син: "#0000FF",
    жълт: "#FFFF00",
    оранжев: "#FFA500",
    лилав: "#800080",
    розов: "#FFC0CB",
    сив: "#808080",
    кафяв: "#A52A2A",
    златен: "#FFD700",
    сребърен: "#C0C0C0",
    // English color names
    black: "#000000",
    white: "#FFFFFF",
    red: "#FF0000",
    green: "#008000",
    blue: "#0000FF",
    yellow: "#FFFF00",
    orange: "#FFA500",
    purple: "#800080",
    pink: "#FFC0CB",
    gray: "#808080",
    grey: "#808080",
    brown: "#A52A2A",
    gold: "#FFD700",
    silver: "#C0C0C0",
  }

  // Try to match the color name (case insensitive)
  const lowerColorName = colorName.toLowerCase()
  for (const [name, code] of Object.entries(colorMap)) {
    if (lowerColorName.includes(name)) {
      return code
    }
  }

  // Default color if no match found
  return "#CCCCCC"
}
